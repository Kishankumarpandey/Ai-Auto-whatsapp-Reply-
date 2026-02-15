import React, { useState } from 'react';
import { MessageSquare, Clock, CheckCircle, XCircle, AlertCircle, Trash2, Edit2, Save, X } from 'lucide-react';
import { MessageLog } from '../types';

interface LogsPanelProps {
  logs: MessageLog[];
  onClear: () => void;
  onImproveReply: (log: MessageLog, newReply: string) => void;
}

const LogsPanel: React.FC<LogsPanelProps> = ({ logs, onClear, onImproveReply }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const startEdit = (log: MessageLog) => {
    setEditingId(log.id);
    setEditText(log.reply || '');
  };

  const saveEdit = (log: MessageLog) => {
    if (editText.trim()) {
      onImproveReply(log, editText);
    }
    setEditingId(null);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[700px]">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div>
            <h2 className="text-lg font-bold text-gray-900">Reply Logs</h2>
            <p className="text-xs text-gray-500">History of incoming and outgoing messages</p>
        </div>
        {logs.length > 0 && (
            <button
            onClick={onClear}
            className="flex items-center space-x-1 text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1.5 rounded bg-red-50 hover:bg-red-100 transition-colors"
            >
            <Trash2 className="w-3 h-3" />
            <span>Clear History</span>
            </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-0">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare className="w-12 h-12 mb-3 opacity-10" />
            <p className="text-sm font-medium">No messages recorded yet.</p>
            <p className="text-xs mt-1">Go to Simulator to send test messages.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {logs.slice().reverse().map((log) => (
              <div key={log.id} className="p-5 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-gray-400 flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    <span className="mx-1">•</span>
                    <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                  </span>
                  <StatusBadge status={log.status} />
                </div>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 md:col-span-5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Received</span>
                    <div className="text-sm text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200">
                      {log.message}
                    </div>
                  </div>
                   <div className="col-span-12 md:col-span-1 flex items-center justify-center">
                        <div className="text-gray-300 text-lg">→</div>
                   </div>
                  <div className="col-span-12 md:col-span-6">
                    {editingId === log.id ? (
                        <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Correct & Train</span>
                            </div>
                            <textarea 
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full p-2 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-indigo-50/30"
                                rows={3}
                                autoFocus
                            />
                            <div className="flex justify-end space-x-2">
                                <button onClick={() => setEditingId(null)} className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors">Cancel</button>
                                <button onClick={() => saveEdit(log)} className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-md hover:bg-indigo-700 shadow-sm transition-all hover:shadow-md">
                                    <Save className="w-3 h-3"/> 
                                    <span>Save & Learn</span>
                                </button>
                            </div>
                        </div>
                    ) : log.reply ? (
                        <div className="group relative">
                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1 block">AI Reply</span>
                            <div className="text-sm text-gray-800 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100 pr-8 transition-colors group-hover:bg-emerald-100/50">
                            {log.reply}
                            </div>
                            {log.contactId && (
                                <button 
                                onClick={() => startEdit(log)}
                                className="absolute top-6 right-2 p-1.5 text-gray-400 hover:text-indigo-600 bg-white/80 hover:bg-white rounded-full border border-transparent hover:border-indigo-100 shadow-sm opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110 backdrop-blur-sm"
                                title="Edit this reply to improve AI training"
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    ) : log.error ? (
                         <>
                        <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider mb-1 block">Error</span>
                        <div className="text-sm text-red-700 bg-red-50 p-3 rounded-lg border border-red-100">
                        {log.error}
                        </div>
                        </>
                    ) : (
                         <span className="text-xs text-gray-400 italic">No reply generated</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatusBadge: React.FC<{ status: MessageLog['status'] }> = ({ status }) => {
  switch (status) {
    case 'sent':
      return (
        <span className="flex items-center space-x-1 text-[10px] font-bold text-green-700 bg-green-100 px-2 py-1 rounded-full uppercase tracking-wide">
          <CheckCircle className="w-3 h-3" />
          <span>Sent</span>
        </span>
      );
    case 'failed':
      return (
        <span className="flex items-center space-x-1 text-[10px] font-bold text-red-700 bg-red-100 px-2 py-1 rounded-full uppercase tracking-wide">
          <XCircle className="w-3 h-3" />
          <span>Failed</span>
        </span>
      );
    case 'ignored':
      return (
        <span className="flex items-center space-x-1 text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded-full uppercase tracking-wide">
          <AlertCircle className="w-3 h-3" />
          <span>Ignored</span>
        </span>
      );
    default:
      return null;
  }
};

export default LogsPanel;