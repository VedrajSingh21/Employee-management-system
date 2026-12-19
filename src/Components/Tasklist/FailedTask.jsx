import React from 'react';
import TaskCard from './TaskCard';

const FailedTask = ({ task }) => {
  return (
    <TaskCard
      task={task}
      actions={
        <div className="w-full text-center font-medium py-2 px-3 text-xs rounded-lg bg-rose-950/50 text-rose-300 border border-rose-900/60">
          Failed
        </div>
      }
    />
  );
};

export default FailedTask;
