import React, { useState } from 'react';
import { useTask } from '../../Context/TaskContext';
import { CheckCircle2 } from 'lucide-react';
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
          className={`w-full font-semibold py-2.5 px-4 text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            isSubmitting
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-500 text-white'
          }`}
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
              Accepting...
            </>
          ) : (
            <>
              <CheckCircle2 size={15} />
              Accept Task
            </>
          )}
        </button>
      }
    />
  );
};

export default NewTask;
