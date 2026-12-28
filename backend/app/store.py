import json
import os
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DOCS_FILE = DATA_DIR / "documents.json"
CHUNKS_FILE = DATA_DIR / "chunks.json"
UPLOADS_DIR = DATA_DIR / "uploads"


def ensure_data_dirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


def _load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return default


def _save_json(path: Path, payload: Any) -> None:
    ensure_data_dirs()
    tmp_path = path.with_suffix(".tmp")
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, path)


def list_documents() -> list[dict[str, Any]]:
    return _load_json(DOCS_FILE, [])


def save_documents(documents: list[dict[str, Any]]) -> None:
    _save_json(DOCS_FILE, documents)


def add_document(doc: dict[str, Any], chunks: list[dict[str, Any]]) -> None:
    docs = list_documents()
    docs.insert(0, doc)
    save_documents(docs)

    all_chunks = list_chunks()
    all_chunks.extend(chunks)
    save_chunks(all_chunks)


def delete_document(doc_id: str) -> dict[str, Any] | None:
    docs = list_documents()
    target = next((d for d in docs if d["id"] == doc_id), None)
    if target is None:
        return None

    remaining_docs = [d for d in docs if d["id"] != doc_id]
    save_documents(remaining_docs)

    remaining_chunks = [c for c in list_chunks() if c["docId"] != doc_id]
    save_chunks(remaining_chunks)

    stored_file = UPLOADS_DIR / f"{doc_id}.pdf"
    if stored_file.exists():
        try:
            stored_file.unlink()
        except OSError:
            pass

    return target


def list_chunks() -> list[dict[str, Any]]:
    return _load_json(CHUNKS_FILE, [])


def save_chunks(chunks: list[dict[str, Any]]) -> None:
    _save_json(CHUNKS_FILE, chunks)
