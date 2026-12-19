import React from 'react';
import { XCircle } from 'lucide-react';
import TaskCard from './TaskCard';

const FailedTask = ({ task }) => {
  return (
    <TaskCard
      task={task}
      actions={
        <button
          className="w-full font-semibold py-2.5 px-4 text-xs uppercase tracking-wider rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 cursor-default flex justify-center items-center gap-2"
          disabled
        >
          <XCircle size={15} /> Failed
        </button>
      }
    />
  );
};

export default FailedTask;
