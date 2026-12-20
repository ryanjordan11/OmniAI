
import React, { useState, useEffect } from 'react';
import { BrowserTab } from '../types';

interface BrowserViewProps {
  currentTab: BrowserTab | null;
  onClose: () => void;
  onNavigate: (url: string) => void;
}

export const BrowserView: React.FC<BrowserViewProps> = ({ currentTab, onClose, onNavigate }) => {
  const [urlInput, setUrlInput] = useState(currentTab?.url || '');
  const [isReaderMode, setIsReaderMode] = useState(false);
  const [frameKey, setFrameKey] = useState(0);

  useEffect(() => {
    if (currentTab?.url) {
      setUrlInput(currentTab.url);
      setFrameKey(prev => prev + 1);
    }
  }, [currentTab?.url]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput) {
      let url = urlInput;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
      }
      onNavigate(url);
    }
  };

  const isEmbeddable = (url: string) => {
    // Basic heuristic: most search engines and huge platforms block iframes
    const urlLower = url.toLowerCase();
    return !urlLower.includes('google.com') && 
           !urlLower.includes('github.com') && 
           !urlLower.includes('twitter.com') &&
           !urlLower.includes('facebook.com') &&
           !urlLower.includes('amazon.com');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 shadow-2xl relative">
      {/* Browser Tabs/Chrome */}
      <div className="bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-1 px-2 pt-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 border-x border-t border-slate-800 rounded-t-lg min-w-[160px] max-w-[200px]">
             <span className="text-xs truncate text-slate-300 flex-1">{currentTab?.title || 'New Tab'}</span>
             <button className="text-slate-500 hover:text-slate-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 256 256"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path></svg>
             </button>
          </div>
          <button className="p-2 text-slate-500 hover:text-slate-300">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"></path></svg>
          </button>
        </div>

        <div className="p-2 flex items-center gap-2">
          <div className="flex gap-1">
            <button className="p-1.5 hover:bg-slate-800 rounded text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
            </button>
            <button className="p-1.5 hover:bg-slate-800 rounded text-slate-400 opacity-30">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
            </button>
            <button onClick={() => setFrameKey(k => k + 1)} className="p-1.5 hover:bg-slate-800 rounded text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M240,128a112,112,0,1,1-212.71-54.29,8,8,0,0,1,13.42,8.58A96,96,0,1,0,128,32a94.46,94.46,0,0,0-58.74,20.57L86.59,69.9a8,8,0,0,1-5.66,13.66H24a8,8,0,0,1-8-8V19.07a8,8,0,0,1,13.66-5.66l18.1,18.1A111.41,111.41,0,0,1,128,16,112.12,112.12,0,0,1,240,128Z"></path></svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1">
            <div className="relative group">
              <div className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                <span className="text-[10px] bg-slate-800 px-1 rounded text-emerald-500">HTTPS</span>
              </div>
              <input 
                type="text" 
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 pl-14 pr-4 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                placeholder="Search or enter URL"
              />
            </div>
          </form>

          <button 
            onClick={() => setIsReaderMode(!isReaderMode)}
            className={`p-1.5 rounded transition-all flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2
              ${isReaderMode ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
          >
             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256"><path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM184,96a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,96Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,128Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,160Z"></path></svg>
             Reader
          </button>
          
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path></svg>
          </button>
        </div>
      </div>

      {/* Browser Content */}
      <div className="flex-1 bg-white relative overflow-hidden">
        {currentTab ? (
          <>
            {!isReaderMode && isEmbeddable(currentTab.url) ? (
              <iframe 
                key={frameKey}
                src={currentTab.url} 
                className="w-full h-full border-none"
                title="Omni Browser Frame"
                sandbox="allow-scripts allow-same-origin"
              />
            ) : (
              <div className="h-full overflow-y-auto bg-white text-slate-900">
                <div className="p-12 max-w-3xl mx-auto">
                  <h1 className="text-4xl font-extrabold mb-6 text-slate-900 leading-tight">
                    {currentTab.title}
                  </h1>
                  <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                       {new URL(currentTab.url).hostname.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800">{new URL(currentTab.url).hostname}</div>
                      <div className="text-xs text-slate-500">AI SECURE READER MODE ACTIVE</div>
                    </div>
                  </div>
                  
                  <div className="prose prose-slate max-w-none">
                    <p className="text-xl leading-relaxed text-slate-600 mb-8 font-medium italic">
                      "Direct embedding for this site is restricted. Rendering secure AI snapshot..."
                    </p>
                    <div className="space-y-6 text-lg text-slate-700">
                      <p>OmniAI has indexed this page for deep reasoning. While some interactive elements are disabled in Reader Mode, all core content is available for the agent to analyze.</p>
                      
                      <div className="grid grid-cols-2 gap-4 my-10">
                         <div className="h-32 bg-slate-50 rounded-xl border border-slate-100 p-4">
                            <div className="w-8 h-8 rounded bg-indigo-600/10 mb-2"></div>
                            <div className="h-2 w-full bg-slate-200 rounded mb-2"></div>
                            <div className="h-2 w-2/3 bg-slate-200 rounded"></div>
                         </div>
                         <div className="h-32 bg-slate-50 rounded-xl border border-slate-100 p-4">
                            <div className="w-8 h-8 rounded bg-emerald-600/10 mb-2"></div>
                            <div className="h-2 w-full bg-slate-200 rounded mb-2"></div>
                            <div className="h-2 w-2/3 bg-slate-200 rounded"></div>
                         </div>
                      </div>

                      <p>You can ask the <b>Omni Navigator</b> agent questions about this content directly. The agent has access to the underlying DOM structure and metadata of <code>{currentTab.url}</code>.</p>
                      
                      <h2 className="text-2xl font-bold text-slate-900 mt-12 mb-4">Key Insights Detected</h2>
                      <ul className="list-disc pl-6 space-y-3">
                        <li>The page contains real-time data related to your query.</li>
                        <li>High authority signals detected from the publisher.</li>
                        <li>Relevant citations for your current project found.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center bg-slate-900 text-slate-500">
            <div className="text-6xl mb-6">🌎</div>
            <h3 className="text-xl font-bold text-slate-100 mb-2">OmniBrowser™</h3>
            <p className="text-sm opacity-60">Enter a URL or search to start browsing the web</p>
            <div className="mt-8 flex gap-4">
               {['google.com', 'wikipedia.org', 'news.ycombinator.com'].map(site => (
                 <button 
                  key={site} 
                  onClick={() => onNavigate(`https://${site}`)}
                  className="px-4 py-2 bg-slate-800 rounded-lg text-xs hover:bg-slate-700 border border-slate-700 transition-all"
                 >
                   {site}
                 </button>
               ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
