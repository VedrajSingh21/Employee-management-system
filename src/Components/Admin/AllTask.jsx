import React from 'react';
import { useTask } from '../../Context/TaskContext';

const STATUS_BADGE = {
  new: 'bg-[#fdf2f4] text-[#7a1c24] border-[#f2d3d8]',
  accepted: 'bg-amber-50 text-amber-800 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_LABEL = {
  new: 'New',
  accepted: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
};

const PRIORITY_TEXT = {
  high: 'text-[#7a1c24]',
  medium: 'text-amber-700',
  low: 'text-[#6b5b5e]',
};

const AllTask = () => {
  const { tasks, loading } = useTask();

  if (loading) {
    return (
      <div className="bg-white border border-[#e6dcde] rounded-xl p-8 text-center text-sm text-[#6b5b5e]">
        Loading tasks...
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e6dcde] rounded-xl p-6 shadow-xs">
      <div className="mb-5 pb-4 border-b border-[#efe7e8]">
        <h2 className="text-lg font-semibold text-[#261d1f]">All Tasks</h2>
        <p className="text-sm text-[#6b5b5e] mt-0.5">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#8a7c7f] border border-dashed border-[#e6dcde] rounded-lg">
          No tasks created yet.
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const badgeStyle =
              STATUS_BADGE[task.status] || 'bg-stone-100 text-stone-700 border-stone-200';
            const statusLabel = STATUS_LABEL[task.status] || task.status;
            const priorityClass = PRIORITY_TEXT[task.priority_level] || 'text-[#6b5b5e]';

            return (
              <div
                key={task.id}
                className="bg-[#fdfbfc] border border-[#e6dcde] rounded-lg p-4 hover:border-[#d3c2c6] transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#261d1f]">{task.title}</h3>
                    <p className="text-xs text-[#6b5b5e] mt-0.5">
                      Assigned to{' '}
                      <span className="text-[#261d1f] font-medium">
                        {task.profiles?.full_name || task.profiles?.email || 'Unassigned'}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-md border shrink-0 ${badgeStyle}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <p className="text-sm text-[#4a3d40] mt-3 leading-relaxed">{task.description}</p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#8a7c7f] mt-3 pt-3 border-t border-[#efe7e8]">
                  <span>
                    Due: <span className="text-[#4a3d40]">{task.deadline || 'None'}</span>
                  </span>
                  <span>
                    Category: <span className="text-[#4a3d40]">{task.category || 'General'}</span>
                  </span>
                  <span>
                    Priority:{' '}
                    <span className={`capitalize font-medium ${priorityClass}`}>
                      {task.priority_level}
                    </span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AllTask;
