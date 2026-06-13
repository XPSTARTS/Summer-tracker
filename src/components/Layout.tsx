import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ListTodo, 
  Dumbbell, 
  BarChart3, 
  BookOpen, 
  Sun, 
  Moon, 
  ChevronLeft,
  ChevronRight,
  Flame
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';

interface SidebarItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
  active: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ to, icon, label, collapsed, active }) => {
  return (
    <Link
      to={to}
      className={`flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
        active 
          ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 font-medium' 
          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100'
      }`}
    >
      <div className={`transition-transform duration-200 group-hover:scale-105`}>
        {icon}
      </div>
      
      {!collapsed && (
        <span className="text-sm font-medium tracking-wide animate-fade-in">
          {label}
        </span>
      )}

      {collapsed && (
        <div className="absolute left-full ml-3 px-2 py-1 rounded bg-zinc-900 text-zinc-100 text-xs font-semibold opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 whitespace-nowrap z-50 shadow-md">
          {label}
        </div>
      )}
    </Link>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, dispatch } = useTracker();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/activities', icon: <ListTodo size={20} />, label: 'Activities' },
    { to: '/fitness', icon: <Dumbbell size={20} />, label: 'Fitness & Grooming' },
    { to: '/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
    { to: '/journal', icon: <BookOpen size={20} />, label: 'Journal' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 selection:bg-emerald-500/20">
      {/* Desktop Sidebar */}
      <aside 
        className={`hidden md:flex flex-col border-r border-zinc-200 dark:border-zinc-900 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md transition-all duration-300 relative ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Logo/Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-900">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/20">
              <Flame size={20} className="animate-pulse" />
            </div>
            {!collapsed && (
              <span className="font-heading font-extrabold text-xl bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400 bg-clip-text text-transparent tracking-tight whitespace-nowrap">
                SUMMER GROW
              </span>
            )}
          </div>
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="absolute top-7 -right-3 p-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 shadow-sm cursor-pointer z-10"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-2 overflow-y-auto">
          {navItems.map((item) => (
            <SidebarItem
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              collapsed={collapsed}
              active={currentPath === item.to}
            />
          ))}
        </nav>

        {/* Sidebar Footer (Theme Toggle) */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-900">
          <button
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            {state.theme === 'dark' ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-600" />}
            {!collapsed && (
              <span className="text-sm font-medium">
                {state.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden h-16 flex items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-900 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Flame size={20} className="text-emerald-500" />
          <span className="font-heading font-extrabold text-lg bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400 bg-clip-text text-transparent tracking-tight">
            SUMMER GROW
          </span>
        </div>
        
        <button
          onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
          className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
        >
          {state.theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-500" />}
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-0 overflow-y-auto pb-24 md:pb-6 relative z-10">
        <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-8 animate-fade-in">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-zinc-950/95 border-t border-zinc-200 dark:border-zinc-900 backdrop-blur-md flex items-center justify-around px-2 pb-safe z-40 shadow-lg">
        {navItems.map((item) => {
          const active = currentPath === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-150 ${
                active 
                  ? 'text-emerald-500 dark:text-emerald-400' 
                  : 'text-zinc-500 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              {item.icon}
              <span className="text-[10px] mt-1 font-medium tracking-tight truncate max-w-full">
                {item.label.split(' ')[0]}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
