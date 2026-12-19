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
    <div className="bg-white border border-[#e6dcde] rounded-xl p-6 shadow-xs">
      <div className="mb-5 pb-4 border-b border-[#efe7e8]">
        <h2 className="text-lg font-semibold text-[#261d1f]">Password Reset Requests</h2>
        <p className="text-sm text-[#6b5b5e] mt-0.5">
          Approve or reject pending employee password reset requests.
        </p>
      </div>

      {status.text && (
        <div
          className={`mb-5 px-3.5 py-2.5 text-sm rounded-lg border ${
            status.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}
        >
          {status.text}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#8a7c7f] border border-dashed border-[#e6dcde] rounded-lg">
          No pending reset requests.
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-[#fdfbfc] border border-[#e6dcde] p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-medium text-[#261d1f]">{req.email}</p>
                <p className="text-xs text-[#8a7c7f] mt-0.5">
                  Requested {new Date(req.requestedAt).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="text"
                  placeholder="New password"
                  value={passwords[req.id] || ''}
                  onChange={(e) => handlePasswordChange(req.id, e.target.value)}
                  className="bg-white border border-[#d9cccf] text-[#261d1f] px-3 py-1.5 rounded-md outline-none focus:border-[#7a1c24] text-sm placeholder:text-[#9c8c90] min-w-[180px]"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApprove(req.id, req.email)}
                    className="flex-1 sm:flex-initial bg-[#7a1c24] hover:bg-[#5c141a] text-white px-3.5 py-1.5 rounded-md font-medium text-xs transition-colors cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(req.id, req.email)}
                    className="flex-1 sm:flex-initial bg-white hover:bg-rose-50 text-[#6b5b5e] hover:text-rose-700 border border-[#d9cccf] hover:border-rose-200 px-3.5 py-1.5 rounded-md font-medium text-xs transition-colors cursor-pointer"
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
