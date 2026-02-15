import React, { useState, useEffect } from 'react';
import { Menu, Sun, Moon } from 'lucide-react';
import Sidebar from './components/Sidebar';
import SettingsPanel from './components/SettingsPanel';
import AIBrainPanel from './components/AIBrainPanel';
import Simulator from './components/Simulator';
import LogsPanel from './components/LogsPanel';
import ContactManager from './components/ContactManager';
import Dashboard from './components/Dashboard';
import { AppConfig, MessageLog, ContactProfile } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Config state
  const [config, setConfig] = useState<AppConfig>(() => {
    const saved = localStorage.getItem('bot_config');
    return saved
      ? JSON.parse(saved)
      : {
          isActive: true,
          systemPrompt: `You are the personal WhatsApp persona of the user.
You are not an AI. You behave like a real Indian person chatting on WhatsApp.`,
          globalMode: 'normal',
          batchingDelay: 5000,
          aiProvider: 'gemini',
          aiModel: 'gemini-2.0-flash-exp', // Default model
          groqApiKey: '',
          geminiApiKey: '', // Default empty (uses env)
          
          // New Defaults
          enableMemory: true,
          loopProtection: true,
          enableGroupReplies: false,
          speedMode: 'normal',

          nativeSettings: {
              backgroundService: true,
              batteryOptimizationDisabled: true,
              notificationListener: true,
              screenOffMode: true
          },
          requireApproval: false,
          urgentKeywords: ['?', 'asap', 'urgent', 'kahan', 'kab', 'fast', 'call'],
          nightMode: { enabled: false, startHour: 23, endHour: 7, sleepMessage: "Sone ja raha hu, kal baat karte hain" },
          defaultReplyLength: 'medium'
        };
  });

  // Contacts State
  const [contacts, setContacts] = useState<ContactProfile[]>(() => {
    const saved = localStorage.getItem('bot_contacts');
    return saved ? JSON.parse(saved) : [
        {
            id: 'c1', name: 'Mom', relationship: 'Mother', tone: 'Respectful', pronouns: 'She/Her',
            customInstructions: 'Speak in pure Hindi or very respectful English. Always say "Ji".', 
            learningExamples: [], memorySummary: '', isVip: false
        },
        {
            id: 'c2', name: 'Rahul (BFF)', relationship: 'Best Friend', tone: 'Casual', pronouns: 'He/Him',
            customInstructions: 'Use slang like "yaar", "bhai". Be funny. Use emojis.', 
            learningExamples: [], memorySummary: '', isVip: true
        }
    ];
  });

  // Logs state
  const [logs, setLogs] = useState<MessageLog[]>(() => {
    const saved = localStorage.getItem('bot_logs');
    return saved ? JSON.parse(saved) : [];
  });

  // Theme Effect
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Persist State
  useEffect(() => { localStorage.setItem('bot_config', JSON.stringify(config)); }, [config]);
  useEffect(() => { localStorage.setItem('bot_contacts', JSON.stringify(contacts)); }, [contacts]);
  useEffect(() => { localStorage.setItem('bot_logs', JSON.stringify(logs)); }, [logs]);

  const addLog = (log: MessageLog) => {
    setLogs(prev => [...prev, log]);
  };

  const clearLogs = () => {
    if (confirm('Are you sure you want to clear all logs?')) {
      setLogs([]);
    }
  };

  const handleImproveReply = (log: MessageLog, newReply: string) => {
    setLogs(prev => prev.map(l => l.id === log.id ? { ...l, reply: newReply } : l));
    if (log.contactId) {
        setContacts(prev => prev.map(c => {
            if (c.id === log.contactId) {
                const newExample = { input: log.message, output: newReply };
                return { ...c, learningExamples: [...c.learningExamples, newExample] };
            }
            return c;
        }));
        alert(`Improved & Learned! Added to ${contacts.find(c => c.id === log.contactId)?.name}'s training data.`);
    }
  };

  const handleUpdateContact = (updatedContact: ContactProfile) => {
      setContacts(prev => prev.map(c => c.id === updatedContact.id ? updatedContact : c));
  };

  const toggleSystemActive = () => {
      setConfig(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard config={config} logs={logs} contacts={contacts} onToggleActive={toggleSystemActive} />;
      case 'simulator':
        return (
          <div className="space-y-6">
             <div className="bg-white dark:bg-gray-900/50 backdrop-blur-md border border-gray-200 dark:border-white/5 p-5 rounded-2xl flex justify-between items-center shadow-sm dark:shadow-none">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Simulator Hub</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Test drive your AI persona in a sandbox environment.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-xs font-bold px-3 py-1 bg-indigo-50 dark:bg-white/5 border border-indigo-100 dark:border-white/10 rounded-full text-indigo-600 dark:text-indigo-400 tracking-wide uppercase">
                        {config.aiProvider}
                    </div>
                </div>
             </div>
             <Simulator config={config} contacts={contacts} onLogAdd={addLog} onUpdateContact={handleUpdateContact} logs={logs} />
          </div>
        );
      case 'contacts':
        return <ContactManager contacts={contacts} onContactsChange={setContacts} />;
      case 'logs':
        return <LogsPanel logs={logs} onClear={clearLogs} onImproveReply={handleImproveReply} />;
      case 'ai-brain':
        return <AIBrainPanel config={config} onConfigChange={setConfig} />;
      case 'settings':
        return <SettingsPanel config={config} onConfigChange={setConfig} />;
      default:
        return <Dashboard config={config} logs={logs} contacts={contacts} onToggleActive={toggleSystemActive} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#030712] text-gray-900 dark:text-gray-200 font-sans transition-colors duration-300">
      
      {/* Background Mesh (Dark Mode Only) */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0 hidden dark:block">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px]" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-900/10 rounded-full blur-[120px]" />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-white/5 sticky top-0 z-40">
        <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-700 dark:text-white">
                <Menu className="w-6 h-6" />
            </button>
            <h1 className="font-bold text-lg text-gray-900 dark:text-white"><span className="text-indigo-600 dark:text-indigo-400">AutoReply</span> AI</h1>
        </div>
        <button 
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} 
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-600 dark:text-yellow-400"
        >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5 text-indigo-600" />}
        </button>
      </div>

      <Sidebar 
        activeTab={activeTab} 
        onTabChange={(tab) => { setActiveTab(tab); setIsMobileMenuOpen(false); }} 
        config={config} 
        onToggleActive={toggleSystemActive} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      <main className="flex-1 lg:ml-72 p-4 lg:p-8 overflow-y-auto min-h-[calc(100vh-64px)] lg:min-h-screen relative z-10 scroll-smooth">
        <div className="max-w-6xl mx-auto pb-20 animate-in fade-in duration-500">
            {/* Desktop Theme Toggle */}
            <div className="hidden lg:flex justify-end mb-4">
                <button 
                onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} 
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-white/10 text-xs font-bold hover:scale-105 transition-transform text-gray-700 dark:text-gray-300"
                >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-orange-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
            </div>
            {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;