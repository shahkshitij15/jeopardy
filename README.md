# jeopardy
A classic game of jeopardy but make it personalized

## Project structure

- `backend/` — FastAPI app + SQLite DB (via SQLAlchemy)
- `frontend/` — React app (Vite)

## Running locally

Run the backend and frontend in two separate terminals so you can see each one's output independently.

**Terminal 1 — backend (http://localhost:8000)**

```
cd backend
python3 -m venv venv && source venv/bin/activate   # first time only
pip install -r requirements.txt                     # first time only
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — frontend (http://localhost:5173)**

```
cd frontend
npm install       # first time only
npm run dev
```

Open **http://localhost:5173** in your browser — the frontend proxies API calls to the backend automatically (see `frontend/vite.config.js`).

On first backend startup, the SQLite DB (`backend/trivia.db`) is created and pre-seeded with both teams and 30 placeholder trivia questions, so the board is fully playable right away.

Question content (prompts, answers, audio/images) can be edited at the unlisted `/admin` route — not linked from the main nav — before the party.
