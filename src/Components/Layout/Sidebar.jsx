import React from 'react';

const Sidebar = ({ navItems, activeTab, onSelectTab }) => {
  return (
    <aside className="w-56 bg-[#0c0c0e] border-r border-zinc-800 flex flex-col h-full shrink-0">
      <div className="h-14 px-5 border-b border-zinc-800 flex items-center">
        <span className="text-sm font-semibold text-zinc-100 tracking-tight">
          EMS Workspace
        </span>
      </div>

      <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge ? (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold text-[11px] px-1.5 py-0.2 rounded">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
