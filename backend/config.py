import os
from pydantic_settings import BaseSettings
from pydantic import ConfigDict

class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "The Lenny Growth Assistant"
    DEBUG: bool = True

    # Database Settings (PostgreSQL or automatic SQLite fallback)
    DATABASE_URL: str = "sqlite:///./lenny_growth.db"

    # Default LLM Settings
    # qwen2.5:0.5b is the smallest model (~395 MB) that fits in low-RAM laptops.
    # After pulling with `ollama pull qwen2.5:0.5b`, this will work automatically.
    DEFAULT_LLM_PROVIDER: str = "ollama"
    DEFAULT_LLM_MODEL: str = "qwen2.5:0.5b"

    # Ollama Settings
    OLLAMA_BASE_URL: str = "http://localhost:11434"

    # Cloud API Keys (leave blank to use Ollama locally)
    ANTHROPIC_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""

    # Transcripts Directory
    TRANSCRIPTS_DIR: str = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "data", "transcripts", "episodes")
    )

settings = Settings()
