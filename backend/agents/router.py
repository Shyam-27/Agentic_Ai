import re
import uuid
from typing import AsyncGenerator, Dict, Any, Tuple
from sqlalchemy.orm import Session

from backend.rag.indexer import transcript_indexer
from backend.agents.llm_factory import UnifiedLLMEngine
from backend.agents.skills.lenny_qa import prepare_lenny_qa_prompt
from backend.agents.skills.ship30for30 import prepare_ship30for30_prompt
from backend.agents.skills.artifact_gen import prepare_artifact_gen_prompt
from backend.models import Artifact

class AgenticRouter:
    @staticmethod
    def classify_intent(prompt: str) -> str:
        """Classifies user prompt into target skill ('ship30for30', 'artifact_gen', or 'lenny_qa')."""
        p_lower = prompt.lower()

        # Ship30for30 Essay indicators
        ship_keywords = ["ship30", "ship 30", "essay", "post", "atomic essay", "viral post", "newsletter article"]
        if any(k in p_lower for k in ship_keywords):
            return "ship30for30"

        # Artifact indicators
        artifact_keywords = ["artifact", "html", "css", "landing page", "dashboard", "widget", "code snippet", "build a UI", "create a table", "mockup", "ui component"]
        if any(k in p_lower for k in artifact_keywords):
            return "artifact_gen"

        # Default: Lenny Q&A
        return "lenny_qa"

    @staticmethod
    async def process_chat(
        prompt: str,
        chat_history: list,
        provider: str,
        model: str,
        session_id: str,
        db: Session
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Routes prompt to appropriate skill, executes RAG, and streams response tokens + metadata."""
        
        skill = AgenticRouter.classify_intent(prompt)
        print(f"[Agentic Router] Route selected: '{skill}' for prompt: '{prompt[:50]}...'")

        # Fetch relevant transcripts using RAG
        retrieved_chunks = transcript_indexer.search(prompt, top_k=5)
        sources = [
            {"guest": c["guest"], "guest_slug": c["guest_slug"]}
            for c in retrieved_chunks
        ]

        # Prepare System Prompt based on Skill
        if skill == "ship30for30":
            system_prompt = prepare_ship30for30_prompt(prompt, retrieved_chunks)
        elif skill == "artifact_gen":
            extra_ctx = "\n".join([f"- Guest {c['guest']}: {c['text'][:200]}..." for c in retrieved_chunks[:2]])
            system_prompt = prepare_artifact_gen_prompt(prompt, extra_ctx)
        else: # lenny_qa
            system_prompt = prepare_lenny_qa_prompt(prompt, retrieved_chunks)

        # Prepare Messages for LLM
        messages = chat_history + [{"role": "user", "content": prompt}]

        # Yield initial metadata event
        yield {
            "type": "metadata",
            "skill": skill,
            "sources": sources
        }

        full_content = ""
        # Stream response from LLM Factory
        async for chunk in UnifiedLLMEngine.generate_stream(
            messages=messages,
            system_prompt=system_prompt,
            provider=provider,
            model=model
        ):
            full_content += chunk
            yield {
                "type": "token",
                "content": chunk
            }

        # Post-process: Extract artifacts if present in stream
        artifact_pattern = r'<artifact\s+id=["\'](.*?)["\']\s+title=["\'](.*?)["\']\s+type=["\'](.*?)["\']>(.*?)</artifact>'
        matches = re.findall(artifact_pattern, full_content, re.DOTALL)

        created_artifacts = []
        for match in matches:
            art_id_slug, art_title, art_type, art_body = match
            art_obj = Artifact(
                artifact_id=str(uuid.uuid4()),
                session_id=session_id,
                title=art_title.strip() or "Generated Artifact",
                type=art_type.strip().lower() or "html",
                content=art_body.strip()
            )
            db.add(art_obj)
            db.commit()
            db.refresh(art_obj)
            created_artifacts.append({
                "artifact_id": art_obj.artifact_id,
                "title": art_obj.title,
                "type": art_obj.type,
                "content": art_obj.content
            })

        if created_artifacts:
            yield {
                "type": "artifacts",
                "artifacts": created_artifacts
            }
