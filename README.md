# 🤖 EngiDoc AI – Engineering Document Intelligence Chatbot

An AI-powered chatbot that helps users understand and retrieve information from engineering documents using **Retrieval-Augmented Generation (RAG)** and **Large Language Models (LLMs)**.

Users can upload technical PDF documents, ask questions in natural language, and receive relevant answers with document source references.

---

## 📌 Features

- PDF Document Upload
- Automatic Text Extraction
- Document Chunking and Processing
- Semantic Search
- RAG-Based Question Answering
- AI-Powered Responses using Gemini
- Vector Search using ChromaDB
- Source References with Page Numbers
- Interactive Chat Interface

---

## 🏗️ System Workflow

```text
       Engineering PDF Upload
                 |
                 ▼
          Text Extraction
                 |
                 ▼
            Chunking
                 |
                 ▼
           Embeddings
                 |
                 ▼
             ChromaDB
                 |
                 ▼
          User Question
                 |
                 ▼
         Semantic Retrieval
                 |
                 ▼
          Relevant Context
                 |
                 ▼
            Gemini LLM
                 |
                 ▼
        Answer with Sources
```

---

## 📂 Project Structure

```text
EngiDoc-AI/
│
├── backend/
│   ├── app/
│   ├── data/
│   ├── .env.example
│   └── requirements.txt
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── services/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
├── index.html
└── vite.config.js
```

---

## ⚙️ Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Python, JavaScript |
| Frontend | React.js, Vite |
| Backend | FastAPI |
| LLM | Google Gemini |
| RAG Framework | Retrieval-Augmented Generation |
| Vector Database | ChromaDB |
| Document Processing | PDF Text Extraction |
| API Communication | REST API |

---

## 🚀 Installation & Execution

**1. Clone the Repository**

```bash
git clone https://github.com/<username>/EngiDoc-AI.git
cd EngiDoc-AI
```

**2. Backend Setup**

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**3. Configure API Key**

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_api_key
```

**4. Start Backend**

```bash
uvicorn app.main:app --reload --port 8000
```

**5. Frontend Setup**

Open another terminal in the project root:

```bash
npm install
npm run dev
```

**6. Open Application**

```text
http://localhost:5173
```

---

## 💬 Sample Questions

- What are the main specifications mentioned in this document?
- Explain the working principle of the system.
- What technologies are used in this project?
- Summarize the technical information on a specific page.
- What are the important components and their functions?

---

## 🔄 Application Workflow

1. Upload an engineering PDF document.
2. Extract and process the document content.
3. Generate embeddings and store them in ChromaDB.
4. Enter a question through the chatbot.
5. Retrieve relevant document information.
6. Generate an answer using Gemini.
7. Display the answer with supporting source references.

---

## 🚧 Project Status

**Working Local MVP**

- Frontend and backend integration completed.
- PDF upload and document processing implemented.
- RAG-based retrieval implemented.
- Gemini API integration implemented.
- Answer generation with source references implemented.

---

## 🔮 Future Enhancements

- OCR support for scanned engineering documents.
- Improved document retrieval accuracy.
- Engineering table and diagram understanding.
- Conversation memory.
- Multi-document comparison.
- Cloud deployment.

---

## 👨‍💻 Author

**Sanjey S**

AI/ML | NLP | Computer Vision | Generative AI

---

**EngiDoc AI – Making Engineering Knowledge Easier to Access.**
