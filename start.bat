@echo off
echo ============================================
echo   Starting AutoSpec AI (Backend + Frontend)
echo ============================================
echo.

start "AutoSpec AI - Backend (FastAPI)" cmd /k "cd /d %~dp0backend && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"
start "AutoSpec AI - Frontend (Vite)" cmd /k "cd /d %~dp0 && npm run dev"

echo Both terminals launched!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000/docs
echo.
