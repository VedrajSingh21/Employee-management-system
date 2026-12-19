import React from 'react';
import { useTask } from '../../Context/TaskContext';
import { FilePlus2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

const TasklistNumber = () => {
  const { tasks } = useTask();

  const counts = {
    new: tasks.filter((t) => t.status === 'new').length,
    accepted: tasks.filter((t) => t.status === 'accepted').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    failed: tasks.filter((t) => t.status === 'failed').length,
  };

  const cards = [
    {
      title: 'New Tasks',
      count: counts.new,
      icon: <FilePlus2 size={22} />,
      iconStyle: 'bg-blue-500/10 text-blue-400',
      countColor: 'text-blue-400',
      border: 'border-blue-500/30',
    },
    {
      title: 'In Progress',
      count: counts.accepted,
      icon: <Clock size={22} />,
      iconStyle: 'bg-amber-500/10 text-amber-400',
      countColor: 'text-amber-400',
      border: 'border-amber-500/30',
    },
    {
      title: 'Completed',
      count: counts.completed,
      icon: <CheckCircle2 size={22} />,
      iconStyle: 'bg-emerald-500/10 text-emerald-400',
      countColor: 'text-emerald-400',
      border: 'border-emerald-500/30',
    },
    {
      title: 'Failed',
      count: counts.failed,
      icon: <AlertCircle size={22} />,
      iconStyle: 'bg-rose-500/10 text-rose-400',
      countColor: 'text-rose-400',
      border: 'border-rose-500/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mt-6 gap-5">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`glass p-6 rounded-2xl border ${card.border} transition-all duration-200 hover:-translate-y-0.5`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${card.iconStyle}`}>{card.icon}</div>
          </div>
          <h2 className={`text-4xl font-bold ${card.countColor} tracking-tight`}>{card.count}</h2>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mt-2">
            {card.title}
          </h3>
        </div>
      ))}
    </div>
  );
};

export default TasklistNumber;
