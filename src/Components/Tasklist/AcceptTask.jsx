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
            className="bg-[#7a1c24] hover:bg-[#5c141a] text-white font-medium py-2 px-3 text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submittingAction === 'completed' ? 'Saving...' : 'Mark Complete'}
          </button>
          <button
            onClick={() => handleAction('failed')}
            disabled={submittingAction !== null}
            className="bg-white hover:bg-rose-50 text-[#6b5b5e] hover:text-rose-700 border border-[#d9cccf] hover:border-rose-200 font-medium py-2 px-3 text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submittingAction === 'failed' ? 'Saving...' : 'Mark Failed'}
          </button>
        </div>
      }
    />
  );
};

export default AcceptTask;
