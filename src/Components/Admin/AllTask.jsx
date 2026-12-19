import React from 'react';
import { useTask } from '../../Context/TaskContext';

const STATUS_BADGE = {
  new: 'bg-blue-950/60 text-blue-300 border-blue-900/70',
  accepted: 'bg-amber-950/60 text-amber-300 border-amber-900/70',
  completed: 'bg-emerald-950/60 text-emerald-300 border-emerald-900/70',
  failed: 'bg-rose-950/60 text-rose-300 border-rose-900/70',
};

const STATUS_LABEL = {
  new: 'New',
  accepted: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
};

const PRIORITY_TEXT = {
  high: 'text-rose-400',
  medium: 'text-amber-400',
  low: 'text-zinc-400',
};

const AllTask = () => {
  const { tasks, loading } = useTask();

  if (loading) {
    return (
      <div className="bg-[#111113] border border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-400">
        Loading tasks...
      </div>
    );
  }

  return (
    <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
      <div className="mb-5 pb-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-100">All Tasks</h2>
        <p className="text-sm text-zinc-400 mt-0.5">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
          No tasks created yet.
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const badgeStyle = STATUS_BADGE[task.status] || 'bg-zinc-800 text-zinc-300 border-zinc-700';
            const statusLabel = STATUS_LABEL[task.status] || task.status;
            const priorityClass = PRIORITY_TEXT[task.priority_level] || 'text-zinc-400';

            return (
              <div
                key={task.id}
                className="bg-[#09090b] border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-zinc-100">{task.title}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Assigned to{' '}
                      <span className="text-zinc-200 font-medium">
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

                <p className="text-sm text-zinc-400 mt-3 leading-relaxed">{task.description}</p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500 mt-3 pt-3 border-t border-zinc-800/80">
                  <span>
                    Due: <span className="text-zinc-300">{task.deadline || 'None'}</span>
                  </span>
                  <span>
                    Category: <span className="text-zinc-300">{task.category || 'General'}</span>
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
