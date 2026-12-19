import React from 'react';
import { useTask } from '../../Context/TaskContext';
import AcceptTask from './AcceptTask';
import NewTask from './NewTask';
import CompleteTask from './CompleteTask';
import FailedTask from './FailedTask';

const Tasklist = () => {
  const { tasks } = useTask();

  if (tasks.length === 0) {
    return (
      <div className="bg-[#111113] border border-dashed border-zinc-800 rounded-xl py-14 text-center text-sm text-zinc-500">
        No tasks assigned to you yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tasks.map((task) => {
        switch (task.status) {
          case 'new':
            return <NewTask key={task.id} task={task} />;
          case 'accepted':
            return <AcceptTask key={task.id} task={task} />;
          case 'completed':
            return <CompleteTask key={task.id} task={task} />;
          case 'failed':
            return <FailedTask key={task.id} task={task} />;
          default:
            return null;
        }
      })}
    </div>
  );
};

export default Tasklist;
