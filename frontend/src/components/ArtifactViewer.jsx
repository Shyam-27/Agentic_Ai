import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, Eye, Code, Copy, Check } from 'lucide-react';

export default function ArtifactViewer({ artifact, onClose }) {
  const [tab, setTab]     = useState('preview');
  const [copied, setCopied] = useState(false);

  if (!artifact) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const Preview = () => {
    if (artifact.type === 'html' || artifact.type === 'svg') {
      return (
        <iframe
          title={artifact.title}
          srcDoc={artifact.content}
          className="w-full h-full"
          style={{ width:'100%', height:'100%', border:'none', background:'#fff' }}
          sandbox="allow-scripts allow-modals allow-forms"
        />
      );
    }
    return (
      <div className="prose" style={{ padding:24, overflowY:'auto', height:'100%', maxWidth:'none' }}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{artifact.content}</ReactMarkdown>
      </div>
    );
  };

  const tabBtn = (id, Icon, label) => (
    <button
      onClick={() => setTab(id)}
      style={{
        display:'flex', alignItems:'center', gap:5,
        padding:'4px 10px', borderRadius:6, border:'none', cursor:'pointer',
        fontFamily:'inherit', fontSize:11, fontWeight:500, transition:'all 0.15s',
        background: tab === id ? 'var(--accent)' : 'transparent',
        color: tab === id ? '#fff' : 'var(--text-dim)',
      }}
    >
      <Icon size={12} /> {label}
    </button>
  );

  const iconBtn = (onClick, Icon, title, extra = {}) => (
    <button
      onClick={onClick}
      title={title}
      style={{
        padding:5, borderRadius:6, border:'1px solid var(--border)',
        background:'var(--muted)', color:'var(--text-dim)',
        cursor:'pointer', display:'flex', alignItems:'center',
        transition:'color 0.15s',
        ...extra,
      }}
      onMouseEnter={e=>e.currentTarget.style.color='#fff'}
      onMouseLeave={e=>e.currentTarget.style.color='var(--text-dim)'}
    >
      <Icon size={13} />
    </button>
  );

  return (
    <div className="slide-in" style={{
      width:'44%', flexShrink:0, height:'100%',
      background:'var(--surface)',
      borderLeft:'1px solid var(--border)',
      display:'flex', flexDirection:'column',
      boxShadow:'-8px 0 24px rgba(0,0,0,0.4)',
    }}>
      {/* Header */}
      <div style={{
        padding:'10px 14px', borderBottom:'1px solid var(--border)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0,
      }}>
        <div style={{ overflow:'hidden' }}>
          <div style={{ fontSize:12, fontWeight:600, color:'#fff', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {artifact.title}
          </div>
          <div style={{ fontSize:10, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:1 }}>
            {artifact.type}
          </div>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          {/* Tab toggle */}
          <div style={{ display:'flex', background:'var(--bg)', borderRadius:7, padding:2, border:'1px solid var(--border)', gap:2 }}>
            {tabBtn('preview', Eye, 'Preview')}
            {tabBtn('code', Code, 'Code')}
          </div>
          {iconBtn(handleCopy, copied ? Check : Copy, 'Copy')}
          {iconBtn(onClose, X, 'Close')}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex:1, overflow:'hidden', background: tab === 'preview' && (artifact.type === 'html' || artifact.type === 'svg') ? '#fff' : 'var(--bg)' }}>
        {tab === 'preview' ? <Preview /> : (
          <pre style={{
            height:'100%', overflow:'auto', margin:0,
            padding:20, fontSize:12, lineHeight:1.65,
            fontFamily:"'JetBrains Mono', monospace",
            color:'var(--text)', background:'var(--bg)',
          }}>
            <code>{artifact.content}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
