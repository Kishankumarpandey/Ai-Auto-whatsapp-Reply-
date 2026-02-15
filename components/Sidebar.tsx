import React from 'react';
import { LayoutDashboard, Smartphone, FileText, Settings, Bot, Users, Power, PowerOff, Brain, X } from 'lucide-react';
import { AppConfig } from '../types';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  config: AppConfig;
  onToggleActive: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, config, onToggleActive, isOpen, onClose }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ai-brain', label: 'Neural Brain', icon: Brain },
    { id: 'simulator', label: 'Simulator', icon: Smartphone },
    { id: 'contacts', label: 'Personas', icon: Users },
    { id: 'logs', label: 'Data Logs', icon: FileText },
    { id: 'settings', label: 'System', icon: Settings },
  ];

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen p-4
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
  `;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
        />
      )}

      <div className={sidebarClasses}>
        <div className="w-full h-full bg-white dark:bg-gray-900/40 dark:backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl flex flex-col shadow-2xl dark:shadow-none">
          
          {/* Header */}
          <div className="p-6 pb-2 relative">
            <button onClick={onClose} className="absolute top-4 right-4 p-2 lg:hidden text-gray-500">
                <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-6">
              <div className="relative">
                  <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-40 rounded-full hidden dark:block"></div>
                  <div className={`relative p-2.5 rounded-xl text-white bg-gradient-to-br ${config.isActive ? 'from-indigo-600 to-violet-600' : 'from-gray-700 to-gray-800'}`}>
                    <Bot className="w-6 h-6" />
                  </div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">AutoReply <span className="text-indigo-600 dark:text-indigo-400">AI</span></h1>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Neural Engine v2.0</p>
              </div>
            </div>
            
            <div className="h-px w-full bg-gray-100 dark:bg-white/10 mb-4"></div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`group relative w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-indigo-700 dark:text-white bg-indigo-50 dark:bg-transparent'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                      <div className="hidden dark:block absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-violet-600/10 rounded-xl border border-white/5 shadow-[0_0_15px_-3px_rgba(99,102,241,0.2)]"></div>
                  )}
                  <item.icon className={`w-5 h-5 relative z-10 transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
                  <span className="relative z-10">{item.label}</span>
                  {isActive && <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></div>}
                </button>
              );
            })}
          </nav>

          {/* Active Toggle Footer */}
          <div className="p-4">
            <button 
                onClick={onToggleActive}
                className={`group w-full relative overflow-hidden rounded-2xl p-px transition-all duration-300 ${config.isActive ? 'shadow-lg shadow-emerald-500/20 dark:shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)]' : 'shadow-none'}`}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${config.isActive ? 'from-emerald-500 to-teal-500' : 'from-red-500 to-red-600'} opacity-100 dark:opacity-100 opacity-90`}></div>
              
              <div className="relative bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center justify-between border border-gray-100 dark:border-white/5 group-hover:bg-white/70 dark:group-hover:bg-gray-900/70 transition-colors">
                  <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${config.isActive ? 'bg-emerald-500 dark:bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
                      <span className={`text-xs font-bold uppercase tracking-wide ${config.isActive ? 'text-emerald-700 dark:text-emerald-100' : 'text-red-700 dark:text-red-200'}`}>
                      {config.isActive ? 'Online' : 'Offline'}
                      </span>
                  </div>
                  {config.isActive ? <Power className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <PowerOff className="w-4 h-4 text-red-600 dark:text-red-400" />}
              </div>
            </button>
          </div>
          
        </div>
      </div>
    </>
  );
};

export default Sidebar;