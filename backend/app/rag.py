from __future__ import annotations

import json
import os
import re
from typing import Any

import numpy as np
from pypdf import PdfReader

try:
    from google import genai
    from google.genai import types
except ImportError:  # pragma: no cover
    genai = None
    types = None


def get_api_key() -> str:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if key == "your_gemini_api_key_here":
        return ""
    return key


def get_chat_model() -> str:
    return os.getenv("GEMINI_CHAT_MODEL", "gemini-2.5-flash").strip()


def get_embed_model() -> str:
    return os.getenv("GEMINI_EMBED_MODEL", "text-embedding-004").strip()


def get_client():
    api_key = get_api_key()
    if not api_key or genai is None:
        return None
    return genai.Client(api_key=api_key)


def extract_pdf_pages(pdf_path: str) -> list[dict[str, Any]]:
    """Extract cleaned text from every page of a PDF file."""
    reader = PdfReader(pdf_path)
    pages: list[dict[str, Any]] = []
    for idx, page in enumerate(reader.pages, start=1):
        try:
            raw_text = page.extract_text() or ""
        except Exception:
            raw_text = ""
        cleaned = re.sub(r"\s+", " ", raw_text).strip()
        if cleaned:
            pages.append({"page": idx, "text": cleaned})
    return pages


def chunk_pages(
    doc_id: str,
    filename: str,
    pages: list[dict[str, Any]],
    chunk_size: int = 1100,
    overlap: int = 180,
) -> list[dict[str, Any]]:
    """Split extracted PDF pages into overlapping chunks with page metadata."""
    chunks: list[dict[str, Any]] = []
    chunk_index = 0
    step = max(1, chunk_size - overlap)

    for page_info in pages:
        page_num = page_info["page"]
        text = page_info["text"]
        if len(text) <= chunk_size:
            chunks.append(
                {
                    "id": f"{doc_id}-c{chunk_index}",
                    "docId": doc_id,
                    "filename": filename,
                    "page": page_num,
                    "section": f"Page {page_num} Extract",
                    "text": text,
                    "embedding": None,
                }
            )
            chunk_index += 1
            continue

        for start in range(0, len(text), step):
            slice_text = text[start : start + chunk_size].strip()
            if len(slice_text) < 40:
                continue
            chunks.append(
                {
                    "id": f"{doc_id}-c{chunk_index}",
                    "docId": doc_id,
                    "filename": filename,
                    "page": page_num,
                    "section": f"Page {page_num} (Part {chunk_index + 1})",
                    "text": slice_text,
                    "embedding": None,
                }
            )
            chunk_index += 1
            if start + chunk_size >= len(text):
                break

    return chunks


def embed_texts(texts: list[str]) -> list[list[float]] | None:
    """Generate embeddings using Gemini API; return None if unavailable."""
    client = get_client()
    if client is None or not texts:
        return None

    model = get_embed_model()
    vectors: list[list[float]] = []
    batch_size = 32
    try:
        for i in range(0, len(texts), batch_size):
            batch = texts[i : i + batch_size]
            res = client.models.embed_content(model=model, contents=batch)
            if hasattr(res, "embeddings") and res.embeddings:
                for emb in res.embeddings:
                    vectors.append(list(emb.values))
            else:
                return None
        return vectors if len(vectors) == len(texts) else None
    except Exception:
        return None


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    a = np.array(vec_a, dtype=np.float32)
    b = np.array(vec_b, dtype=np.float32)
    denom = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denom == 0.0:
        return 0.0
    return float(np.dot(a, b) / denom)


def _keyword_score(query: str, text: str) -> float:
    tokens = [
        t for t in re.findall(r"[a-z0-9]+", query.lower()) if len(t) >= 2
    ]
    if not tokens:
        return 0.0
    lower_text = text.lower()
    hits = sum(1 for tok in tokens if tok in lower_text)
    freq_bonus = sum(min(lower_text.count(tok), 4) * 0.12 for tok in tokens)
    return min(0.99, (hits / len(tokens)) * 0.72 + freq_bonus * 0.08)


