import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, supabaseAdmin } from '../utils/supabaseClient';
import { storage, generateId } from '../utils/storage';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const ADMIN_EMAILS = new Set(['admin@123', 'admin@123.com']);
const ADMIN_PASSWORD = 'EMS';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRole = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching role:', error.message);
      setRole('employee');
    } else {
      setRole(data?.role || 'employee');
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initSession = async () => {
      const localSession = storage.getSession();
      if (localSession?.user) {
        if (active) {
          setUser(localSession.user);
          setRole(localSession.role || 'employee');
          setLoading(false);
        }
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && active) {
          setUser(session.user);
          await fetchRole(session.user.id);
        }
      } catch (err) {
        console.error('Session initialization failed:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (storage.getSession()) return;

      if (session?.user) {
        setUser(session.user);
        await fetchRole(session.user.id);
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchRole]);

  const login = async (email, password, expectedRole) => {
    const normalizedEmail = email.trim().toLowerCase();

    // Default admin login
    if (ADMIN_EMAILS.has(normalizedEmail) && password === ADMIN_PASSWORD) {
      if (expectedRole !== 'admin') {
        return { data: null, error: { message: 'Please switch to the Admin tab to sign in.' } };
      }
      const adminUser = {
        id: 'local-admin',
        email: 'admin@123',
        user_metadata: { full_name: 'Admin' },
      };
      storage.setSession({ user: adminUser, role: 'admin' });
      setUser(adminUser);
      setRole('admin');
      return { data: { user: adminUser }, error: null };
    }

    // Check locally stored employees first
    const localEmployees = storage.getEmployees();
    const localMatch = localEmployees.find(
      (emp) => emp.email.toLowerCase() === normalizedEmail && emp.password === password
    );

    if (localMatch) {
      if (localMatch.role !== expectedRole) {
        return { data: null, error: { message: 'Access denied for the selected role.' } };
      }
      const empUser = {
        id: localMatch.id,
        email: localMatch.email,
        user_metadata: { full_name: localMatch.full_name },
      };
      storage.setSession({ user: empUser, role: localMatch.role });
      setUser(empUser);
      setRole(localMatch.role);
      return { data: { user: empUser }, error: null };
    }

    // Fallback to Supabase Auth
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { data, error: { message: 'Invalid email or password.' } };
      }

      if (data?.user) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profileError || !profileData || profileData.role !== expectedRole) {
          await supabase.auth.signOut();
          setUser(null);
          setRole(null);
          return { data: null, error: { message: 'Access denied for the selected role.' } };
        }
        setRole(profileData.role);
      }

      return { data, error: null };
    } catch {
      return { data: null, error: { message: 'Unable to sign in. Please try again.' } };
    }
  };

  const logout = async () => {
    const localSession = storage.getSession();
    if (localSession) {
      storage.clearSession();
      setUser(null);
      setRole(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) console.error('Error signing out:', error.message);
  };

  const registerEmployee = async (email, password, fullName) => {
    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    const saveLocalEmployee = (id) => {
      const employees = storage.getEmployees();
      const exists = employees.some((emp) => emp.email.toLowerCase() === cleanEmail.toLowerCase());
      if (exists) {
        return { data: null, error: { message: 'An employee with this email already exists.' } };
      }
      employees.push({
        id,
        email: cleanEmail,
        password,
        full_name: cleanName,
        role: 'employee',
        created_at: new Date().toISOString(),
      });
      storage.setEmployees(employees);
      return { data: { user: { id, email: cleanEmail } }, error: null };
    };

    try {
      const { data: authData, error: authError } = await supabaseAdmin.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: cleanName } },
      });

      if (authError) {
        return saveLocalEmployee(generateId());
      }

      if (authData?.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([{ id: authData.user.id, email: cleanEmail, full_name: cleanName, role: 'employee' }]);

        if (profileError) {
          return saveLocalEmployee(authData.user.id);
        }
      }

      return { data: authData, error: null };
    } catch {
      return saveLocalEmployee(generateId());
    }
  };

  const deleteEmployee = async (employeeId) => {
    storage.setEmployees(storage.getEmployees().filter((emp) => emp.id !== employeeId));
    storage.setTasks(storage.getTasks().filter((task) => task.assigned_to_id !== employeeId));

    try {
      await supabase.from('tasks').delete().eq('assigned_to_id', employeeId);
      const { error } = await supabase.from('profiles').delete().eq('id', employeeId);
      return { error };
    } catch {
      return { error: null };
    }
  };

  const adminResetPassword = async (email, newPassword) => {
    const normalized = email.trim().toLowerCase();
    const updated = storage.getEmployees().map((emp) =>
      emp.email.toLowerCase() === normalized ? { ...emp, password: newPassword } : emp
    );
    storage.setEmployees(updated);
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        login,
        logout,
        loading,
        registerEmployee,
        deleteEmployee,
        adminResetPassword,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
