import React, { useState, useEffect } from 'react';
import { useTask } from '../../Context/TaskContext';
import { supabase } from '../../utils/supabaseClient';
import { storage } from '../../utils/storage';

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
          setEmployees([...localEmp, ...(data || []).filter((e) => !seen.has(e.id))]);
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
      setStatus({ type: 'error', text: 'Please select an employee.' });
      setLoading(false);
      return;
    }

    const { error } = await createTask({
      title: taskTitle.trim(),
      description: taskDescription.trim(),
      deadline: taskDate,
      assigned_to_id: assignTo,
      category: category.trim(),
      priority_level: priorityLevel,
      status: 'new',
    });

    if (error) {
      setStatus({ type: 'error', text: error.message });
    } else {
      setStatus({ type: 'success', text: 'Task created and assigned.' });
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
    <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
      <div className="mb-6 pb-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-100">Create Task</h2>
        <p className="text-sm text-zinc-400 mt-0.5">
          Assign a new task with a due date and priority.
        </p>
      </div>

      {status.text && (
        <div
          className={`mb-5 px-3.5 py-2.5 text-sm rounded-lg border ${
            status.type === 'error'
              ? 'bg-rose-950/50 text-rose-300 border-rose-900/70'
              : 'bg-emerald-950/50 text-emerald-300 border-emerald-900/70'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={submitHandler} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Task Title</label>
            <input
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
              type="text"
              placeholder="e.g., Update onboarding guide"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Due Date</label>
              <input
                required
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 [color-scheme:dark]"
                type="date"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Assign To</label>
              <select
                required
                value={assignTo}
                onChange={(e) => setAssignTo(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 cursor-pointer"
              >
                <option value="" disabled>
                  {employees.length === 0 ? 'Add an employee first' : 'Select employee'}
                </option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.full_name || emp.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Category</label>
              <input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                type="text"
                placeholder="e.g., Design, Backend"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Priority</label>
              <select
                value={priorityLevel}
                onChange={(e) => setPriorityLevel(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 text-zinc-100 px-3 py-2 text-sm rounded-lg outline-none focus:border-zinc-500 cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Description</label>
            <textarea
              required
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              className="w-full h-44 bg-[#09090b] border border-zinc-800 text-zinc-100 p-3 text-sm rounded-lg outline-none focus:border-zinc-500 resize-none placeholder:text-zinc-600"
              placeholder="Write details and acceptance criteria for this task..."
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              disabled={loading}
              className="bg-zinc-100 hover:bg-white text-zinc-950 px-5 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;
