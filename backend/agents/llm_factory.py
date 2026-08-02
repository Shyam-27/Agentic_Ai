import json
import httpx
from typing import AsyncGenerator, Dict, Any, List, Optional
from backend.config import settings

class UnifiedLLMEngine:
    @staticmethod
    async def list_ollama_models() -> List[str]:
        """Queries local Ollama instance for installed models."""
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                res = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags")
                if res.status_code == 200:
                    data = res.json()
                    models = [m.get("name") for m in data.get("models", [])]
                    return models if models else []
        except Exception:
            pass
        return []

    @staticmethod
    async def generate_stream(
        messages: List[Dict[str, str]],
        system_prompt: str,
        provider: str = "ollama",
        model: str = "llama3.2:latest",
        api_key: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Streams LLM tokens from Ollama local or Cloud APIs."""
        provider = (provider or settings.DEFAULT_LLM_PROVIDER).lower()
        model = model or settings.DEFAULT_LLM_MODEL

        # Build the messages list with system prompt included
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
                yield "⚠️ **Anthropic API key is missing.** Please open Settings (⚙️ in the sidebar) and enter your `ANTHROPIC_API_KEY`, or switch the engine to **Local Ollama**."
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
            async with httpx.AsyncClient(timeout=180.0) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code == 404:
                        yield (
                            f"⚠️ **Ollama model `{model}` not found.**\n\n"
                            f"Run this command in a terminal to pull it:\n```\nollama pull {model}\n```\n\n"
                            f"Or switch to a **Cloud LLM** (e.g. Groq - free tier) in the sidebar settings."
                        )
                        return
                    if response.status_code == 500:
                        err_body = await response.aread()
                        err_text = err_body.decode("utf-8", errors="ignore")
                        if "out-of-memory" in err_text or "allocate" in err_text:
                            yield (
                                f"⚠️ **Out of Memory — Model `{model}` is too large for your available RAM.**\n\n"
                                f"**Option 1 (Recommended):** Pull a smaller model:\n"
                                f"```\nollama pull qwen2.5:0.5b\n```\n"
                                f"Then change the model in the sidebar to `qwen2.5:0.5b`.\n\n"
                                f"**Option 2:** Use a free Cloud API (Groq):\n"
                                f"1. Go to [console.groq.com](https://console.groq.com) and create a free account\n"
                                f"2. Copy your API key\n"
                                f"3. Click **⚙️ Settings** in the sidebar → paste your **Groq API key**\n"
                                f"4. Toggle the engine to **Cloud API** → pick **Groq**\n"
                            )
                        else:
                            yield f"⚠️ **Ollama Error (HTTP 500):** {err_text[:300]}"
                        return
                    if response.status_code != 200:
                        yield f"⚠️ **Ollama Connection Error: HTTP {response.status_code}.** Is Ollama running? Try `ollama serve` in a terminal."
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

                    # flush any trailing partial line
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
            yield (
                "⚠️ **Ollama is not running.**\n\n"
                "Start it by opening a terminal and running:\n```\nollama serve\n```\n\n"
                "Or switch to **Cloud API → Groq** (free tier) in the sidebar."
            )
        except httpx.TimeoutException:
            yield "⚠️ **Ollama timed out.** The model may be loading — try again in a few seconds."
        except Exception as e:
            yield f"⚠️ **Ollama Stream Error:** `{type(e).__name__}: {str(e)}`"

    @staticmethod
    async def _stream_anthropic(messages: List[Dict[str, str]], system_prompt: str, model: str, api_key: str) -> AsyncGenerator[str, None]:
        url = "https://api.anthropic.com/v1/messages"
        headers = {
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        # Anthropic does not want 'system' inside messages array
        user_messages = [m for m in messages if m["role"] != "system"]
        payload = {
            "model": model if "claude" in model else "claude-3-5-sonnet-20241022",
            "system": system_prompt,
            "messages": user_messages,
            "max_tokens": 4096,
            "stream": True
        }
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream("POST", url, headers=headers, json=payload) as response:
                    if response.status_code == 401:
                        yield "⚠️ **Anthropic API key is invalid.** Check your key in Settings."
                        return
                    if response.status_code != 200:
                        err_text = await response.aread()
                        yield f"⚠️ **Anthropic API Error ({response.status_code}):** {err_text.decode('utf-8')[:300]}"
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
            yield f"⚠️ **Anthropic Error:** {str(e)}"

    @staticmethod
    async def _stream_openai_compatible(messages: List[Dict[str, str]], provider: str, model: str, api_key: Optional[str]) -> AsyncGenerator[str, None]:
        if provider == "openai":
            url = "https://api.openai.com/v1/chat/completions"
            key = api_key or settings.OPENAI_API_KEY
            default_model = "gpt-4o-mini"
        elif provider == "groq":
            url = "https://api.groq.com/openai/v1/chat/completions"
            key = api_key or settings.GROQ_API_KEY
            default_model = "llama-3.1-8b-instant"
        else:  # openrouter
            url = "https://openrouter.ai/api/v1/chat/completions"
            key = api_key or settings.OPENROUTER_API_KEY
            default_model = "meta-llama/llama-3.1-8b-instruct:free"

        if not key:
            provider_urls = {
                "groq": "https://console.groq.com",
                "openai": "https://platform.openai.com/api-keys",
                "openrouter": "https://openrouter.ai/keys"
            }
            signup_url = provider_urls.get(provider, "")
            yield (
                f"⚠️ **{provider.upper()} API key is missing.**\n\n"
                f"1. Get a free API key at: {signup_url}\n"
                f"2. Click **⚙️ Settings** in the sidebar\n"
                f"3. Paste your {provider.upper()} API key and save\n"
            )
            return

        headers = {
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": model or default_model,
            "messages": messages,
            "stream": True
        }
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream("POST", url, headers=headers, json=payload) as response:
                    if response.status_code == 401:
                        yield f"⚠️ **{provider.upper()} API key is invalid or expired.** Please update it in Settings (⚙️)."
                        return
                    if response.status_code != 200:
                        err_bytes = await response.aread()
                        yield f"⚠️ **{provider.upper()} API Error ({response.status_code}):** {err_bytes.decode('utf-8')[:300]}"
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
            yield f"⚠️ **{provider.upper()} Error:** {str(e)}"
