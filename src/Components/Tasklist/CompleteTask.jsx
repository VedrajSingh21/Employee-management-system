import React from 'react';
import TaskCard from './TaskCard';

const CompleteTask = ({ task }) => {
  return (
    <TaskCard
      task={task}
      actions={
        <div className="w-full text-center font-medium py-2 px-3 text-xs rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
          Completed
        </div>
      }
    />
  );
};

export default CompleteTask;
