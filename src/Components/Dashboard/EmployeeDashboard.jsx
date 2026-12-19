import React from 'react';
import Header from '../Layout/Header';
import TasklistNumber from '../Tasklist/TasklistNumber';
import Tasklist from '../Tasklist/Tasklist';

const EmployeeDashboard = () => {
  return (
    <div className="min-h-screen bg-[#f8f5f5] text-[#261d1f] flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-[#261d1f]">My Tasks</h1>
          <p className="text-sm text-[#6b5b5e] mt-1">
            Review assigned tasks and update your progress.
          </p>
        </div>
        <TasklistNumber />
        <Tasklist />
      </main>
    </div>
  );
};

export default EmployeeDashboard;
