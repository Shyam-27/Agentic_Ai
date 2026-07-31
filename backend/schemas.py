from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime

class ArtifactBase(BaseModel):
    title: str
    type: str  # "html" | "markdown" | "code" | "svg"
    content: str

class ArtifactCreate(ArtifactBase):
    session_id: str
    message_id: Optional[str] = None

class ArtifactResponse(ArtifactBase):
    artifact_id: str
    session_id: str
    message_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ChatMessageResponse(BaseModel):
    message_id: str
    session_id: str
    role: str
    content: str
    skill_used: Optional[str] = None
    sources: Optional[List[Any]] = None
    created_at: datetime
    artifacts: Optional[List[ArtifactResponse]] = []

    class Config:
        from_attributes = True

class SessionBase(BaseModel):
    title: Optional[str] = "New Chat"
    llm_provider: Optional[str] = "ollama"
    llm_model: Optional[str] = "llama3.2"

class SessionCreate(SessionBase):
    pass

class SessionUpdate(BaseModel):
    title: Optional[str] = None
    llm_provider: Optional[str] = None
    llm_model: Optional[str] = None

class SessionResponse(SessionBase):
    session_id: str
    created_at: datetime
    updated_at: datetime
    messages: Optional[List[ChatMessageResponse]] = []

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    session_id: str
    message: str
    llm_provider: Optional[str] = None
    llm_model: Optional[str] = None

class LLMConfig(BaseModel):
    provider: str  # "ollama" | "anthropic" | "openai" | "groq"
    model: str
    api_key: Optional[str] = None
    base_url: Optional[str] = None
