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

    try {
      if (rememberMe) storage.setRememberedEmail(email.trim());
      else storage.clearRememberedEmail();
      const { error: loginError } = await login(email, password, activeRole);
      if (loginError) setError(loginError.message);
    } catch {
      setError('The browser could not save this demo session. Check site storage and try again.');
    } finally {
      setLoading(false);
    }
  };

  const enterDemo = async () => {
    setLoading(true);
    setError('');
    try {
      const { error: demoError } = await login('admin@123', 'EMS', 'admin');
      if (demoError) setError(demoError.message);
    } catch {
      setError('The browser could not save this demo session. Check site storage and try again.');
    } finally {
      setLoading(false);
    }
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
    <div className="min-h-screen bg-[#f8f5f5] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white border border-[#e6dcde] rounded-xl shadow-sm overflow-hidden">
        <div className="h-1.5 bg-[#7a1c24]" />
        <div className="p-6 sm:p-7">
          {!isResetMode ? (
            <>
              <div className="mb-6">
                <h1 className="text-lg font-semibold text-[#261d1f]">Employee Management System</h1>
                <p className="text-sm text-[#6b5b5e] mt-1">Demo only · use synthetic information, never real employee credentials.</p>
              </div>

              <div className="mb-6 rounded-lg border border-[#e6dcde] bg-[#f8f5f5] p-4">
                <h2 className="text-sm font-semibold">New here? Start with the manager demo.</h2>
                <p className="mt-1 text-xs text-[#6b5b5e]">Create a fictional employee, assign a task, then sign in as that employee to accept and complete it. No account registration, network connection or real password is needed.</p>
                <button type="button" disabled={loading} onClick={enterDemo} className="mt-3 w-full rounded-lg bg-[#7a1c24] py-2.5 text-sm font-medium text-white disabled:opacity-50">Explore manager demo</button>
              </div>
              <p className="mb-2 text-xs font-medium text-[#4a3d40]">Returning to a fictional demo account?</p>
              <div className="grid grid-cols-2 bg-[#f5eff0] border border-[#e6dcde] rounded-lg p-1 mb-6">
                <button
                  type="button"
                  aria-pressed={activeRole === 'employee'}
                  onClick={() => {
                    setActiveRole('employee');
                    setPassword('');
                    setError('');
                    setMessage('');
                  }}
                  className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    activeRole === 'employee'
                      ? 'bg-[#7a1c24] text-white shadow-xs'
                      : 'text-[#6b5b5e] hover:text-[#261d1f]'
                  }`}
                >
                  Employee
                </button>
                <button
                  type="button"
                  aria-pressed={activeRole === 'admin'}
                  onClick={() => {
                    setActiveRole('admin');
                    setPassword('');
                    setError('');
                    setMessage('');
                  }}
                  className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    activeRole === 'admin'
                      ? 'bg-[#7a1c24] text-white shadow-xs'
                      : 'text-[#6b5b5e] hover:text-[#261d1f]'
                  }`}
                >
                  Admin
                </button>
              </div>

              {error && (
                <div role="alert" className="mb-4 px-3 py-2.5 text-sm rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                  {error}
                </div>
              )}
              {message && (
                <div role="status" className="mb-4 px-3 py-2.5 text-sm rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                  {message}
                </div>
              )}

              <form onSubmit={submitHandler} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4a3d40] mb-1.5" htmlFor="demo-email">Demo email</label>
                  <input
                    required
                    id="demo-email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
                    type="text"
                    inputMode="email"
                    placeholder={activeRole === 'admin' ? 'admin@123' : 'name@company.com'}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4a3d40] mb-1.5" htmlFor="demo-password">Demo password</label>
                  <input
                    required
                    id="demo-password"
                    autoComplete="off"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
                    type="password"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-[#6b5b5e] hover:text-[#261d1f]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#d9cccf] accent-[#7a1c24] cursor-pointer"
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
                    className="text-xs text-[#7a1c24] hover:text-[#5c141a] font-medium underline underline-offset-4 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  disabled={loading}
                  className="w-full bg-[#7a1c24] hover:bg-[#5c141a] text-white font-medium text-sm rounded-lg py-2.5 transition-colors disabled:opacity-50 cursor-pointer mt-2"
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={submitResetRequestHandler} className="space-y-4">
              <div className="mb-4">
                <h1 className="text-lg font-semibold text-[#261d1f]">Reset password</h1>
                <p className="text-sm text-[#6b5b5e] mt-1">
                  Demo only. Use a fictional email and password.
                </p>
              </div>

              {error && (
                <div className="px-3 py-2.5 text-sm rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#4a3d40] mb-1.5">
                  Email address
                </label>
                <input
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
                  type="email"
                  placeholder="name@company.com"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4a3d40] mb-1.5">
                  New password
                </label>
                <input
                  required
                  value={proposedPassword}
                  onChange={(e) => setProposedPassword(e.target.value)}
                  className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
                  type="password"
                  placeholder="Enter new password"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  disabled={loading}
                  className="w-full bg-[#7a1c24] hover:bg-[#5c141a] text-white font-medium text-sm rounded-lg py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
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
                  className="w-full bg-white border border-[#d9cccf] hover:bg-[#f8f5f5] text-[#4a3d40] font-medium text-sm rounded-lg py-2.5 transition-colors cursor-pointer"
                >
                  Back to sign in
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
