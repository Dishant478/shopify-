'use client';

import { useState, useEffect, useRef } from 'react';
import ThemePreview from './components/ThemePreview';
import FileExplorer from './components/FileExplorer';

interface ApiResponse {
  success: boolean;
  sessionId?: string;
  result?: {
    plan?: {
      description: string;
      files: Array<{ path: string; type: string; description: string }>;
      steps: string[];
    };
    files?: Array<{
      path: string;
      content: string;
      type: string;
      version: number;
    }>;
    previewUrl?: string;
    preview?: {
      html: string;
      valid: boolean;
      errors: string[];
      warnings: string[];
    };
    errors?: string[];
    warnings?: string[];
  };
  error?: string;
}

interface ShopifyTheme {
  id: number;
  name: string;
  role: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [shop, setShop] = useState('');
  const [themes, setThemes] = useState<ShopifyTheme[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showLovableLayout, setShowLovableLayout] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-pro');
  const [availableModels, setAvailableModels] = useState<Array<{name: string, displayName: string}>>([]);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [lastGenerationResult, setLastGenerationResult] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<{path: string; content: string; type: string} | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch available models on mount
  useEffect(() => {
    fetchAvailableModels();
  }, []);

  // Check if we have a successful Shopify auth in the URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const authSuccess = urlParams.get('auth');
    const shopParam = urlParams.get('shop');
    const errorMsg = urlParams.get('error');
    
    if (errorMsg) {
      setError(decodeURIComponent(errorMsg));
    }
    
