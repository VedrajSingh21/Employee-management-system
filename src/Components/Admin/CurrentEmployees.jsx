import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabaseClient';
import { storage } from '../../utils/storage';
import { useAuth } from '../../Context/AuthContext';
import { Trash2 } from 'lucide-react';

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
      <div className="bg-[#111113] border border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-400">
        Loading employees...
      </div>
    );
  }

  return (
    <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
      <div className="mb-5 pb-4 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Employees</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            {employees.length} {employees.length === 1 ? 'member' : 'members'} in workspace
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-950/50 border border-rose-900/70 text-rose-300 text-sm">
          {errorMsg}
        </div>
      )}

      {employees.length === 0 ? (
        <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
          No employees added yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/80 border border-zinc-800 rounded-lg overflow-hidden">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="flex items-center justify-between gap-4 px-4 py-3.5 bg-[#09090b]/60 hover:bg-zinc-900/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-semibold text-zinc-200 shrink-0">
                  {emp.full_name?.[0]?.toUpperCase() || emp.email?.[0]?.toUpperCase() || 'E'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-100 truncate">
                    {emp.full_name || 'Employee'}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">{emp.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="hidden sm:inline text-xs text-zinc-500">
                  Joined {emp.created_at ? new Date(emp.created_at).toLocaleDateString() : 'N/A'}
                </span>
                <button
                  onClick={() => handleRemove(emp.id, emp.full_name)}
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-rose-400 px-2.5 py-1.5 rounded-md hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  <Trash2 size={13} />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CurrentEmployees;
