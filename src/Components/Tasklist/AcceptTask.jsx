import React, { useState } from 'react';
import { useTask } from '../../Context/TaskContext';
import { CheckCircle2, XCircle } from 'lucide-react';
import TaskCard from './TaskCard';

const AcceptTask = ({ task }) => {
  const { updateTaskStatus } = useTask();
  const [submittingAction, setSubmittingAction] = useState(null);

  const handleAction = async (newStatus) => {
    setSubmittingAction(newStatus);
    await updateTaskStatus(task.id, newStatus);
    setSubmittingAction(null);
  };

  return (
    <TaskCard
      task={task}
      actions={
        <div className="flex justify-between gap-3">
          <button
            onClick={() => handleAction('completed')}
            disabled={submittingAction !== null}
            className={`w-1/2 font-semibold py-2.5 px-2 text-xs uppercase tracking-wider rounded-lg transition-all flex justify-center items-center gap-1.5 cursor-pointer ${
              submittingAction === 'completed'
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white text-emerald-400'
            }`}
          >
            {submittingAction === 'completed' ? (
              <span className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 size={14} /> Complete
              </>
            )}
          </button>
          <button
            onClick={() => handleAction('failed')}
            disabled={submittingAction !== null}
            className={`w-1/2 font-semibold py-2.5 px-2 text-xs uppercase tracking-wider rounded-lg transition-all flex justify-center items-center gap-1.5 cursor-pointer ${
              submittingAction === 'failed'
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-rose-500/10 border border-rose-500/30 hover:bg-rose-600 hover:text-white text-rose-400'
            }`}
          >
            {submittingAction === 'failed' ? (
              <span className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <XCircle size={14} /> Failed
              </>
            )}
          </button>
        </div>
      }
    />
  );
};

export default AcceptTask;