    if (authSuccess === 'success' && shopParam) {
      setShop(shopParam);
      setIsConnected(true);
      fetchThemes(shopParam);
    }
  }, []);

  const fetchAvailableModels = async () => {
    try {
      const response = await fetch('/api/models');
      const data = await response.json();
      if (data.success && data.models) {
        setAvailableModels(data.models);
        // Set default to first model
        if (data.models.length > 0) {
          setSelectedModel(data.models[0].name);
        }
      }
    } catch (err) {
      console.error('Error fetching models:', err);
      // Fallback models
      setAvailableModels([
        { name: 'gemini-pro', displayName: 'Gemini Pro' },
        { name: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash' },
      ]);
    }
  };

  const fetchThemes = async (shopName: string) => {
    try {
      const response = await fetch(`/api/shopify/themes?shop=${shopName}`);
      const data = await response.json();
      
      if (data.success && data.themes) {
        setThemes(data.themes);
        // Select the main theme by default
        const mainTheme = data.themes.find((theme: ShopifyTheme) => theme.role === 'main');
        if (mainTheme) {
          setSelectedTheme(mainTheme.id);
        }
      } else {
        setError(data.error || 'Failed to fetch themes');
      }
    } catch (err) {
      setError('Error fetching themes');
      console.error(err);
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError('');
    setResult('');
    setPrompt('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt: userMessage.content,
          model: selectedModel,
        }),
      });
      
      const data: ApiResponse = await response.json();
      
      // Check if we have results even if success is false (partial success)
      const hasResults = data.result && (
        (data.result.files && data.result.files.length > 0) ||
        data.result.preview ||
        data.result.plan
      );
      
      if (data.success || hasResults) {
        // Store session ID and preview URL
        if (data.sessionId) setSessionId(data.sessionId);
        
        // Set preview URL - prefer direct HTML, fallback to URL
        if (data.result?.preview?.html) {
          // Use preview HTML directly with data URI
          setPreviewUrl(`data:text/html;charset=utf-8,${encodeURIComponent(data.result.preview.html)}`);
        } else if (data.result?.previewUrl) {
          // Use preview URL from API
          setPreviewUrl(data.result.previewUrl);
        }
        
        // Store full result data for code tab and preview
        if (data.result) {
          setLastGenerationResult(data.result);
          
          // Auto-select first file when files are generated
          if (data.result.files && data.result.files.length > 0) {
            setSelectedFile({
              path: data.result.files[0].path,
              content: data.result.files[0].content,
              type: data.result.files[0].type,
            });
          }
        }
        
        // Format response for display with architect output
        let displayContent = '';
        
        // Check if we have architect response in metadata
        const architectResponse = (data.result as any)?.metadata?.architectResponse || null;
        
        if (architectResponse) {
          // Display in ShopForge Architect format
          displayContent += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
          displayContent += `SHOPFORGE ARCHITECT AGENT OUTPUT\n`;
          displayContent += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
          
          displayContent += `INTERPRETATION:\n`;
          displayContent += `> ${architectResponse.interpretation || 'Processing request...'}\n\n`;
          
          if (architectResponse.architecture) {
            displayContent += `ARCHITECTURE:\n`;
            displayContent += `${architectResponse.architecture}\n\n`;
          }
          
          if (architectResponse.build) {
            displayContent += `BUILD:\n`;
            displayContent += `${architectResponse.build}\n\n`;
          }
          
          if (architectResponse.previewHtml) {
            displayContent += `PREVIEW_HTML:\n`;
            displayContent += `${architectResponse.previewHtml.substring(0, 500)}${architectResponse.previewHtml.length > 500 ? '...' : ''}\n\n`;
          }
          
          if (architectResponse.summary) {
            displayContent += `SUMMARY:\n`;
            displayContent += `> ${architectResponse.summary}\n\n`;
          }
          
          displayContent += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
        } else if (data.result?.plan) {
          // Fallback to old format
          displayContent += `📋 Plan: ${data.result.plan.description}\n\n`;
          displayContent += `📁 Files to generate:\n`;
          data.result.plan.files.forEach(f => {
            displayContent += `  - ${f.path} (${f.type})\n`;
          });
          displayContent += `\n📝 Steps:\n`;
          data.result.plan.steps.forEach((s, i) => {
            displayContent += `  ${i + 1}. ${s}\n`;
          });
        }
        
        if (data.result?.files && data.result.files.length > 0) {
          displayContent += `\n✅ Generated Files:\n\n`;
          data.result.files.forEach(file => {
            displayContent += `📄 ${file.path}\n`;
            displayContent += `${'='.repeat(50)}\n`;
            displayContent += `${file.content}\n\n`;
          });
        }
        
        if (data.result?.previewUrl) {
          displayContent += `\n🔍 Preview: ${data.result.previewUrl}\n`;
        }
        
        if (data.result?.errors && data.result.errors.length > 0) {
          displayContent += `\n⚠️ Warnings:\n`;
          data.result.errors.forEach(err => {
            displayContent += `  - ${err}\n`;
          });
        }
        
        if (data.result?.warnings && data.result.warnings.length > 0) {
          displayContent += `\n⚠️ Warnings:\n`;
          data.result.warnings.forEach(warn => {
            displayContent += `  - ${warn}\n`;
          });
        }
        
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: displayContent || 'Code generated successfully!',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, assistantMessage]);
        setResult(displayContent);
        setShowLovableLayout(true); // Switch to Lovable layout after generation
        
        // Clear any previous errors if we have results
        if (hasResults) {
          setError('');
        }
      } else {
        // Only show error if we truly have no results
        const errorMsg = data.error || 
          (data.result?.errors && data.result.errors.length > 0 
            ? data.result.errors.join('; ') 
            : 'Generation failed');
        setError(errorMsg);
      }
    } catch (err) {
      console.error('Generation error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error generating content';
      setError(`Error: ${errorMessage}. Please check the console for details.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadToShopify = () => {
    if (!result) {
      setError('No generated content to upload');
      return;
    }
    
    if (!selectedTheme) {
      setError('Please select a theme');
      return;
    }
    
    // Show preview instead of directly uploading
    setShowPreview(true);
  };

  const handleConfirmUpload = async () => {
    setIsUploading(true);
    
    try {
      const response = await fetch('/api/shopify/themes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shop,
          themeId: selectedTheme,
          code: result,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setError('');
        alert('Theme uploaded successfully!');
        setShowPreview(false);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      setError('Error uploading to Shopify');
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleConnectShopify = () => {
    window.location.href = '/api/shopify/auth';
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && prompt.trim()) {
        handleGenerate();
      }
    }
  };

  // Always show Lovable-style layout

  // Lovable-style layout
  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Top Header */}
      <div className="border-b border-gray-200 px-4 py-3 bg-white flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-blue-500 rounded"></div>
              <span className="text-sm font-semibold text-gray-900">ShopForge AI</span>
            </div>
            {messages.length > 0 && (
            <span className="text-xs text-gray-500">Previewing last saved version</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {isConnected ? (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs text-gray-600">{shop}</span>
              {themes.length > 0 && (
                <select
                  className="ml-2 text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={selectedTheme || ''}
                  onChange={(e) => setSelectedTheme(Number(e.target.value))}
                >
                  <option value="">Select theme</option>
                  {themes.map((theme) => (
                    <option key={theme.id} value={theme.id}>
                      {theme.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            ) : (
              <button
                onClick={handleConnectShopify}
                className="text-xs px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition"
              >
                Connect Shopify
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Lovable-style Chat */}
                <div className="w-[380px] border-r border-gray-200 bg-white flex flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Building Your Shopify Theme</h3>
                <p className="text-sm text-gray-500 mb-6">Describe what you want to create and AI will generate it for you</p>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={message.id} className="space-y-3">
                {message.role === 'user' && (
                  <div className="bg-white rounded-lg p-3 border border-gray-200 shadow-sm">
                    <p className="text-sm text-gray-900">{message.content}</p>
                  </div>
                )}
                
                {message.role === 'assistant' && (
                  <>
                    {index === messages.length - 1 && isLoading && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-xs text-blue-700">
                        <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                          <span>Thinking...</span>
                        </div>
                      </div>
                    )}
                    
                    {index === messages.length - 1 && !isLoading && (
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <p className="text-xs text-gray-600 mb-2">I'll generate a complete Shopify section with Liquid template, JSON schema, and CSS.</p>
                        <div className="text-xs text-gray-500">1 edit made</div>
                    </div>
                    )}
                    
                    {index === messages.length - 1 && !isLoading && (
                      <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-blue-900 text-sm">Generated Shopify Section</h3>
                      </div>
                      <div className="flex gap-2">
                          {previewUrl && (
                            <a 
                              href={previewUrl} 
                              target="_blank"
                              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-3 rounded text-center"
                            >
                          Preview Latest
                            </a>
                          )}
                          <button 
                            onClick={() => setShowLovableLayout(true)}
                            className="flex-1 bg-white border border-blue-300 text-blue-700 text-xs font-medium py-2 px-3 rounded hover:bg-blue-50"
                          >
                          &lt;/&gt; Code
                        </button>
                      </div>
                    </div>
                    )}
                    
                    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono">{message.content}</pre>
                    </div>
                  </>
                )}
              </div>
            ))}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-white flex-shrink-0">
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-2">AI Model</label>
              <select
                className="w-full text-xs border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {availableModels.map((model) => (
                  <option key={model.name} value={model.name}>
                    {model.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask ShopForge..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className={`p-2 rounded-lg transition ${
                  isLoading || !prompt.trim()
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-sm'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

                {/* Middle: File Explorer - Only show when Code tab is active */}
                {activeTab === 'code' && (
                  <div className="w-[280px] border-r border-gray-200 bg-white flex-shrink-0">
                    <FileExplorer
                      files={lastGenerationResult?.files || []}
                      onFileSelect={(file) => {
                        setSelectedFile(file);
                      }}
                      selectedFile={selectedFile?.path}
                    />
                  </div>
                )}

                {/* Right Side: Preview/Code Tabs */}
        <div className="flex-1 bg-gray-900 flex flex-col">
          <div className="border-b border-gray-700 px-4 py-2.5 flex items-center justify-between bg-gray-800 flex-shrink-0">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  setActiveTab('preview');
                  // Clear selected file when switching to preview
                  setSelectedFile(null);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                  activeTab === 'preview' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                Preview
              </button>
              <button 
                onClick={() => {
                  setActiveTab('code');
                  // If we have files, select first one when switching to code tab
                  if (lastGenerationResult?.files && lastGenerationResult.files.length > 0 && !selectedFile) {
                    setSelectedFile({
                      path: lastGenerationResult.files[0].path,
                      content: lastGenerationResult.files[0].content,
                      type: lastGenerationResult.files[0].type,
                    });
                  }
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                  activeTab === 'code' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                Code
                </button>
            </div>
            <div className="flex items-center gap-2">
              {result && isConnected && selectedTheme && (
                <button
                  onClick={handleUploadToShopify}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-md"
                >
                  Upload to Shopify
                </button>
              )}
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden bg-gray-950">
            {activeTab === 'preview' ? (
              // Preview Tab - Show iframe with rendered HTML
              previewUrl ? (
                <iframe
                  src={previewUrl}
                  className="w-full h-full border-0 bg-white"
                  title="Section Preview"
                  sandbox="allow-same-origin allow-scripts"
                />
              ) : lastGenerationResult?.preview?.html ? (
                <iframe
                  srcDoc={lastGenerationResult.preview.html}
                  className="w-full h-full border-0 bg-white"
                  title="Section Preview"
                  sandbox="allow-same-origin allow-scripts"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                  <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6">
                    <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                  <p className="text-gray-400 text-lg mb-2 font-medium">Preview will appear here</p>
                  <p className="text-gray-500 text-sm">Generate a section to see the preview</p>
                </div>
              )
            ) : (
              // Code Tab - Show selected file or all files
              <div className="h-full flex flex-col overflow-hidden">
                {selectedFile ? (
                  // Show selected file from explorer (Lovable-style)
                  <div className="h-full flex flex-col">
                    {/* File Header */}
                    <div className="px-4 py-2.5 bg-gray-800 border-b border-gray-700 flex items-center justify-between flex-shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-300 font-mono">{selectedFile.path}</span>
                        <span className="text-xs text-gray-500 bg-gray-700 px-2 py-0.5 rounded">{selectedFile.type}</span>
                      </div>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="text-gray-400 hover:text-white text-xs px-2 py-1 hover:bg-gray-700 rounded transition-colors"
                        title="Close file"
                      >
                        ×
                      </button>
                    </div>
                    {/* Code Content */}
                    <div className="flex-1 overflow-auto bg-gray-950">
                      <pre className="p-4 text-sm text-gray-300 font-mono whitespace-pre leading-relaxed m-0">
                        <code className="text-gray-300">{selectedFile.content}</code>
                      </pre>
                    </div>
                  </div>
                ) : lastGenerationResult?.files && lastGenerationResult.files.length > 0 ? (
                  // Show all files if no file selected (with tabs)
                  <div className="h-full flex flex-col">
                    {/* File Tabs */}
                    <div className="px-4 py-2 bg-gray-800 border-b border-gray-700 flex items-center gap-1 overflow-x-auto flex-shrink-0">
                      {lastGenerationResult.files.map((file: any, index: number) => (
                        <button
                          key={index}
                          onClick={() => {
                            setSelectedFile({
                              path: file.path,
                              content: file.content,
                              type: file.type,
                            });
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-700 rounded-t-md transition-colors flex items-center gap-2 whitespace-nowrap"
                        >
                          <span className="font-mono">{file.path.split('/').pop()}</span>
                          <span className="text-gray-600">({file.type})</span>
                        </button>
                      ))}
                    </div>
                    {/* Instructions */}
                    <div className="flex-1 flex items-center justify-center bg-gray-950">
                      <div className="text-center px-4">
                        <svg className="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-gray-400 text-sm mb-1">Select a file from the explorer to view code</p>
                        <p className="text-gray-500 text-xs">Or click on a file tab above</p>
                      </div>
                    </div>
                  </div>
                ) : messages.length > 0 && messages[messages.length - 1]?.role === 'assistant' ? (
                  <div className="p-6">
                    <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                <code>{messages[messages.length - 1].content}</code>
              </pre>
                  </div>
            ) : result ? (
                  <div className="p-6">
                    <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                <code>{result}</code>
              </pre>
                  </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                    <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6">
                      <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                    <p className="text-gray-400 text-lg mb-2 font-medium">Generated code will appear here</p>
                    <p className="text-gray-500 text-sm">Start a conversation to generate Shopify theme code</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Theme Preview Modal */}
      {showPreview && (
        <ThemePreview 
          generatedCode={result}
          onApprove={handleConfirmUpload}
          onReject={() => setShowPreview(false)}
          isLoading={isUploading}
        />
      )}
    </div>
  );
}