import React, { useEffect, useState } from 'react';
import { AlignLeft, Moon, Clock, AlertTriangle, Brain, Key, CheckCircle, XCircle, Loader2, Sparkles, Zap, Users, Repeat } from 'lucide-react';
import { AppConfig, ReplyLength } from '../types';
import { detectProvider, getBestModel, validateApiKey } from '../utils/smartAI';

interface AIBrainPanelProps {
  config: AppConfig;
  onConfigChange: (newConfig: AppConfig) => void;
}

const AIBrainPanel: React.FC<AIBrainPanelProps> = ({ config, onConfigChange }) => {
  const [keyInput, setKeyInput] = useState('');
  const [validation, setValidation] = useState<'idle' | 'validating' | 'valid' | 'invalid' | 'unknown_format'>('idle');

  useEffect(() => {
    if (config.aiProvider === 'groq' && config.groqApiKey) {
        setKeyInput(config.groqApiKey);
        setValidation('valid');
    } else if (config.aiProvider === 'gemini' && config.geminiApiKey) {
        setKeyInput(config.geminiApiKey);
        setValidation('valid');
    } else {
        setKeyInput('');
        setValidation('idle');
    }
  }, [config.aiProvider, config.groqApiKey, config.geminiApiKey]); 

  const handleChange = (field: keyof AppConfig, value: any) => onConfigChange({ ...config, [field]: value });
  const handleUpdateConfig = (updates: Partial<AppConfig>) => onConfigChange({ ...config, ...updates });

  const handleKeyChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const key = e.target.value;
    setKeyInput(key);
    setValidation('idle');

    if (!key.trim()) {
        handleUpdateConfig({ aiProvider: 'gemini', geminiApiKey: '', groqApiKey: '', aiModel: getBestModel('gemini') });
        return;
    }
    const detected = detectProvider(key);
    if (detected !== 'unknown') {
        handleUpdateConfig({ aiProvider: detected, geminiApiKey: detected === 'gemini' ? key : '', groqApiKey: detected === 'groq' ? key : '', aiModel: getBestModel(detected) });
        setValidation('validating');
        const isValid = await validateApiKey(key, detected);
        setValidation(isValid ? 'valid' : 'invalid');
    } else {
        setValidation('unknown_format');
    }
  };

  const handleNightModeChange = (field: keyof AppConfig['nightMode'], value: any) => onConfigChange({ ...config, nightMode: { ...config.nightMode, [field]: value } });

  return (
    <div className="bg-white dark:bg-[#0b101a] rounded-3xl shadow-sm dark:shadow-2xl border border-gray-200 dark:border-white/5 flex flex-col h-auto lg:h-[700px] overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-gray-900/50 backdrop-blur-md">
         <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/20">
                <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Cortex Configuration</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage Intelligence, Synapses (API), and Behavior.</p>
            </div>
         </div>
      </div>

      <div className="p-6 lg:p-8 flex-1 space-y-8 overflow-y-visible lg:overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
        
        {/* 1. SMART API ENGINE */}
        <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-indigo-600 dark:text-indigo-400" /> Neural Link (API Key)
            </h3>
            
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur hidden dark:block"></div>
                <div className="relative bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-none">
                    <div className="relative">
                        <Key className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 dark:text-gray-500" />
                        <input 
                            type="text" 
                            value={keyInput}
                            onChange={handleKeyChange}
                            className={`w-full pl-12 pr-12 py-3.5 bg-white dark:bg-gray-950 border rounded-xl text-sm font-mono shadow-sm dark:shadow-inner transition-all outline-none focus:ring-2 ${
                                validation === 'valid' ? 'border-emerald-500/50 focus:border-emerald-500 focus:ring-emerald-500/20 text-emerald-700 dark:text-emerald-300' :
                                validation === 'invalid' ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20 text-red-700 dark:text-red-300' :
                                'border-gray-200 dark:border-gray-700 focus:border-indigo-500 focus:ring-indigo-500/20 text-gray-900 dark:text-white'
                            }`}
                            placeholder="Paste your API key here (Gemini or Groq)..."
                        />
                        <div className="absolute right-4 top-3.5">
                            {validation === 'validating' && <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />}
                            {validation === 'valid' && <CheckCircle className="w-5 h-5 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />}
                            {(validation === 'invalid' || validation === 'unknown_format') && <XCircle className="w-5 h-5 text-red-500" />}
                        </div>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between text-xs">
                         <div className="flex items-center space-x-2">
                             {keyInput === '' ? <span className="text-gray-500 italic">Using System Default (Gemini)</span> : 
                              validation === 'valid' && <span className="text-gray-500 dark:text-gray-400">Provider: <span className="text-gray-900 dark:text-white font-bold uppercase">{config.aiProvider}</span></span>}
                        </div>
                        {config.aiProvider && keyInput !== '' && validation === 'valid' && (
                            <span className="font-mono text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded border border-indigo-100 dark:border-indigo-500/30">{config.aiModel}</span>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* 2. ADVANCED SETTINGS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {/* Speed Mode */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${config.speedMode === 'fast' ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400' : 'bg-gray-200 dark:bg-gray-800 text-gray-500'}`}>
                        <Zap className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-900 dark:text-white uppercase">Speed Mode</div>
                        <div className="text-[10px] text-gray-500">Fastest model vs Highest Quality</div>
                    </div>
                </div>
                <div className="flex bg-gray-200 dark:bg-gray-800 rounded-lg p-1">
                    <button onClick={() => handleChange('speedMode', 'normal')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${config.speedMode === 'normal' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white' : 'text-gray-500'}`}>Normal</button>
                    <button onClick={() => handleChange('speedMode', 'fast')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${config.speedMode === 'fast' ? 'bg-white dark:bg-gray-700 shadow text-orange-600 dark:text-orange-400' : 'text-gray-500'}`}>Fast</button>
                </div>
            </div>

            {/* Memory Settings */}
             <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${config.enableMemory ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-gray-200 dark:bg-gray-800 text-gray-500'}`}>
                        <Brain className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-900 dark:text-white uppercase">Memory Context</div>
                        <div className="text-[10px] text-gray-500">Inject past conversation history</div>
                    </div>
                </div>
                <button onClick={() => handleChange('enableMemory', !config.enableMemory)} className={`w-10 h-5 rounded-full relative transition-colors ${config.enableMemory ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                     <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all ${config.enableMemory ? 'left-6' : 'left-1'}`} />
                </button>
            </div>

            {/* Loop Protection */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${config.loopProtection ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-gray-200 dark:bg-gray-800 text-gray-500'}`}>
                        <Repeat className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-900 dark:text-white uppercase">Loop Protection</div>
                        <div className="text-[10px] text-gray-500">Prevent infinite reply loops</div>
                    </div>
                </div>
                <button onClick={() => handleChange('loopProtection', !config.loopProtection)} className={`w-10 h-5 rounded-full relative transition-colors ${config.loopProtection ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                     <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all ${config.loopProtection ? 'left-6' : 'left-1'}`} />
                </button>
            </div>

            {/* Group Replies */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${config.enableGroupReplies ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400' : 'bg-gray-200 dark:bg-gray-800 text-gray-500'}`}>
                        <Users className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-900 dark:text-white uppercase">Group Replies</div>
                        <div className="text-[10px] text-gray-500">Enable replying in groups</div>
                    </div>
                </div>
                <button onClick={() => handleChange('enableGroupReplies', !config.enableGroupReplies)} className={`w-10 h-5 rounded-full relative transition-colors ${config.enableGroupReplies ? 'bg-purple-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                     <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all ${config.enableGroupReplies ? 'left-6' : 'left-1'}`} />
                </button>
            </div>
        </div>

        {/* 3. BEHAVIORAL CONTROLS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-5 border border-gray-200 dark:border-white/5">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 block flex items-center gap-2">
                    <AlignLeft className="w-3 h-3" /> Output Length
                </label>
                <div className="flex space-x-2 bg-white dark:bg-gray-950 p-1 rounded-xl border border-gray-200 dark:border-white/5">
                    {(['short', 'medium', 'detailed'] as ReplyLength[]).map(len => (
                        <button key={len} onClick={() => handleChange('defaultReplyLength', len)} className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${config.defaultReplyLength === len ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm border border-gray-200 dark:border-white/10' : 'text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                            {len}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-5 border border-gray-200 dark:border-white/5 relative overflow-hidden">
                {config.nightMode.enabled && <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none"></div>}
                <div className="flex items-center justify-between mb-4">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <Moon className="w-3 h-3 text-purple-600 dark:text-purple-400" /> Night Mode
                    </label>
                    <button onClick={() => handleNightModeChange('enabled', !config.nightMode.enabled)} className={`w-10 h-5 rounded-full relative transition-colors ${config.nightMode.enabled ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-700'}`}>
                         <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all ${config.nightMode.enabled ? 'left-6' : 'left-1'}`} />
                    </button>
                </div>
                {config.nightMode.enabled && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                        <div className="flex gap-2">
                            <input type="number" value={config.nightMode.startHour} onChange={e => handleNightModeChange('startHour', parseInt(e.target.value))} className="w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-center rounded-lg p-2 text-xs" />
                            <span className="text-gray-500 self-center">to</span>
                            <input type="number" value={config.nightMode.endHour} onChange={e => handleNightModeChange('endHour', parseInt(e.target.value))} className="w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-center rounded-lg p-2 text-xs" />
                        </div>
                        <input type="text" value={config.nightMode.sleepMessage} onChange={e => handleNightModeChange('sleepMessage', e.target.value)} className="w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg p-2 text-xs" placeholder="Sleep message..." />
                    </div>
                )}
            </div>
        </div>

        {/* 4. LOGIC & PROMPT */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6 border border-gray-200 dark:border-white/5 space-y-5">
             <div className="flex justify-between items-center mb-2">
                 <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Thinking Latency (Batching)
                 </label>
                 <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">{config.batchingDelay/1000}s</span>
             </div>
             <input type="range" min="1000" max="10000" step="500" value={config.batchingDelay} onChange={(e) => handleChange('batchingDelay', parseInt(e.target.value))} className="w-full h-1 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
             
             <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-3 h-3 text-orange-500 dark:text-orange-400" /> Urgent Keywords
                </label>
                <input type="text" value={config.urgentKeywords.join(', ')} onChange={e => handleChange('urgentKeywords', e.target.value.split(',').map(k => k.trim()))} className="w-full p-3 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50" />
             </div>
        </div>

        <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 block">System Persona Prompt</label>
            <textarea 
                value={config.systemPrompt} 
                onChange={e => handleChange('systemPrompt', e.target.value)} 
                className="w-full min-h-[160px] lg:h-40 p-4 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm dark:text-xs font-mono text-gray-800 dark:text-gray-300 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 resize-y" 
                placeholder="Define how the AI should behave..."
            />
            <p className="text-[10px] text-gray-400 mt-2">This is the core personality of your bot. Be specific about who it is, what language it speaks, and how it reacts.</p>
        </div>
      </div>
    </div>
  );
};

export default AIBrainPanel;