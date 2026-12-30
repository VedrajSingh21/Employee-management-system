import React from 'react';

const Sidebar = ({ navItems, activeTab, onSelectTab }) => {
  return (
    <aside className="w-full md:w-56 bg-[#6e1720] text-white flex flex-col md:h-full shrink-0">
      <div className="h-10 md:h-14 px-5 border-b border-white/15 flex items-center">
        <span className="text-sm font-semibold tracking-tight text-white">
          EMS Workspace
        </span>
      </div>

      <nav aria-label="Manager tools" className="flex-1 py-2 md:py-4 px-3 grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-col gap-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-white text-[#6e1720] shadow-xs'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge ? (
                <span
                  className={`font-semibold text-[11px] px-1.5 py-0.2 rounded ${
                    isActive
                      ? 'bg-[#6e1720] text-white'
                      : 'bg-white text-[#6e1720]'
                  }`}
                >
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
