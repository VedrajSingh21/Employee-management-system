import React from 'react';
import { Calendar, AlertCircle } from 'lucide-react';

const TaskCard = ({ task, actions }) => {
  const isHighPriority = task.priority_level === 'high';
  const borderClass = isHighPriority ? 'border-l-rose-500/80' : 'border-l-blue-500/80';

  return (
    <div
      className={`shrink-0 h-full w-[320px] bg-[#0a0a0a]/90 p-6 rounded-xl border border-zinc-800/70 border-l-4 ${borderClass} shadow-lg flex flex-col justify-between transition-all duration-200 hover:-translate-y-1`}
    >
      <div>
        <div className="flex justify-between items-center mb-4">
          <span
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wider bg-black border border-zinc-800 ${
              isHighPriority ? 'text-rose-400' : 'text-blue-400'
            }`}
          >
            <AlertCircle size={12} />
            {task.priority_level}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
            <Calendar size={12} className="text-zinc-500" />
            {task.deadline || 'No deadline'}
          </span>
        </div>

        <h2 className="text-lg font-semibold text-white mb-2.5 tracking-tight">{task.title}</h2>
        <p className="text-sm text-zinc-400 line-clamp-4 leading-relaxed">{task.description}</p>
      </div>

      <div className="mt-6">{actions}</div>
    </div>
  );
};

export default TaskCard;
