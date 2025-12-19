# Vitalis - AI Symptom Checker

An AI-powered medical consultation assistant that helps users understand their symptoms through natural conversation. Built with React (Vite) frontend and FastAPI backend, powered by Groq LLM.

## Features

- 🎤 **Voice Input**: Record symptoms via microphone using Whisper transcription
- 📄 **Document Analysis**: Upload medical reports (PDF/TXT) for AI review
- 💬 **Natural Conversation**: Chat-based symptom analysis with follow-up questions
- 📊 **Detailed Reports**: Comprehensive health assessments with urgency levels
- 🔐 **Authentication**: Secure login with Clerk

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React + Vite + Tailwind CSS + Framer Motion |
| Backend | FastAPI (Python) |
| AI | Groq API (Llama 3.3 70B) + Whisper |
| Auth | Clerk |

## Project Structure

```
groq-test/
├── frontend/          # React Vite app
│   ├── src/
│   │   ├── components/
│   │   │   ├── Analyzer.jsx    # Main chat interface
│   │   │   └── ReportCard.jsx  # Medical report display
│   │   └── App.jsx
│   └── .env.example
├── main.py            # FastAPI backend
├── requirements.txt   # Python dependencies
└── .env.example       # Backend env vars
```

## Setup

### Backend

```bash
# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Add your GROQ_API_KEY

# Run server
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local
# Set VITE_API_URL to your backend URL

# Run dev server
npm run dev
```

## Environment Variables

### Backend (.env)
```
GROQ_API_KEY=your_groq_api_key
```

### Frontend (.env.local)
```
VITE_API_URL=http://127.0.0.1:8000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key
```

## Deployment

### Frontend (Vercel)
1. Push to GitHub
2. Import to Vercel
3. Set root directory to `frontend`
4. Add environment variables in Vercel dashboard

### Backend (Render/Railway/Fly.io)
1. Deploy FastAPI app with `requirements.txt`
2. Set `GROQ_API_KEY` environment variable
3. Update frontend `VITE_API_URL` to point to deployed backend

## License

MIT
