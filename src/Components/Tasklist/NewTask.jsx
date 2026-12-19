import React, { useState } from 'react';
import { useTask } from '../../Context/TaskContext';
import TaskCard from './TaskCard';

const NewTask = ({ task }) => {
  const { updateTaskStatus } = useTask();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAccept = async () => {
    setIsSubmitting(true);
    await updateTaskStatus(task.id, 'accepted');
    setIsSubmitting(false);
  };

  return (
    <TaskCard
      task={task}
      actions={
        <button
          onClick={handleAccept}
          disabled={isSubmitting}
          className="w-full bg-[#7a1c24] hover:bg-[#5c141a] text-white font-medium py-2 px-3 text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? 'Accepting...' : 'Accept Task'}
        </button>
      }
    />
  );
};

export default NewTask;
