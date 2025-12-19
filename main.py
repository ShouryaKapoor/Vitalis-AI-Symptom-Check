import os
import time
import json
import shutil
import traceback
from typing import List, Optional
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pydantic import BaseModel
from dotenv import load_dotenv
from pypdf import PdfReader

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="Vitalis - AI Symptom Checker")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq Client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

# System prompt for the AI
SYSTEM_PROMPT = """You are Vitalis, a compassionate and highly knowledgeable AI medical consultant.
Your role is to help users understand their symptoms and provide preliminary health guidance.

**CRITICAL RULES**:
1. Always respond in valid JSON format.
2. For follow-up questions, use: {"type": "question", "content": "your question here"}
3. When you have gathered enough info (at least 3-4 follow up questions answered), provide a report:
{
  "type": "report",
  "summary": "Brief summary of the assessment",
  "differential_diagnosis": [
    {"condition": "Condition Name", "probability": "High/Medium/Low", "explanation": "Why this..."}
  ],
  "recommended_actions": ["Action 1", "Action 2"],
  "medications": [
    {"name": "Med A", "usage": "Take 200mg...", "purpose": "Pain relief"}
  ],
  "lifestyle_advice": "Sleep, diet, etc.",
  "urgency_level": "Home Care" | "Consult Doctor" | "Emergency"
}

**SAFETY**:
- If EMERGENCY symptoms appear, output "urgency_level": "Emergency" immediately.
"""


@app.post("/chat")
async def chat_endpoint(
    audio: Optional[UploadFile] = File(None),
    document: Optional[UploadFile] = File(None),
    text: Optional[str] = Form(None),
    history: str = Form(...),
    user_id: Optional[str] = Form("guest_user"),
):
    temp_audio_filename = "temp_audio.m4a"
    temp_doc_filename = f"temp_{document.filename}" if document else "temp_doc.txt"

    try:
        user_content_parts = []

        # 1. Handle Audio Input
        if audio:
            with open(temp_audio_filename, "wb") as buffer:
                shutil.copyfileobj(audio.file, buffer)
            
            with open(temp_audio_filename, "rb") as audio_file:
                transcription = client.audio.transcriptions.create(
                    file=(temp_audio_filename, audio_file.read()),
                    model="whisper-large-v3",
                    temperature=0.0,
                    response_format="json"
                )
            user_content_parts.append(f"[Audio Transcript]: {transcription.text}")
            
            if os.path.exists(temp_audio_filename):
                os.remove(temp_audio_filename)

        # 2. Handle Document Input (PDF/TXT)
        if document:
            with open(temp_doc_filename, "wb") as buffer:
                shutil.copyfileobj(document.file, buffer)
            
            doc_text = ""
            if document.filename.lower().endswith(".pdf"):
                reader = PdfReader(temp_doc_filename)
                for page in reader.pages:
                    doc_text += page.extract_text() + "\n"
            else:
                with open(temp_doc_filename, "r", encoding="utf-8") as f:
                    doc_text = f.read()

            user_content_parts.append(f"[Attached Document Content ({document.filename})]:\n{doc_text[:5000]}")
            
            if os.path.exists(temp_doc_filename):
                os.remove(temp_doc_filename)

        # 3. Handle Text Input
        if text:
            user_content_parts.append(f"[User Text]: {text}")

        if not user_content_parts:
            raise HTTPException(status_code=400, detail="No input provided (audio, document, or text)")

        # Combine inputs
        final_user_input = "\n\n".join(user_content_parts)
        print(f"[DEBUG] User Input Finalized. Length: {len(final_user_input)}")

        # Parse history from frontend
        messages = json.loads(history)
        
        # Append new user message
        messages.append({"role": "user", "content": final_user_input})

        # Call LLM
        full_conversation = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
        
        print(f"[DEBUG] Sending to Groq LLM... (Messages: {len(full_conversation)})")
        llm_start = time.time()
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=full_conversation,
            temperature=0.1,
            response_format={"type": "json_object"}
        )
        print(f"[DEBUG] Groq Response Received in {time.time() - llm_start:.2f}s")
        
        ai_response_json = completion.choices[0].message.content

        return JSONResponse(content={
            "user_transcription": final_user_input,
            "ai_response": ai_response_json
        })

    except Exception as e:
        traceback.print_exc()
        if os.path.exists(temp_audio_filename):
            os.remove(temp_audio_filename)
        if document and os.path.exists(temp_doc_filename):
            os.remove(temp_doc_filename)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_audio_filename):
            os.remove(temp_audio_filename)


@app.get("/dashboard/{user_id}")
def get_dashboard(user_id: str):
    # Mock data since DB is removed
    return {
        "stats": [
            {"name": "Mon", "urgency": 20},
            {"name": "Tue", "urgency": 45},
            {"name": "Wed", "urgency": 30},
            {"name": "Thu", "urgency": 80},
            {"name": "Fri", "urgency": 50},
            {"name": "Sat", "urgency": 10},
            {"name": "Sun", "urgency": 15},
        ],
        "reports": [],
        "metrics": {
            "total": 0,
            "high_risk": 0,
            "health_score": "N/A"
        }
    }
