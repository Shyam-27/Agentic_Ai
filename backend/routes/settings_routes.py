from fastapi import APIRouter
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
                "name": "Groq",
                "models": ["llama-3.3-70b-versatile", "mixtral-8x7b-32768", "gemma2-9b-it"],
                "requires_api_key": True,
                "has_api_key": bool(settings.GROQ_API_KEY)
            },
            "openrouter": {
                "name": "OpenRouter",
                "models": ["anthropic/claude-3.5-sonnet", "meta-llama/llama-3.3-70b-instruct", "google/gemini-2.0-flash-exp:free"],
                "requires_api_key": True,
                "has_api_key": bool(settings.OPENROUTER_API_KEY)
            }
        }
    }
