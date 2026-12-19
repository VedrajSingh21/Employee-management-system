import React, { useState, useEffect, useCallback } from 'react';
import Header from '../Layout/Header';
import Sidebar from '../Layout/Sidebar';
import CreateTask from '../Admin/CreateTask';
import AllTask from '../Admin/AllTask';
import CreateEmployee from '../Admin/CreateEmployee';
import CurrentEmployees from '../Admin/CurrentEmployees';
import ResetRequests from '../Admin/ResetRequests';
import { storage } from '../../utils/storage';
import { PlusSquare, UserPlus, Users, LayoutList, KeyRound } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('createTask');
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const refreshPendingCount = useCallback(() => {
    const count = storage.getResetRequests().filter((req) => req.status === 'pending').length;
    setPendingRequestsCount(count);
  }, []);

  useEffect(() => {
    refreshPendingCount();
    const interval = setInterval(refreshPendingCount, 5000);
    return () => clearInterval(interval);
  }, [refreshPendingCount]);

  const navItems = [
    { id: 'createTask', label: 'Create Task', icon: <PlusSquare size={18} /> },
    { id: 'addEmployee', label: 'Add Employee', icon: <UserPlus size={18} /> },
    { id: 'currentEmployees', label: 'Employees', icon: <Users size={18} /> },
    { id: 'allTasks', label: 'All Tasks', icon: <LayoutList size={18} /> },
    {
      id: 'resetRequests',
      label: 'Reset Requests',
      icon: <KeyRound size={18} />,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : null,
    },
  ];

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    refreshPendingCount();
  };

  return (
    <div className="flex h-screen w-full bg-[#050505] text-slate-300 font-sans overflow-hidden relative">
      <Sidebar navItems={navItems} activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="flex-1 flex flex-col h-full overflow-hidden z-10">
        <div className="px-8 lg:px-12 pt-8 pb-2 shrink-0">
          <Header />
        </div>

        <div className="flex-1 overflow-y-auto px-8 lg:px-12 pb-12">
          <div className="max-w-6xl mx-auto animate-fade-in-up">
            {activeTab === 'createTask' && <CreateTask />}
            {activeTab === 'addEmployee' && <CreateEmployee />}
            {activeTab === 'currentEmployees' && <CurrentEmployees />}
            {activeTab === 'allTasks' && <AllTask />}
            {activeTab === 'resetRequests' && <ResetRequests onRequestsChange={refreshPendingCount} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
