import React, { useState, useRef, useEffect } from 'react';
import MessageItem from './MessageItem';
import { Send, Sparkles, Layout, PenTool, BookOpen, PanelRight, Zap } from 'lucide-react';

export default function ChatArea({
  messages,
  onSendMessage,
  isStreaming,
  currentSkill,
  onOpenArtifact,
  provider,
  model,
  onToggleArtifactPane,
  hasArtifacts
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    onSendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const promptTemplates = [
    {
      title: "Write Ship30for30 Essay",
      desc: "Synthesize Lenny's podcast insights on Product-Led Growth into a 1250-word atomic essay.",
      prompt: "Write a 1250-word Ship30for30 style essay on Product-Led Growth vs Sales-Led Growth based on Lenny's Podcast transcripts.",
      icon: <PenTool className="w-4 h-4 text-purple-400" />
    },
    {
      title: "Lenny Podcast Q&A",
      desc: "What did Brian Chesky and Shreyas Doshi say about founder-led mode and product management?",
      prompt: "What were the key takeaways from Brian Chesky and Shreyas Doshi on founder-led mode and product management?",
      icon: <BookOpen className="w-4 h-4 text-blue-400" />
    },
    {
      title: "Generate UI Artifact",
      desc: "Build an interactive HTML/CSS Product Growth Funnel Dashboard component.",
      prompt: "Build an interactive HTML/CSS growth funnel analytics dashboard artifact with modern dark styling.",
      icon: <Layout className="w-4 h-4 text-cyan-400" />
    }
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#09090b] relative overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-14 border-b border-[#27272a] bg-[#0d0d10]/80 backdrop-blur px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-white tracking-tight">
            The Lenny Growth Assistant
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
            {provider === 'ollama' ? `🦙 ${model}` : `☁️ ${model}`}
          </span>
        </div>

        {hasArtifacts && (
          <button
            onClick={onToggleArtifactPane}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-medium transition-all"
          >
            <PanelRight className="w-4 h-4" />
            <span>Artifact Viewer</span>
          </button>
        )}
      </header>

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 mx-auto flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Sparkles className="w-7 h-7 text-white" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Welcome to Lenny Growth Assistant
              </h2>
              <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                Ingesting insights across ~300 episodes of Lenny's Podcast. Ask complex growth Q&A questions, generate viral Ship30for30 essays, or build live UI artifacts.
              </p>
            </div>

            {/* Quick Prompt Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              {promptTemplates.map((t, i) => (
                <div
                  key={i}
                  onClick={() => onSendMessage(t.prompt)}
                  className="p-4 bg-[#121215] hover:bg-[#18181b] border border-[#27272a] hover:border-blue-500/50 rounded-xl cursor-pointer transition-all space-y-2 group shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {t.icon}
                  </div>
                  <h3 className="text-xs font-semibold text-white group-hover:text-blue-400 transition-colors">
                    {t.title}
                  </h3>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    {t.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            {messages.map((msg, idx) => (
              <MessageItem key={msg.message_id || idx} message={msg} onOpenArtifact={onOpenArtifact} />
            ))}
            {isStreaming && (
              <div className="py-4 px-8 bg-[#0f0f12] border-b border-[#18181b] flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="typing-dot" />
                  <span>Synthesizing answer from Lenny's transcripts...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Prompt Bar */}
      <div className="p-4 bg-[#09090b] border-t border-[#27272a]">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Lenny Growth Assistant (e.g. Write a Ship30for30 essay, Q&A on pricing, or generate HTML artifact)..."
            rows={2}
            className="w-full bg-[#121215] border border-[#27272a] focus:border-blue-500 rounded-xl py-3 pl-4 pr-12 text-xs text-white placeholder-zinc-500 focus:outline-none resize-none shadow-inner"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="absolute right-3 top-3.5 p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white rounded-lg transition-all shadow-md shadow-blue-600/20 active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
