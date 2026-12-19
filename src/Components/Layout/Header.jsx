import React from 'react';
import { useAuth } from '../../Context/AuthContext';
import { LogOut } from 'lucide-react';

const Header = () => {
  const { user, role, logout } = useAuth();
  const displayName = user?.user_metadata?.full_name || user?.email || 'User';

  return (
    <header className="h-14 border-b border-zinc-800 bg-[#09090b] px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-semibold text-zinc-200">
          {displayName[0]?.toUpperCase() || 'U'}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-zinc-100">{displayName}</span>
          <span className="text-xs px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/60 capitalize">
            {role || 'user'}
          </span>
        </div>
      </div>

      <button
        onClick={logout}
        className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 px-3 py-1.5 rounded-md border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 transition-colors cursor-pointer"
      >
        <LogOut size={14} />
        Log out
      </button>
    </header>
  );
};

export default Header;
