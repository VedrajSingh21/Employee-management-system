import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

    setTasks(formattedLocalTasks);
    setLoading(false);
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

    return saveLocalTask();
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

    return { error: { message: 'Task not found.' } };
  };

  return (
    <TaskContext.Provider value={{ tasks, loading, fetchTasks, createTask, updateTaskStatus }}>
      {children}
    </TaskContext.Provider>
  );
};

export default TaskContext;
