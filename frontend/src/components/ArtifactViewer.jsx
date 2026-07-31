import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, Eye, Code, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';

export default function ArtifactViewer({ artifact, onClose }) {
  const [activeTab, setActiveTab] = useState('preview'); // 'preview' | 'code'
  const [copied, setCopied] = useState(false);

  if (!artifact) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderPreview = () => {
    if (artifact.type === 'html' || artifact.type === 'svg') {
      return (
        <iframe
          title={artifact.title}
          srcDoc={artifact.content}
          className="w-full h-full border-0 bg-white dark:bg-[#09090b]"
          sandbox="allow-scripts allow-modals allow-forms"
        />
      );
    }
    // Markdown or Code preview fallback
    return (
      <div className="p-6 overflow-y-auto h-full prose prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {artifact.content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="w-[45%] h-full bg-[#121215] border-l border-[#27272a] flex flex-col flex-shrink-0 z-20 shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Header Bar */}
      <div className="p-3.5 border-b border-[#27272a] bg-[#0d0d10] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="truncate">
            <h2 className="text-xs font-semibold text-white truncate">{artifact.title}</h2>
            <p className="text-[10px] text-zinc-400 uppercase tracking-wider">{artifact.type} Artifact</p>
          </div>
        </div>

        {/* Tab Controls & Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#18181b] p-0.5 rounded-lg border border-zinc-800">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1 py-1 px-2.5 rounded-md text-[11px] font-medium transition-all ${
                activeTab === 'preview'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1 py-1 px-2.5 rounded-md text-[11px] font-medium transition-all ${
                activeTab === 'code'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Code className="w-3 h-3" />
              <span>Code</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-[#18181b] hover:bg-[#27272a] border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title="Copy Artifact Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#18181b] hover:bg-[#27272a] border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title="Close Artifact Viewer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 overflow-hidden relative bg-[#09090b]">
        {activeTab === 'preview' ? (
          renderPreview()
        ) : (
          <pre className="p-4 overflow-auto h-full text-xs font-mono text-zinc-300 bg-[#09090b] leading-relaxed">
            <code>{artifact.content}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
