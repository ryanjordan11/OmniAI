
import { GoogleGenAI, GenerateContentResponse, Type, Modality } from "@google/genai";
import { ModelPersona, Message, ImageGenConfig, VideoGenConfig } from "../types";
import { SYSTEM_PROMPTS } from "../constants";

export class GeminiService {
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async chat(
    persona: ModelPersona, 
    history: Message[], 
    currentPrompt: string, 
    options: {
      useSearch?: boolean,
      useMaps?: boolean,
      useThinking?: boolean,
      media?: { data: string, mimeType: string },
      location?: { latitude: number, longitude: number }
    } = {}
  ) {
    const ai = this.getAI();
    
    // Model Selection Rules
    let modelName = 'gemini-3-flash-preview'; // Default
    if (options.useThinking) modelName = 'gemini-3-pro-preview';
    if (options.useMaps) modelName = 'gemini-2.5-flash';
    if (persona === ModelPersona.CHATGPT || persona === ModelPersona.ATLAS) modelName = 'gemini-3-pro-preview';

    const config: any = {
      systemInstruction: SYSTEM_PROMPTS[persona],
    };

    if (options.useSearch) config.tools = [{ googleSearch: {} }];
    if (options.useMaps) {
      config.tools = options.useSearch ? [{ googleSearch: {} }, { googleMaps: {} }] : [{ googleMaps: {} }];
      if (options.location) {
        config.toolConfig = {
          retrievalConfig: { latLng: options.location }
        };
      }
    }

    if (options.useThinking && modelName === 'gemini-3-pro-preview') {
      config.thinkingConfig = { thinkingBudget: 32768 };
    }

    const contents: any[] = history.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    const parts: any[] = [{ text: currentPrompt }];
    if (options.media) {
      parts.push({
        inlineData: {
          data: options.media.data,
          mimeType: options.media.mimeType
        }
      });
    }

    contents.push({ role: 'user', parts });

    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config
    });

    return {
      text: response.text || "",
      groundingMetadata: response.candidates?.[0]?.groundingMetadata
    };
  }

  async generateImage(prompt: string, config: ImageGenConfig) {
    // Check for API key selection as required for gemini-3-pro-image-preview
    if (!(await window.aistudio.hasSelectedApiKey())) {
      await window.aistudio.openSelectKey();
    }

    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
          imageSize: config.size
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  }

  async generateVideo(prompt: string, config: VideoGenConfig, image?: { data: string, mimeType: string }) {
    if (!(await window.aistudio.hasSelectedApiKey())) {
      await window.aistudio.openSelectKey();
    }

    const ai = this.getAI();
    const videoParams: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      config: {
        numberOfVideos: 1,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio
      }
    };

    if (image) {
      videoParams.image = {
        imageBytes: image.data,
        mimeType: image.mimeType
      };
    }

    let operation = await ai.models.generateVideos(videoParams);
    
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }

  async textToSpeech(text: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) return base64Audio;
    throw new Error("TTS failed");
  }
}

export const geminiService = new GeminiService();
