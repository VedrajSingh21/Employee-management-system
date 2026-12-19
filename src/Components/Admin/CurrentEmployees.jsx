import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabaseClient';
import { storage } from '../../utils/storage';
import { useAuth } from '../../Context/AuthContext';
import { Users, UserMinus, Mail, Calendar } from 'lucide-react';

const CurrentEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const { deleteEmployee } = useAuth();

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const localEmp = storage.getEmployees();

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'employee')
        .order('created_at', { ascending: false });

      if (error) {
        setEmployees(localEmp);
      } else {
        const seen = new Set(localEmp.map((e) => e.id));
        setEmployees([...localEmp, ...(data || []).filter((e) => !seen.has(e.id))]);
      }
    } catch {
      setEmployees(localEmp);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleRemove = async (id, name) => {
    if (!window.confirm(`Remove ${name || 'this employee'} from the team?`)) return;

    const { error } = await deleteEmployee(id);
    if (error) {
      setErrorMsg(`Failed to remove employee: ${error.message}`);
    } else {
      fetchEmployees();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="mt-4 glass p-8 rounded-2xl shadow-xl relative overflow-hidden">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
          <Users size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Employees</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Active team members ({employees.length})
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {employees.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            <Users size={40} className="mb-3 opacity-30" />
            <p className="text-sm">No employees added yet.</p>
          </div>
        ) : (
          employees.map((emp) => (
            <div
              key={emp.id}
              className="bg-[#0a0a0a]/80 border border-zinc-800/70 p-6 rounded-xl flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200 group"
            >
              <div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center mb-4">
                  <span className="text-white font-bold text-base">
                    {emp.full_name?.[0]?.toUpperCase() || emp.email?.[0]?.toUpperCase() || 'E'}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-1 tracking-tight">
                  {emp.full_name || 'Employee'}
                </h3>
                <p className="flex items-center gap-2 text-sm text-zinc-400 mb-4 break-all">
                  <Mail size={14} className="text-zinc-500 shrink-0" />
                  {emp.email}
                </p>
              </div>

              <div className="flex justify-between items-center text-xs mt-2 pt-4 border-t border-zinc-800/60">
                <span className="flex items-center gap-1.5 text-zinc-500">
                  <Calendar size={14} className="text-zinc-400" />
                  Joined{' '}
                  <span className="text-zinc-300 font-medium">
                    {emp.created_at ? new Date(emp.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </span>
                <button
                  onClick={() => handleRemove(emp.id, emp.full_name)}
                  className="flex items-center gap-1 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 px-2.5 py-1 rounded-md transition-all font-medium cursor-pointer"
                >
                  <UserMinus size={13} />
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CurrentEmployees;
