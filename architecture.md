# Architecture & Technical Specification (`architecture.md`)
## Project: The Lenny Growth Assistant

---

### 1. System Architecture Overview

```
                          +---------------------------------------+
                          |      Frontend Web Workspace           |
                          | (React + Vite + Minimalist CSS Theme) |
                          +-------------------|-------------------+
                                              | REST / SSE Stream
                                              v
                          +---------------------------------------+
                          |       FastAPI Backend API             |
                          |  - Session Router                     |
                          |  - Chat Stream Router                 |
                          |  - Settings & LLM Config Router       |
                          +-------------------|-------------------+
                                              |
        +-------------------------------------+-------------------------------------+
        |                                     |                                     |
        v                                     v                                     v
+-----------------------+         +-----------------------+         +-----------------------+
|  PostgreSQL Database  |         |  Agentic Router &     |         |  Lenny Transcript     |
| (SQLAlchemy / AsyncPG |         |  Skill Synthesizer    |         |  RAG Engine           |
| + SQLite Fallback)    |         |  - Lenny Q&A          |         |  - Ingestion Pipeline |
|  - ChatSession        |         |  - Ship30for30 Essay  |         |  - BM25 / Vector Search|
|  - ChatMessage        |         |  - Artifact Generator |         |  - Grounding Context  |
|  - Artifact           |         +-----------|-----------+         +-----------------------+
+-----------------------+                     |
                                              v
                                  +-----------------------+
                                  | Unified LLM Engine    |
                                  |  - Ollama (Local)     |
                                  |  - Anthropic / OpenAI |
                                  |  - Groq / OpenRouter  |
                                  +-----------------------+
```

---

### 2. Database Schema (PostgreSQL / SQLAlchemy)

The database schema is built using SQLAlchemy with full compatibility for **PostgreSQL (Supabase/Railway)** and a zero-config **SQLite fallback** (`lenny_growth.db`).

#### 2.1 Entity Relationship Diagram (ERD)
```
+------------------------+          +------------------------+          +------------------------+
|      chat_sessions     |          |     chat_messages      |          |       artifacts        |
+------------------------+          +------------------------+          +------------------------+
| PK session_id (UUID)   |<--------1| PK message_id (UUID)   |<--------1| PK artifact_id (UUID)  |
|    title (VARCHAR)     |  1     N | FK session_id (UUID)   |  1     N | FK message_id (UUID)   |
|    llm_provider (STR)  |--------->|    role (USER/AI/SYS)  |--------->| FK session_id (UUID)   |
|    llm_model (STR)     |          |    content (TEXT)      |          |    title (VARCHAR)     |
|    created_at (TS)     |          |    skill_used (STR)    |          |    type (HTML/MD/CODE) |
|    updated_at (TS)     |          |    sources (JSONB/STR) |          |    content (TEXT)      |
+------------------------+          |    created_at (TS)     |          |    created_at (TS)     |
                                    +------------------------+          +------------------------+
```

#### 2.2 SQLAlchemy Models Summary
- `ChatSession`: Represents an isolated conversation session (like ChatGPT).
- `ChatMessage`: Stores message contents, role (`user`, `assistant`, `system`), metadata, skill executed, and grounded sources.
- `Artifact`: Stores generated HTML/CSS/JS, Markdown, or Code artifacts linked to session and message.

---

### 3. FastAPI Endpoints API Specification

| Category | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Sessions** | `POST` | `/api/sessions` | Create a new chat session |
| **Sessions** | `GET` | `/api/sessions` | List all user chat sessions |
| **Sessions** | `GET` | `/api/sessions/{session_id}` | Get session details & message history |
| **Sessions** | `DELETE`| `/api/sessions/{session_id}` | Delete a chat session |
| **Chat & AI**| `POST` | `/api/chat/stream` | Stream AI response with Agent routing & skill execution |
| **Artifacts**| `GET` | `/api/sessions/{session_id}/artifacts` | Get all generated artifacts for a session |
| **Artifacts**| `GET` | `/api/artifacts/{artifact_id}` | Get single artifact details |
| **Settings** | `GET` | `/api/settings/models` | List available local Ollama and Cloud LLM models |
| **Settings** | `POST` | `/api/settings/config` | Update global/session default LLM provider & API keys |

---

### 4. Agentic Routing Logic & Skill Architecture

When a user submits a prompt, the system passes through the **Agentic Skill Router**:

```mermaid
graph TD
    A[User Prompt] --> B{Agentic Router}
    B -->|Product Q&A / Growth Strategy| C[Lenny Q&A Skill]
    B -->|Essay / Article / Ship30for30| D[Ship30for30 Skill]
    B -->|HTML / Landing Page / Code / Artifact| E[Artifact Generator Skill]
    
    C --> F[Retrieve Transcript Context via RAG Engine]
    D --> F
    E --> G[Synthesize Artifact Code & Tags]
    
    F --> H[Generate LLM Stream Response]
    G --> H
    H --> I[Stream to Frontend UI & Render Side-by-Side Artifact]
```

#### 4.1 Skill Specifications
1. **Lenny Q&A Skill (`lenny_qa`)**:
   - Queries RAG engine across ~300 episode transcripts.
   - Grounded strictly in transcript context. Cites guest names (e.g. Brian Chesky, Shreyas Doshi, Elena Verna).
2. **Ship30for30 Content Generator Skill (`ship30for30`)**:
   - Transforms prompt and transcript insights into a ~1250-word essay.
   - Applies Ship30for30 formatting rules: Strong magnetic hook, bold skimmable lines, bullet points, structured sections, and clear actionable takeaways.
3. **Artifact Generator Skill (`artifact_gen`)**:
   - Emits tagged XML block:
     `<artifact id="art_123" title="Growth Funnel Dashboard" type="html"> ... HTML/CSS/JS ... </artifact>`
   - Frontend automatically detects `<artifact>` tags, extracts content, saves to database, and presents an interactive "View Artifact" trigger button.

---

### 5. LLM Toggle Switch Architecture (Cloud & Local Ollama)

The application features a **Unified LLM Provider Interface**:

```python
class UnifiedLLMEngine:
    async def generate_stream(prompt: str, system_prompt: str, config: LLMConfig):
        if config.provider == "ollama":
            # Connect to local Ollama instance http://localhost:11434/api/chat
            yield local_ollama_stream(...)
        elif config.provider == "anthropic":
            # Connect to Anthropic Claude API
            yield anthropic_stream(...)
        elif config.provider == "openai":
            # Connect to OpenAI GPT-4o API
            yield openai_stream(...)
        elif config.provider in ["groq", "openrouter"]:
            # Connect to OpenAI-compatible OpenRouter/Groq API
            yield openrouter_stream(...)
```
