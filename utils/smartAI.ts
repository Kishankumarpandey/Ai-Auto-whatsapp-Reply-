import { GoogleGenAI } from "@google/genai";
import { AIProvider } from "../types";

export const detectProvider = (key: string): AIProvider | 'unknown' => {
  const trimmed = key.trim();
  if (trimmed.startsWith('AIza')) return 'gemini';
  if (trimmed.startsWith('gsk_')) return 'groq';
  return 'unknown';
};

export const getBestModel = (provider: AIProvider): string => {
  if (provider === 'gemini') return 'gemini-2.0-flash-exp';
  if (provider === 'groq') return 'llama-3.3-70b-versatile';
  return 'gemini-2.0-flash-exp'; // Fallback
};

export const validateApiKey = async (key: string, provider: AIProvider): Promise<boolean> => {
  try {
    if (!key.trim()) return false;
    
    if (provider === 'gemini') {
      const ai = new GoogleGenAI({ apiKey: key });
      await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ role: 'user', parts: [{ text: 'Test' }] }],
      });
      return true;
    } else if (provider === 'groq') {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Test" }],
          model: "llama3-8b-8192", 
          max_tokens: 1
        })
      });
      return res.ok;
    }
    return false;
  } catch (e) {
    console.error("Validation failed", e);
    return false;
  }
};