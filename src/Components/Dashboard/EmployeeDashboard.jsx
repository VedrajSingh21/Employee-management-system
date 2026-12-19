import React from 'react';
import Header from '../Layout/Header';
import TasklistNumber from '../Tasklist/TasklistNumber';
import Tasklist from '../Tasklist/Tasklist';

const EmployeeDashboard = () => {
  return (
    <div className="p-6 md:p-10 bg-[#050505] min-h-screen text-slate-300 font-sans relative overflow-x-hidden">
      <div className="max-w-7xl mx-auto relative z-10 animate-fade-in-up">
        <Header />
        <TasklistNumber />
        <Tasklist />
      </div>
    </div>
  );
};

export default EmployeeDashboard;
