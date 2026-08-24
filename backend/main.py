import os
import tempfile
import pytesseract
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from PIL import Image
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Allow CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Optional: configure Tesseract path if it's installed in a non-standard location on Windows
# pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

# ==========================================
# Requirement 2: Text Extraction - PDF Parsing
# Extract text from PDFs while maintaining formatting.
# ==========================================
def extract_text_from_pdf(file_path: str) -> str:
    text = ""
    try:
        reader = PdfReader(file_path)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n\n"
    except Exception as e:
        raise Exception(f"Failed to parse PDF: {str(e)}")
    return text

# ==========================================
# Requirement 2: Text Extraction - OCR (Optical Character Recognition)
# For image files (scanned documents), extract text using OCR technology (e.g., Tesseract).
# Note: Added a graceful fallback to Gemini Vision if Tesseract is missing on host.
# ==========================================
def extract_text_from_image(file_path: str, api_key: str = None) -> str:
    try:
        image = Image.open(file_path)
        text = pytesseract.image_to_string(image)
        if not text.strip():
            raise ValueError("Empty text from Tesseract")
        return text
    except Exception as e:
        if not api_key:
            raise Exception("Tesseract OCR is not installed or failed, and no Gemini API key provided for fallback OCR.")
        
        # Fallback to Gemini for Native OCR
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-3.5-flash")
        img = Image.open(file_path)
        response = model.generate_content([
            "Extract all the readable text from this image exactly as it appears. If there is no text, return 'NO_TEXT_FOUND'. Do not add any commentary.", 
            img
        ])
        
        if 'NO_TEXT_FOUND' in response.text.strip():
            return ""
        return response.text

@app.post("/api/summarize")
async def summarize_document(
    file: UploadFile = File(...),
    api_key: str = Form(None),
    summary_length: str = Form("medium")
):
    final_api_key = api_key or os.environ.get("GEMINI_API_KEY")
    if not final_api_key:
        raise HTTPException(status_code=400, detail="Gemini API Key is required. Please provide it in the UI or in the backend/.env file.")
        
    # Configure Gemini
    genai.configure(api_key=final_api_key)
    model = genai.GenerativeModel("gemini-3.5-flash")
    
    # Save uploaded file temporarily
    suffix = os.path.splitext(file.filename)[1]
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
        temp_file.write(await file.read())
        temp_file_path = temp_file.name

    extracted_text = ""
    try:
        if file.content_type == "application/pdf":
            extracted_text = extract_text_from_pdf(temp_file_path)
        elif file.content_type in ["image/jpeg", "image/png", "image/webp", "image/jpg"]:
            extracted_text = extract_text_from_image(temp_file_path, final_api_key)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type.")
            
        if not extracted_text.strip():
            raise HTTPException(status_code=422, detail="Could not extract any text from the document.")

        # ==========================================
        # Requirement 3: Summary Generation - Options for summary length (short, medium, long)
        # ==========================================
        if summary_length == 'short':
            length_instruction = 'Provide a brief, concise summary (2-3 sentences).'
        elif summary_length == 'medium':
            length_instruction = 'Provide a moderately detailed summary with the main points (1-2 paragraphs).'
        else:
            length_instruction = 'Provide a comprehensive summary detailing all the key points, findings, and context (multi-paragraph with bullet points if applicable).'

        # ==========================================
        # Requirement 3: Summary Generation - Highlight key points and main ideas
        # Requirement 4: Improvement Suggestions
        # Automatically generate smart summaries of the document content.
        # ==========================================
        prompt = f"""
        You are an expert document summarization and analysis assistant. 
        Analyze the following document text and provide a summary.
        
        Instructions for length and detail:
        {length_instruction}
        
        Make sure to highlight key points and main ideas. 
        After the summary, you MUST include a separate section called "Improvement Suggestions". In this section, provide constructive feedback on the document (e.g., clarity, structure, grammar, or missing context).
        
        Use markdown for formatting.
        
        Document Text:
        \"\"\"
        {extracted_text}
        \"\"\"
        """

        response = model.generate_content(prompt)
        summary = response.text

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Clean up temp file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)

    return {"summary": summary}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
