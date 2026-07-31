import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Sparkles, BookOpen, PenTool, Layout, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function MessageItem({ message, onOpenArtifact }) {
  const isUser = message.role === 'user';
  const skill = message.skill_used;
  const sources = message.sources || [];
  const artifacts = message.artifacts || [];

  const getSkillBadge = (s) => {
    if (s === 'ship30for30') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <PenTool className="w-3 h-3" />
          <span>Ship30for30 Essay Skill</span>
        </span>
      );
    }
    if (s === 'artifact_gen') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <Layout className="w-3 h-3" />
          <span>Artifact Generator Skill</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
        <BookOpen className="w-3 h-3" />
        <span>Lenny Q&A Skill</span>
      </span>
    );
  };

  return (
    <div className={`py-5 px-4 md:px-8 border-b border-[#18181b] ${isUser ? 'bg-[#09090b]' : 'bg-[#0f0f12]'}`}>
      <div className="max-w-3xl mx-auto flex gap-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {isUser ? (
            <div className="w-7 h-7 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center border border-zinc-700">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header & Badges */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300">
              {isUser ? 'You' : 'The Lenny Growth Assistant'}
            </span>
            {!isUser && skill && (
              <div>{getSkillBadge(skill)}</div>
            )}
          </div>

          {/* Text Body */}
          <div className="prose prose-invert text-sm leading-relaxed">
            {isUser ? (
              <p className="text-zinc-200 whitespace-pre-wrap">{message.content}</p>
            ) : (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            )}
          </div>

          {/* Grounded Podcast Sources Badge */}
          {!isUser && sources.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
              <span className="text-[11px] text-zinc-500 font-medium">Grounded in Podcast Transcripts:</span>
              {Array.from(new Set(sources.map((s) => s.guest))).slice(0, 4).map((guest, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-zinc-800/80 border border-zinc-700/60 text-zinc-300 text-[11px] flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{guest}</span>
                </span>
              ))}
            </div>
          )}

          {/* Generated Artifacts Action Cards */}
          {!isUser && artifacts.length > 0 && (
            <div className="pt-3 space-y-2">
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Generated Artifacts
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {artifacts.map((art) => (
                  <div
                    key={art.artifact_id}
                    onClick={() => onOpenArtifact(art)}
                    className="group p-3 bg-[#18181b] hover:bg-[#27272a] border border-zinc-800 hover:border-blue-500/50 rounded-xl cursor-pointer transition-all flex items-center justify-between shadow-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20 group-hover:scale-105 transition-transform">
                        <Layout className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-white truncate">{art.title}</div>
                        <div className="text-[10px] text-zinc-400 uppercase">{art.type} Artifact</div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
