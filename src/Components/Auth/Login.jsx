import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { storage, generateId } from '../../utils/storage';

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

    setMessage('Password reset request submitted. An admin will review it.');
    setResetEmail('');
    setProposedPassword('');
    setIsResetMode(false);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-[#111113] border border-zinc-800 rounded-xl p-6 sm:p-7">
        {!isResetMode ? (
          <>
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-zinc-100">Employee Management System</h1>
              <p className="text-sm text-zinc-400 mt-1">Sign in to your account</p>
            </div>

            <div className="grid grid-cols-2 bg-[#09090b] border border-zinc-800 rounded-lg p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveRole('employee');
                  setError('');
                  setMessage('');
                }}
                className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeRole === 'employee'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Employee
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveRole('admin');
                  setError('');
                  setMessage('');
                }}
                className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeRole === 'admin'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Admin
              </button>
            </div>

            {error && (
              <div className="mb-4 px-3 py-2.5 text-sm rounded-lg bg-rose-950/50 border border-rose-900/70 text-rose-300">
                {error}
              </div>
            )}
            {message && (
              <div className="mb-4 px-3 py-2.5 text-sm rounded-lg bg-emerald-950/50 border border-emerald-900/70 text-emerald-300">
                {message}
              </div>
            )}

            <form onSubmit={submitHandler} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Email</label>
                <input
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                  type="text"
                  inputMode="email"
                  placeholder={activeRole === 'admin' ? 'admin@123' : 'name@company.com'}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
                <input
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                  type="password"
                  placeholder="••••••••"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-400 hover:text-zinc-200">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-zinc-700 bg-[#09090b] accent-zinc-100 cursor-pointer"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsResetMode(true);
                    setError('');
                    setMessage('');
                  }}
                  className="text-xs text-zinc-400 hover:text-zinc-200 underline underline-offset-4 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                disabled={loading}
                className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm rounded-lg py-2.5 transition-colors disabled:opacity-50 cursor-pointer mt-2"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={submitResetRequestHandler} className="space-y-4">
            <div className="mb-4">
              <h1 className="text-lg font-semibold text-zinc-100">Reset password</h1>
              <p className="text-sm text-zinc-400 mt-1">
                Submit a request for admin approval.
              </p>
            </div>

            {error && (
              <div className="px-3 py-2.5 text-sm rounded-lg bg-rose-950/50 border border-rose-900/70 text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Email address
              </label>
              <input
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                type="email"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                New password
              </label>
              <input
                required
                value={proposedPassword}
                onChange={(e) => setProposedPassword(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                type="password"
                placeholder="Enter new password"
              />
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                disabled={loading}
                className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm rounded-lg py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Submitting...' : 'Submit request'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsResetMode(false);
                  setError('');
                  setMessage('');
                }}
                className="w-full bg-transparent border border-zinc-800 hover:bg-zinc-800/60 text-zinc-300 font-medium text-sm rounded-lg py-2.5 transition-colors cursor-pointer"
              >
                Back to sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
