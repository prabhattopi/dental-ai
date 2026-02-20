# ai-service/main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

class ChatRequest(BaseModel):
    message: str
    patient_context: str | None = None

@app.post("/generate")
async def generate_response(request: ChatRequest):
    try:
        # UPDATED: Use the faster, newer Flash model
        model = genai.GenerativeModel('gemini-2.5-flash') 
        
        context = f"Patient Context: {request.patient_context}\n" if request.patient_context else ""
        prompt = f"You are a helpful dental assistant.\n{context}Patient question: {request.message}\nProvide a professional response."
        
        response = model.generate_content(prompt)
        return {"reply": response.text}
    except Exception as e:
        # Print error to console so you can see it in terminal
        print(f"Error: {e}") 
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)