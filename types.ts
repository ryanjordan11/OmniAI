
export enum ModelPersona {
  CHATGPT = 'chatgpt',
  CLAUDE = 'claude',
  GEMINI = 'gemini',
  GROK = 'grok',
  PERPLEXITY = 'perplexity',
  ATLAS = 'atlas',
  BROWSER = 'browser'
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  groundingMetadata?: any;
  isThinking?: boolean;
  media?: {
    type: 'image' | 'video' | 'audio';
    url: string;
    mimeType: string;
  };
  generatedImage?: {
    url: string;
    aspectRatio: string;
    size: string;
  };
  generatedVideo?: {
    url: string;
    aspectRatio: string;
  };
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  persona: ModelPersona;
}

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
  loading: boolean;
  error?: boolean;
}

export interface ImageGenConfig {
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
  size: "1K" | "2K" | "4K";
}

export interface VideoGenConfig {
  aspectRatio: "16:9" | "9:16";
  resolution: "720p" | "1080p";
}
