import React, { useState, useRef } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Send, Bot, User, Loader2, MessageCircle, Search } from 'lucide-react';
import './index.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [paperContext, setPaperContext] = useState('');
  const [isChatEnabled, setIsChatEnabled] = useState(false);
  const chatContainerRef = useRef(null);

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    multiple: false
  });

  const analyzePaper = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post('http://localhost:8011/analyze-paper', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const { paper_analysis, comparative_analysis } = response.data;
      
      setPaperContext(paper_analysis + '\n\n' + comparative_analysis);
      
      setMessages([
        {
          id: 1,
          type: 'bot',
          content: `📄 **Paper Analysis Complete!**\n\n${paper_analysis}`
        },
        {
          id: 2,
          type: 'bot',
          content: `🔍 **What Makes This Paper Exceptional:**\n\n${comparative_analysis}\n\nFeel free to ask me any questions about this paper!`
        }
      ]);
      
      setIsChatEnabled(true);
    } catch (error) {
      console.error('Analysis error:', error);
      setMessages([
        {
          id: 1,
          type: 'bot',
          content: `Sorry, I encountered an error: ${error.response?.data?.detail || error.message}`
        }
      ]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    try {
      const response = await axios.post('http://localhost:8011/chat', {
        message: inputMessage,
        paper_context: paperContext
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.response
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: `Sorry, I encountered an error: ${error.response?.data?.detail || error.message}`
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const formatMessage = (content) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center">
            <FileText className="text-indigo-600 mr-3" />
            Paper Analysis Chatbot
          </h1>
          <p className="text-gray-600">Upload a research paper image to discover what makes it exceptional</p>
        </header>

        {/* Main Content */}
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Section */}
          <section className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Upload className="text-indigo-600 mr-2" />
                Upload Paper
              </h2>

              {!preview ? (
                <div
                  {...getRootProps()}
                  className={`upload-area border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer ${
                    isDragActive ? 'dragover' : ''
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    {isDragActive ? 'Drop the image here...' : 'Drag & drop your paper image here'}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">or</p>
                  <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                    Browse Files
                  </button>
                  <p className="text-xs text-gray-500 mt-4">Supported: JPG, PNG, GIF</p>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Preview:</h3>
                  <img src={preview} alt="Paper preview" className="w-full rounded-lg shadow-sm mb-4" />
                  <button
                    onClick={analyzePaper}
                    disabled={isAnalyzing}
                    className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 flex items-center justify-center"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="animate-spin mr-2" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Search className="mr-2" />
                        Analyze Paper
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreview(null);
                      setMessages([]);
                      setIsChatEnabled(false);
                      setPaperContext('');
                    }}
                    className="w-full mt-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Chat Section */}
          <section className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md h-full flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <MessageCircle className="text-indigo-600 mr-2" />
                  Research Assistant
                </h2>
              </div>

              <div className="chat-container flex-1 overflow-y-auto p-4" ref={chatContainerRef}>
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Bot className="w-12 h-12 mx-auto mb-4" />
                    <p>Upload a research paper to start the conversation</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`message-bubble flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg flex items-start space-x-2 ${
                            message.type === 'user'
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {message.type === 'user' ? (
                            <User className="w-5 h-5 mt-0.5 flex-shrink-0" />
                          ) : (
                            <Bot className="w-5 h-5 mt-0.5 flex-shrink-0" />
                          )}
                          <div
                            className="flex-1"
                            dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder={
                      isChatEnabled
                        ? "Ask about the paper's significance, methodology, or impact..."
                        : "Please analyze a paper first..."
                    }
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={!isChatEnabled}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!isChatEnabled || !inputMessage.trim()}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400 flex items-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
