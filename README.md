from pathlib import Path

readme = r"""# EngiDoc AI

**An AI-powered Engineering Document Intelligence Chatbot built with Retrieval-Augmented Generation (RAG).**

EngiDoc AI helps users search and understand engineering documents through natural-language questions. Upload technical PDF documents, ask questions, and receive answers grounded in the retrieved document content with source references.

> **Project status:** Working local MVP. The current application supports PDF upload/indexing, document-based question answering, and source citations. Further testing and improvements are ongoing.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Using EngiDoc AI](#using-engidoc-ai)
- [Application Architecture](#application-architecture)
- [Troubleshooting](#troubleshooting)
- [Limitations](#limitations)
- [Future Enhancements](#future-enhancements)
- [Security Notes](#security-notes)

---

## Overview

Engineering teams often work with large collections of technical documents, including:

- Engineering and product manuals
- Automotive specifications
- Manufacturing documentation
- Equipment operation guides
- Maintenance and troubleshooting manuals
- Technical reports and research papers

Finding a specific detail in a lengthy PDF can take time. EngiDoc AI provides a conversational interface for searching uploaded documents.

Instead of manually scanning pages, users can ask questions in natural language. The system retrieves relevant document sections and uses a Large Language Model (LLM) to generate a response based on that context.

## Key Features

- **PDF upload:** Upload engineering documents through the web interface.
- **Document indexing:** Process uploaded PDFs so their content can be searched.
- **RAG-based question answering:** Retrieve relevant document sections before generating an answer.
- **AI-generated responses:** Use the Gemini API to generate natural-language answers from retrieved context.
- **Source references:** Display supporting document names, page numbers, and retrieved excerpts where available.
- **Document selection:** Scope questions to selected documents when using the document filter.
- **Web-based interface:** Interact with the assistant through a React frontend.
- **Local development:** Run the frontend and backend locally during development.

## How It Works

EngiDoc AI follows a Retrieval-Augmented Generation (RAG) workflow.

### 1. Document ingestion

1. The user uploads a PDF.
2. The backend extracts text from the PDF.
3. Extracted content is cleaned and divided into smaller chunks.
4. The chunks are converted into embeddings.
5. The embeddings and associated document information are indexed in the vector store.

### 2. Question answering

1. The user enters a question in the React chat interface.
2. The frontend sends the question to the FastAPI backend.
3. The backend converts the question into an embedding.
4. The retrieval system searches for relevant document chunks.
5. The retrieved context is supplied to the Gemini model.
6. Gemini generates an answer based on the provided context.
7. The backend returns the answer and available source references to the frontend.

```text
                  USER
                   |
                   v
          React Chat Interface
                   |
             HTTP API Request
                   |
                   v
            FastAPI Backend
                   |
          +--------+---------+
          |                  |
          v                  v
    PDF Processing      User Question
          |                  |
          v                  v
       Chunking          Embedding
          |                  |
          v                  v
      Embeddings       Vector Search
          |                  |
          v                  v
      Vector Store <--- Relevant Chunks
                             |
                             v
                      Gemini API
                             |
                             v
                    Answer + Sources
                             |
                             v
                    React Chat UI
```

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | Chat and document-upload interface |
| Frontend tooling | Vite | Development server and build tooling |
| Backend | Python, FastAPI | API endpoints and application logic |
| Document processing | PDF text extraction library | Extract text and page information |
| RAG | Retrieval-Augmented Generation | Ground answers in uploaded documents |
| Vector search | ChromaDB | Store and retrieve document embeddings |
| LLM | Google Gemini API | Generate contextual answers |
| API communication | HTTP / JSON | Connect frontend and backend |

The exact embedding model and PDF-processing package are determined by the backend configuration and dependencies.

## Project Structure

The repository is organised into a frontend and backend.

```text
EngiDoc-AI/
|
|-- backend/
|   |-- app/
|   |   |-- main.py
|   |   `-- ...
|   |-- data/
|   |-- requirements.txt
|   |-- .env.example
|   `-- venv/                 # Local virtual environment; do not commit
|
|-- public/
|
|-- src/
|   |-- assets/
|   |-- components/
|   |-- data/
|   |-- services/
|   |-- styles/
|   |-- App.jsx
|   |-- index.css
|   `-- main.jsx
|
|-- .gitignore
|-- index.html
|-- package.json
|-- package-lock.json
`-- vite.config.js
```

> The structure above reflects the current project layout at a high level. Some internal files may differ as development continues.

## Prerequisites

Install the following before running the application:

- Python 3.10 or a version supported by the backend dependencies
- Node.js and npm
- Git
- A Google Gemini API key

Check your installations:

```bash
python --version
node --version
npm --version
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/EngiDoc-AI.git
cd EngiDoc-AI
```

Replace `YOUR-GITHUB-USERNAME` with the GitHub account that hosts the repository.

If you have already downloaded the project, open a terminal in the `EngiDoc-AI` project folder instead.

### 2. Set up the backend

Open a terminal in the project root:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure the Gemini API key

Create a `.env` file inside the `backend` folder. If the project includes `.env.example`, copy it:

```bash
copy .env.example .env
```

Open `backend/.env` and add your Gemini API key using the variable name expected by the backend configuration. In the current setup, this is:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Do not add quotation marks unless the application specifically requires them. Never commit the real `.env` file or share your API key publicly.

### 4. Set up the frontend

Open a second terminal in the project root:

```bash
npm install
```

## Running the Application

You need two terminals: one for the backend and one for the frontend.

### Terminal 1 — Backend

From the `backend` directory, activate the virtual environment if it is not already active, then run:

```bash
uvicorn app.main:app --reload --port 8000
```

The FastAPI server should be available at:

- API base URL: `http://localhost:8000`
- Interactive API documentation: `http://localhost:8000/docs`

### Terminal 2 — Frontend

From the project root, run:

```bash
npm run dev
```

Vite will display the local development URL. In the current setup, it is typically:

```text
http://localhost:5173
```

Open the URL shown in your terminal.

> Keep both terminals running while using the local application.

## Using EngiDoc AI

1. Start both the backend and frontend.
2. Open the frontend in your browser.
3. Upload an engineering PDF using the upload panel.
4. Wait until the document has been processed and indexed.
5. Select the document or documents you want to search, if the interface provides document scoping.
6. Enter a question about the uploaded content.
7. Review the generated answer and its source references.
8. Open the cited document and page to verify important technical details.

For reliable results, begin with text-based PDFs. Scanned PDFs may require OCR support if their text cannot be extracted directly.

## Application Architecture

The application has three main responsibilities:

### Frontend

The React application provides the user interface for uploading documents, selecting the knowledge base, asking questions, and viewing answers and citations.

### Backend

The FastAPI application receives frontend requests and coordinates document processing, retrieval, and answer generation.

### RAG and LLM layer

The RAG pipeline retrieves relevant content from the indexed documents. The Gemini API uses that retrieved content to generate a contextual response. The LLM should not be treated as a replacement for checking the original engineering document.

## Troubleshooting

### Frontend does not start

Make sure the terminal is in the project root — the folder containing `package.json`.

```bash
npm install
npm run dev
```

If Vite reports that another development server is already running, use the URL shown in the terminal or stop the existing Vite process before starting another one.

### Backend does not start

Make sure the terminal is inside the `backend` folder and the virtual environment is activated.

```bash
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend cannot communicate with the backend

Check that:

- The FastAPI server is running on port `8000`.
- The frontend is using the correct backend base URL.
- The backend CORS configuration allows the frontend origin, usually `http://localhost:5173`.
- The browser developer console and backend terminal do not show request errors.

### Gemini authentication error

Check that:

- The API key is valid and active.
- The key is stored in `backend/.env`.
- The environment variable name matches the backend code.
- The application is configured for the correct Google API authentication method.
- The backend has been restarted after changing environment variables.

Never paste your API key into source code, GitHub, screenshots, or public issue reports.

### No relevant sources are returned

Check that the PDF was successfully indexed, that the correct document is selected, and that the question relates to content in the uploaded document.

### Scanned PDF text is missing

A scanned PDF may contain page images rather than selectable text. OCR support may be needed before the document can be indexed.

## Limitations

- Answer quality depends on PDF text extraction, chunking, retrieval quality, and the LLM.
- Scanned documents, complex tables, equations, and engineering drawings may need additional processing.
- Generated answers should be checked against the cited source, especially for safety-critical engineering decisions.
- Gemini API usage is subject to Google's availability, quotas, pricing, and terms.
- The current project is a local MVP and is not yet a production deployment.

## Future Enhancements

- OCR support for scanned engineering documents.
- Better extraction of tables, equations, and structured specifications.
- Improved retrieval using metadata filters and reranking.
- Follow-up questions with conversation context.
- Comparison of multiple document versions.
- More robust document-level access controls.
- Evaluation of answer accuracy, retrieval relevance, and citation correctness.
- Cloud deployment with persistent storage and secure configuration.
- Support for additional LLM providers and embedding models.

## Security Notes

- Keep `.env` out of version control.
- Do not commit API keys, passwords, private company documents, or confidential data.
- Use only documents you are authorised to upload and process.
- Before deploying publicly, add authentication, access controls, upload validation, file-size limits, and secure persistent storage.
- Do not rely on generated answers alone for safety-critical engineering or maintenance decisions.

---

## Author

**EngiDoc AI — Engineering Document Intelligence Chatbot**

Built as an AI application project exploring document processing, Retrieval-Augmented Generation, vector search, and LLM-based question answering.

---

*If you find an issue or have a suggestion, open an issue in the repository with the relevant error details. Do not include API keys or confidential documents.*
"""

out = Path("/mnt/data/README.md")
out.write_text(readme, encoding="utf-8")
print(f"Created: {out}")
