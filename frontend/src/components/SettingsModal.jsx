import React, { useState, useEffect } from 'react';
import { X, Key, Cpu, Cloud, Save, Check, AlertCircle, ExternalLink } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, provider, setProvider, model, setModel }) {
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [ollamaModels, setOllamaModels] = useState([]);
  const [ollamaStatus, setOllamaStatus] = useState('checking'); // 'ok' | 'error' | 'checking'

  useEffect(() => {
    if (isOpen) checkOllama();
  }, [isOpen]);

  const checkOllama = async () => {
    setOllamaStatus('checking');
    try {
      const res = await fetch('/api/settings/models');
      if (res.ok) {
        const data = await res.json();
        const models = data.providers?.ollama?.models || [];
        setOllamaModels(models);
        setOllamaStatus(models.length > 0 ? 'ok' : 'error');
        if (models.length > 0 && !model) setModel(models[0]);
      }
    } catch {
      setOllamaStatus('error');
    }
  };

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    // Write keys to .env file via backend endpoint
    try {
      await fetch('/api/settings/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ollama_base_url: ollamaUrl,
          anthropic_api_key: anthropicKey,
          openai_api_key: openaiKey,
          groq_api_key: groqKey,
        })
      });
    } catch {}
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  };

  const OllamaStatusBadge = () => {
    if (ollamaStatus === 'checking') return <span className="text-zinc-400 text-[11px]">Checking...</span>;
    if (ollamaStatus === 'ok') return (
      <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
        Running · {ollamaModels.length} model{ollamaModels.length !== 1 ? 's' : ''}
      </span>
    );
    return (
      <span className="flex items-center gap-1 text-red-400 text-[11px]">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block"></span>
        Not running — run <code className="bg-zinc-800 px-1 rounded text-[10px]">ollama serve</code>
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121215] border border-[#27272a] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#27272a] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Engine & API Settings</h2>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1 rounded transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs max-h-[80vh] overflow-y-auto">

          {/* Local Ollama Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-zinc-200 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                Local Ollama (No API key needed)
              </label>
              <OllamaStatusBadge />
            </div>

            <input
              type="text"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              placeholder="http://localhost:11434"
              className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono text-[11px]"
            />

            {ollamaStatus === 'ok' && ollamaModels.length > 0 && (
              <div>
                <p className="text-zinc-400 text-[11px] mb-1">Available models (click to select):</p>
                <div className="flex flex-wrap gap-1.5">
                  {ollamaModels.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => { setModel(m); setProvider('ollama'); }}
                      className={`px-2 py-1 rounded text-[11px] font-mono border transition-all ${
                        model === m && provider === 'ollama'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {ollamaStatus === 'error' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 space-y-1.5 text-[11px]">
                <p className="text-zinc-300 font-medium">To use Ollama locally:</p>
                <ol className="text-zinc-400 space-y-1 list-decimal pl-4">
                  <li>Open a new terminal / PowerShell</li>
                  <li>Run: <code className="bg-zinc-800 px-1 rounded text-emerald-400">ollama serve</code></li>
                  <li>Pull the recommended model:<br/><code className="bg-zinc-800 px-1 rounded text-emerald-400">ollama pull qwen2.5:0.5b</code></li>
                  <li>Come back and click "Check Again"</li>
                </ol>
                <button type="button" onClick={checkOllama} className="mt-1 text-blue-400 hover:text-blue-300 underline">
                  Check Again
                </button>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-zinc-800 pt-3 space-y-3">
            <div className="flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-semibold text-zinc-200">Cloud API Keys (Optional)</span>
              <span className="text-zinc-500 text-[11px]">— needed if Ollama doesn't work</span>
            </div>

            {/* Groq - free tier highlight */}
            <div className="bg-blue-950/30 border border-blue-800/40 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-zinc-200 font-medium flex items-center gap-1.5">
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold">FREE</span>
                  Groq API Key (Recommended)
                </label>
                <a href="https://console.groq.com" target="_blank" rel="noreferrer"
                  className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-0.5">
                  Get key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono pl-8 text-[11px]"
                />
                <Key className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              </div>
              {groqKey && (
                <button type="button" onClick={() => { setProvider('groq'); setModel('llama-3.1-8b-instant'); }}
                  className="text-[11px] text-emerald-400 hover:underline">
                  ✓ Use Groq with llama-3.1-8b-instant
                </button>
              )}
            </div>

            {/* Anthropic Key */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-zinc-400">Anthropic Claude API Key</label>
                <a href="https://console.anthropic.com/keys" target="_blank" rel="noreferrer"
                  className="text-[11px] text-blue-400 flex items-center gap-0.5">
                  Get key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input type="password" value={anthropicKey} onChange={(e) => setAnthropicKey(e.target.value)}
                  placeholder="sk-ant-..." className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono pl-8 text-[11px]" />
                <Key className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              </div>
            </div>

            {/* OpenAI Key */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-zinc-400">OpenAI API Key</label>
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer"
                  className="text-[11px] text-blue-400 flex items-center gap-0.5">
                  Get key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-..." className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono pl-8 text-[11px]" />
                <Key className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-3 flex justify-end gap-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium text-xs">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/20">
              {saved ? <><Check className="w-3.5 h-3.5 text-emerald-400" /><span>Saved!</span></> : <><Save className="w-3.5 h-3.5" /><span>Save</span></>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
