import React from 'react';
import { useTask } from '../../Context/TaskContext';

const TasklistNumber = () => {
  const { tasks } = useTask();

  const stats = [
    { label: 'New', count: tasks.filter((t) => t.status === 'new').length, dot: 'bg-[#7a1c24]' },
    { label: 'In Progress', count: tasks.filter((t) => t.status === 'accepted').length, dot: 'bg-amber-500' },
    { label: 'Completed', count: tasks.filter((t) => t.status === 'completed').length, dot: 'bg-emerald-600' },
    { label: 'Failed', count: tasks.filter((t) => t.status === 'failed').length, dot: 'bg-rose-600' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((item) => (
        <div
          key={item.label}
          className="bg-white border border-[#e6dcde] rounded-xl p-4 shadow-xs"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-[#6b5b5e]">
            <span className={`w-2 h-2 rounded-full ${item.dot}`} />
            {item.label}
          </div>
          <p className="text-2xl font-semibold text-[#261d1f] mt-2">{item.count}</p>
        </div>
      ))}
    </div>
  );
};

export default TasklistNumber;
