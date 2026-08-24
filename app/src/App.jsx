import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Paperclip, Send, Plus, FileText, Image as ImageIcon, Bot, User, Menu, X } from 'lucide-react';
import './index.css';

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hello! I'm your Document Summary Assistant. Upload a PDF or Image, and I'll generate a smart summary for you."
    }
  ]);
  const [file, setFile] = useState(null);
  const [summaryLength, setSummaryLength] = useState('medium');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  // ==========================================
  // Requirement 1: Document Upload - Drag-and-drop interface
  // Support drag-and-drop or file picker interface for easy uploads.
  // ==========================================
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  // ==========================================
  // Requirement 1: Document Upload - PDF and Image files
  // Allow users to upload PDF files and image files (e.g., scanned documents).
  // ==========================================
  const validateAndSetFile = (selectedFile) => {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (validTypes.includes(selectedFile.type)) {
      setFile(selectedFile);
    } else {
      alert('Please upload a valid PDF or Image file (JPEG, PNG, WEBP).');
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleSend = async () => {
    if (!file) return;

    const userMessageId = Date.now();
    const newUserMessage = {
      id: userMessageId,
      role: 'user',
      content: `Please summarize this document (${summaryLength} length).`,
      fileName: file.name,
      fileType: file.type
    };

    setMessages(prev => [...prev, newUserMessage]);
    setIsProcessing(true);

    const fileToSend = file;
    const lengthToSend = summaryLength;
    
    setFile(null);

    try {
      const formData = new FormData();
      formData.append('file', fileToSend);
      formData.append('summary_length', lengthToSend);

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/summarize`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to process document on the server.');
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: data.summary
        }
      ]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: `**Error:** ${err.message || 'An unexpected error occurred.'}`,
          isError: true
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const startNewChat = () => {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        content: "Hello! I'm your Document Summary Assistant. Upload a PDF or Image, and I'll generate a smart summary for you."
      }
    ]);
    setFile(null);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#212121]">
      
      {/* Mobile Header */}
      <div className="md:hidden absolute top-0 left-0 right-0 h-12 flex items-center px-4 bg-[#212121] border-b border-[#424242] z-20">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-[#ececec] p-1">
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <span className="ml-4 font-semibold text-[#ececec]">DocuSmart</span>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40
        w-64 bg-[#171717] p-2 flex flex-col shrink-0 border-r border-[#424242]
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}>
        <div className="md:hidden mb-4 flex justify-end">
          <button onClick={() => setSidebarOpen(false)} className="text-[#ececec] p-2">
            <X size={20} />
          </button>
        </div>
        <button 
          className="flex items-center gap-3 w-full p-3 bg-transparent border border-[#424242] rounded-lg text-[#ececec] text-sm hover:bg-white/10 transition-colors"
          onClick={startNewChat}
        >
          <Plus size={16} />
          New summary
        </button>
      </aside>

      {/* ========================================== */}
      {/* Requirement 9: UI/UX - Simple, intuitive interface & Mobile-responsive */}
      {/* ========================================== */}
      {/* Main Chat Area */}
      <main 
        className={`flex-1 flex flex-col relative min-w-0 pt-12 md:pt-0 transition-colors duration-200 ${isDragging ? 'bg-white/5 border-2 border-dashed border-[#10a37f]' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Messages */}
        <div className="flex-1 overflow-y-auto pb-8 scroll-smooth">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex p-4 md:p-6 gap-4 md:gap-6 w-full ${msg.role === 'assistant' ? 'bg-[#2f2f2f]' : 'bg-transparent'}`}>
              <div className="max-w-3xl mx-auto flex w-full gap-4 md:gap-6">
                <div className="shrink-0">
                  {msg.role === 'assistant' ? (
                    <div className="w-8 h-8 rounded-sm flex items-center justify-center text-white bg-[#10a37f]">
                      <Bot size={20} />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-sm flex items-center justify-center text-white bg-[#5436da]">
                      <User size={20} />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0 flex flex-col gap-2 pt-1 text-sm md:text-base">
                  {msg.role === 'user' && msg.fileName && (
                    <div className="inline-flex items-center gap-2 bg-[#2f2f2f] px-3 py-2 rounded-lg border border-[#424242] w-fit max-w-full">
                      <div className="shrink-0">
                        {msg.fileType === 'application/pdf' ? <FileText size={18} /> : <ImageIcon size={18} />}
                      </div>
                      <span className="truncate text-sm">{msg.fileName}</span>
                    </div>
                  )}
                  <div className={`markdown-body ${msg.isError ? 'text-red-500' : 'text-[#ececec]'}`}>
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isProcessing && (
            <div className="flex p-4 md:p-6 gap-4 md:gap-6 w-full bg-[#2f2f2f]">
              <div className="max-w-3xl mx-auto flex w-full gap-4 md:gap-6">
                <div className="shrink-0">
                  <div className="w-8 h-8 rounded-sm flex items-center justify-center text-white bg-[#10a37f]">
                    <Bot size={20} />
                  </div>
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-8" />
        </div>

        {/* Input Area */}
        <div className="p-4 w-full bg-gradient-to-t from-[#212121] via-[#212121] to-transparent">
          <div className="max-w-3xl mx-auto flex flex-col gap-2">
            
            {/* Attached file preview floating above input */}
            {file && (
              <div className="inline-flex items-center gap-2 bg-[#212121] px-3 py-2 rounded-md border border-[#424242] w-fit shadow-md">
                {file.type === 'application/pdf' ? <FileText size={16} /> : <ImageIcon size={16} />}
                <span className="truncate text-sm max-w-[150px] md:max-w-xs">{file.name}</span>
                <button 
                  className="text-[#b4b4b4] hover:text-[#ececec] ml-1"
                  onClick={() => setFile(null)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            
            {/* Input Bar */}
            <div className="bg-[#2f2f2f] border border-[#424242] rounded-xl p-2 shadow-[0_0_15px_rgba(0,0,0,0.1)] flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={handleChange}
                  className="hidden"
                />
                
                <button 
                  className="p-2 text-[#b4b4b4] hover:text-[#ececec] hover:bg-[#212121] rounded-md transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach Document"
                >
                  <Paperclip size={20} />
                </button>

                {/* ========================================== */}
                {/* Requirement 3: Summary Generation - Options for summary length */}
                {/* ========================================== */}
                <select 
                  className="bg-[#212121] text-[#ececec] border border-[#424242] rounded-md py-1.5 px-3 text-sm focus:border-[#b4b4b4] outline-none cursor-pointer"
                  value={summaryLength}
                  onChange={(e) => setSummaryLength(e.target.value)}
                  title="Summary Length"
                >
                  <option value="short">Short</option>
                  <option value="medium">Medium</option>
                  <option value="long">Detailed</option>
                </select>
                
                <div className="flex-1"></div>

                <button 
                  className="p-2 bg-[#ececec] text-[#212121] rounded-md flex items-center justify-center transition-colors hover:bg-white disabled:opacity-30 disabled:bg-[#b4b4b4] disabled:cursor-not-allowed"
                  onClick={handleSend}
                  disabled={!file || isProcessing}
                  title="Send"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
          
          <p className="text-center text-[#b4b4b4] text-xs mt-3">
            DocuSmart can make mistakes. Consider verifying important information.
          </p>
        </div>
      </main>

    </div>
  );
}

export default App;
