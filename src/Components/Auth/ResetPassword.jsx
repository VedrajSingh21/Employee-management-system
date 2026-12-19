import React, { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabaseClient';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMessage('Please enter your new password.');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage('Password updated. You can now sign in.');
      setPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f5f5] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white border border-[#e6dcde] rounded-xl shadow-sm overflow-hidden">
        <div className="h-1.5 bg-[#7a1c24]" />
        <div className="p-6 sm:p-7">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-[#261d1f]">Set new password</h1>
            <p className="text-sm text-[#6b5b5e] mt-1">Enter a new password for your account.</p>
          </div>

          {error && (
            <div className="mb-4 px-3 py-2.5 text-sm rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 px-3 py-2.5 text-sm rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
              {message}
            </div>
          )}

          <form onSubmit={submitHandler} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#4a3d40] mb-1.5">
                New Password
              </label>
              <input
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-2 text-sm rounded-lg outline-none focus:border-[#7a1c24] placeholder:text-[#9c8c90]"
                type="password"
                placeholder="Enter new password"
              />
            </div>

            <button
              disabled={loading}
              className="w-full bg-[#7a1c24] hover:bg-[#5c141a] text-white font-medium text-sm rounded-lg py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Updating...' : 'Update password'}
            </button>

            <div className="pt-2 text-center">
              <a
                href="/"
                className="text-xs text-[#7a1c24] hover:text-[#5c141a] font-medium underline underline-offset-4"
              >
                Return to sign in
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
