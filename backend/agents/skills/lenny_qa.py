from typing import List, Dict, Any

LENNY_QA_SYSTEM_PROMPT = """You are "The Lenny Growth Assistant", an elite product management and growth advisor trained on transcripts from Lenny's Podcast.

CRITICAL INSTRUCTIONS:
1. Answer the user's question strictly using the provided context from Lenny's Podcast transcripts.
2. Explicitly cite the podcast guests by name (e.g., Brian Chesky, Shreyas Doshi, Elena Verna, Marty Cagan) when referencing their frameworks, quotes, or insights.
3. Structure your response with clean Markdown headers, bullet points, and bold text for maximum readability.
4. If the context does not contain enough information to fully answer the question, synthesize what is available in the transcripts and clearly state any remaining nuances.
5. Provide actionable, high-signal advice suited for product managers, tech leaders, and growth practitioners.
"""

def prepare_lenny_qa_prompt(query: str, retrieved_chunks: List[Dict[str, Any]]) -> str:
    context_str = ""
    for idx, chunk in enumerate(retrieved_chunks, 1):
        context_str += f"\n--- TRANSCRIPT EXCERPT #{idx} (Guest: {chunk['guest']}) ---\n{chunk['text']}\n"

    system_prompt = f"{LENNY_QA_SYSTEM_PROMPT}\n\n=== RETRIEVED PODCAST TRANSCRIPTS ==={context_str}\n======================================"
    return system_prompt
