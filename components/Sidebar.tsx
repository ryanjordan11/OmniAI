
import React from 'react';
import { AGENTS } from '../constants';
import { Agent, ModelPersona } from '../types';

interface SidebarProps {
  activeAgent: Agent;
  onSelectAgent: (agent: Agent) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeAgent, onSelectAgent }) => {
  return (
    <div className="w-72 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 flex flex-col h-screen overflow-hidden">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#fff" viewBox="0 0 256 256"><path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM184,96a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,96Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,128Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,160Z"></path></svg>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-100">OmniAI</h1>
          <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">OS v4.0.2</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 px-2">Core Tools</div>
          {AGENTS.filter(a => a.persona === ModelPersona.BROWSER).map((agent) => (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group border
                ${activeAgent.id === agent.id 
                  ? 'bg-indigo-600 border-indigo-500/50 text-white shadow-lg shadow-indigo-600/10' 
                  : 'hover:bg-slate-800/50 text-slate-400 border-transparent'}`}
            >
              <span className="text-xl group-hover:scale-110 transition-transform">{agent.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate uppercase tracking-wide">{agent.name}</div>
                <div className="text-[10px] opacity-60 truncate">Active Web Session</div>
              </div>
            </button>
          ))}
        </div>

        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 px-2">AI Personas</div>
          <div className="space-y-1">
            {AGENTS.filter(a => a.persona !== ModelPersona.BROWSER).map((agent) => (
              <button
                key={agent.id}
                onClick={() => onSelectAgent(agent)}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group border
                  ${activeAgent.id === agent.id 
                    ? 'bg-slate-800 border-slate-700 text-indigo-400' 
                    : 'hover:bg-slate-800/30 text-slate-400 border-transparent'}`}
              >
                <span className="text-lg opacity-80 group-hover:opacity-100 transition-opacity">{agent.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{agent.name}</div>
                  <div className="text-[10px] opacity-40 truncate">{agent.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-950/30">
        <div className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-xl border border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">
            JD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-200 truncate">Developer Mode</p>
            <p className="text-[10px] text-emerald-500 font-medium">Session Active</p>
          </div>
        </div>
      </div>
    </div>
  );
};
