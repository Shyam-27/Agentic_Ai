import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import ArtifactViewer from './components/ArtifactViewer';
import SettingsModal from './components/SettingsModal';

export default function App() {
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [artifacts, setArtifacts] = useState([]);
  const [activeArtifact, setActiveArtifact] = useState(null);
  const [showArtifactPane, setShowArtifactPane] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentSkill, setCurrentSkill] = useState(null);

  // Engine & Model State
  const [provider, setProvider] = useState('ollama');
  const [model, setModel] = useState('qwen2.5:0.5b');
  const [availableModels, setAvailableModels] = useState({ ollama: ['qwen2.5:0.5b'] });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // When provider changes, auto-select a sensible default model
  const handleSetProvider = (p) => {
    setProvider(p);
    if (p === 'ollama') {
      setModel(availableModels.ollama?.[0] || 'qwen2.5:0.5b');
    } else if (p === 'groq') {
      setModel('llama-3.1-8b-instant');
    } else if (p === 'anthropic') {
      setModel('claude-3-5-sonnet-20241022');
    } else if (p === 'openai') {
      setModel('gpt-4o-mini');
    }
  };

  // Load Sessions on Mount
  useEffect(() => {
    fetchSessions();
    fetchAvailableModels();
  }, []);

  // Load session messages when currentSessionId changes
  useEffect(() => {
    if (currentSessionId) {
      fetchSessionDetails(currentSessionId);
      fetchSessionArtifacts(currentSessionId);
    } else {
      setMessages([]);
      setArtifacts([]);
      setActiveArtifact(null);
      setShowArtifactPane(false);
    }
  }, [currentSessionId]);

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
        if (data.length > 0 && !currentSessionId) {
          setCurrentSessionId(data[0].session_id);
        }
      }
    } catch (e) {
      console.error('Error fetching sessions:', e);
    }
  };

  const fetchAvailableModels = async () => {
    try {
      const res = await fetch('/api/settings/models');
      if (res.ok) {
        const data = await res.json();
        const ollamaModels = data.providers?.ollama?.models || [];
        setAvailableModels({ ollama: ollamaModels });
        // Auto-update model if it's not in the available list
        if (ollamaModels.length > 0 && provider === 'ollama') {
          setModel(ollamaModels[0]);
        }
      }
    } catch (e) {
      console.error('Error fetching models:', e);
    }
  };

  const fetchSessionDetails = async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (e) {
      console.error('Error fetching session details:', e);
    }
  };

  const fetchSessionArtifacts = async (sessionId) => {
    try {
      const res = await fetch(`/api/artifacts/session/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setArtifacts(data);
      }
    } catch (e) {
      console.error('Error fetching artifacts:', e);
    }
  };

  const handleNewSession = async () => {
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'New Chat',
          llm_provider: provider,
          llm_model: model
        })
      });
      if (res.ok) {
        const newSess = await res.json();
        setSessions([newSess, ...sessions]);
        setCurrentSessionId(newSess.session_id);
      }
    } catch (e) {
      console.error('Error creating new session:', e);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, { method: 'DELETE' });
      if (res.ok) {
        const remaining = sessions.filter((s) => s.session_id !== sessionId);
        setSessions(remaining);
        if (currentSessionId === sessionId) {
          setCurrentSessionId(remaining.length > 0 ? remaining[0].session_id : null);
        }
      }
    } catch (e) {
      console.error('Error deleting session:', e);
    }
  };

  const handleSendMessage = async (text) => {
    let activeId = currentSessionId;
    if (!activeId) {
      // Auto-create session if none exists
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: text.slice(0, 30), llm_provider: provider, llm_model: model })
      });
      if (res.ok) {
        const newSess = await res.json();
        setSessions([newSess, ...sessions]);
        activeId = newSess.session_id;
        setCurrentSessionId(activeId);
      }
    }

    // Add Optimistic User Message
    const userMsg = {
      message_id: 'temp_user_' + Date.now(),
      session_id: activeId,
      role: 'user',
      content: text,
      created_at: new Date().toISOString()
    };

    // Add Placeholder Assistant Message for Streaming
    const assistantMsg = {
      message_id: 'temp_assistant_' + Date.now(),
      session_id: activeId,
      role: 'assistant',
      content: '',
      skill_used: null,
      sources: [],
      artifacts: [],
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: activeId,
          message: text,
          llm_provider: provider,
          llm_model: model
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {          // ← was line.startswith (lowercase s) — JS crash
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;
            try {
              const data = JSON.parse(jsonStr);

              if (data.type === 'metadata') {
                setCurrentSkill(data.skill);
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.message_id === assistantMsg.message_id
                      ? { ...msg, skill_used: data.skill, sources: data.sources }
                      : msg
                  )
                );
              } else if (data.type === 'token') {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.message_id === assistantMsg.message_id
                      ? { ...msg, content: msg.content + data.content }
                      : msg
                  )
                );
              } else if (data.type === 'artifacts') {
                const newArts = data.artifacts || [];
                setArtifacts((prev) => [...prev, ...newArts]);
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.message_id === assistantMsg.message_id
                      ? { ...msg, artifacts: newArts }
                      : msg
                  )
                );
                if (newArts.length > 0) {
                  setActiveArtifact(newArts[0]);
                  setShowArtifactPane(true);
                }
              }
            } catch (e) {
              console.error('Error parsing SSE line:', e);
            }
          }
        }
      }
    } catch (e) {
      console.error('Error streaming chat:', e);
    } finally {
      setIsStreaming(false);
      fetchSessions(); // Refresh session list title
    }
  };

  const handleOpenArtifact = (art) => {
    setActiveArtifact(art);
    setShowArtifactPane(true);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#09090b]">
      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        provider={provider}
        setProvider={handleSetProvider}
        model={model}
        setModel={setModel}
        availableModels={availableModels}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex h-full overflow-hidden">
        <ChatArea
          messages={messages}
          onSendMessage={handleSendMessage}
          isStreaming={isStreaming}
          currentSkill={currentSkill}
          onOpenArtifact={handleOpenArtifact}
          provider={provider}
          model={model}
          onToggleArtifactPane={() => setShowArtifactPane(!showArtifactPane)}
          hasArtifacts={artifacts.length > 0}
        />

        {/* Side-by-Side Split Screen Artifact Viewer */}
        {showArtifactPane && activeArtifact && (
          <ArtifactViewer
            artifact={activeArtifact}
            onClose={() => setShowArtifactPane(false)}
          />
        )}
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        provider={provider}
        setProvider={setProvider}
        model={model}
        setModel={setModel}
      />
    </div>
  );
}
