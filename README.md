# The Lenny Growth Assistant 🚀

> An AI-powered full-stack conversational application built on **FastAPI**, **PostgreSQL / SQLite**, **Ollama Local LLMs**, **Cloud APIs**, and **Lenny's Podcast Transcripts**, featuring a **Claude-style Split-Screen Artifact Viewer** and **Ship30for30 Content Generation**.

---

## 🎯 Architecture Overview

```
+-----------------------------------------------------------------------------------+
|                           Frontend Web Workspace                                  |
|         React + Vite + Minimalist Design System + Live Artifact Sandbox           |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v  REST / SSE Token Stream
+-----------------------------------------------------------------------------------+
|                             FastAPI Backend API                                   |
|   - Session Router  - Chat Stream Router  - Settings Router  - Artifact Router    |
+-----------------------------------------+-----------------------------------------+
                                          |
        +---------------------------------+---------------------------------+
        |                                 |                                 |
        v                                 v                                 v
+------------------------+     +------------------------+     +------------------------+
| PostgreSQL / SQLite DB |     | Agent Router & Skills  |     | Transcript RAG Engine  |
| - ChatSessions         |     | - Lenny Q&A            |     | - Ingests ~300 Episodes|
| - ChatMessages         |     | - Ship30for30 Essay    |     | - BM25 / Token Search  |
| - Artifacts            |     | - Artifact Generator   |     | - Grounding Context    |
+------------------------+     +-----------+------------+     +------------------------+
                                           |
                                           v
                               +------------------------+
                               |  Unified LLM Engine    |
                               |  - Ollama (Local)      |
                               |  - Anthropic Claude    |
                               |  - OpenAI / Groq       |
                               +------------------------+
```

### Key Highlights
1. **Agentic Router & Specialized Skills**:
   - **Lenny Q&A Skill**: Answers product and growth questions strictly grounded in guest insights across ~300 podcast transcripts.
   - **Ship30for30 Content Generator Skill**: Synthesizes takeaways into ~1,250-word atomic essays featuring magnetic hooks, bold skimmable lines, bullet points, and actionable steps.
   - **Artifact Generator Skill**: Generates interactive HTML/CSS UI components, SVG diagrams, and markdown documents embedded in special `<artifact>` tags.
2. **Claude-Style Split-Screen Artifact Viewer**:
   - Side-by-side workspace with a live iframe sandbox for executing generated HTML/CSS/JS components natively inside the app.
3. **Flexible LLM Engine Toggle**:
   - Seamless 1-click toggle between **Local LLMs via Ollama** (`llama3.2`, `mistral`, `qwen2.5`) and **Cloud APIs** (Anthropic Claude, OpenAI, Groq, OpenRouter).
4. **PostgreSQL Persistence with Zero-Config Fallback**:
   - Production support for PostgreSQL (Supabase/Railway) with an automatic SQLite fallback (`lenny_growth.db`) for immediate local evaluation without external DB dependencies.

---

## 📄 Documentation Links
- 📘 [PRD.md](file:///d:/Agentic%20Ai/PRD.md) - Product Requirement Document & Core Capabilities
- 🎨 [design.md](file:///d:/Agentic%20Ai/design.md) - Minimalist UI/UX Design System & Token Specification
- 🏗️ [architecture.md](file:///d:/Agentic%20Ai/architecture.md) - Database Schema ERD, API Endpoints & Routing Logic

---

## 🛠️ Step-by-Step Local Setup & Evaluation Guide

### 1. Prerequisites
- **Python**: 3.10+
- **Node.js**: 18+
- **Ollama**: (Mandatory for local demo) Download from [Ollama.com](https://ollama.com)

### 2. Install Local Ollama Model
In your terminal, run:
```bash
ollama pull llama3.2
# or
ollama pull mistral
```
Ensure Ollama server is running locally on `http://localhost:11434`.

### 3. Clone Repository & Setup Environment
```bash
cd "d:\Agentic Ai"
```

Create a `.env` file (optional, defaults are configured automatically):
```env
DEFAULT_LLM_PROVIDER=ollama
DEFAULT_LLM_MODEL=llama3.2
OLLAMA_BASE_URL=http://localhost:11434
# Optional Cloud Keys:
# ANTHROPIC_API_KEY=sk-ant-...
# OPENAI_API_KEY=sk-...
# GROQ_API_KEY=gsk_...
# DATABASE_URL=postgresql://user:pass@localhost:5432/lenny_db
```

### 4. Install Python Dependencies
```bash
python -m pip install -r requirements.txt
```

### 5. Build Frontend Assets & Start Server
```bash
# Build Frontend
cd frontend
npm install
npm run build
cd ..

# Start FastAPI Server
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

### 6. Access Application
Open your browser and navigate to:
👉 **[http://localhost:8000](http://localhost:8000)**

---

## 🧪 Testing Features
1. **Lenny Q&A**: Ask `"What did Brian Chesky say about founder-led mode?"`
2. **Ship30for30 Essay**: Ask `"Write a Ship30for30 essay on product-led growth based on Lenny's podcast."`
3. **Artifact Generation**: Ask `"Build an interactive HTML/CSS growth funnel analytics dashboard artifact."`
4. **Local / Cloud LLM Toggle**: Use the left sidebar toggle to switch between Ollama and Cloud models.
