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
    <div className="bg-white border border-[#e6dcde] rounded-xl p-6 shadow-xs">
      <div className="mb-6 pb-4 border-b border-[#efe7e8]">
        <h2 className="text-lg font-semibold text-[#261d1f]">Add Employee</h2>
        <p className="text-sm text-[#6b5b5e] mt-0.5">
          Create a fictional employee for this browser-only demonstration. Use invented details and a throwaway password.
        </p>
      </div>

      {status.text && (
        <div
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`mb-5 px-3.5 py-2.5 text-sm rounded-lg border ${
            status.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}
        >
          {status.text}
        </div>
      )}

      <button type="button" className="mb-4 text-sm font-medium underline text-[#7a1c24]" onClick={() => {
        setFullName('Demo Employee'); setEmail('employee@ems.test'); setPassword('demo-task-password');
      }}>Fill sample employee details</button>
      <form onSubmit={submitHandler} className="max-w-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4a3d40] mb-1.5">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
              type="text"
              placeholder="Jane Doe"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4a3d40] mb-1.5">Email</label>
            <input
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
              type="email"
              placeholder="jane@company.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4a3d40] mb-1.5">
            Temporary Password
          </label>
          <input
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
            type="password"
            placeholder="Set an initial password"
          />
        </div>

        <div className="pt-2">
          <button
            disabled={loading}
            className="bg-[#7a1c24] hover:bg-[#5c141a] text-white px-5 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creating...' : 'Create Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEmployee;
