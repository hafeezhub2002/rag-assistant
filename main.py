from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv
from pathlib import Path
import os

# Load .env
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

api_key = os.getenv("AIzaSyAmYFq1iT96dy2Jcm75Xsc7UQzt0M-Nt7M")

if not api_key:
    raise ValueError("GEMINI_API_KEY not set in .env file")

client = genai.Client(api_key=api_key)

app = FastAPI()

# ✅ CORS Middleware (Important for React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestionRequest(BaseModel):
    question: str

@app.post("/ask")
async def ask_question(data: QuestionRequest):
    try:
        response = client.models.generate_content(
            model="gemini-1.5-pro",   # Use working model
            contents=data.question
        )
        return {"answer": response.text}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))