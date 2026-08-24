# DocuSmart - Document Summary Assistant

## Approach & Architecture

DocuSmart is built as a single-page React application (using Vite) focusing on a clean, modern, and responsive user experience. The app leverages client-side technologies to process files locally for speed and privacy before generating summaries via the cloud.

### Key Components:
1. **Frontend Framework:** React + Vite. Ensures lightning-fast HMR and a modern development experience.
2. **Styling:** Custom CSS implementing a "Glassmorphism" aesthetic with a deep dark-mode UI. It features fluid micro-animations, subtle gradients, and standard responsive design to wow users across mobile and desktop.
3. **Text Extraction (Local):** 
   - **PDFs:** Uses `pdfjs-dist` to parse PDF files locally in the browser and extract raw text content while maintaining standard structural flow.
   - **Images:** Integrates `tesseract.js` for robust Optical Character Recognition (OCR). This extracts text from scanned documents, PNGs, and JPEGs entirely client-side.
4. **Summary Generation:** Integrates with the Google Gemini API (`@google/generative-ai`) utilizing the `gemini-1.5-flash` model. This model offers high-speed context window summarization with customizable lengths (Short, Medium, Detailed).
5. **State & Error Handling:** Uses React hooks for comprehensive state management, displaying clear loading states, graceful error boundaries for invalid files, and parsed Markdown rendering for the final smart summary.

### How to Run:
```bash
npm install
npm run dev
```

*Note: You need a valid Google Gemini API key to use the summarization feature. The extraction processes run entirely in your browser.*
