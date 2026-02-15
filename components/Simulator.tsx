import React, { useState, useRef, useEffect } from 'react';
import { Send, User, X, Smartphone, Zap, MessageCircle, Star, Bug, Brain, Trash2, CheckCheck, RefreshCw, Info, Clock } from 'lucide-react';
import { generateAutoReply } from '../services/geminiService';
import { generateGroqReply } from '../services/groqService';
import { detectEmotion } from '../services/sentimentService';
import { AppConfig, MessageLog, ChatMessage, ContactProfile } from '../types';

interface SimulatorProps {
  config: AppConfig;
  contacts: ContactProfile[];
  onLogAdd: (log: MessageLog) => void;
  onUpdateContact: (contact: ContactProfile) => void;
  logs: MessageLog[];
}

interface SimMessage {
    id: string;
    sender: 'user' | 'bot';
    text: string;
    time: string;
    status: 'draft' | 'sent' | 'pending';
    emotion?: string; 
    metadata?: {
        latency?: number;
        model?: string;
        provider?: string;
        tokens?: number;
    }
}

const Simulator: React.FC<SimulatorProps> = ({ config, contacts, onLogAdd, onUpdateContact, logs }) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isWaitingForBatch, setIsWaitingForBatch] = useState(false);
  const [currentBatchDelay, setCurrentBatchDelay] = useState(config.batchingDelay);
  const [conversation, setConversation] = useState<SimMessage[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<string>(''); 
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [inspectorMsgId, setInspectorMsgId] = useState<string | null>(null);

  const pendingBufferRef = useRef<string[]>([]);
  const batchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedContactId) {
        const contactLogs = logs.filter(l => l.contactId === selectedContactId).slice(-20);
        const restored: SimMessage[] = [];
        contactLogs.forEach((log) => {
            restored.push({
                id: `hist-user-${log.id}`,
                sender: 'user', 
                text: log.message, 
                time: new Date(log.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
                status: 'sent',
                emotion: log.detectedEmotion
            });
            if (log.reply) {
                restored.push({
                    id: `hist-bot-${log.id}`,
                    sender: 'bot', 
                    text: log.reply, 
                    time: new Date(log.timestamp + 2000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
                    status: 'sent',
                    metadata: { model: 'History', provider: 'Log' }
                });
            }
        });
        setConversation(restored);
        setInspectorMsgId(null);
    }
  }, [selectedContactId, logs.length]); 

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [conversation, isProcessing]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const userMsg = inputMessage.trim();
    setInputMessage('');
    const tempId = Date.now().toString();

    setConversation(prev => [...prev, { 
        id: tempId, sender: 'user', text: userMsg, 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
        status: 'sent', emotion: 'analyzing...' 
    }]);

    if (!config.isActive) return;

    detectEmotion(userMsg, config).then(emotion => {
        setConversation(prev => prev.map(m => m.id === tempId ? { ...m, emotion } : m));
    });

    const contact = contacts.find(c => c.id === selectedContactId);
    let effectiveDelay = contact?.isVip ? 0 : config.batchingDelay;
    if (config.urgentKeywords.some(k => userMsg.toLowerCase().includes(k.toLowerCase()))) effectiveDelay = 1500;
    
    pendingBufferRef.current.push(userMsg);
    
    if (effectiveDelay === 0) processBatch(true); 
    else {
        setIsWaitingForBatch(true);
        if (batchTimerRef.current) clearTimeout(batchTimerRef.current);
        batchTimerRef.current = setTimeout(() => processBatch(), effectiveDelay);
    }
  };

  const processBatch = async (instant = false) => {
      setIsWaitingForBatch(false);
      setIsProcessing(true);
      const startTime = Date.now();
      const batchMessages = [...pendingBufferRef.current];
      pendingBufferRef.current = [];
      const joinedMessage = batchMessages.join('\n');
      const currentContact = contacts.find(c => c.id === selectedContactId) || null;

      try {
         const finalEmotion = await detectEmotion(joinedMessage, config);
         
         // Respect Memory Setting
         const historyForAI = config.enableMemory 
            ? conversation.filter(c => c.status === 'sent').slice(-10).map(c => ({ sender: c.sender, text: c.text }))
            : [];
         
         let reply = config.aiProvider === 'groq' 
            ? await generateGroqReply(joinedMessage, historyForAI, config.systemPrompt, currentContact, config.globalMode, config.groqApiKey, finalEmotion, config.defaultReplyLength, config.nightMode, config.aiModel)
            : await generateAutoReply(joinedMessage, historyForAI, config.systemPrompt, currentContact, config.globalMode, finalEmotion, config.defaultReplyLength, config.nightMode, config.geminiApiKey, config.aiModel);

         const latency = Date.now() - startTime;
         setTimeout(() => {
            setIsProcessing(false);
            const newBotMsg: SimMessage = { 
                id: Date.now().toString(), sender: 'bot', text: reply, 
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
                status: 'sent',
                metadata: { latency, model: config.aiModel, provider: config.aiProvider, tokens: Math.ceil(reply.length / 4) }
            };
            setConversation(prev => [...prev, newBotMsg]);
            onLogAdd({
                id: newBotMsg.id, timestamp: Date.now(), sender: currentContact ? currentContact.name : 'Unknown',
                message: joinedMessage, reply: reply, status: 'sent', contactId: selectedContactId, detectedEmotion: finalEmotion
            });
         }, instant ? 600 : Math.min(1000 + (reply.length * 30), 4000));

      } catch (error: any) {
          setIsProcessing(false);
          setConversation(prev => [...prev, { id: Date.now().toString(), sender: 'bot', text: `⚠️ Error: ${error.message}`, time: new Date().toLocaleTimeString(), status: 'sent' }]);
      }
  };

  const currentContact = contacts.find(c => c.id === selectedContactId);
  const inspectorMsg = conversation.find(m => m.id === inspectorMsgId);

  return (
    <div className="flex gap-6 items-start h-[700px]">
      
      {/* LEFT: MAIN CHAT INTERFACE */}
      <div className="bg-[#0b101a] rounded-3xl shadow-2xl border border-white/5 overflow-hidden flex flex-col flex-1 h-full relative">
        
        {/* Header */}
        <div className="bg-gray-900/80 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-white/5 z-10">
          <div className="flex items-center space-x-4">
             <div className="relative">
                {selectedContactId ? (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                         {currentContact?.name.charAt(0)}
                    </div>
                ) : (
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-gray-400" />
                    </div>
                )}
                {currentContact?.isVip && (
                    <div className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-0.5 border-2 border-gray-900 shadow-[0_0_10px_#facc15]">
                        <Star className="w-2.5 h-2.5 text-black fill-current" />
                    </div>
                )}
             </div>
            <div>
               <select 
                 className="font-bold text-white text-sm bg-transparent border-none focus:ring-0 p-0 cursor-pointer w-40 truncate appearance-none"
                 value={selectedContactId}
                 onChange={(e) => setSelectedContactId(e.target.value)}
               >
                 <option value="" disabled className="text-gray-500">Select Persona...</option>
                 {contacts.map(c => <option key={c.id} value={c.id} className="text-gray-900">{c.name}</option>)}
               </select>
               <div className="h-4 flex items-center">
                  {isProcessing ? (
                      <span className="text-indigo-400 text-xs font-medium animate-pulse flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span> typing...
                      </span>
                  ) : (
                      <p className="text-xs text-gray-500">{config.isActive ? 'System Online' : 'System Offline'}</p>
                  )}
               </div>
            </div>
          </div>
          
          <div className="flex bg-gray-800/50 rounded-xl p-1 border border-white/5">
                <button 
                onClick={() => { setIsDebugMode(false); setInspectorMsgId(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${!isDebugMode ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
                >
                Chat
                </button>
                <button 
                onClick={() => setIsDebugMode(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${isDebugMode ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(79,70,229,0.4)]' : 'text-gray-500 hover:text-gray-300'}`}
                >
                <Bug className="w-3 h-3" /> Debug
                </button>
          </div>
        </div>

        {/* Chat Area */}
        <div 
          className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth"
          style={{ backgroundImage: 'radial-gradient(circle at center, #1f2937 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          onClick={() => setInspectorMsgId(null)}
        >
            {!selectedContactId ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-60">
                    <Smartphone className="w-12 h-12 mb-2" />
                    <p className="text-sm">Select a contact to start testing</p>
                </div>
            ) : conversation.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-60">
                    <MessageCircle className="w-12 h-12 mb-2" />
                    <p className="text-sm">No messages yet. Say hello!</p>
                </div>
            ) : (
                conversation.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} group`}>
                         {/* Bot Avatar */}
                         {msg.sender === 'bot' && (
                             <div className="mr-2 flex flex-col justify-end">
                                 <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-[10px] text-white">AI</div>
                             </div>
                         )}

                         <div 
                            onClick={(e) => { e.stopPropagation(); if (isDebugMode) setInspectorMsgId(msg.id); }}
                            className={`max-w-[75%] rounded-2xl p-3 relative cursor-pointer transition-all ${
                                isDebugMode && inspectorMsgId === msg.id ? 'ring-2 ring-indigo-500 scale-[1.02]' : ''
                            } ${
                                msg.sender === 'user' 
                                ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' 
                                : 'bg-[#202c33] text-[#e9edef] rounded-tl-none border border-white/5'
                            }`}
                         >
                             <p className="text-sm leading-relaxed">{msg.text}</p>
                             <div className="flex items-center justify-end space-x-1 mt-1 opacity-60">
                                 <span className="text-[10px]">{msg.time}</span>
                                 {msg.sender === 'user' && <CheckCheck className="w-3 h-3 text-blue-400" />}
                             </div>

                             {/* Emotion Badge (User) */}
                             {msg.sender === 'user' && msg.emotion && (
                                 <div className="absolute -left-16 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                                     <span className="text-[10px] bg-gray-800 text-gray-300 px-2 py-1 rounded-full border border-gray-700 capitalize">
                                         {msg.emotion}
                                     </span>
                                 </div>
                             )}
                         </div>
                    </div>
                ))
            )}
            
            {/* Batching Indicator */}
            {isWaitingForBatch && (
                <div className="flex justify-center my-2 animate-pulse">
                    <span className="text-[10px] bg-gray-800 text-gray-400 px-3 py-1 rounded-full border border-gray-700 flex items-center gap-2">
                        <Clock className="w-3 h-3" /> Waiting for more messages... (Batching)
                    </span>
                </div>
            )}
            
            <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-gray-900/80 backdrop-blur-md border-t border-white/5">
            <div className="relative flex items-center">
                <input 
                    type="text" 
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={selectedContactId ? "Type a message..." : "Select a contact first"}
                    disabled={!selectedContactId}
                    className="w-full bg-[#2a3942] text-white rounded-2xl pl-4 pr-12 py-3.5 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 border border-transparent placeholder-gray-500 text-sm"
                />
                <button 
                    onClick={handleSendMessage}
                    disabled={!selectedContactId || !inputMessage.trim()}
                    className="absolute right-2 p-2 bg-[#00a884] rounded-full text-white hover:bg-[#008f70] disabled:opacity-50 disabled:hover:bg-[#00a884] transition-colors"
                >
                    <Send className="w-4 h-4" />
                </button>
            </div>
        </div>
      </div>

      {/* RIGHT: DEBUG/INSPECTOR PANEL */}
      {isDebugMode && (
          <div className="w-80 bg-white dark:bg-[#0b101a] border border-gray-200 dark:border-white/5 rounded-3xl h-full flex flex-col shadow-xl animate-in slide-in-from-right-4">
              <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-gray-900/50 rounded-t-3xl">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <Bug className="w-4 h-4 text-indigo-500" /> Neural Inspector
                  </h3>
              </div>
              
              <div className="flex-1 p-4 overflow-y-auto">
                  {inspectorMsg ? (
                      <div className="space-y-4">
                          <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                              <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Message ID</span>
                              <span className="font-mono text-xs text-indigo-400">{inspectorMsg.id}</span>
                          </div>

                          {inspectorMsg.sender === 'user' && (
                              <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                                  <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Sentiment Analysis</span>
                                  <div className="flex items-center gap-2">
                                     <Brain className="w-4 h-4 text-purple-500" />
                                     <span className="text-sm font-bold text-gray-800 dark:text-white capitalize">{inspectorMsg.emotion || 'Neutral'}</span>
                                  </div>
                              </div>
                          )}

                          {inspectorMsg.sender === 'bot' && inspectorMsg.metadata && (
                              <>
                                <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Performance</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="bg-white dark:bg-gray-900 p-2 rounded-lg">
                                            <span className="block text-[10px] text-gray-500">Latency</span>
                                            <span className="font-mono text-xs text-emerald-500">{inspectorMsg.metadata.latency}ms</span>
                                        </div>
                                        <div className="bg-white dark:bg-gray-900 p-2 rounded-lg">
                                            <span className="block text-[10px] text-gray-500">Tokens</span>
                                            <span className="font-mono text-xs text-blue-500">~{inspectorMsg.metadata.tokens}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Model Used</span>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-gray-800 dark:text-white">{inspectorMsg.metadata.model}</span>
                                        <span className="text-[10px] text-gray-500 uppercase">{inspectorMsg.metadata.provider}</span>
                                    </div>
                                </div>
                              </>
                          )}
                          
                          <div className="pt-4 mt-4 border-t border-dashed border-gray-200 dark:border-white/10">
                              <p className="text-[10px] text-gray-500 text-center">
                                  Inspector Mode allows you to see the hidden metadata behind every AI decision.
                              </p>
                          </div>
                      </div>
                  ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2 opacity-50">
                          <Info className="w-8 h-8" />
                          <p className="text-xs text-center">Select a message bubble<br/>to inspect metadata</p>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default Simulator;