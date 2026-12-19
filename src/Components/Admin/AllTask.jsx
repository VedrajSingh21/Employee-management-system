import React from 'react';
import { useTask } from '../../Context/TaskContext';
import { ListTree, User, Calendar, Tag, AlertCircle } from 'lucide-react';

const STATUS_STYLES = {
  new: {
    badge: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
    border: 'border-l-blue-500',
    label: 'New',
  },
  accepted: {
    badge: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    border: 'border-l-amber-500',
    label: 'In Progress',
  },
  completed: {
    badge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    border: 'border-l-emerald-500',
    label: 'Completed',
  },
  failed: {
    badge: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
    border: 'border-l-rose-500',
    label: 'Failed',
  },
};

const PRIORITY_STYLES = {
  high: 'text-rose-400',
  medium: 'text-amber-400',
  low: 'text-emerald-400',
};

const AllTask = () => {
  const { tasks, loading } = useTask();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="mt-4 glass p-8 rounded-2xl shadow-xl relative overflow-hidden">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
          <ListTree size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">All Tasks</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Overview of all assigned tasks ({tasks.length})
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-h-[600px] overflow-y-auto pr-2">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            <ListTree size={40} className="mb-3 opacity-30" />
            <p className="text-sm">No tasks created yet.</p>
          </div>
        ) : (
          tasks.map((task) => {
            const statusStyle = STATUS_STYLES[task.status] || {
              badge: 'bg-zinc-800/40 text-zinc-400',
              border: 'border-l-zinc-500',
              label: task.status,
            };
            const priorityColor = PRIORITY_STYLES[task.priority_level] || 'text-zinc-400';

            return (
              <div
                key={task.id}
                className={`bg-[#0a0a0a]/80 p-6 rounded-r-xl border-y border-r border-zinc-800/70 border-l-4 ${statusStyle.border} transition-all duration-200 hover:border-r-zinc-700`}
              >
                <div className="flex justify-between items-start gap-4 mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white tracking-tight">{task.title}</h3>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mt-1.5">
                      <User size={13} className="text-blue-400" />
                      Assigned to{' '}
                      <span className="text-blue-400">
                        {task.profiles?.full_name || task.profiles?.email || 'Unassigned'}
                      </span>
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-md ${statusStyle.badge}`}>
                    {statusStyle.label}
                  </span>
                </div>

                <p className="text-sm text-zinc-400 mt-3 leading-relaxed bg-[#121214] p-4 rounded-lg border border-zinc-800/50">
                  {task.description}
                </p>

                <div className="flex flex-wrap justify-between items-center text-xs mt-4 pt-4 border-t border-zinc-800/60 font-medium gap-4">
                  <div className="flex flex-wrap gap-6">
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      <Calendar size={14} className="text-zinc-500" />
                      Due: <span className="text-zinc-200">{task.deadline || 'None'}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      <Tag size={14} className="text-zinc-500" />
                      Category: <span className="text-zinc-200">{task.category || 'General'}</span>
                    </span>
                  </div>
                  <span className="flex items-center gap-1.5 text-zinc-400">
                    <AlertCircle size={14} className={priorityColor} />
                    Priority: <span className={`${priorityColor} capitalize font-semibold`}>{task.priority_level}</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AllTask;
