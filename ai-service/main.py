import os
import uuid
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from agent import MiniGoAgent

app = FastAPI(title="MiniGo AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = MiniGoAgent()


class ChatRequest(BaseModel):
    message: str
    sessionId: Optional[str] = None
    userId: int = 1
    storeId: int = 1


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "backendUrl": os.getenv("BACKEND_URL", "http://localhost:5055"),
        "llmProvider": os.getenv("LLM_PROVIDER", "auto"),
    }


@app.post("/api/chat")
async def chat(req: ChatRequest):
    session_id = req.sessionId or str(uuid.uuid4())
    return await agent.handle_chat(
        message=req.message,
        session_id=session_id,
        user_id=req.userId,
        store_id=req.storeId,
    )
