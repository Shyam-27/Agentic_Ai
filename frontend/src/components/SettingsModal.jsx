import React, { useState } from 'react';
import { X, Key, Cpu, Cloud, Save, Check } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, provider, setProvider, model, setModel }) {
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121215] border border-[#27272a] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-[#27272a] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Engine & API Settings</h2>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          {/* Local Ollama Section */}
          <div className="space-y-2">
            <label className="font-medium text-zinc-300 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>Local Ollama Base URL</span>
            </label>
            <input
              type="text"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              placeholder="http://localhost:11434"
              className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div className="border-t border-zinc-800 pt-3 space-y-3">
            <div className="font-medium text-zinc-300 flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-amber-400" />
              <span>Cloud API Keys (Optional)</span>
            </div>

            {/* Anthropic Key */}
            <div className="space-y-1">
              <label className="text-zinc-400 text-[11px]">Anthropic API Key</label>
              <div className="relative">
                <input
                  type="password"
                  value={anthropicKey}
                  onChange={(e) => setAnthropicKey(e.target.value)}
                  placeholder="sk-ant-..."
                  className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono pl-8"
                />
                <Key className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              </div>
            </div>

            {/* OpenAI Key */}
            <div className="space-y-1">
              <label className="text-zinc-400 text-[11px]">OpenAI API Key</label>
              <div className="relative">
                <input
                  type="password"
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono pl-8"
                />
                <Key className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-1.5 shadow-md shadow-blue-600/20"
            >
              {saved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Configuration</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
