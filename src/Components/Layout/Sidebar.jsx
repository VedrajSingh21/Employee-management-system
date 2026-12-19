import React from 'react';

const Sidebar = ({ navItems, activeTab, onSelectTab }) => {
  return (
    <aside className="w-64 glass border-r border-zinc-800/50 flex flex-col h-full shrink-0 z-10">
      <div className="p-7 border-b border-zinc-800/50">
        <h1 className="text-xl font-bold text-white tracking-wide flex items-center gap-1.5">
          EMS <span className="text-blue-500">Portal</span>
        </h1>
        <p className="text-xs text-zinc-500 mt-1">Admin Dashboard</p>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-2 px-4">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left group cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600/15 to-transparent text-blue-400 border border-blue-500/20 shadow-[inset_3px_0_0_0_rgba(59,130,246,1)]'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-blue-400' : 'group-hover:text-blue-400 transition-colors'}>
                  {item.icon}
                </span>
                {item.label}
              </div>
              {item.badge ? (
                <span className="bg-amber-500 text-black font-bold text-[11px] px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-5 border-t border-zinc-800/50">
        <div className="bg-[#0a0a0a] rounded-lg p-3 flex items-center justify-center gap-2 border border-zinc-800/80">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <p className="text-xs text-zinc-400 font-medium">Workspace Active</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
