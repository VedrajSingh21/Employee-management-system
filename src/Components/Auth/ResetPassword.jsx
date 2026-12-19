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
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-[#111113] border border-zinc-800 rounded-xl p-6 sm:p-7">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-zinc-100">Set new password</h1>
          <p className="text-sm text-zinc-400 mt-1">Enter a new password for your account.</p>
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
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">New Password</label>
            <input
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
              type="password"
              placeholder="Enter new password"
            />
          </div>

          <button
            disabled={loading}
            className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm rounded-lg py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Updating...' : 'Update password'}
          </button>

          <div className="pt-2 text-center">
            <a href="/" className="text-xs text-zinc-400 hover:text-zinc-200 underline underline-offset-4">
              Return to sign in
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
