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

DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite"
DEFAULT_EMBED_MODEL = "text-embedding-004"

SYSTEM_INSTRUCTION = (
    "You are AutoSpec AI, a precise automotive engineering document assistant. "
    "Answer the user's question strictly using ONLY the provided PDF excerpts. "
    "Do not invent technical specifications, numbers, torque values, or procedures. "
    "If the retrieved excerpts do not contain enough information to answer, clearly state: "
    '"The requested information was not found in the uploaded documents." '
    "Do not fabricate page numbers or citations."
)


def get_api_key() -> str:
    key = os.getenv("GEMINI_API_KEY", "").strip().strip('"').strip("'")
    if key == "your_gemini_api_key_here":
        return ""
    return key


def get_chat_model() -> str:
    """Centralized chat model resolver supporting GEMINI_MODEL (and legacy GEMINI_CHAT_MODEL)."""
    model = (
        os.getenv("GEMINI_MODEL")
        or os.getenv("GEMINI_CHAT_MODEL")
        or DEFAULT_CHAT_MODEL
    ).strip()
    return model.removeprefix("models/")


def get_embed_model() -> str:
    model = (os.getenv("GEMINI_EMBED_MODEL") or DEFAULT_EMBED_MODEL).strip()
    return model.removeprefix("models/")


def get_client():
    api_key = get_api_key()
    if not api_key or genai is None:
        return None
    return genai.Client(api_key=api_key)


def list_available_generation_models(client=None) -> list[str]:
    """Query Google's model-list endpoint via the SDK for usable Gemini text models."""
    active_client = client or get_client()
    if active_client is None:
        return []
    models: list[str] = []
    try:
        for m in active_client.models.list():
            name = (getattr(m, "name", "") or "").removeprefix("models/")
            if not name.startswith("gemini-"):
                continue
            supported = getattr(m, "supported_actions", None) or []
            if supported and "generateContent" not in supported:
                continue
            models.append(name)
    except Exception:
        return []
    return models


def _pick_fallback_model(available: list[str], failed_model: str) -> str | None:
    """Select the best available flash model from the account's live model list."""
    candidates = [m for m in available if m != failed_model and "embed" not in m]
    if not candidates:
        return None
    for preferred in ("flash-lite", "flash", "pro"):
        for model_name in candidates:
            if preferred in model_name:
                return model_name
    return candidates[0]


def _classify_gemini_error(exc: Exception) -> tuple[str, str]:
    """Return a clear, safe user-facing title and detail for Gemini API errors."""
    msg = str(exc)
    lower = msg.lower()
    if "401" in lower or "unauthenticated" in lower or "api key not valid" in lower:
        return (
            "Gemini API authentication failed (`401`). Please check that `GEMINI_API_KEY` in `backend/.env` is valid.",
            "Authentication error — verify your key from https://aistudio.google.com/apikey and restart the backend.",
        )
    if "403" in lower or "permission_denied" in lower:
        return (
            "Gemini API access denied (`403`). Verify that the Gemini API is enabled for your key's project.",
            "Permission denied by Google API.",
        )
    if "404" in lower or "not_found" in lower or "no longer available" in lower:
        return (
            f"The configured model `{get_chat_model()}` is unavailable (`404`). Run `python test_gemini.py` in `backend/` to see your available models.",
            msg[:240],
        )
    if "429" in lower or "resource_exhausted" in lower or "quota" in lower:
        return (
            "Gemini API rate limit or quota exceeded (`429`). Wait a moment and try again.",
            "Quota/rate-limit reached on this API key.",
        )
    if "503" in lower or "500" in lower or "unavailable" in lower:
        return (
            "Gemini API service is temporarily unavailable. Please retry in a few seconds.",
            msg[:200],
        )
    return (
        f"Gemini API request failed: `{type(exc).__name__}`. Check your network and `backend/.env` configuration.",
        msg[:240],
    )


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


def _invoke_gemini(client, model_name: str, prompt: str):
    config = (
        types.GenerateContentConfig(
            temperature=0.2,
            system_instruction=SYSTEM_INSTRUCTION,
        )
        if types
        else None
    )
    return client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=config,
    )


def generate_answer(
    question: str,
    retrieved: list[dict[str, Any]],
) -> dict[str, Any]:
    """Generate a grounded, cited answer using Gemini API with auto-fallback on 404 model deprecation."""
    if not retrieved:
        return {
            "summary": "The requested information was not found in the uploaded documents.",
            "bullets": [],
            "note": "Upload a text-based PDF or clear your document filter to search all uploaded files.",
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

    prompt = f"""Return your response as valid JSON ONLY (no markdown fences) with this exact shape:
{{
  "summary": "A clear 1-3 sentence direct answer grounded ONLY in the excerpts. If insufficient, use: The requested information was not found in the uploaded documents.",
  "bullets": ["Concise key fact with exact page mention"],
  "note": "Short note referencing exact source file/page numbers"
}}

PDF EXCERPTS:
{context_text}

USER QUESTION:
{question}
"""

    active_model = get_chat_model()
    try:
        try:
            response = _invoke_gemini(client, active_model, prompt)
        except Exception as exc:
            err_lower = str(exc).lower()
            if "404" in err_lower or "not_found" in err_lower or "no longer available" in err_lower:
                available = list_available_generation_models(client)
                fallback_model = _pick_fallback_model(available, active_model)
                if not fallback_model:
                    raise
                active_model = fallback_model
                response = _invoke_gemini(client, active_model, prompt)
            else:
                raise

        raw_text = (getattr(response, "text", "") or "").strip()
        parsed = _parse_json_reply(raw_text)
        if parsed:
            return {
                "summary": str(parsed.get("summary", "")).strip(),
                "bullets": [str(b) for b in parsed.get("bullets", []) if b],
                "note": str(parsed.get("note", "")).strip()
                or f"Answer grounded in uploaded PDF context via {active_model}.",
            }
        if raw_text:
            return {
                "summary": raw_text,
                "bullets": [],
                "note": f"Answer grounded in uploaded PDF context via {active_model}.",
            }
    except Exception as exc:
        summary, note = _classify_gemini_error(exc)
        return {
            "summary": summary,
            "bullets": [
                f"**Closest PDF excerpt ({retrieved[0]['filename']}, p. {retrieved[0]['page']}):** {retrieved[0]['excerpt']}"
            ],
            "note": note,
        }

    return {
        "summary": "Gemini returned an empty response. Please try rephrasing your question.",
        "bullets": [],
        "note": f"Model used: {active_model}",
    }
