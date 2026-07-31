# Product Requirement Document (PRD)
## Project: The Lenny Growth Assistant

---

### 1. Executive Summary & Objective
**The Lenny Growth Assistant** is an AI-powered conversational web application designed for product managers, growth leads, founders, and AI engineers. The application ingests transcripts from *Lenny's Podcast*, enables deep Q&A grounded strictly in expert insights, synthesizes takeaways into high-impact **Ship30for30-style essays**, and generates interactive code and document **artifacts** that render live inside a modern split-screen workspace.

---

### 2. Target Audience & Core Personas
1. **Product Managers & Growth Leads**: Looking for actionable frameworks (growth loops, pricing strategies, product-led growth) grounded in real-world interviews from tech leaders.
2. **Creators & Content Marketers**: Wanting to transform long-form transcript knowledge into viral, skimmable Ship30for30-style essays (~1250 words).
3. **Technical Evaluators & Developers**: Testing hybrid AI architectures that run seamlessly on local LLMs (via Ollama) or Cloud LLMs (Anthropic Claude, OpenAI, Groq, OpenRouter).

---

### 3. Key Capabilities & Requirements

#### 3.1 Session & Context Management (ChatGPT Experience)
- **FastAPI Backend**: High-performance REST & streaming endpoints for session control.
- **Persistent Sessions**: Every chat session maintains its own message thread and artifact history.
- **Database Storage**: PostgreSQL (compatible with Supabase & Railway via SQLAlchemy) with zero-config SQLite fallback for local running (`lenny_growth.db`).
- **Session Controls**: Create new chat, list past sessions, rename, search, and delete sessions.

#### 3.2 Flexible Hybrid LLM Configuration
- **Local Engine (Mandatory for Offline/Local Demo)**: Full support for local models via **Ollama** (`llama3.2`, `mistral`, `qwen2.5`, `phi4`, etc.) running on `http://localhost:11434`.
- **Cloud Provider Engine**: Direct integration option for Cloud LLMs (Anthropic Claude 3.5 Sonnet, OpenAI GPT-4o, Groq Llama-3.3-70B, OpenRouter).
- **Dynamic Switch UI**: Top bar / sidebar toggle to dynamically switch model engines per session without restarting the server.

#### 3.3 Transcript Knowledge Base & RAG Engine
- **Data Source**: Transcripts from *Lenny's Podcast* (`https://github.com/ChatPRD/lennys-podcast-transcripts`).
- **Ingestion & Indexing Engine**: Automated ingestion of ~300 episode markdown files, building a hybrid BM25 + Vector embedding search index.
- **Strict Grounding (Q&A Skill)**: Questions regarding product management and growth are answered strictly based on guest insights, citing guest names and episode takeaways.

#### 3.4 Specialized Agent Skills
- **Skill 1: Lenny Q&A Engine**: Strict factual Q&A using transcript retrieval context.
- **Skill 2: Ship30for30 Content Generator**: Synthesizes insights into an essay format:
  - Length: ~1,250 words.
  - Structure: Strong magnetic hook, bold skimmable text, bulleted lists, clear key takeaways, and structured summary.
- **Skill 3: Artifact Generator**: Detects requests for HTML/CSS landing pages, interactive UI widgets, Markdown summaries, or code components. Emits `<artifact id="..." title="..." type="...">` tags.

#### 3.5 Artifact Viewer UI (Claude-style Workspace)
- **Side-by-Side Workspace**: Split-screen interface with chat on the left and Artifact Viewer on the right.
- **Live HTML/CSS/JS Sandbox**: Native iframe rendering for generated web components, landing pages, and interactive mini-apps.
- **Markdown & Code Viewer**: Tabbed view allowing users to switch between live preview, rendered markdown, and raw code with one-click copy.

---

### 4. Non-Functional Requirements
- **Performance**: Response streaming start time < 1.5s on Cloud LLMs and < 3s on local Ollama models.
- **Design System**: Minimalist Dark Theme (`#09090b`, zinc gray accents, glassmorphic cards, crisp typography).
- **Reliability**: Graceful handling of missing API keys, Ollama offline states, and DB connection errors with clear UI notifications.

---

### 5. Success Metrics
1. 100% accurate session persistence across page reloads.
2. Grounded Q&A responses citing Lenny's podcast guests correctly.
3. Clean rendering of HTML/CSS artifacts inside the embedded viewer without external redirects.
4. Seamless 1-click model switching between local Ollama and Cloud APIs.
