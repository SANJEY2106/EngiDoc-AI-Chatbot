from __future__ import annotations

import hashlib
import os
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .rag import (
    chunk_pages,
    embed_texts,
    extract_pdf_pages,
    generate_answer,
    get_api_key,
    get_chat_model,
    get_embed_model,
    retrieve_relevant_chunks,
)
from .store import (
    UPLOADS_DIR,
    add_document,
    delete_document,
    ensure_data_dirs,
    list_chunks,
    list_documents,
)

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
ensure_data_dirs()

app = FastAPI(
    title="AutoSpec AI — Phase 2 RAG Backend",
    version="2.0.0",
    description="FastAPI + Gemini API document intelligence backend for PDF upload, indexing, and cited Q&A.",
)

allowed_origins_env = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
allowed_origins = [o.strip() for o in allowed_origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str
    scopedDocIds: list[str] = []


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "phase": 2,
        "geminiConfigured": bool(get_api_key()),
        "chatModel": get_chat_model(),
        "embedModel": get_embed_model(),
        "documentCount": len(list_documents()),
    }


@app.get("/api/documents")
def get_documents():
    return {"documents": list_documents()}


@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...)):
    filename = file.filename or "document.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    content_hash = hashlib.sha256(raw_bytes).hexdigest()
    existing_docs = list_documents()
    duplicate = next(
        (d for d in existing_docs if d.get("contentHash") == content_hash), None
    )
    if duplicate is not None:
        raise HTTPException(
            status_code=409,
            detail=f'"{duplicate["filename"]}" is already uploaded and indexed.',
        )

    doc_id = f"doc-{int(time.time())}-{uuid.uuid4().hex[:6]}"
    stored_path = UPLOADS_DIR / f"{doc_id}.pdf"
    stored_path.write_bytes(raw_bytes)

    try:
        pages = extract_pdf_pages(str(stored_path))
    except Exception as exc:
        stored_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400, detail=f"Could not read PDF: {exc}"
        ) from exc

    if not pages:
        stored_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail="No selectable text found in this PDF (it may be scanned images).",
        )

    chunks = chunk_pages(doc_id=doc_id, filename=filename, pages=pages)
    embeddings = embed_texts([c["text"] for c in chunks])
    if embeddings:
        for chunk, vector in zip(chunks, embeddings):
            chunk["embedding"] = vector

    size_mb = round(max(0.01, len(raw_bytes) / (1024 * 1024)), 2)
    clean_title = (
        Path(filename).stem.replace("_", " ").replace("-", " ").strip()
        or "Uploaded PDF"
    )
    sample_excerpt = pages[0]["text"][:320].strip()
    if len(pages[0]["text"]) > 320:
        sample_excerpt += "…"

    sections = [
        {"title": f"Page {p['page']} Content", "page": p["page"]}
        for p in pages[:6]
    ]

    doc_record = {
        "id": doc_id,
        "contentHash": content_hash,
        "filename": filename,
        "title": clean_title,
        "category": "Uploaded PDF",
        "standard": "Gemini Vector" if embeddings else "Keyword Index",
        "pages": len(pages),
        "sizeMB": size_mb,
        "uploadedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "status": "indexed",
        "revision": f"{len(chunks)} chunks",
        "summary": (
            f"Extracted {len(pages)} readable page(s) and created {len(chunks)} "
            f"searchable chunk(s) using "
            f"{'Gemini embeddings' if embeddings else 'local keyword indexing'}."
        ),
        "sampleExcerpt": sample_excerpt,
        "sections": sections,
    }

    add_document(doc_record, chunks)
    return {"document": doc_record}


@app.delete("/api/documents/{doc_id}")
def remove_document(doc_id: str):
    removed = delete_document(doc_id)
    if removed is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    return {"deleted": True, "id": doc_id}


@app.post("/api/chat")
def chat_with_documents(payload: ChatRequest):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    all_chunks = list_chunks()
    retrieved = retrieve_relevant_chunks(
        query=question,
        chunks=all_chunks,
        scoped_doc_ids=payload.scopedDocIds,
        top_k=4,
    )

    content = generate_answer(question=question, retrieved=retrieved)
    public_sources = [
        {
            "id": src["id"],
            "docId": src["docId"],
            "filename": src["filename"],
            "section": src["section"],
            "page": src["page"],
            "relevance": src["relevance"],
            "excerpt": src["excerpt"],
        }
        for src in retrieved
    ]

    return {"content": content, "sources": public_sources}
