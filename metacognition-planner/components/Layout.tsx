import React from 'react';
import { ViewState } from '../types';
import { LayoutGrid, Calendar, BarChart2, Inbox, Settings, History } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children }) => {
  const navItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'weekly', label: 'Planning', icon: <LayoutGrid size={20} /> },
    { id: 'yesterday', label: 'Yesterday', icon: <History size={20} /> },
    { id: 'daily', label: 'Today', icon: <Calendar size={20} /> },
    { id: 'review', label: 'Review', icon: <BarChart2 size={20} /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox size={20} /> },
  ];

  return (
    <div className="min-h-screen flex bg-[#f5f5f4] text-stone-800 font-sans">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 flex-shrink-0 bg-white border-r border-stone-200 flex flex-col items-center lg:items-stretch py-8 transition-all duration-300">
        <div className="mb-12 px-4 flex justify-center lg:justify-start">
            <div className="h-8 w-8 bg-stone-800 rounded-lg flex items-center justify-center text-white font-bold text-lg">M</div>
            <span className="ml-3 font-semibold text-lg hidden lg:block tracking-tight">Metacognition</span>
        </div>

        <nav className="flex-1 space-y-2 px-2 lg:px-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-center lg:justify-start space-x-3 px-3 py-3 rounded-xl transition-colors duration-200 ${
                currentView === item.id
                  ? 'bg-stone-100 text-stone-900 font-medium'
                  : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
              }`}
            >
              <span className={currentView === item.id ? 'text-stone-800' : 'text-stone-400'}>{item.icon}</span>
              <span className="hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="px-4 mt-auto">
            <button className="w-full flex items-center justify-center lg:justify-start space-x-3 px-3 py-3 text-stone-400 hover:text-stone-600">
                <Settings size={20} />
                <span className="hidden lg:block">Settings</span>
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen p-4 lg:p-8">
        <div className="max-w-6xl mx-auto h-full">
            {children}
        </div>
      </main>
    </div>
  );
};