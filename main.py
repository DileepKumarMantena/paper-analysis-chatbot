from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import openai
import os
from PIL import Image
import io
import base64
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import Optional
from ai_providers import AIProvider

load_dotenv()

app = FastAPI(title="Paper Analysis API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI Provider
ai_provider = AIProvider()

# Configure OpenAI (if available)
try:
    client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
except:
    client = None

class ChatRequest(BaseModel):
    message: str
    paper_context: str

class ChatResponse(BaseModel):
    response: str
    status: str

class AnalysisResponse(BaseModel):
    paper_analysis: str
    comparative_analysis: str
    status: str

@app.get("/")
async def root():
    return {"message": "Paper Analysis API is running", "provider": ai_provider.get_provider()}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "provider": ai_provider.get_provider()}

@app.post("/analyze-paper", response_model=AnalysisResponse)
async def analyze_paper(file: UploadFile = File(...)):
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Read image bytes
        image_bytes = await file.read()
        
        # Use AI provider to analyze
        paper_analysis, comparative_analysis = ai_provider.analyze_paper(image_bytes)
        
        return AnalysisResponse(
            paper_analysis=paper_analysis,
            comparative_analysis=comparative_analysis,
            status="success"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # Use AI provider for chat response
        bot_response = ai_provider.chat_response(request.message, request.paper_context)
        
        return ChatResponse(
            response=bot_response,
            status="success"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8011)
