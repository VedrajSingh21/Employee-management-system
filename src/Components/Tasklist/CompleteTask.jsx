import React from 'react';
import TaskCard from './TaskCard';

const CompleteTask = ({ task }) => {
  return (
    <TaskCard
      task={task}
      actions={
        <div className="w-full text-center font-medium py-2 px-3 text-xs rounded-lg bg-emerald-950/50 text-emerald-300 border border-emerald-900/60">
          Completed
        </div>
      }
    />
  );
};

export default CompleteTask;
