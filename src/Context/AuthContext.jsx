import React, { createContext, useContext, useState, useEffect } from 'react';
import { storage, generateId } from '../utils/storage';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const ADMIN_EMAILS = new Set(['admin@123', 'admin@123.com']);
const ADMIN_PASSWORD = 'EMS';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = storage.getSession();
    setUser(session?.user ?? null);
    setRole(session?.role ?? null);
    setLoading(false);
  }, []);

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

    return { data: null, error: { message: 'Invalid demo email or password.' } };
  };

  const logout = async () => {
    const localSession = storage.getSession();
    if (localSession) {
      storage.clearSession();
      setUser(null);
      setRole(null);
      return;
    }

    setUser(null);
    setRole(null);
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

    return saveLocalEmployee(generateId());
  };

  const deleteEmployee = async (employeeId) => {
    storage.setEmployees(storage.getEmployees().filter((emp) => emp.id !== employeeId));
    storage.setTasks(storage.getTasks().filter((task) => task.assigned_to_id !== employeeId));

    return { error: null };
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
