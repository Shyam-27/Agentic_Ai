import os
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.agents.llm_factory import UnifiedLLMEngine
from backend.config import settings

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("/models")
async def get_available_models():
    """Returns available Local Ollama models and Cloud LLM options."""
    ollama_models = await UnifiedLLMEngine.list_ollama_models()

    return {
        "default_provider": settings.DEFAULT_LLM_PROVIDER,
        "default_model": settings.DEFAULT_LLM_MODEL,
        "providers": {
            "ollama": {
                "name": "Ollama (Local LLM)",
                "base_url": settings.OLLAMA_BASE_URL,
                "models": ollama_models,
                "requires_api_key": False
            },
            "anthropic": {
                "name": "Anthropic Claude",
                "models": ["claude-3-5-sonnet-20241022", "claude-3-haiku-20240307", "claude-3-5-haiku-20241022"],
                "requires_api_key": True,
                "has_api_key": bool(settings.ANTHROPIC_API_KEY)
            },
            "openai": {
                "name": "OpenAI",
                "models": ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
                "requires_api_key": True,
                "has_api_key": bool(settings.OPENAI_API_KEY)
            },
            "groq": {
                "name": "Groq (Free Tier)",
                "models": ["llama-3.1-8b-instant", "llama-3.3-70b-versatile", "mixtral-8x7b-32768", "gemma2-9b-it"],
                "requires_api_key": True,
                "has_api_key": bool(settings.GROQ_API_KEY)
            },
            "openrouter": {
                "name": "OpenRouter",
                "models": ["meta-llama/llama-3.3-70b-instruct", "anthropic/claude-3.5-sonnet", "google/gemini-2.0-flash-exp:free"],
                "requires_api_key": True,
                "has_api_key": bool(settings.OPENROUTER_API_KEY)
            }
        }
    }

class ConfigUpdate(BaseModel):
    ollama_base_url: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    groq_api_key: Optional[str] = None
    openrouter_api_key: Optional[str] = None

@router.post("/config")
async def update_config(config: ConfigUpdate):
    """Writes API keys to the .env file for persistence across restarts."""
    env_path = os.path.join(os.path.dirname(__file__), "..", "..", ".env")
    env_path = os.path.abspath(env_path)

    # Read existing .env if it exists
    existing_lines = []
    if os.path.exists(env_path):
        with open(env_path, "r") as f:
            existing_lines = f.readlines()

    updates = {}
    if config.anthropic_api_key:
        updates["ANTHROPIC_API_KEY"] = config.anthropic_api_key
        settings.ANTHROPIC_API_KEY = config.anthropic_api_key
    if config.openai_api_key:
        updates["OPENAI_API_KEY"] = config.openai_api_key
        settings.OPENAI_API_KEY = config.openai_api_key
    if config.groq_api_key:
        updates["GROQ_API_KEY"] = config.groq_api_key
        settings.GROQ_API_KEY = config.groq_api_key
    if config.openrouter_api_key:
        updates["OPENROUTER_API_KEY"] = config.openrouter_api_key
        settings.OPENROUTER_API_KEY = config.openrouter_api_key
    if config.ollama_base_url:
        updates["OLLAMA_BASE_URL"] = config.ollama_base_url
        settings.OLLAMA_BASE_URL = config.ollama_base_url

    # Merge updates into existing lines
    new_lines = []
    updated_keys = set()
    for line in existing_lines:
        key = line.split("=")[0].strip() if "=" in line else None
        if key and key in updates:
            new_lines.append(f"{key}={updates[key]}\n")
            updated_keys.add(key)
        else:
            new_lines.append(line)

    # Append any new keys not already in the file
    for key, value in updates.items():
        if key not in updated_keys:
            new_lines.append(f"{key}={value}\n")

    with open(env_path, "w") as f:
        f.writelines(new_lines)

    return {"success": True, "message": f"Updated {len(updates)} setting(s) in .env file."}
