import React, { useState } from 'react';
import { useAuth } from '../../Context/AuthContext';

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
      setStatus({ type: 'success', text: 'Employee account created.' });
      setFullName('');
      setEmail('');
      setPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
      <div className="mb-6 pb-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-100">Add Employee</h2>
        <p className="text-sm text-zinc-400 mt-0.5">
          Create a new employee account for your team.
        </p>
      </div>

      {status.text && (
        <div
          className={`mb-5 px-3.5 py-2.5 text-sm rounded-lg border ${
            status.type === 'error'
              ? 'bg-rose-950/50 text-rose-300 border-rose-900/70'
              : 'bg-emerald-950/50 text-emerald-300 border-emerald-900/70'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={submitHandler} className="max-w-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
              type="text"
              placeholder="Jane Doe"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Email</label>
            <input
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
              type="email"
              placeholder="jane@company.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Temporary Password
          </label>
          <input
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
            type="password"
            placeholder="Set an initial password"
          />
        </div>

        <div className="pt-2">
          <button
            disabled={loading}
            className="bg-zinc-100 hover:bg-white text-zinc-950 px-5 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creating...' : 'Create Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEmployee;
