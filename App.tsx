
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { BrowserView } from './components/BrowserView';
import { AGENTS } from './constants';
import { Agent, BrowserTab, ModelPersona } from './types';

const App: React.FC = () => {
  const [activeAgent, setActiveAgent] = useState<Agent>(AGENTS[0]);
  const [isBrowserOpen, setIsBrowserOpen] = useState(true); // Default to open for visibility
  const [currentTab, setCurrentTab] = useState<BrowserTab | null>({
    id: 'default',
    url: 'https://www.google.com',
    title: 'Google',
    loading: false
  });

  // Automatically open/manage browser based on agent selection
  useEffect(() => {
    if (activeAgent.persona === ModelPersona.BROWSER) {
      setIsBrowserOpen(true);
    }
  }, [activeAgent]);

  const handleOpenUrl = (url: string, title: string) => {
    setCurrentTab({
      id: Math.random().toString(36).substr(2, 9),
      url,
      title,
      loading: false
    });
    setIsBrowserOpen(true);
  };

  const handleNavigate = (url: string) => {
    let formattedUrl = url;
    if (!url.startsWith('http')) {
      formattedUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
    }
    handleOpenUrl(formattedUrl, url);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-200">
      {/* Sidebar for navigation */}
      <Sidebar 
        activeAgent={activeAgent} 
        onSelectAgent={(agent) => {
          setActiveAgent(agent);
          if (agent.persona === ModelPersona.BROWSER) setIsBrowserOpen(true);
        }} 
      />

      {/* Main content area */}
      <main className="flex-1 flex min-w-0 overflow-hidden relative">
        <div className={`flex flex-col transition-all duration-500 ease-in-out border-r border-slate-800/50 ${isBrowserOpen ? 'w-[450px] min-w-[400px]' : 'w-full'}`}>
          <ChatInterface 
            agent={activeAgent} 
            onOpenUrl={handleOpenUrl}
            isBrowserOpen={isBrowserOpen}
            onToggleBrowser={() => setIsBrowserOpen(!isBrowserOpen)}
          />
        </div>

        {/* Browser Panel - Takes remaining space when open */}
        <div 
          className={`h-full transition-all duration-500 ease-in-out bg-slate-900 z-20 overflow-hidden
            ${isBrowserOpen ? 'flex-1 opacity-100' : 'w-0 opacity-0 pointer-events-none'}`}
        >
          <BrowserView 
            currentTab={currentTab} 
            onClose={() => setIsBrowserOpen(false)}
            onNavigate={handleNavigate}
          />
        </div>
      </main>

      {/* History Panel (only when screen is very wide and browser is closed) */}
      {!isBrowserOpen && (
        <div className="hidden 2xl:flex w-80 bg-slate-900/30 border-l border-slate-800 flex-col p-6 overflow-hidden">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">Workspace Activity</h3>
          <div className="space-y-4 flex-1">
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-800/20 hover:bg-slate-800/40 transition-colors cursor-pointer group">
              <p className="text-sm font-medium mb-1 line-clamp-1 group-hover:text-indigo-400">Project Alpha Strategy</p>
              <p className="text-xs text-slate-600 italic">2 hours ago</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-800/20 hover:bg-slate-800/40 transition-colors cursor-pointer group">
              <p className="text-sm font-medium mb-1 line-clamp-1 group-hover:text-indigo-400">Code Optimization Help</p>
              <p className="text-xs text-slate-600 italic">Yesterday</p>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-slate-800">
            <div className="p-4 rounded-2xl bg-indigo-600/10 border border-indigo-500/20">
              <p className="text-xs font-bold text-indigo-400 mb-1">BROWSER ENABLED</p>
              <p className="text-xs leading-relaxed text-slate-400">
                Switch to <b>Omni Navigator</b> or click the <b>Browser</b> button in the header to view the web side-by-side.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
