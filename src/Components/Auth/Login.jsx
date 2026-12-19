import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { storage, generateId } from '../../utils/storage';
import { Mail, Lock, Shield, UserSquare2, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeRole, setActiveRole] = useState('employee');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [proposedPassword, setProposedPassword] = useState('');
  const { login } = useAuth();

  useEffect(() => {
    const savedEmail = storage.getRememberedEmail();
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    if (rememberMe) {
      storage.setRememberedEmail(email.trim());
    } else {
      storage.clearRememberedEmail();
    }

    const { error: loginError } = await login(email, password, activeRole);

    if (loginError) {
      setError(loginError.message);
    }
    setLoading(false);
  };

  const submitResetRequestHandler = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const requests = storage.getResetRequests();
    requests.push({
      id: generateId(),
      email: resetEmail.trim(),
      proposedPassword,
      requestedAt: new Date().toISOString(),
      status: 'pending',
    });
    storage.setResetRequests(requests);

    setMessage('Password reset request submitted. Waiting for admin approval.');
    setResetEmail('');
    setProposedPassword('');
    setIsResetMode(false);
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-[#050505] font-sans relative overflow-hidden px-4">
      <div className="w-full max-w-md glass p-8 sm:p-10 rounded-3xl shadow-2xl animate-fade-in-up z-10">
        {!isResetMode ? (
          <>
            {/* Role Toggle Switch */}
            <div className="flex bg-[#0a0a0a] rounded-xl p-1 mb-8 border border-zinc-800/60">
              <button
                type="button"
                onClick={() => {
                  setActiveRole('employee');
                  setError('');
                  setMessage('');
                }}
                className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  activeRole === 'employee'
                    ? 'bg-[#121214] text-blue-400 border border-zinc-700/50'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <UserSquare2 size={16} />
                Employee
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveRole('admin');
                  setError('');
                  setMessage('');
                }}
                className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  activeRole === 'admin'
                    ? 'bg-[#121214] text-indigo-400 border border-zinc-700/50'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <ShieldCheck size={16} />
                Admin
              </button>
            </div>

            <form onSubmit={submitHandler}>
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 mb-4 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
                  <Shield className="text-white" size={22} />
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Employee Management System
                </h2>
                <p className="text-xs text-zinc-400 mt-1.5">
                  Sign in to access your {activeRole === 'admin' ? 'admin' : 'employee'} workspace
                </p>
              </div>

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 mb-6 text-sm rounded-xl text-center">
                  {error}
                </div>
              )}
              {message && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 mb-6 text-sm rounded-xl text-center">
                  {message}
                </div>
              )}

              <div className="space-y-5 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="text-zinc-500" size={18} />
                    </div>
                    <input
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-zinc-600"
                      type="text"
                      inputMode="email"
                      placeholder={activeRole === 'admin' ? 'admin@123' : 'employee@company.com'}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="text-zinc-500" size={18} />
                    </div>
                    <input
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-zinc-600"
                      type="password"
                      placeholder="Enter your password"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mb-7">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="custom-checkbox focus:ring-2 focus:ring-blue-500/20 outline-none"
                  />
                  <span className="text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsResetMode(true);
                    setError('');
                    setMessage('');
                  }}
                  className="text-sm text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                disabled={loading}
                className="w-full text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold rounded-xl px-4 py-3.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={submitResetRequestHandler}>
            <div className="mb-8 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 mb-4">
                <Lock className="text-white" size={22} />
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Reset Password</h2>
              <p className="text-sm text-zinc-400 mt-1.5">
                Submit a password reset request for admin approval.
              </p>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 mb-6 text-sm rounded-xl text-center">
                {error}
              </div>
            )}
            {message && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 mb-6 text-sm rounded-xl text-center">
                {message}
              </div>
            )}

            <div className="space-y-5 mb-7">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="text-zinc-500" size={18} />
                  </div>
                  <input
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all placeholder:text-zinc-600"
                    type="email"
                    placeholder="employee@company.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="text-zinc-500" size={18} />
                  </div>
                  <input
                    required
                    value={proposedPassword}
                    onChange={(e) => setProposedPassword(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all placeholder:text-zinc-600"
                    type="password"
                    placeholder="Enter new password"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                disabled={loading}
                className="w-full text-white bg-amber-600 hover:bg-amber-500 font-semibold rounded-xl px-4 py-3.5 transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsResetMode(false);
                  setError('');
                  setMessage('');
                }}
                className="w-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold rounded-xl px-4 py-3.5 transition-all cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
