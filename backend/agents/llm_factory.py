import json
import httpx
from typing import AsyncGenerator, Dict, Any, List, Optional
from backend.config import settings

class UnifiedLLMEngine:
    @staticmethod
    async def list_ollama_models() -> List[str]:
        """Queries local Ollama instance for installed models."""
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags")
                if res.status_code == 200:
                    data = res.json()
                    models = [m.get("name") for m in data.get("models", [])]
                    return models if models else ["llama3.2"]
        except Exception:
            pass
        return ["llama3.2", "mistral", "qwen2.5"]

    @staticmethod
    async def generate_stream(
        messages: List[Dict[str, str]],
        system_prompt: str,
        provider: str = "ollama",
        model: str = "llama3.2",
        api_key: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Streams LLM tokens from Ollama local or Cloud APIs."""
        provider = (provider or settings.DEFAULT_LLM_PROVIDER).lower()
        model = model or settings.DEFAULT_LLM_MODEL

        # Prepare messages with system prompt
        formatted_messages = []
        if system_prompt:
            formatted_messages.append({"role": "system", "content": system_prompt})
        formatted_messages.extend(messages)

        if provider == "ollama":
            async for token in UnifiedLLMEngine._stream_ollama(formatted_messages, model):
                yield token

        elif provider == "anthropic":
            key = api_key or settings.ANTHROPIC_API_KEY
            if not key:
                yield "[Error: Anthropic API key is missing. Please set ANTHROPIC_API_KEY in settings or use Local Ollama.]"
                return
            async for token in UnifiedLLMEngine._stream_anthropic(formatted_messages, system_prompt, model, key):
                yield token

        elif provider in ["openai", "groq", "openrouter"]:
            async for token in UnifiedLLMEngine._stream_openai_compatible(formatted_messages, provider, model, api_key):
                yield token

        else:
            # Default to Ollama fallback
            async for token in UnifiedLLMEngine._stream_ollama(formatted_messages, model):
                yield token

    @staticmethod
    async def _stream_ollama(messages: List[Dict[str, str]], model: str) -> AsyncGenerator[str, None]:
        url = f"{settings.OLLAMA_BASE_URL}/api/chat"
        payload = {
            "model": model,
            "messages": messages,
            "stream": True
        }
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        yield f"[Ollama Connection Error: HTTP {response.status_code}. Is Ollama running on localhost:11434?]"
                        return

                    buffered_text = ""
                    async for chunk in response.aiter_text():
                        if not chunk:
                            continue

                        buffered_text += chunk
                        while "\n" in buffered_text:
                            line, buffered_text = buffered_text.split("\n", 1)
                            line = line.strip()
                            if not line:
                                continue

                            try:
                                data = json.loads(line)
                                msg = data.get("message", {})
                                content = msg.get("content", "")
                                if content:
                                    yield content
                            except Exception:
                                continue

                    trailing = buffered_text.strip()
                    if trailing:
                        try:
                            data = json.loads(trailing)
                            msg = data.get("message", {})
                            content = msg.get("content", "")
                            if content:
                                yield content
                        except Exception:
                            pass
        except httpx.ConnectError:
            yield f"[Ollama Offline: Could not connect to {settings.OLLAMA_BASE_URL}. Please start Ollama (`ollama serve`) or switch to Cloud LLM in settings.]"
        except Exception as e:
            yield f"[Ollama Stream Error: {type(e).__name__}: {str(e)}]"

    @staticmethod
    async def _stream_anthropic(messages: List[Dict[str, str]], system_prompt: str, model: str, api_key: str) -> AsyncGenerator[str, None]:
        url = "https://api.anthropic.com/v1/messages"
        headers = {
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        user_messages = [m for m in messages if m["role"] != "system"]
        payload = {
            "model": model if "claude" in model else "claude-3-5-sonnet-20241022",
            "system": system_prompt,
            "messages": user_messages,
            "max_tokens": 4096,
            "stream": True
        }
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", url, headers=headers, json=payload) as response:
                    if response.status_code != 200:
                        err_text = await response.aread()
                        yield f"[Anthropic API Error ({response.status_code}): {err_text.decode('utf-8')}]"
                        return
                    async for line in response.aiter_lines():
                        if line.startswith("data: "):
                            data_str = line[6:]
                            if data_str == "[DONE]":
                                break
                            try:
                                data = json.loads(data_str)
                                if data.get("type") == "content_block_delta":
                                    delta = data.get("delta", {})
                                    if delta.get("type") == "text_delta":
                                        yield delta.get("text", "")
                            except Exception:
                                continue
        except Exception as e:
            yield f"[Anthropic Error: {str(e)}]"

    @staticmethod
    async def _stream_openai_compatible(messages: List[Dict[str, str]], provider: str, model: str, api_key: Optional[str]) -> AsyncGenerator[str, None]:
        if provider == "openai":
            url = "https://api.openai.com/v1/chat/completions"
            key = api_key or settings.OPENAI_API_KEY
            default_model = "gpt-4o"
        elif provider == "groq":
            url = "https://api.groq.com/openai/v1/chat/completions"
            key = api_key or settings.GROQ_API_KEY
            default_model = "llama-3.3-70b-versatile"
        else: # openrouter
            url = "https://openrouter.ai/api/v1/chat/completions"
            key = api_key or settings.OPENROUTER_API_KEY
            default_model = "anthropic/claude-3.5-sonnet"

        if not key:
            yield f"[Error: {provider.upper()} API key is missing. Please set in settings.]"
            return

        headers = {
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": model if model else default_model,
            "messages": messages,
            "stream": True
        }
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", url, headers=headers, json=payload) as response:
                    if response.status_code != 200:
                        err_bytes = await response.aread()
                        yield f"[{provider.upper()} API Error ({response.status_code}): {err_bytes.decode('utf-8')}]"
                        return
                    async for line in response.aiter_lines():
                        if line.startswith("data: "):
                            data_str = line[6:].strip()
                            if data_str == "[DONE]":
                                break
                            try:
                                data = json.loads(data_str)
                                choices = data.get("choices", [])
                                if choices:
                                    delta = choices[0].get("delta", {})
                                    content = delta.get("content", "")
                                    if content:
                                        yield content
                            except Exception:
                                continue
        except Exception as e:
            yield f"[{provider.upper()} Error: {str(e)}]"
