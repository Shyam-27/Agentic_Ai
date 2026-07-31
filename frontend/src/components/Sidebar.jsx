import React from 'react';
import { Plus, MessageSquare, Trash2, Cpu, Cloud, Settings, Sparkles, ChevronRight } from 'lucide-react';

export default function Sidebar({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  provider,
  setProvider,
  model,
  setModel,
  availableModels,
  onOpenSettings
}) {
  return (
    <aside className="w-72 bg-[#121215] border-r border-[#27272a] flex flex-col h-full flex-shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#27272a] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-sm text-white tracking-tight">Lenny Growth AI</h1>
            <p className="text-[11px] text-zinc-400">Podcast & Growth Assistant</p>
          </div>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onNewSession}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-xs transition-all shadow-md shadow-blue-600/20 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat Session</span>
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
        <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Chat History
        </div>
        {sessions.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-zinc-500 italic">
            No active conversations. Start a new chat!
          </div>
        ) : (
          sessions.map((sess) => {
            const isActive = sess.session_id === currentSessionId;
            return (
              <div
                key={sess.session_id}
                onClick={() => onSelectSession(sess.session_id)}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-xs cursor-pointer transition-all ${
                  isActive
                    ? 'bg-[#27272a] text-white font-medium border border-zinc-700/50'
                    : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate pr-2">
                  <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                  <span className="truncate">{sess.title || 'Untitled Session'}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(sess.session_id);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-zinc-500 p-1 rounded transition-opacity"
                  title="Delete Session"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Engine & Model Selector Footer */}
      <div className="p-3 border-t border-[#27272a] bg-[#0d0d10] space-y-3">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium text-[11px] text-zinc-400 uppercase tracking-wider">LLM Engine</span>
          <button
            onClick={onOpenSettings}
            className="hover:text-white p-1 rounded transition-colors text-zinc-400"
            title="Settings & API Keys"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Toggle Local vs Cloud */}
        <div className="grid grid-cols-2 gap-1 bg-[#18181b] p-1 rounded-lg border border-zinc-800">
          <button
            onClick={() => setProvider('ollama')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-[11px] font-medium transition-all ${
              provider === 'ollama'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3 h-3" />
            <span>Ollama</span>
          </button>
          <button
            onClick={() => setProvider('anthropic')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-[11px] font-medium transition-all ${
              provider !== 'ollama'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Cloud className="w-3 h-3" />
            <span>Cloud API</span>
          </button>
        </div>

        {/* Model Selector Dropdown */}
        <div className="relative">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-blue-500 cursor-pointer appearance-none pr-8"
          >
            {provider === 'ollama' ? (
              (availableModels.ollama || ['llama3.2', 'mistral', 'qwen2.5']).map((m) => (
                <option key={m} value={m}>🦙 {m}</option>
              ))
            ) : (
              [
                { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
                { id: 'gpt-4o', name: 'OpenAI GPT-4o' },
                { id: 'llama-3.3-70b-versatile', name: 'Groq Llama 3.3 70B' }
              ].map((m) => (
                <option key={m.id} value={m.id}>☁️ {m.name}</option>
              ))
            )}
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
            <ChevronRight className="w-3.5 h-3.5 rotate-90" />
          </div>
        </div>
      </div>
    </aside>
  );
}
