import React from 'react';

const PRIORITY_BADGE = {
  high: 'bg-rose-950/60 text-rose-300 border-rose-900/70',
  medium: 'bg-amber-950/60 text-amber-300 border-amber-900/70',
  low: 'bg-zinc-800 text-zinc-300 border-zinc-700',
};

const TaskCard = ({ task, actions }) => {
  const priorityStyle = PRIORITY_BADGE[task.priority_level] || PRIORITY_BADGE.low;

  return (
    <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-5">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize border ${priorityStyle}`}
          >
            {task.priority_level} priority
          </span>
          <span className="text-xs text-zinc-500">
            {task.deadline ? `Due ${task.deadline}` : 'No due date'}
          </span>
        </div>

        <h3 className="text-base font-semibold text-zinc-100 mb-2">{task.title}</h3>
        <p className="text-sm text-zinc-400 leading-relaxed line-clamp-4">{task.description}</p>
      </div>

      <div>{actions}</div>
    </div>
  );
};

export default TaskCard;
