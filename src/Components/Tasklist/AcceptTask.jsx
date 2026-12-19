import React, { useState } from 'react';
import { useTask } from '../../Context/TaskContext';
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
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => handleAction('completed')}
            disabled={submittingAction !== null}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-3 text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submittingAction === 'completed' ? 'Saving...' : 'Mark Complete'}
          </button>
          <button
            onClick={() => handleAction('failed')}
            disabled={submittingAction !== null}
            className="bg-transparent hover:bg-rose-950/50 text-zinc-300 hover:text-rose-300 border border-zinc-800 hover:border-rose-900/60 font-medium py-2 px-3 text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submittingAction === 'failed' ? 'Saving...' : 'Mark Failed'}
          </button>
        </div>
      }
    />
  );
};

export default AcceptTask;
