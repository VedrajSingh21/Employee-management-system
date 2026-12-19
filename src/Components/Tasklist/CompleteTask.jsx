import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import TaskCard from './TaskCard';

const CompleteTask = ({ task }) => {
  return (
    <TaskCard
      task={task}
      actions={
        <button
          className="w-full font-semibold py-2.5 px-4 text-xs uppercase tracking-wider rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default flex justify-center items-center gap-2"
          disabled
        >
          <CheckCircle2 size={15} /> Completed
        </button>
      }
    />
  );
};

export default CompleteTask;