def retrieve_relevant_chunks(
    query: str,
    chunks: list[dict[str, Any]],
    scoped_doc_ids: list[str] | None = None,
    top_k: int = 4,
) -> list[dict[str, Any]]:
    """Rank chunks via Gemini embedding similarity with keyword fallback."""
    if scoped_doc_ids:
        scope_set = set(scoped_doc_ids)
        pool = [c for c in chunks if c["docId"] in scope_set]
    else:
        pool = list(chunks)

    if not pool:
        return []

    query_vecs = embed_texts([query])
    query_vec = query_vecs[0] if query_vecs else None

    scored: list[tuple[float, dict[str, Any]]] = []
    for chunk in pool:
        emb = chunk.get("embedding")
        if query_vec is not None and emb:
            score = _cosine_similarity(query_vec, emb)
            # Blend slight lexical boost for exact engineering codes/part numbers
            kw = _keyword_score(query, chunk["text"])
            final_score = max(0.0, min(0.99, score * 0.85 + kw * 0.15))
        else:
            final_score = _keyword_score(query, chunk["text"])
        scored.append((final_score, chunk))

    scored.sort(key=lambda item: item[0], reverse=True)
    results: list[dict[str, Any]] = []
    for score, chunk in scored[:top_k]:
        excerpt = chunk["text"][:340].strip()
        if len(chunk["text"]) > 340:
            excerpt += "…"
        results.append(
            {
                "id": f"src-{chunk['id']}",
                "docId": chunk["docId"],
                "filename": chunk["filename"],
                "section": chunk["section"],
                "page": chunk["page"],
                "relevance": max(1, min(99, round(score * 100))),
                "excerpt": excerpt,
                "fullText": chunk["text"],
            }
        )
    return results


def _parse_json_reply(raw: str) -> dict[str, Any] | None:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        parsed = json.loads(cleaned)
        if isinstance(parsed, dict) and "summary" in parsed:
            return parsed
    except json.JSONDecodeError:
        pass
    return None


def generate_answer(
    question: str,
    retrieved: list[dict[str, Any]],
) -> dict[str, Any]:
    """Generate a grounded, cited answer using Gemini API (with clear fallback)."""
    if not retrieved:
        return {
            "summary": (
                "No text content was found in the selected document scope. "
                "Please upload a text-based PDF (not a scanned image) or clear your document filter."
            ),
            "bullets": [],
            "note": "Phase 2 RAG backend — upload a readable PDF to ask questions.",
        }

    client = get_client()
    if client is None:
        return {
            "summary": (
                "Your backend is running and found matching passages in your uploaded PDF, "
                "but **`GEMINI_API_KEY` is not set** in `backend/.env` yet."
            ),
            "bullets": [
                f"**Top match ({retrieved[0]['filename']}, p. {retrieved[0]['page']}):** {retrieved[0]['excerpt']}",
                "Add your Gemini API key to `backend/.env` and restart `uvicorn` for full AI-synthesized answers.",
            ],
            "note": "Retrieved using local keyword fallback because GEMINI_API_KEY is missing.",
        }

    context_blocks = []
    for idx, src in enumerate(retrieved, start=1):
        context_blocks.append(
            f"[Source {idx}] File: {src['filename']} | Page: {src['page']}\n{src['fullText']}"
        )
    context_text = "\n\n---\n\n".join(context_blocks)

    prompt = f"""You are AutoSpec AI, a precise technical document assistant.
Answer the user's question strictly using ONLY the provided PDF excerpts below.
If the excerpts do not contain the exact answer, clearly say so in the summary and explain what the document does mention.

Return your response as valid JSON ONLY (no markdown fences) with this exact shape:
{{
  "summary": "A clear 1-3 sentence direct answer. You may use **bold** and `inline code` for key specs/values.",
  "bullets": ["Concise key fact with page mention", "Another key fact"],
  "note": "Short note mentioning any caveat or exact page reference"
}}

PDF EXCERPTS:
{context_text}

USER QUESTION:
{question}
"""

    try:
        config = types.GenerateContentConfig(temperature=0.2) if types else None
        response = client.models.generate_content(
            model=get_chat_model(),
            contents=prompt,
            config=config,
        )
        raw_text = (getattr(response, "text", "") or "").strip()
        parsed = _parse_json_reply(raw_text)
        if parsed:
            return {
                "summary": str(parsed.get("summary", "")).strip(),
                "bullets": [str(b) for b in parsed.get("bullets", []) if b],
                "note": str(parsed.get("note", "")).strip()
                or "Answer grounded in uploaded PDF context via Gemini API.",
            }
        if raw_text:
            return {
                "summary": raw_text,
                "bullets": [],
                "note": "Answer grounded in uploaded PDF context via Gemini API.",
            }
    except Exception as exc:
        return {
            "summary": f"Gemini API request failed: `{type(exc).__name__}`. Check your `GEMINI_API_KEY` and internet connection.",
            "bullets": [
                f"**Closest PDF excerpt ({retrieved[0]['filename']}, p. {retrieved[0]['page']}):** {retrieved[0]['excerpt']}"
            ],
            "note": str(exc)[:220],
        }

    return {
        "summary": "Gemini returned an empty response. Please try rephrasing your question.",
        "bullets": [],
        "note": "No answer generated.",
    }
