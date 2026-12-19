import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../utils/supabaseClient';
import { storage, generateId } from '../utils/storage';
import { useAuth } from './AuthContext';

const TaskContext = createContext();

export const useTask = () => useContext(TaskContext);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, role } = useAuth();

  const fetchTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const localTasks = storage.getTasks();
    const filteredLocalTasks =
      role === 'employee'
        ? localTasks.filter((task) => task.assigned_to_id === user.id)
        : localTasks;

    const localEmployees = storage.getEmployees();
    const formattedLocalTasks = filteredLocalTasks.map((task) => {
      const emp = localEmployees.find((e) => e.id === task.assigned_to_id);
      return {
        ...task,
        profiles: emp ? { full_name: emp.full_name, email: emp.email } : null,
      };
    });

    try {
      let query = supabase.from('tasks').select('*, profiles(full_name, email)');
      if (role === 'employee') {
        query = query.eq('assigned_to_id', user.id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) {
        setTasks(formattedLocalTasks);
      } else {
        setTasks([...formattedLocalTasks, ...(data || [])]);
      }
    } catch {
      setTasks(formattedLocalTasks);
    } finally {
      setLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (taskData) => {
    const saveLocalTask = () => {
      const newTask = {
        id: generateId(),
        ...taskData,
        created_by: user.id,
        created_at: new Date().toISOString(),
      };
      const localTasks = storage.getTasks();
      localTasks.unshift(newTask);
      storage.setTasks(localTasks);
      fetchTasks();
      return { data: [newTask], error: null };
    };

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ ...taskData, created_by: user.id }])
        .select();

      if (error) {
        return saveLocalTask();
      }
      fetchTasks();
      return { data, error: null };
    } catch {
      return saveLocalTask();
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    const localTasks = storage.getTasks();
    if (localTasks.some((task) => task.id === taskId)) {
      const updated = localTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      );
      storage.setTasks(updated);
      fetchTasks();
      return { data: updated.find((t) => t.id === taskId), error: null };
    }

    const { data, error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', taskId)
      .select();

    if (error) {
      return { error };
    }
    fetchTasks();
    return { data, error: null };
  };

  return (
    <TaskContext.Provider value={{ tasks, loading, fetchTasks, createTask, updateTaskStatus }}>
      {children}
    </TaskContext.Provider>
  );
};

export default TaskContext;
