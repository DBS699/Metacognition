import { GamificationState, ViewState } from '../types';
import { LayoutGrid, Calendar, BarChart2, Inbox, Settings, History } from 'lucide-react';
import { Simulacrum } from './Simulacrum';

interface LayoutProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  children: React.ReactNode;
  gamification: GamificationState;
  onUpdateAvatar?: (originalUrl: string) => void;
  onSetAvatarGenerating?: (isGenerating: boolean) => void;
  apiKey?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  currentView,
  onNavigate,
  children,
  gamification,
  onUpdateAvatar,
  onSetAvatarGenerating,
  apiKey
}) => {
  const navItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'weekly', label: 'Planning', icon: <LayoutGrid size={20} /> },
    { id: 'yesterday', label: 'Yesterday', icon: <History size={20} /> },
    { id: 'daily', label: 'Today', icon: <Calendar size={20} /> },
    { id: 'review', label: 'Review', icon: <BarChart2 size={20} /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox size={20} /> },
  ];

  return (
    <div className="min-h-screen flex bg-system-gray text-ink font-sans selection:bg-accent/20">
      {/* Sidebar - Glass Effect */}
      <aside className="w-20 lg:w-72 flex-shrink-0 sticky top-0 h-screen overflow-y-auto flex flex-col py-6 lg:py-8 pl-4 lg:pl-6 transition-all duration-500 z-10">
        <div className="mb-8 px-2 flex justify-center lg:justify-start">
          <div className="h-10 w-10 bg-ink rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-ink/20">M</div>
          <span className="ml-3 font-semibold text-xl hidden lg:block tracking-tight self-center">Metacognition</span>
        </div>

        {/* The Simulacrum */}
        <div className="pr-4 lg:pr-6 hidden lg:block mb-6">
          <Simulacrum
            gamification={gamification}
            onUpdateAvatar={onUpdateAvatar}
            onSetAvatarGenerating={onSetAvatarGenerating}
            apiKey={apiKey}
          />
        </div>

        <nav className="flex-1 space-y-1 pr-4 lg:pr-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-center lg:justify-start space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 group ${currentView === item.id
                ? 'bg-white shadow-soft text-ink font-medium scale-[1.02]'
                : 'text-subtle hover:bg-white/40 hover:text-ink'
                }`}
            >
              <span className={`transition-colors duration-300 ${currentView === item.id ? 'text-accent' : 'text-subtle group-hover:text-ink'}`}>
                {item.icon}
              </span>
              <span className="hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pr-4 lg:pr-6">
          <button
            onClick={() => onNavigate('settings')}
            className={`w-full flex items-center justify-center lg:justify-start space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 group ${currentView === 'settings'
              ? 'bg-white shadow-soft text-ink font-medium scale-[1.02]'
              : 'text-subtle hover:bg-white/40 hover:text-ink'
              }`}
          >
            <span className={`transition-colors duration-300 ${currentView === 'settings' ? 'text-accent' : 'text-subtle group-hover:text-ink'}`}>
              <Settings size={20} />
            </span>
            <span className="hidden lg:block">Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen p-4 lg:p-8 relative">
        <div className="max-w-5xl mx-auto h-full pb-20 pt-2">
          {children}
        </div>
      </main>
    </div>
  );
};