
import React, { useState, useRef, useEffect } from 'react';
import { Message, Agent, ModelPersona, ImageGenConfig, VideoGenConfig } from '../types';
import { geminiService } from '../services/geminiService';
import { LiveSession } from './LiveSession';

interface ChatInterfaceProps {
  agent: Agent;
  onOpenUrl: (url: string, title: string) => void;
  isBrowserOpen: boolean;
  onToggleBrowser: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ agent, onOpenUrl, isBrowserOpen, onToggleBrowser }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSearchToolActive, setIsSearchToolActive] = useState(false);
  const [isMapsToolActive, setIsMapsToolActive] = useState(false);
  const [isThinkingActive, setIsThinkingActive] = useState(false);
  const [isImageMode, setIsImageMode] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [pendingFile, setPendingFile] = useState<{data: string, mimeType: string, type: 'image' | 'video' | 'audio'} | null>(null);
  
  const [imgConfig, setImgConfig] = useState<ImageGenConfig>({ aspectRatio: "1:1", size: "1K" });
  const [vidConfig, setVidConfig] = useState<VideoGenConfig>({ aspectRatio: "16:9", resolution: "1080p" });

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load persistent history for the current agent
  useEffect(() => {
    const storageKey = `omni_history_${agent.id}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved history", e);
        setMessages([]);
      }
    } else {
      setMessages([]);
    }

    // Tool defaults based on agent
    setIsSearchToolActive(agent.persona === ModelPersona.PERPLEXITY || agent.persona === ModelPersona.BROWSER);
    setIsThinkingActive(agent.persona === ModelPersona.ATLAS);
    setIsImageMode(false);
  }, [agent.id, agent.persona]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(`omni_history_${agent.id}`, JSON.stringify(messages));
    }
  }, [messages, agent.id]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      const type = file.type.split('/')[0] as any;
      setPendingFile({ data: base64, mimeType: file.type, type });
    };
    reader.readAsDataURL(file);
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(`omni_history_${agent.id}`);
  };

  const handleSend = async () => {
    if (!inputValue.trim() && !pendingFile) return;
    setIsLoading(true);

    const prompt = inputValue;
    const file = pendingFile;
    
    const userMsg: Message = {
      role: 'user',
      content: prompt || (file ? `Analyze this ${file.type}` : ""),
      timestamp: Date.now(),
      media: file ? { type: file.type, mimeType: file.mimeType, url: `data:${file.mimeType};base64,${file.data}` } : undefined
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setPendingFile(null);

    try {
      let aiResponseText = "";
      let groundingMetadata = null;
      let generatedImg = null;
      let generatedVid = null;

      const lowerPrompt = prompt.toLowerCase();
      
      if (isImageMode || lowerPrompt.includes("generate image") || lowerPrompt.includes("draw") || lowerPrompt.includes("paint")) {
        const url = await geminiService.generateImage(prompt, imgConfig);
        aiResponseText = `Image generated with ${imgConfig.aspectRatio} aspect ratio and ${imgConfig.size} size.`;
        generatedImg = { url, ...imgConfig };
      } else if (lowerPrompt.includes("generate video") || lowerPrompt.includes("animate")) {
        const url = await geminiService.generateVideo(prompt, vidConfig, file);
        aiResponseText = "Video generation complete.";
        generatedVid = { url, aspectRatio: vidConfig.aspectRatio };
      } else {
        const result = await geminiService.chat(agent.persona, updatedMessages, prompt, {
          useSearch: isSearchToolActive,
          useMaps: isMapsToolActive,
          useThinking: isThinkingActive,
          media: file ? { data: file.data, mimeType: file.mimeType } : undefined
        });
        aiResponseText = result.text;
        groundingMetadata = result.groundingMetadata;
      }

      const aiMsg: Message = {
        role: 'model',
        content: aiResponseText,
        timestamp: Date.now(),
        groundingMetadata,
        generatedImage: generatedImg || undefined,
        generatedVideo: generatedVid || undefined
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: "Task failed. Ensure you have selected a valid API key for high-quality generations.", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 relative overflow-hidden h-full">
      {isLiveActive && <LiveSession onClose={() => setIsLiveActive(false)} />}
      
      {/* Header */}
      <div className="h-16 border-b border-slate-800 bg-slate-950/40 backdrop-blur-2xl flex items-center justify-between px-6 shrink-0 z-30">
        <div className="flex items-center gap-4">
          <div className="text-xl">{agent.icon}</div>
          <div>
            <h2 className="text-sm font-bold text-slate-100">{agent.name}</h2>
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                {isThinkingActive ? 'Deep Thinking' : (isImageMode ? 'Vision Lab' : 'Standard Core')}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
             onClick={() => setIsLiveActive(true)}
             className="p-2 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-lg hover:bg-indigo-600 hover:text-white transition-all"
             title="Voice Mode (Live API)"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0ZM224,128a8,8,0,0,1-16,0,80,80,0,0,0-160,0,8,8,0,0,1-16,0,96.11,96.11,0,0,1,88,95.61V240a8,8,0,0,1-16,0V223.61A96.11,96.11,0,0,1,224,128Z"></path></svg>
           </button>
           <button 
             onClick={() => setIsImageMode(!isImageMode)}
             className={`p-2 rounded-lg border transition-all ${isImageMode ? 'bg-purple-500/10 border-purple-500/50 text-purple-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
             title="Image Generation Mode"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M208,40H48A16,16,0,0,0,32,56V200a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V56A16,16,0,0,0,208,40Zm0,160H48V56H208V200ZM152,96a12,12,0,1,1-12,12A12,12,0,0,1,152,96Zm-84,88h120a8,8,0,0,1,5.66,13.66l-20,20a8,8,0,0,1-11.32,0l-28.68-28.69-20,20a8,8,0,0,1-11.32,0L62.34,171.34A8,8,0,0,1,68,157.34Z"></path></svg>
           </button>
           <button 
             onClick={() => setIsThinkingActive(!isThinkingActive)}
             className={`p-2 rounded-lg border transition-all ${isThinkingActive ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
             title="Thinking Mode"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128ZM128,48a80,80,0,1,0,80,80A80.09,80.09,0,0,0,128,48Zm40,80a8,8,0,0,1-8,8H136v24a8,8,0,0,1-16,0V136a8,8,0,0,1,8-8h32A8,8,0,0,1,168,128Zm-72,0a12,12,0,1,1,12-12A12,12,0,0,1,96,128Z"></path></svg>
           </button>
           <div className="h-4 w-[1px] bg-slate-800 mx-1"></div>
           <button onClick={clearChat} className="p-2 bg-slate-900 border border-slate-800 text-slate-500 hover:text-red-400 rounded-lg" title="Clear Chat History">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"></path></svg>
           </button>
           <button onClick={onToggleBrowser} className={`p-2 rounded-lg border ${isBrowserOpen ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-500'}`}>
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM184,96a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,96Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,128Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,160Z"></path></svg>
           </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-3xl mb-4 border border-slate-800">
              {agent.icon}
            </div>
            <h3 className="text-sm font-bold text-slate-200 mb-2">{agent.name} Workspace</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Welcome back. All your specialized tools are ready in the footer.
            </p>
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-3xl p-5 ${msg.role === 'user' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'bg-slate-900 text-slate-200 border border-slate-800'}`}>
              {msg.media && (
                <div className="mb-3 rounded-xl overflow-hidden border border-white/10">
                  {msg.media.type === 'image' && <img src={msg.media.url} className="w-full h-auto" />}
                  {msg.media.type === 'video' && <video src={msg.media.url} controls className="w-full" />}
                </div>
              )}
              <div className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              
              {msg.generatedImage && (
                <div className="mt-4 rounded-2xl overflow-hidden shadow-2xl border border-white/5 bg-slate-800">
                  <img src={msg.generatedImage.url} className="w-full object-contain max-h-[500px]" alt="Generated result" />
                  <div className="p-3 bg-black/40 backdrop-blur-md flex justify-between items-center text-[10px] text-slate-400 border-t border-white/5 uppercase tracking-widest font-bold">
                    <span>{msg.generatedImage.size} • {msg.generatedImage.aspectRatio}</span>
                    <a href={msg.generatedImage.url} download="generated-image.png" className="text-indigo-400 hover:text-indigo-300">Download</a>
                  </div>
                </div>
              )}
              {msg.generatedVideo && (
                <div className="mt-4 rounded-2xl overflow-hidden shadow-2xl border border-white/5 bg-slate-800">
                  <video src={msg.generatedVideo.url} controls className="w-full" />
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-900 p-4 rounded-2xl flex items-center gap-3 border border-slate-800">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {isImageMode ? 'Synthesizing Vision...' : 'Processing...'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input / Tools */}
      <div className="p-4 bg-slate-950/80 backdrop-blur-xl border-t border-slate-800">
        {pendingFile && (
          <div className="mb-3 flex items-center gap-3 bg-slate-900 p-2 rounded-xl border border-slate-800">
            <div className="w-10 h-10 bg-slate-800 rounded flex items-center justify-center text-xl">
              {pendingFile.type === 'image' ? '🖼️' : '🎬'}
            </div>
            <span className="text-xs text-slate-400 flex-1 truncate">File ready for analysis</span>
            <button onClick={() => setPendingFile(null)} className="p-1 hover:text-red-400">✕</button>
          </div>
        )}
        
        <div className="flex gap-2 mb-2 overflow-x-auto no-scrollbar pb-2 items-center">
           <button 
             onClick={() => setIsSearchToolActive(!isSearchToolActive)}
             className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase border whitespace-nowrap transition-all ${isSearchToolActive ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
           >Search</button>
           <button 
             onClick={() => setIsMapsToolActive(!isMapsToolActive)}
             className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase border whitespace-nowrap transition-all ${isMapsToolActive ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
           >Maps</button>
           
           <div className="h-4 w-[1px] bg-slate-800 mx-1 shrink-0"></div>

           {(isImageMode || inputValue.toLowerCase().includes("generate image")) && (
             <div className="flex gap-2 items-center">
                <span className="text-[9px] font-bold text-slate-600 uppercase">Ratio</span>
                <select 
                  className="bg-slate-900 border border-slate-800 text-[10px] rounded-full px-2 text-slate-400 outline-none h-8"
                  value={imgConfig.aspectRatio}
                  onChange={(e) => setImgConfig({...imgConfig, aspectRatio: e.target.value as any})}
                >
                  <option value="1:1">1:1</option>
                  <option value="3:4">3:4</option>
                  <option value="4:3">4:3</option>
                  <option value="9:16">9:16</option>
                  <option value="16:9">16:9</option>
                </select>

                <span className="text-[9px] font-bold text-slate-600 uppercase">Res</span>
                <select 
                  className="bg-slate-900 border border-slate-800 text-[10px] rounded-full px-2 text-slate-400 outline-none h-8"
                  value={imgConfig.size}
                  onChange={(e) => setImgConfig({...imgConfig, size: e.target.value as any})}
                >
                  <option value="1K">1K</option>
                  <option value="2K">2K</option>
                  <option value="4K">4K</option>
                </select>
             </div>
           )}
        </div>

        <div className="relative flex items-center gap-2">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*,video/*,audio/*" />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-500 hover:text-indigo-400 transition-all"
            title="Upload Media for Analysis"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256"><path d="M209.66,65.66l-96,96a8,8,0,0,1-11.32-11.32l96-96a8,8,0,0,1,11.32,11.32ZM128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216Z"></path></svg>
          </button>
          
          <div className="flex-1 relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder={isImageMode ? "Describe the image you want to create..." : "Ask OmniAI anything..."}
              className={`w-full bg-slate-900 border rounded-2xl p-3 pr-12 focus:outline-none transition-all resize-none min-h-[50px] max-h-32 text-sm ${isImageMode ? 'border-purple-500/30' : 'border-slate-800 focus:border-indigo-500'}`}
              rows={1}
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || (!inputValue.trim() && !pendingFile)}
              className={`absolute right-2 bottom-2 w-8 h-8 rounded-xl flex items-center justify-center text-white disabled:opacity-50 transition-all ${isImageMode ? 'bg-purple-600 hover:bg-purple-500' : 'bg-indigo-600 hover:bg-indigo-500'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"></path></svg>
            </button>
          </div>
        </div>
        
        <div className="mt-2 text-[9px] text-slate-600 text-center uppercase tracking-[0.2em]">
          Powered by Gemini 3.0 & Veo 3.1 Neural Engines
        </div>
      </div>
    </div>
  );
};
