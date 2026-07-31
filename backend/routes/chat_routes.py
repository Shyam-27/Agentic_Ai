import json
import uuid
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import ChatSession, ChatMessage
from backend.schemas import ChatRequest
from backend.agents.router import AgenticRouter

router = APIRouter(prefix="/api/chat", tags=["Chat"])

@router.post("/stream")
async def stream_chat(request: ChatRequest, db: Session = Depends(get_db)):
    """Streams AI assistant response for a given chat session via Server-Sent Events (SSE)."""
    session = db.query(ChatSession).filter(ChatSession.session_id == request.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")

    # Override LLM config if provided in request
    provider = request.llm_provider or session.llm_provider or "ollama"
    model = request.llm_model or session.llm_model or "llama3.2"

    # Save User message to DB
    user_msg = ChatMessage(
        message_id=str(uuid.uuid4()),
        session_id=session.session_id,
        role="user",
        content=request.message
    )
    db.add(user_msg)
    
    # Auto-generate session title if it's the first message
    msg_count = db.query(ChatMessage).filter(ChatMessage.session_id == session.session_id).count()
    if msg_count == 0:
        session.title = request.message[:35] + ("..." if len(request.message) > 35 else "")

    db.commit()

    # Retrieve last 10 messages for context
    past_messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session.session_id)
        .order_by(ChatMessage.created_at.asc())
        .limit(10)
        .all()
    )
    chat_history = [
        {"role": m.role, "content": m.content}
        for m in past_messages if m.role in ["user", "assistant"]
    ]

    async def event_generator():
        assistant_msg_id = str(uuid.uuid4())
        full_response_text = ""
        skill_used = "lenny_qa"
        sources = []
        artifacts_list = []

        async for event in AgenticRouter.process_chat(
            prompt=request.message,
            chat_history=chat_history[:-1], # Exclude the user message just added
            provider=provider,
            model=model,
            session_id=session.session_id,
            db=db
        ):
            if event["type"] == "metadata":
                skill_used = event.get("skill", "lenny_qa")
                sources = event.get("sources", [])
                meta_json = json.dumps({"type": "metadata", "skill": skill_used, "sources": sources})
                yield f"data: {meta_json}\n\n"

            elif event["type"] == "token":
                token = event.get("content", "")
                full_response_text += token
                token_json = json.dumps({"type": "token", "content": token})
                yield f"data: {token_json}\n\n"

            elif event["type"] == "artifacts":
                artifacts_list = event.get("artifacts", [])
                art_json = json.dumps({"type": "artifacts", "artifacts": artifacts_list})
                yield f"data: {art_json}\n\n"

        # Save AI Assistant message to DB
        assistant_msg = ChatMessage(
            message_id=assistant_msg_id,
            session_id=session.session_id,
            role="assistant",
            content=full_response_text,
            skill_used=skill_used,
            sources=sources
        )
        db.add(assistant_msg)
        db.commit()

        done_json = json.dumps({"type": "done", "message_id": assistant_msg_id})
        yield f"data: {done_json}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
