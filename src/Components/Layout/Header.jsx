import React from 'react';
import { useAuth } from '../../Context/AuthContext';
import { LogOut, UserCircle2 } from 'lucide-react';

const Header = () => {
  const { user, role, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="mb-8 flex items-center justify-between glass p-5 rounded-2xl">
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.25)]">
          <UserCircle2 size={22} className="text-white" />
        </div>
        <div>
          <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
            {role === 'admin' ? 'Administrator' : 'Employee'}
          </p>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {user?.user_metadata?.full_name || user?.email || 'User'}
          </h2>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center gap-2 bg-[#121214] hover:bg-rose-500/10 text-zinc-300 hover:text-rose-400 font-medium py-2.5 px-5 rounded-xl transition-all duration-200 border border-zinc-800 hover:border-rose-500/30 text-sm cursor-pointer"
      >
        <LogOut size={16} />
        Log Out
      </button>
    </header>
  );
};

export default Header;
