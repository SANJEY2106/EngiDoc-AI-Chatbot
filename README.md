# AutoSpec AI — Automotive Engineering Document Intelligence Chatbot

A full-stack **Retrieval-Augmented Generation (RAG)** web application for uploading PDF engineering manuals/research papers and asking grounded, citation-backed questions using **React, FastAPI, and Google Gemini API**.

---

## Features

- **Modern Chatbot Interface**: Responsive desktop sidebar + mobile slide-over drawer, clean light chat canvas, dark-graphite knowledge base panel.
- **Real PDF Upload & Indexing**: Drag-and-drop or file-picker PDF upload with SHA-256 duplicate prevention, `pypdf` page-by-page text extraction, and overlapping text chunking.
- **Scoped Q&A**: Filter questions to specific uploaded PDFs using sidebar checkboxes.
- **Grounded Gemini AI Answers**: Uses `google-genai` with a strict anti-hallucination system instruction so answers stay grounded in retrieved PDF excerpts (and says when info is not found).
- **Automatic 404 Model Fallback**: Reads `GEMINI_MODEL` from `backend/.env` and falls back to an available Gemini model from `client.models.list()` if a model ID is deprecated.
- **Exact Source Citations**: Every assistant answer displays clickable source cards with filename, page number, match %, and an excerpt preview modal.
- **Safe Document Management**: Delete documents (removes both metadata and chunks), clear chat confirmation modal, and live backend health status pill.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 8, Vanilla CSS, Lucide React, Oxlint |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic, python-multipart |
| **PDF & RAG** | `pypdf`, NumPy (cosine similarity + keyword fallback) |
| **AI / LLM** | Google Gemini API (`google-genai`), `gemini-3.5-flash-lite`, `text-embedding-004` |
| **Storage** | Local JSON persistence (`backend/data/documents.json`, `chunks.json`) |
| **Config** | `python-dotenv` (`backend/.env`) |

---

## Project Structure

```text
Chatbot/
├── start.bat                         # One-click Windows launcher (backend + frontend)
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── App.jsx                       # Root state container
│   ├── index.css                     # Design tokens & base styles
│   ├── services/api.js               # REST API client for FastAPI backend
│   ├── styles/layout.css             # App shell layout & toast notifications
│   └── components/
│       ├── BrandLogo.jsx
│       ├── Sidebar/                  # Sidebar, PdfUploadZone, DocumentItem
│       ├── Chat/                     # ChatHeader, EmptyState, MessageList,
│       │                             # MessageBubble, SourceReferences,
│       │                             # LoadingIndicator, MessageInput
│       └── Modals/                   # SourcePreviewModal, ConfirmModal
└── backend/
    ├── requirements.txt
    ├── .env.example
    ├── test_gemini.py                # Independent Gemini API smoke test
    └── app/
        ├── main.py                   # FastAPI routes & CORS
        ├── rag.py                    # PDF parsing, chunking, embeddings, Gemini RAG
        └── store.py                  # Local JSON persistence
```

---

## Run Locally (Windows Command Prompt)

### 1. Get a Gemini API Key
Create a free API key at https://aistudio.google.com/apikey.

### 2. Setup Backend (first time only)
```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Open `backend\.env` in Notepad and set your real API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_EMBED_MODEL=text-embedding-004
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### 3. Verify Gemini API (optional)
```bat
cd backend
venv\Scripts\activate
python test_gemini.py
```

### 4. Setup Frontend (first time only)
From the project root:
```bat
npm install
```

### 5. Start Both Servers
- **Option A (One click)**: Double-click `start.bat` in the project root.
- **Option B (Two terminals)**:
  - Terminal 1 (Backend):
    ```bat
    cd backend
    venv\Scripts\activate
    uvicorn app.main:app --reload --port 8000
    ```
  - Terminal 2 (Frontend):
    ```bat
    npm run dev
    ```

Open **http://localhost:5173** (API docs: **http://localhost:8000/docs**).

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend health, Gemini key status & active model IDs |
| `GET` | `/api/documents` | List all indexed PDFs |
| `POST` | `/api/documents/upload` | Upload, validate, extract, chunk & index a PDF |
| `DELETE` | `/api/documents/{doc_id}` | Delete a PDF and its indexed chunks |
| `POST` | `/api/chat` | Retrieve relevant chunks & generate a cited Gemini answer |

---

## License / Notes
- Never commit `backend/.env` or `backend/data/` (both are ignored via `.gitignore`).
- Built as a full-stack RAG portfolio / academic project.
