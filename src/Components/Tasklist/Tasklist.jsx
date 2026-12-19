import React from 'react';
import { useTask } from '../../Context/TaskContext';
import AcceptTask from './AcceptTask';
import NewTask from './NewTask';
import CompleteTask from './CompleteTask';
import FailedTask from './FailedTask';

const Tasklist = () => {
  const { tasks } = useTask();

  return (
    <div
      id="tasklist"
      className="h-[340px] overflow-x-auto flex items-center justify-start gap-5 flex-nowrap w-full py-4 mt-8"
    >
      {tasks.length === 0 ? (
        <div className="w-full text-center text-zinc-500 py-12 border border-dashed border-zinc-800 rounded-2xl">
          No tasks assigned to you yet.
        </div>
      ) : (
        tasks.map((task) => {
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
        })
      )}
    </div>
  );
};

export default Tasklist;
