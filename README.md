# DocMind – Project Instructions

## 1. Project Overview

DocMind is an AI-powered RAG (Retrieval-Augmented Generation) application that allows users to upload documents and interact with their contents through an AI chatbot.

Core functionality:
- Upload PDF, DOCX, and TXT documents.
- Extract and process document text.
- Split documents into chunks.
- Generate embeddings using Google Gemini.
- Store embeddings in ChromaDB.
- Retrieve relevant document chunks based on user questions.
- Generate context-aware responses using Gemini.
- Provide an interactive chat interface.
- Display document-processing status and progress.

## 2. Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Fetch API for backend communication

### Backend
- Python
- FastAPI
- Uvicorn
- LangChain
- Google Gemini API
- ChromaDB

### AI / RAG
- Embedding model: `gemini-embedding-001`
- LLM: Google Gemini
- Vector database: ChromaDB
- Text splitting: RecursiveCharacterTextSplitter

## 3. Architecture

Follow a strict frontend/backend separation.

Frontend responsibilities:
- Document upload interface.
- Chat interface.
- Display messages and responses.
- Loading and processing indicators.
- Error handling.
- Communicate with backend APIs.

Backend responsibilities:
- File validation and upload.
- Document text extraction.
- Text chunking.
- Embedding generation.
- ChromaDB storage and retrieval.
- Gemini API communication.
- RAG response generation.
- API validation and error handling.

Never expose API keys, database credentials, or AI provider credentials in frontend code.

Never call Gemini directly from the frontend.

## 4. Coding Standards

### General
- Write clean, readable, maintainable code.
- Follow modular architecture.
- Use meaningful variable and function names.
- Avoid unnecessary code duplication.
- Keep functions focused on a single responsibility.
- Avoid hardcoded configuration values.
- Add comments only when they clarify non-obvious logic.
- Do not introduce unnecessary dependencies.

### React
- Use functional components and React Hooks.
- Keep components small and reusable.
- Separate API communication from UI components.
- Use a centralized API service.
- Handle loading, success, and error states.
- Avoid unnecessary re-renders.
- Keep frontend environment variables prefixed with `VITE_`.

### Python / FastAPI
- Follow PEP 8.
- Use type hints.
- Use Pydantic models for request and response validation.
- Use async endpoints where appropriate.
- Separate API routes, RAG logic, document processing, and configuration.
- Handle exceptions properly.
- Never expose internal stack traces or API keys to users.

## 5. API Integration Standards

- FastAPI is the only backend API consumed by the frontend.
- Use a centralized frontend API configuration.
- Read the backend URL from `VITE_API_URL`.
- Use consistent JSON response structures.
- Use multipart/form-data for document uploads.
- Validate uploaded file types and sizes on the backend.
- Return meaningful HTTP status codes.
- Handle network failures and backend errors gracefully.

Before implementing an API integration:
1. Inspect the existing backend routes.
2. Identify their request and response schemas.
3. Reuse existing endpoints wherever possible.
4. Do not invent endpoint names or response fields.
5. Keep frontend and backend contracts synchronized.

## 6. RAG Processing Standards

Document upload workflow:

1. Receive the uploaded document.
2. Validate the file.
3. Extract document text.
4. Split text into chunks.
5. Generate embeddings.
6. Store vectors in ChromaDB.
7. Return processing status and document information.

Chat workflow:

1. Receive the user's question.
2. Generate a query embedding.
3. Retrieve relevant chunks from ChromaDB.
4. Build the context for the LLM.
5. Generate an answer using Gemini.
6. Return the response to the frontend.

Important:
- Generate document embeddings only during document ingestion, not on every chat request.
- Reuse stored embeddings for subsequent queries.
- Keep document IDs and metadata associated with their chunks.
- Do not mix unrelated documents during retrieval.
- Avoid unnecessary embedding API calls.
- Handle empty documents and failed embedding requests.

## 7. Environment Variables and Security

- Keep secrets in backend `.env`.
- Never commit `.env` files.
- Use environment variables for API keys and service URLs.
- Provide `.env.example` files containing placeholder values.
- Validate required environment variables at application startup.
- Configure CORS for explicitly allowed frontend origins.
- Never expose Google API keys to the frontend.

## 8. Error Handling

Frontend:
- Show upload errors.
- Show processing failures.
- Handle API timeouts and network failures.
- Display meaningful chat errors.
- Prevent duplicate submissions where appropriate.

Backend:
- Validate inputs.
- Return appropriate HTTP errors.
- Log errors without exposing sensitive information.
- Handle unsupported documents and empty extracted text.
- Handle Gemini and ChromaDB failures gracefully.

## 9. Performance and Scalability

- Avoid loading entire documents unnecessarily into memory.
- Use efficient document chunking.
- Avoid regenerating existing embeddings.
- Use persistent vector storage.
- Avoid blocking the API event loop with long-running synchronous tasks.
- Consider background processing for lengthy document ingestion.
- Keep frontend rendering efficient.

## 10. Development and Deployment

### Local Development

Backend (`backend/`):
1. Copy `backend/.env.example` to `backend/.env` and fill in `GEMINI_API_KEY`, `CHROMA_API_KEY`, `CHROMA_TENANT`, and `CHROMA_DATABASE`.
2. Activate the virtual environment and install dependencies:
   `pip install -r requirements.txt`
3. Start FastAPI on port `8000`:
   `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
4. Verify `/health` and API docs at `/docs`.

Frontend (`frontend/`):
1. Copy `frontend/.env.example` to `frontend/.env.local` with `VITE_API_URL=http://localhost:8000`.
2. Install dependencies and start Vite on port `5173`:
   `npm install && npm run dev`

### Production Deployment

- **Vector Database (Chroma Cloud)**: Create a Chroma Cloud database and supply `CHROMA_API_KEY`, `CHROMA_TENANT`, and `CHROMA_DATABASE` to the backend. Never rely on ephemeral filesystem storage (`./chroma_db`) in production.
- **Backend (Render)**:
  - Root Directory: `backend`
  - Build Command: `pip install -r requirements.txt`
  - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  - Health Check Path: `/health`
  - Environment Variables: `GEMINI_API_KEY`, `CHROMA_API_KEY`, `CHROMA_TENANT`, `CHROMA_DATABASE`, `CORS_ORIGINS` (your Vercel URL), `FRONTEND_URL` (optional).
- **Frontend (Vercel)**:
  - Root Directory: `frontend`
  - Framework Preset: `Vite`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_URL` (your deployed Render backend URL, e.g. `https://docmind-api.onrender.com`).

## 11. Rules for AI Coding Agents

Before making changes:

1. Read this CLAUDE.md file.
2. Inspect the existing project structure.
3. Understand the existing implementation.
4. Identify dependencies and API contracts.
5. Check whether functionality already exists.

When making changes:

- Preserve existing working functionality.
- Do not rewrite entire files unnecessarily.
- Do not create duplicate API endpoints.
- Do not change the technology stack without approval.
- Do not introduce unnecessary packages.
- Keep frontend and backend integration consistent.
- Update documentation when architecture or APIs change.

After making changes:

- Check for syntax errors.
- Run relevant backend tests.
- Run frontend build checks.
- Verify API integration.
- Explain what files were changed and why.

## 12. Project Priorities

Prioritize work in this order:

1. Correct functionality.
2. Clean architecture.
3. Security.
4. Performance.
5. Maintainability.
6. User experience.

Always favor production-quality solutions over quick hacks.