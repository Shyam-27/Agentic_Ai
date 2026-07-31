# UI/UX Design Document (`design.md`)
## Project: The Lenny Growth Assistant

---

### 1. Design Philosophy & Aesthetic Vision
**The Lenny Growth Assistant** is built around a **Minimalist Workspace Aesthetic** inspired by modern developer platforms (Linear, Claude, Vercel). The interface emphasizes visual clarity, content-first focus, high contrast typography, glassmorphic card overlays, and subtle micro-interactions.

---

### 2. Color Palette & Design Tokens

```css
:root {
  /* Background Palette */
  --bg-primary: #09090b;       /* Zinc 950 - Main background */
  --bg-secondary: #121215;     /* Zinc 900 - Sidebar & Panels */
  --bg-tertiary: #18181b;      /* Zinc 850 - Input fields & cards */
  --bg-hover: #27272a;         /* Zinc 800 - Hover states */

  /* Text & Content */
  --text-primary: #f4f4f5;     /* Zinc 100 - Primary headings & text */
  --text-secondary: #a1a1aa;   /* Zinc 400 - Subtitles & captions */
  --text-muted: #71717a;       /* Zinc 500 - Disabled & placeholders */

  /* Accent Colors */
  --accent-primary: #3b82f6;   /* Electric Blue - Primary buttons & active states */
  --accent-cyan: #06b6d4;      /* Cyan - Skill tags & highlights */
  --accent-purple: #8b5cf6;    /* Purple - Ship30for30 skill indicator */
  --border-subtle: #27272a;    /* Subtle Zinc 800 borders */
  --border-active: #3f3f46;    /* Zinc 700 active borders */
  
  /* Status & Badges */
  --badge-ollama: #10b981;     /* Emerald Green - Local Ollama indicator */
  --badge-cloud: #f59e0b;      /* Amber - Cloud LLM indicator */

  /* Shadows & Glassmorphism */
  --glass-bg: rgba(24, 24, 27, 0.7);
  --glass-border: rgba(255, 255, 255, 0.08);
  --shadow-glow: 0 0 20px rgba(59, 130, 246, 0.15);
}
```

---

### 3. Layout Architecture

The application adopts a **3-Pane Minimalist Workspace Layout**:

```
+---------------------------------------------------------------------------------------------------+
|  [Sidebar Panel]      |  [Main Chat Container]                        |  [Artifact Viewer Panel]  |
|  - App Brand Logo     |  - Model Switcher Header                      |  - Tab Bar (Preview/Code) |
|  - + New Chat Button  |  - Message Stream                             |  - Sandbox Live iframe    |
|  - Chat History List  |    * User Message                             |  - Rendered Markdown      |
|  - Local/Cloud Toggle |    * AI Message + Skill Badge                 |  - Raw Code Editor View   |
|  - Settings Button    |    * "View Artifact" Card                     |  - Copy & Close Actions   |
|                       |  - Prompt Bar & Skill Trigger Hints           |                           |
+---------------------------------------------------------------------------------------------------+
```

#### 3.1 Left Sidebar (260px Collapsible)
- **Header**: Minimalist logo "Lenny Growth AI" with active backend status dot.
- **Action**: Glowing `+ New Chat` button.
- **Session List**: Chronologically grouped chat threads with hover-state title editing and delete icon.
- **Footer**: Integrated **LLM Engine Selector** (Switch between `Ollama Local` and `Cloud Anthropic/OpenAI`) with model status indicator.

#### 3.2 Main Chat Container (Flexible)
- **Top Header**: Active model indicator, selected skill badge, and toggle button to show/hide Artifact Viewer.
- **Message List**:
  - User messages formatted in sleek dark cards (`--bg-tertiary`).
  - AI responses rendered with markdown formatting (headers, bold skimmables, code blocks with syntax highlighting).
  - Active Skill Badge (`Lenny Q&A`, `Ship30for30 Essay`, `Artifact Generator`).
  - Interactive **Artifact Cards**: When an artifact is generated, a sleek card appears inside the stream with a "View Artifact" button that slides open the right pane.
- **Floating Input Bar**: Fixed bottom input box with auto-expanding textarea, action buttons for prompt templates ("Write Ship30for30 Essay", "Q&A on Growth Loops", "Generate Artifact").

#### 3.3 Artifact Viewer (Split-Screen Drawer - 45% Width)
- **Header Bar**: Displays Artifact title, type badge (`HTML`, `MARKDOWN`, `CODE`, `SVG`), tab toggle (`Preview` vs `Code`), copy code button, and close drawer icon.
- **Live Preview Window**: An isolated, secure iframe displaying full HTML/CSS/JS applications or styled markdown documents directly inside the web UI.
- **Code Inspection View**: Syntax-highlighted code editor for instant copying or editing.

---

### 4. Micro-Interactions & Motion Design
- **Smooth Panel Transitions**: CSS `transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1)` when toggling the sidebar or artifact viewer.
- **Streaming Text Pulse**: Pulsing cursor dot while AI streams response tokens.
- **Hover Micro-Animations**: Buttons elevate slightly (`transform: translateY(-1px)`) with subtle glow borders.
- **Toast Notifications**: Minimalist float toasts for key copies, settings updates, and error alerts.
