# Document Summary Assistant 📄✨

A full-stack, AI-powered web application that allows users to upload documents (PDFs and Images) and generate smart, concise summaries along with constructive feedback. 

Inspired by the ChatGPT interface, this platform features a clean, responsive UI and a robust backend capable of handling both native PDF text extraction and Optical Character Recognition (OCR) for images via Gemini Vision AI.

## 🚀 Live Deployments
- **Frontend (Live App):** [https://docusum.netlify.app](https://docusum.netlify.app)
- **Backend (API):** [https://document-summary-assistant-iorh.onrender.com](https://document-summary-assistant-iorh.onrender.com)

## ✨ Core Features
1. **Document Upload:** 
   - Drag-and-drop or file-picker interface.
   - Support for PDF files and standard Image formats (JPEG, PNG, WEBP).
2. **Advanced Text Extraction:**
   - **PDF Parsing:** Extracts raw text while maintaining structure using `pypdf`.
   - **Smart OCR:** Uses Gemini 3.5 Flash Vision capabilities to extract text from scanned images and pictures.
3. **Smart Summary Generation:**
   - Powered by Google Gemini 3.5 Flash.
   - Configurable summary lengths: Short (2-3 sentences), Medium (1-2 paragraphs), and Long (comprehensive breakdown).
4. **Improvement Suggestions:** 
   - The AI automatically analyzes the document and provides actionable feedback (clarity, structure, etc.).
5. **Premium UI/UX:**
   - Built with Tailwind CSS v4.
   - Mobile-responsive, dark-mode focused, Chat-style layout.

## 🛠️ Tech Stack
- **Frontend:** React (Vite), Tailwind CSS v4, Lucide Icons.
- **Backend:** Python, FastAPI, Uvicorn.
- **AI Engine:** Google Generative AI (Gemini 3.5 Flash).
- **Hosting:** Netlify (Frontend) & Render (Backend).

---

## 💻 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/shivam5369/Document_Summary_Assistant.git
cd Document_Summary_Assistant
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
pip install -r requirements.txt
```
*Create a `.env` file inside the `backend/` folder and add your Gemini API Key:*
```env
GEMINI_API_KEY=your_google_api_key_here
```
*Start the backend server:*
```bash
uvicorn main:app --reload
```
*The API will be available at `http://localhost:8000`*

### 3. Frontend Setup (React/Vite)
Open a new terminal window.
```bash
cd app
npm install
```
*Start the frontend development server:*
```bash
npm run dev
```
*The Web App will be available at `http://localhost:5173`*

---
*Developed for Document Summary Assistant Assignment.*
