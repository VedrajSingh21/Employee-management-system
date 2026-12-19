import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { storage } from '../../utils/storage';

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
    <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
      <div className="mb-5 pb-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-100">Password Reset Requests</h2>
        <p className="text-sm text-zinc-400 mt-0.5">
          Approve or reject pending employee password reset requests.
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

      {requests.length === 0 ? (
        <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
          No pending reset requests.
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-[#09090b] border border-zinc-800 p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-medium text-zinc-100">{req.email}</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Requested {new Date(req.requestedAt).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="text"
                  placeholder="New password"
                  value={passwords[req.id] || ''}
                  onChange={(e) => handlePasswordChange(req.id, e.target.value)}
                  className="bg-[#111113] border border-zinc-800 text-zinc-100 px-3 py-1.5 rounded-md outline-none focus:border-zinc-500 text-sm placeholder:text-zinc-600 min-w-[180px]"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApprove(req.id, req.email)}
                    className="flex-1 sm:flex-initial bg-zinc-100 hover:bg-white text-zinc-950 px-3.5 py-1.5 rounded-md font-medium text-xs transition-colors cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(req.id, req.email)}
                    className="flex-1 sm:flex-initial bg-transparent hover:bg-rose-950/40 text-zinc-400 hover:text-rose-300 border border-zinc-800 hover:border-rose-900/60 px-3.5 py-1.5 rounded-md font-medium text-xs transition-colors cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResetRequests;
