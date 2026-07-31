import os
import re
import math
from typing import List, Dict, Any
from collections import Counter

class TranscriptIndexer:
    def __init__(self, episodes_dir: str):
        self.episodes_dir = episodes_dir
        self.chunks: List[Dict[str, Any]] = []
        self.is_indexed = False

    def load_and_index(self):
        """Loads all episode transcripts and builds an in-memory search index."""
        if not os.path.exists(self.episodes_dir):
            print(f"[RAG Indexer] Warning: Episodes dir not found at {self.episodes_dir}")
            return

        loaded_files = 0
        all_chunks = []

        for root, dirs, files in os.walk(self.episodes_dir):
            for file in files:
                if file.endswith(".md") or file.endswith(".txt"):
                    filepath = os.path.join(root, file)
                    guest_slug = os.path.basename(root)
                    guest_name = guest_slug.replace("-", " ").title()

                    try:
                        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                            content = f.read()

                        # Split transcript into chunks of ~500 words
                        words = content.split()
                        chunk_size = 450
                        overlap = 50

                        for i in range(0, len(words), chunk_size - overlap):
                            chunk_words = words[i:i + chunk_size]
                            if len(chunk_words) < 50:
                                continue
                            chunk_text = " ".join(chunk_words)

                            # Clean tokens for keyword matching
                            tokens = set(re.findall(r'\w+', chunk_text.lower()))

                            all_chunks.append({
                                "guest": guest_name,
                                "guest_slug": guest_slug,
                                "file": file,
                                "text": chunk_text,
                                "tokens": tokens,
                                "word_count": len(chunk_words)
                            })
                        loaded_files += 1
                    except Exception as e:
                        print(f"[RAG Indexer] Error reading {filepath}: {e}")

        self.chunks = all_chunks
        self.is_indexed = True
        print(f"[RAG Indexer] Successfully indexed {len(self.chunks)} chunks across {loaded_files} episode transcripts.")

    def search(self, query: str, top_k: int = 4) -> List[Dict[str, Any]]:
        """Searches the index for chunks relevant to the user query."""
        if not self.is_indexed:
            self.load_and_index()

        query_tokens = set(re.findall(r'\w+', query.lower()))
        # Filter out common stop words
        stopwords = {"what", "how", "why", "who", "the", "a", "an", "is", "are", "was", "were", "and", "or", "in", "on", "at", "to", "for", "with", "about", "of", "tell", "me", "give", "lenny"}
        query_keywords = {w for w in query_tokens if w not in stopwords and len(w) > 2}

        if not query_keywords:
            query_keywords = query_tokens

        scored_chunks = []
        for chunk in self.chunks:
            # Calculate match score based on token overlap + guest name bonus
            matches = chunk["tokens"].intersection(query_keywords)
            score = len(matches)

            # Bonus score if guest name is in query
            for kw in query_keywords:
                if kw in chunk["guest_slug"]:
                    score += 5

            if score > 0:
                scored_chunks.append((score, chunk))

        # Sort by score descending
        scored_chunks.sort(key=lambda x: x[0], reverse=True)
        results = [item[1] for item in scored_chunks[:top_k]]

        # Fallback if no exact keyword match: return top general chunks
        if not results and self.chunks:
            results = self.chunks[:top_k]

        return results

# Global singleton transcript indexer instance
from backend.config import settings
transcript_indexer = TranscriptIndexer(settings.TRANSCRIPTS_DIR)
