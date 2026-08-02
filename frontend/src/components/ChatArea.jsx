import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowUp, PenLine, BookOpen, Code2, Zap } from 'lucide-react';
import MessageItem from './MessageItem';

const PROMPTS = [
  {
    icon: <PenLine size={15} />,
    label: 'Ship30 Essay',
    text: 'Write a 1250-word Ship30for30 essay on Product-Led Growth vs Sales-Led Growth based on Lenny\'s Podcast transcripts.',
  },
  {
    icon: <BookOpen size={15} />,
    label: 'Podcast Q&A',
    text: 'What were the key takeaways from Brian Chesky and Shreyas Doshi on founder-led mode and product management?',
  },
  {
    icon: <Code2 size={15} />,
    label: 'UI Artifact',
    text: 'Build an interactive HTML/CSS growth funnel analytics dashboard artifact with a clean dark design.',
  },
];

export default function ChatArea({
  messages, onSendMessage, isStreaming,
  currentSkill, onOpenArtifact, provider, model,
  onToggleArtifactPane, hasArtifacts
}) {
  const [input, setInput] = useState('');
  const endRef    = useRef(null);
  const inputRef  = useRef(null);
  const isEmpty   = messages.length === 0;

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const submit = (text = input) => {
    const val = (text || '').trim();
    if (!val || isStreaming) return;
    onSendMessage(val);
    setInput('');
    inputRef.current?.focus();
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'var(--bg)', overflow:'hidden' }}>

      {/* ── Top bar ─────────────────────────────── */}
      <header style={{
        height: 48,
        borderBottom: '1px solid var(--border)',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        background: 'var(--surface)',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap: 10 }}>
          <span style={{ fontWeight:600, fontSize:13, color:'#fff', letterSpacing:'-0.01em' }}>
            Lenny Growth Assistant
          </span>
          <span style={{
            fontSize:11, padding:'2px 8px',
            background:'var(--muted)', color:'var(--text-dim)',
            borderRadius: 99, border:'1px solid var(--border)',
          }}>
            {model}
          </span>
        </div>

        {hasArtifacts && (
          <button
            onClick={onToggleArtifactPane}
            style={{
              fontSize:11, padding:'4px 10px', cursor:'pointer',
              background:'transparent', color:'var(--accent)',
              border:'1px solid #1e3a5f', borderRadius:6,
              display:'flex', alignItems:'center', gap:5,
              transition:'background 0.15s',
            }}
            onMouseEnter={e=>e.currentTarget.style.background='#1e3a5f33'}
            onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          >
            <Zap size={12} /> Artifacts
          </button>
        )}
      </header>

      {/* ── Message list ────────────────────────── */}
      <div style={{ flex:1, overflowY:'auto' }}>
        {isEmpty ? (
          /* Welcome state */
          <div style={{
            maxWidth: 600, margin:'0 auto',
            padding: '80px 24px 24px',
            display:'flex', flexDirection:'column', gap:32, alignItems:'center',
          }}>
            <div style={{ textAlign:'center' }}>
              <h2 style={{ fontSize:22, fontWeight:600, color:'#fff', letterSpacing:'-0.02em', marginBottom:8 }}>
                What do you want to learn today?
              </h2>
              <p style={{ fontSize:13, color:'var(--text-dim)', lineHeight:1.6, maxWidth:400 }}>
                Ask questions, generate Ship30 essays, or build UI artifacts — all grounded in Lenny's Podcast transcripts.
              </p>
            </div>

            {/* Prompt chips */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, width:'100%' }}>
              {PROMPTS.map((p, i) => (
                <button
                  key={i}
                  onClick={() => submit(p.text)}
                  style={{
                    background:'var(--surface)', border:'1px solid var(--border)',
                    borderRadius:10, padding:'14px 14px', cursor:'pointer',
                    textAlign:'left', color:'var(--text)', transition:'all 0.15s',
                    display:'flex', flexDirection:'column', gap:10,
                  }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor='#3b82f633'; e.currentTarget.style.background='#111113';}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.background='var(--surface)';}}
                >
                  <span style={{ color:'var(--text-dim)', display:'flex', alignItems:'center', gap:6 }}>
                    {p.icon} <span style={{ fontSize:11, fontWeight:500 }}>{p.label}</span>
                  </span>
                  <span style={{ fontSize:11, color:'var(--text-dim)', lineHeight:1.5 }}>{p.text.slice(0,70)}…</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            {messages.map((msg, i) => (
              <MessageItem key={msg.message_id || i} message={msg} onOpenArtifact={onOpenArtifact} />
            ))}
            {isStreaming && messages[messages.length-1]?.content === '' && (
              <div style={{ padding:'16px 24px', display:'flex', alignItems:'center', gap:10, borderBottom:'1px solid var(--border)' }}>
                <span className="typing-dot" />
                <span style={{ fontSize:12, color:'var(--text-dim)' }}>Thinking…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* ── Input bar ───────────────────────────── */}
      <div style={{
        padding:'12px 20px 16px',
        borderTop:'1px solid var(--border)',
        background:'var(--bg)',
        flexShrink: 0,
      }}>
        <div style={{ maxWidth:700, margin:'0 auto', position:'relative' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            rows={2}
            placeholder="Ask anything about Lenny's Podcast…  (Shift+Enter for newline)"
            style={{
              width:'100%', resize:'none',
              background:'var(--surface)',
              border:'1px solid var(--border)',
              borderRadius:12, padding:'12px 48px 12px 14px',
              color:'var(--text)', fontSize:13,
              outline:'none', fontFamily:'inherit',
              lineHeight:1.6, transition:'border-color 0.15s',
            }}
            onFocus={e=>e.target.style.borderColor='#3b82f655'}
            onBlur={e=>e.target.style.borderColor='var(--border)'}
          />
          <button
            onClick={() => submit()}
            disabled={!input.trim() || isStreaming}
            style={{
              position:'absolute', right:10, bottom:10,
              width:32, height:32, borderRadius:8,
              background: input.trim() && !isStreaming ? 'var(--accent)' : 'var(--muted)',
              border:'none', cursor: input.trim() && !isStreaming ? 'pointer' : 'default',
              display:'flex', alignItems:'center', justifyContent:'center',
              color: input.trim() && !isStreaming ? '#fff' : '#52525b',
              transition:'all 0.15s',
            }}
          >
            <ArrowUp size={15} />
          </button>
        </div>
        <p style={{ textAlign:'center', fontSize:10, color:'var(--text-dim)', marginTop:6, opacity:0.6 }}>
          Grounded in Lenny's Podcast transcripts · {provider} / {model}
        </p>
      </div>
    </div>
  );
}
