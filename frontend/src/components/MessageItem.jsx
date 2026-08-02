import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookOpen, PenLine, Code2, ExternalLink, CheckCircle2 } from 'lucide-react';

const SKILL_META = {
  ship30for30: { label: 'Ship30 Essay', color: '#a855f7', icon: <PenLine size={11} /> },
  artifact_gen: { label: 'Artifact',    color: '#06b6d4', icon: <Code2  size={11} /> },
  lenny_qa:     { label: 'Lenny Q&A',  color: '#3b82f6', icon: <BookOpen size={11} /> },
};

export default function MessageItem({ message, onOpenArtifact }) {
  const isUser   = message.role === 'user';
  const skill    = message.skill_used;
  const sources  = message.sources   || [];
  const artifacts = message.artifacts || [];
  const meta     = SKILL_META[skill] || SKILL_META.lenny_qa;

  return (
    <div style={{
      borderBottom: '1px solid var(--border)',
      padding: '18px 24px',
      background: isUser ? 'transparent' : '#0c0c0f',
    }}>
      <div style={{ maxWidth:700, margin:'0 auto' }}>

        {/* Role label + skill badge */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
          <span style={{
            fontSize:11, fontWeight:600,
            color: isUser ? '#a1a1aa' : '#fff',
          }}>
            {isUser ? 'You' : 'Assistant'}
          </span>

          {!isUser && skill && (
            <span style={{
              display:'inline-flex', alignItems:'center', gap:4,
              fontSize:10, padding:'2px 7px', borderRadius:99,
              color: meta.color,
              background: meta.color + '18',
              border: `1px solid ${meta.color}33`,
            }}>
              {meta.icon} {meta.label}
            </span>
          )}
        </div>

        {/* Body */}
        {isUser ? (
          <p style={{ fontSize:13, color:'var(--text)', lineHeight:1.65, whiteSpace:'pre-wrap' }}>
            {message.content}
          </p>
        ) : (
          <div className="prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content || ''}
            </ReactMarkdown>
          </div>
        )}

        {/* Sources */}
        {!isUser && sources.length > 0 && (
          <div style={{ marginTop:12, display:'flex', flexWrap:'wrap', gap:6, alignItems:'center' }}>
            <span style={{ fontSize:10, color:'var(--text-dim)', marginRight:2 }}>Sources:</span>
            {Array.from(new Set(sources.map(s => s.guest))).slice(0,4).map((g, i) => (
              <span key={i} style={{
                fontSize:10, padding:'2px 8px', borderRadius:99,
                background:'var(--muted)', color:'#a1a1aa',
                border:'1px solid var(--border)',
                display:'inline-flex', alignItems:'center', gap:4,
              }}>
                <CheckCircle2 size={9} style={{ color:'#4ade80' }} /> {g}
              </span>
            ))}
          </div>
        )}

        {/* Artifacts */}
        {!isUser && artifacts.length > 0 && (
          <div style={{ marginTop:14, display:'flex', flexDirection:'column', gap:6 }}>
            <span style={{ fontSize:10, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'0.06em' }}>Artifacts</span>
            {artifacts.map(art => (
              <button
                key={art.artifact_id}
                onClick={() => onOpenArtifact(art)}
                style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'10px 14px', borderRadius:9, cursor:'pointer',
                  background:'var(--surface)', border:'1px solid var(--border)',
                  color:'var(--text)', fontFamily:'inherit', textAlign:'left',
                  transition:'all 0.15s',
                }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor='#3b82f655'; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)'; }}
              >
                <div>
                  <div style={{ fontSize:12, fontWeight:500, color:'#fff' }}>{art.title}</div>
                  <div style={{ fontSize:10, color:'var(--text-dim)', marginTop:2, textTransform:'uppercase' }}>{art.type}</div>
                </div>
                <ExternalLink size={13} style={{ color:'var(--text-dim)', flexShrink:0 }} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
