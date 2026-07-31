import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "The Lenny Growth Assistant"
    DEBUG: bool = True
    
    # Database Settings (PostgreSQL default, with automatic SQLite fallback)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./lenny_growth.db"
    )
    
    # Default LLM Settings
    DEFAULT_LLM_PROVIDER: str = os.getenv("DEFAULT_LLM_PROVIDER", "ollama") # "ollama" | "anthropic" | "openai" | "groq"
    DEFAULT_LLM_MODEL: str = os.getenv("DEFAULT_LLM_MODEL", "llama3.2")
    
    # Ollama Settings
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    
    # Cloud API Keys
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
    
    # Transcripts Directory
    TRANSCRIPTS_DIR: str = os.getenv(
        "TRANSCRIPTS_DIR", 
        os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "transcripts", "episodes"))
    )

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
