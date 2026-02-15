import React from 'react';
import { Activity, MessageSquare, Users, Shield, Battery, Smartphone, Cpu, BarChart3, Wifi } from 'lucide-react';
import { AppConfig, MessageLog, ContactProfile } from '../types';

interface DashboardProps {
  config: AppConfig;
  logs: MessageLog[];
  contacts: ContactProfile[];
  onToggleActive: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ config, logs, contacts, onToggleActive }) => {
  const errorCount = logs.filter(l => l.status === 'failed').length;
  const replyCount = logs.filter(l => l.status === 'sent').length;
  const vipCount = contacts.filter(c => c.isVip).length;

  return (
    <div className="space-y-6">
      
      {/* 1. HERO SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Status Card */}
          <div className="lg:col-span-2 relative overflow-hidden rounded-3xl border border-gray-200 dark:border-white/10 group shadow-lg dark:shadow-none bg-white dark:bg-gray-900">
              <div className={`absolute inset-0 bg-gradient-to-br transition-all duration-700 opacity-10 dark:opacity-100 ${config.isActive ? 'from-indigo-50 via-white to-white dark:from-indigo-900/80 dark:via-gray-900 dark:to-gray-900' : 'from-red-50 via-white to-white dark:from-red-900/40 dark:via-gray-900 dark:to-gray-900'}`}></div>
              {/* Animated Mesh (Dark Mode Only) */}
              {config.isActive && <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px] animate-pulse-slow hidden dark:block"></div>}

              <div className="relative p-8 z-10 h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                      <div>
                          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">System Status</h2>
                          <p className="text-gray-500 dark:text-gray-400 max-w-md">Your autonomous agent is currently <span className={config.isActive ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold'}>{config.isActive ? 'monitoring 24/7' : 'sleeping'}</span>. Incoming messages will be processed via {config.aiProvider} Engine.</p>
                      </div>
                      <div className={`p-3 rounded-2xl border border-gray-100 dark:border-white/10 backdrop-blur-md ${config.isActive ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                          <Activity className="w-8 h-8" />
                      </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button 
                        onClick={onToggleActive}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md hover:scale-105 active:scale-95 ${
                            config.isActive 
                            ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100' 
                            : 'bg-red-600 text-white hover:bg-red-500'
                        }`}
                      >
                          {config.isActive ? 'Deactivate System' : 'Activate System'}
                      </button>
                      <div className="flex -space-x-2">
                          {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-900 flex items-center justify-center text-[10px] text-gray-600 dark:text-gray-400">AI</div>)}
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-500 font-medium">+ Active Threads</span>
                  </div>
              </div>
          </div>

          {/* Configuration Glance */}
          <div className="bg-white dark:bg-gray-900/50 dark:backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden shadow-sm dark:shadow-none hover:border-indigo-100 dark:hover:border-white/10 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-[50px] hidden dark:block"></div>
              
              <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      <span>Brain Config</span>
                  </h3>
                  <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Provider</span>
                          <span className="text-xs font-bold text-gray-900 dark:text-white bg-indigo-100 dark:bg-indigo-500/20 px-2 py-1 rounded border border-indigo-200 dark:border-indigo-500/30 uppercase tracking-wider">{config.aiProvider}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Night Mode</span>
                          <span className={`text-xs font-bold px-2 py-1 rounded border ${config.nightMode.enabled ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30' : 'bg-gray-200 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border-gray-300 dark:border-gray-600/30'}`}>
                              {config.nightMode.enabled ? 'ON' : 'OFF'}
                          </span>
                      </div>
                       <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Response Delay</span>
                          <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">{config.batchingDelay/1000}s</span>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* 2. BENTO GRID STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={MessageSquare} label="Processed" value={replyCount} color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-50 dark:bg-emerald-500/10" border="border-emerald-100 dark:border-emerald-500/20" />
          <StatCard icon={Users} label="Personas" value={contacts.length} sub={`(${vipCount} VIP)`} color="text-blue-600 dark:text-blue-400" bg="bg-blue-50 dark:bg-blue-500/10" border="border-blue-100 dark:border-blue-500/20" />
          <StatCard icon={Shield} label="Failures" value={errorCount} color="text-red-600 dark:text-red-400" bg="bg-red-50 dark:bg-red-500/10" border="border-red-100 dark:border-red-500/20" />
          <StatCard icon={BarChart3} label="Efficiency" value="98%" color="text-purple-600 dark:text-purple-400" bg="bg-purple-50 dark:bg-purple-500/10" border="border-purple-100 dark:border-purple-500/20" />
      </div>

      {/* 3. DEVICE HEALTH */}
      <div className="bg-white dark:bg-gray-900/50 dark:backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-8 shadow-sm dark:shadow-none">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              <span>Device Health & Permissions</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <HealthItem 
                icon={Wifi} 
                label="Connectivity" 
                status="Stable" 
                active={true}
                color="text-emerald-600 dark:text-emerald-400"
              />
              <HealthItem 
                icon={Battery} 
                label="Battery Optimization" 
                status={config.nativeSettings.batteryOptimizationDisabled ? 'Bypassed' : 'Restricted'} 
                active={config.nativeSettings.batteryOptimizationDisabled}
                color="text-yellow-600 dark:text-yellow-400"
              />
              <HealthItem 
                icon={Shield} 
                label="Notification Access" 
                status={config.nativeSettings.notificationListener ? 'Granted' : 'Revoked'} 
                active={config.nativeSettings.notificationListener}
                color="text-indigo-600 dark:text-indigo-400"
              />
          </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, sub, color, bg, border }: any) => (
    <div className={`p-6 rounded-3xl border ${border} ${bg} backdrop-blur-sm hover:scale-[1.02] transition-transform shadow-sm dark:shadow-none`}>
        <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg bg-white dark:bg-gray-900/50 ${color}`}>
                <Icon className="w-5 h-5" />
            </div>
        </div>
        <div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{value}</div>
            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                {label} {sub && <span className="opacity-50 lowercase">{sub}</span>}
            </div>
        </div>
    </div>
);

const HealthItem = ({ icon: Icon, label, status, active, color }: any) => (
    <div className="flex items-center space-x-4 p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
        <div className={`p-3 rounded-xl bg-white dark:bg-gray-900 ${active ? color : 'text-gray-400 dark:text-gray-500'}`}>
            <Icon className="w-6 h-6" />
        </div>
        <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">{label}</div>
            <div className={`text-sm font-semibold ${active ? 'text-gray-900 dark:text-white' : 'text-red-500 dark:text-red-400'}`}>{status}</div>
        </div>
        <div className={`ml-auto w-2 h-2 rounded-full ${active ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-red-500'}`}></div>
    </div>
);

export default Dashboard;