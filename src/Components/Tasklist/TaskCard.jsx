import React from 'react';

const PRIORITY_BADGE = {
  high: 'bg-[#fdf2f4] text-[#7a1c24] border-[#f2d3d8]',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  low: 'bg-stone-100 text-stone-700 border-stone-200',
};

const TaskCard = ({ task, actions }) => {
  const priorityStyle = PRIORITY_BADGE[task.priority_level] || PRIORITY_BADGE.low;

  return (
    <div className="bg-white border border-[#e6dcde] rounded-xl p-5 shadow-xs flex flex-col justify-between gap-5">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize border ${priorityStyle}`}
          >
            {task.priority_level} priority
          </span>
          <span className="text-xs text-[#8a7c7f]">
            {task.deadline ? `Due ${task.deadline}` : 'No due date'}
          </span>
        </div>

        <h3 className="text-base font-semibold text-[#261d1f] mb-2">{task.title}</h3>
        <p className="text-sm text-[#5c4f52] leading-relaxed line-clamp-4">{task.description}</p>
      </div>

      <div>{actions}</div>
    </div>
  );
};

export default TaskCard;
