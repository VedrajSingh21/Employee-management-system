import React from 'react';
import { useAuth } from '../../Context/AuthContext';
import { LogOut } from 'lucide-react';

const Header = () => {
  const { user, role, logout } = useAuth();
  const displayName = user?.user_metadata?.full_name || user?.email || 'User';

  return (
    <header className="h-14 border-b border-[#e6dcde] bg-white px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[#7a1c24] flex items-center justify-center text-xs font-semibold text-white">
          {displayName[0]?.toUpperCase() || 'U'}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#261d1f]">{displayName}</span>
          <span className="text-xs px-2 py-0.5 rounded bg-[#fdf2f4] text-[#7a1c24] border border-[#f2d3d8] font-medium capitalize">
            {role || 'user'}
          </span>
        </div>
      </div>

      <button
        onClick={logout}
        className="flex items-center gap-1.5 text-xs font-medium text-[#6b5b5e] hover:text-[#7a1c24] px-3 py-1.5 rounded-md border border-[#e6dcde] hover:border-[#7a1c24]/40 hover:bg-[#fdf2f4] transition-colors cursor-pointer"
      >
        <LogOut size={14} />
        Log out
      </button>
    </header>
  );
};

export default Header;
