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
    { id: 'createTask', label: 'Create Task', icon: <PlusSquare size={16} /> },
    { id: 'addEmployee', label: 'Add Employee', icon: <UserPlus size={16} /> },
    { id: 'currentEmployees', label: 'Employees', icon: <Users size={16} /> },
    { id: 'allTasks', label: 'All Tasks', icon: <LayoutList size={16} /> },
    {
      id: 'resetRequests',
      label: 'Reset Requests',
      icon: <KeyRound size={16} />,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : null,
    },
  ];

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    refreshPendingCount();
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100dvh-2rem)] md:h-[calc(100dvh-2rem)] w-full bg-[#f8f5f5] text-[#261d1f] overflow-hidden">
      <Sidebar navItems={navItems} activeTab={activeTab} onSelectTab={handleSelectTab} />

      <div className="flex-1 min-w-0 flex flex-col md:h-full overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'createTask' && <CreateTask onAddEmployee={() => handleSelectTab('addEmployee')} />}
            {activeTab === 'addEmployee' && <CreateEmployee />}
            {activeTab === 'currentEmployees' && <CurrentEmployees />}
            {activeTab === 'allTasks' && <AllTask />}
            {activeTab === 'resetRequests' && (
              <ResetRequests onRequestsChange={refreshPendingCount} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
