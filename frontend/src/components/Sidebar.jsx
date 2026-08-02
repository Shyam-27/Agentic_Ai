import React from 'react';
import { Plus, MessageSquare, Trash2, Settings, ChevronDown } from 'lucide-react';

export default function Sidebar({
  sessions, currentSessionId,
  onSelectSession, onNewSession, onDeleteSession,
  provider, setProvider, model, setModel,
  availableModels, onOpenSettings
}) {
  return (
    <aside style={{
      width: 240, flexShrink:0,
      background:'var(--surface)',
      borderRight:'1px solid var(--border)',
      display:'flex', flexDirection:'column', height:'100%',
      userSelect:'none',
    }}>

      {/* Brand */}
      <div style={{ padding:'16px 16px 12px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontWeight:600, fontSize:13, color:'#fff', letterSpacing:'-0.01em' }}>Lenny AI</div>
            <div style={{ fontSize:11, color:'var(--text-dim)', marginTop:1 }}>Growth Assistant</div>
          </div>
          <button
            onClick={onOpenSettings}
            title="Settings"
            style={{
              background:'none', border:'none', cursor:'pointer',
              color:'var(--text-dim)', padding:4, borderRadius:6,
              transition:'color 0.15s',
              display:'flex', alignItems:'center',
            }}
            onMouseEnter={e=>e.currentTarget.style.color='#fff'}
            onMouseLeave={e=>e.currentTarget.style.color='var(--text-dim)'}
          >
            <Settings size={14} />
          </button>
        </div>
      </div>

      {/* New Chat */}
      <div style={{ padding:'10px 10px 6px' }}>
        <button
          onClick={onNewSession}
          style={{
            width:'100%', display:'flex', alignItems:'center', justifyContent:'center',
            gap:6, padding:'7px 12px', borderRadius:8,
            background:'none', border:'1px solid var(--border)',
            color:'var(--text-dim)', fontSize:12, cursor:'pointer',
            fontFamily:'inherit', transition:'all 0.15s',
          }}
          onMouseEnter={e=>{ e.currentTarget.style.borderColor='#3b82f655'; e.currentTarget.style.color='#fff'; }}
          onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-dim)'; }}
        >
          <Plus size={13} /> New chat
        </button>
      </div>

      {/* Sessions List */}
      <div style={{ flex:1, overflowY:'auto', padding:'4px 8px' }}>
        {sessions.length === 0 ? (
          <p style={{ fontSize:11, color:'var(--text-dim)', textAlign:'center', padding:'24px 12px', lineHeight:1.5 }}>
            No conversations yet.<br/>Start a new chat.
          </p>
        ) : (
          sessions.map((sess) => {
            const active = sess.session_id === currentSessionId;
            return (
              <div
                key={sess.session_id}
                onClick={() => onSelectSession(sess.session_id)}
                className="group"
                style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'6px 8px', borderRadius:7, cursor:'pointer',
                  marginBottom:1, transition:'background 0.12s',
                  background: active ? 'var(--muted)' : 'transparent',
                }}
                onMouseEnter={e=>{ if(!active) e.currentTarget.style.background='#1a1a1f'; }}
                onMouseLeave={e=>{ if(!active) e.currentTarget.style.background='transparent'; }}
              >
                <div style={{ display:'flex', alignItems:'center', gap:7, overflow:'hidden' }}>
                  <MessageSquare size={12} style={{ flexShrink:0, color: active ? '#60a5fa' : 'var(--text-dim)' }} />
                  <span style={{
                    fontSize:12, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                    color: active ? '#fff' : 'var(--text-dim)',
                  }}>
                    {sess.title || 'Untitled'}
                  </span>
                </div>
                <button
                  onClick={e=>{ e.stopPropagation(); onDeleteSession(sess.session_id); }}
                  style={{
                    background:'none', border:'none', cursor:'pointer',
                    color:'transparent', padding:2, borderRadius:4, flexShrink:0,
                    transition:'color 0.12s', display:'flex',
                  }}
                  onMouseEnter={e=>e.currentTarget.style.color='#f87171'}
                  onMouseLeave={e=>e.currentTarget.style.color='transparent'}
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Engine Footer */}
      <div style={{ padding:'10px 10px 12px', borderTop:'1px solid var(--border)' }}>
        <div style={{ fontSize:10, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:8, paddingLeft:2 }}>
          Engine
        </div>

        {/* Provider toggle */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:4, marginBottom:8 }}>
          {['ollama','cloud'].map(p => {
            const isCloud = p === 'cloud';
            const active  = isCloud ? provider !== 'ollama' : provider === 'ollama';
            return (
              <button
                key={p}
                onClick={() => { if(isCloud) setProvider('groq'); else setProvider('ollama'); }}
                style={{
                  padding:'5px 0', borderRadius:6, border:'1px solid',
                  borderColor: active ? (isCloud ? '#854d0e55' : '#14532d55') : 'var(--border)',
                  background: active ? (isCloud ? '#78350f22' : '#14532d22') : 'transparent',
                  color: active ? (isCloud ? '#fbbf24' : '#4ade80') : 'var(--text-dim)',
                  fontSize:11, cursor:'pointer', fontFamily:'inherit', transition:'all 0.15s',
                }}
              >
                {isCloud ? '☁ Cloud' : '⬡ Local'}
              </button>
            );
          })}
        </div>

        {/* Model dropdown */}
        <div style={{ position:'relative' }}>
          <select
            value={model}
            onChange={e => setModel(e.target.value)}
            style={{
              width:'100%', appearance:'none',
              background:'var(--bg)', border:'1px solid var(--border)',
              borderRadius:7, padding:'5px 28px 5px 10px',
              color:'var(--text)', fontSize:11, cursor:'pointer',
              fontFamily:'inherit', outline:'none',
            }}
          >
            {provider === 'ollama' ? (
              (availableModels.ollama?.length ? availableModels.ollama : ['qwen2.5:0.5b']).map(m => (
                <option key={m} value={m}>{m}</option>
              ))
            ) : (
              [
                ['llama-3.1-8b-instant', 'Groq · Llama 3.1 8B (Free)'],
                ['claude-3-5-sonnet-20241022', 'Anthropic · Claude 3.5'],
                ['gpt-4o-mini', 'OpenAI · GPT-4o Mini'],
                ['google/gemini-2.0-flash-exp:free', 'OpenRouter · Gemini (Free)'],
              ].map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))
            )}
          </select>
          <ChevronDown size={11} style={{ position:'absolute', right:9, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--text-dim)' }} />
        </div>
      </div>
    </aside>
  );
}
