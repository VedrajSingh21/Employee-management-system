import React, { useState, useEffect } from 'react';
import { useTask } from '../../Context/TaskContext';
import { supabase } from '../../utils/supabaseClient';
import { storage } from '../../utils/storage';
import { PlusSquare, CalendarDays, Users, Tag, AlertTriangle, Send } from 'lucide-react';

const CreateTask = () => {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskDate, setTaskDate] = useState('');
  const [assignTo, setAssignTo] = useState('');
  const [category, setCategory] = useState('');
  const [priorityLevel, setPriorityLevel] = useState('medium');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const { createTask } = useTask();

  useEffect(() => {
    const fetchEmployees = async () => {
      const localEmp = storage.getEmployees();
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .eq('role', 'employee')
          .order('full_name');

        if (error) {
          setEmployees(localEmp);
        } else {
          const seen = new Set(localEmp.map((e) => e.id));
          const merged = [...localEmp, ...(data || []).filter((e) => !seen.has(e.id))];
          setEmployees(merged);
        }
      } catch {
        setEmployees(localEmp);
      }
    };
    fetchEmployees();
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', text: '' });

    if (!assignTo) {
      setStatus({ type: 'error', text: 'Please select an employee to assign this task to.' });
      setLoading(false);
      return;
    }

    const newTask = {
      title: taskTitle.trim(),
      description: taskDescription.trim(),
      deadline: taskDate,
      assigned_to_id: assignTo,
      category: category.trim(),
      priority_level: priorityLevel,
      status: 'new',
    };

    const { error } = await createTask(newTask);

    if (error) {
      setStatus({ type: 'error', text: error.message });
    } else {
      setStatus({ type: 'success', text: 'Task created and assigned successfully.' });
      setTaskTitle('');
      setCategory('');
      setAssignTo('');
      setTaskDate('');
      setTaskDescription('');
      setPriorityLevel('medium');
    }
    setLoading(false);
  };

  return (
    <div className="glass p-8 rounded-2xl mt-4 shadow-xl relative overflow-hidden">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
          <PlusSquare size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Create Task</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Assign a new task with deadline and priority
          </p>
        </div>
      </div>

      {status.text && (
        <div
          className={`px-5 py-3.5 mb-6 text-sm rounded-xl border animate-fade-in-up ${
            status.type === 'error'
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={submitHandler} className="flex flex-col lg:flex-row items-start justify-between gap-8">
        <div className="w-full lg:w-1/2 space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Task Title
            </label>
            <input
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-zinc-800 text-white px-4 py-3 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-zinc-600"
              type="text"
              placeholder="e.g., Prepare Q4 onboarding docs"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Due Date
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                <CalendarDays size={18} />
              </div>
              <input
                required
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-800 text-zinc-300 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all [color-scheme:dark]"
                type="date"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Assign To
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                <Users size={18} />
              </div>
              <select
                required
                value={assignTo}
                onChange={(e) => setAssignTo(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
              >
                <option value="" disabled>
                  {employees.length === 0 ? 'No employees available — add one first' : 'Select Employee'}
                </option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.full_name || emp.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Category
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                  <Tag size={18} />
                </div>
                <input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-zinc-600"
                  type="text"
                  placeholder="e.g., Design, Dev"
                />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Priority
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                  <AlertTriangle size={18} />
                </div>
                <select
                  value={priorityLevel}
                  onChange={(e) => setPriorityLevel(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-800 text-white pl-11 pr-4 py-3 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex flex-col">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Description
            </label>
            <textarea
              required
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              className="w-full h-56 bg-[#0a0a0a] border border-zinc-800 text-white p-4 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none placeholder:text-zinc-600"
              placeholder="Write clear instructions and expectations for this task..."
            />
          </div>
          <button
            disabled={loading}
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              'Creating Task...'
            ) : (
              <>
                <Send size={16} /> Create Task
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;
