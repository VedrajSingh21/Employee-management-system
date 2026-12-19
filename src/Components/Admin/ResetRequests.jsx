import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { storage } from '../../utils/storage';
import { KeyRound, Check, Trash2, Clock, Mail } from 'lucide-react';

const ResetRequests = ({ onRequestsChange }) => {
  const [requests, setRequests] = useState([]);
  const [passwords, setPasswords] = useState({});
  const [status, setStatus] = useState({ type: '', text: '' });
  const { adminResetPassword } = useAuth();

  const fetchRequests = () => {
    const pending = storage.getResetRequests().filter((r) => r.status === 'pending');
    setRequests(pending);

    const prefilled = {};
    pending.forEach((req) => {
      if (req.proposedPassword) {
        prefilled[req.id] = req.proposedPassword;
      }
    });
    setPasswords(prefilled);
    onRequestsChange?.();
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePasswordChange = (id, val) => {
    setPasswords((prev) => ({ ...prev, [id]: val }));
  };

  const handleApprove = async (reqId, email) => {
    const newPassword = passwords[reqId];
    if (!newPassword || newPassword.trim() === '') {
      setStatus({ type: 'error', text: 'Please enter a new password before approving.' });
      return;
    }

    await adminResetPassword(email, newPassword);

    const updatedRequests = storage.getResetRequests().map((req) =>
      req.id === reqId ? { ...req, status: 'approved', resolvedAt: new Date().toISOString() } : req
    );
    storage.setResetRequests(updatedRequests);

    setStatus({ type: 'success', text: `Password updated for ${email}.` });
    fetchRequests();
    setPasswords((prev) => {
      const next = { ...prev };
      delete next[reqId];
      return next;
    });
  };

  const handleReject = (reqId, email) => {
    if (!window.confirm(`Reject password reset request for ${email}?`)) return;

    const updatedRequests = storage.getResetRequests().map((req) =>
      req.id === reqId ? { ...req, status: 'rejected', resolvedAt: new Date().toISOString() } : req
    );
    storage.setResetRequests(updatedRequests);

    setStatus({ type: 'info', text: `Reset request for ${email} was rejected.` });
    fetchRequests();
  };

  return (
    <div className="glass p-8 rounded-2xl mt-4 shadow-xl relative overflow-hidden">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
          <KeyRound size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Password Reset Requests</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Approve or reject employee password reset requests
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

      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            <Clock size={40} className="mb-3 opacity-30" />
            <p className="text-sm">No pending reset requests.</p>
          </div>
        ) : (
          requests.map((req) => (
            <div
              key={req.id}
              className="bg-[#0a0a0a]/80 border border-zinc-800/80 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Mail size={15} className="text-zinc-500" />
                  <span className="text-white font-medium">{req.email}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Clock size={12} />
                  Requested on {new Date(req.requestedAt).toLocaleString()}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <input
                  type="text"
                  placeholder="Enter new password"
                  value={passwords[req.id] || ''}
                  onChange={(e) => handlePasswordChange(req.id, e.target.value)}
                  className="bg-[#0f0f11] border border-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:border-amber-500/50 text-sm placeholder:text-zinc-600 min-w-[200px]"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApprove(req.id, req.email)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    <Check size={14} />
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(req.id, req.email)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-400 border border-zinc-800 hover:border-rose-900/50 px-4 py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    <Trash2 size={14} />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResetRequests;
