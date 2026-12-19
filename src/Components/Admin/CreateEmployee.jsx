import React, { useState } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { UserPlus, Mail, Lock, UserCircle } from 'lucide-react';

const CreateEmployee = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const { registerEmployee } = useAuth();

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', text: '' });

    const { error } = await registerEmployee(email, password, fullName);

    if (error) {
      setStatus({ type: 'error', text: error.message });
    } else {
      setStatus({ type: 'success', text: 'Employee account created successfully.' });
      setFullName('');
      setEmail('');
      setPassword('');
    }

    setLoading(false);
  };

  return (
    <div className="glass p-8 rounded-2xl mt-4 shadow-xl relative overflow-hidden">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
          <UserPlus size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Add Employee</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Create a new employee account for the workspace
          </p>
        </div>
      </div>

      {status.text && (
        <div
          className={`px-5 py-3.5 mb-6 text-sm rounded-xl border animate-fade-in-up ${
            status.type === 'error'
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={submitHandler} className="max-w-2xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                <UserCircle size={18} />
              </div>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-zinc-600"
                type="text"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                <Mail size={18} />
              </div>
              <input
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-zinc-600"
                type="email"
                placeholder="employee@company.com"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Temporary Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
              <Lock size={18} />
            </div>
            <input
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-zinc-600"
              type="password"
              placeholder="Set initial password"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800/50">
          <button
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 text-white px-7 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creating...' : 'Create Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEmployee;
