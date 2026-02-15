import { GoogleGenAI, Content } from "@google/genai";
import { ChatMessage, ContactProfile, GlobalMode, ReplyLength, NightModeConfig } from "../types";

// Helper to get client with either user provided key or env key
const getClient = (userApiKey?: string) => {
  const key = userApiKey && userApiKey.trim() !== '' ? userApiKey : process.env.API_KEY;
  if (!key) {
    throw new Error("Gemini API Key is missing. Please enter it in Settings or set env variable.");
  }
  return new GoogleGenAI({ apiKey: key });
};

const getLengthInstruction = (len: ReplyLength): string => {
    switch (len) {
        case 'short': return "Keep reply extremely short (under 6 words).";
        case 'detailed': return "Write a detailed, engaging reply (2-3 sentences).";
        default: return "Keep reply natural length (1-2 sentences).";
    }
};

export const generateAutoReply = async (
  incomingMessage: string, 
  history: ChatMessage[],
  systemPrompt: string,
  contact: ContactProfile | null, 
  globalMode: GlobalMode,
  detectedEmotion: string,
  replyLength: ReplyLength,
  nightMode: NightModeConfig,
  apiKey: string, // Added param
  model: string   // Added param
): Promise<string> => {
  try {
    const ai = getClient(apiKey);
    
    // 1. Base Prompt
    let finalInstruction = systemPrompt;

    // 2. Emotion Injection (The Soul of the Bot)
    finalInstruction += `\n\n[REAL-TIME EMOTIONAL CONTEXT]:
The user seems: ${detectedEmotion.toUpperCase()}.
CRITICAL: You must adapt your tone immediately to this emotion.
- If Angry: De-escalate, be calm, apologize if needed.
- If Romantic: Be affectionate, reciprocate love.
- If Sad: Be supportive and empathetic.
- If Funny: Be witty and casual.`;

    // 3. Contact Context
    if (contact) {
      finalInstruction += `\n\n[PERSONA CONTEXT]:
Target: ${contact.name} (${contact.relationship})
Base Tone: ${contact.tone}
Status: ${contact.isVip ? "VIP (Reply fast)" : "Standard"}
History Summary: ${contact.memorySummary || "None"}
Instructions: ${contact.customInstructions}`;

      if (contact.learningExamples.length > 0) {
        finalInstruction += `\n\n[FEW-SHOT EXAMPLES]:
        ${contact.learningExamples.map(ex => `In: "${ex.input}" -> Out: "${ex.output}"`).join('\n')}`;
      }
    }

    // 4. Night Mode Logic
    const currentHour = new Date().getHours();
    if (nightMode.enabled) {
        // Handle wrapping hours e.g. 23 to 7
        const isNight = nightMode.startHour > nightMode.endHour 
            ? (currentHour >= nightMode.startHour || currentHour < nightMode.endHour)
            : (currentHour >= nightMode.startHour && currentHour < nightMode.endHour);
        
        if (isNight) {
            finalInstruction += `\n\n[NIGHT MODE ACTIVE]: It is late night (${currentHour}:00).
            The user is disturbing your sleep.
            Be sleepy, use sleep emojis 😴, or say "${nightMode.sleepMessage}".
            Keep it very short.`;
        }
    }

    // 5. Length Constraint
    finalInstruction += `\n\n[FORMAT CONSTRAINT]:
${getLengthInstruction(replyLength)}`;

    // Build Content
    const historyContents: Content[] = history.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const fullContents: Content[] = [
      ...historyContents,
      { role: 'user', parts: [{ text: incomingMessage }] }
    ];

    // Use specific model or default
    const targetModel = model || 'gemini-2.0-flash-exp';

    const response = await ai.models.generateContent({
      model: targetModel,
      contents: fullContents,
      config: {
        systemInstruction: finalInstruction,
        temperature: detectedEmotion === 'Angry' ? 0.3 : 0.7, 
        maxOutputTokens: 150,
      },
    });

    let text = response.text || "";

    const INVISIBLE_MARKER = '\u200B';
    return text + INVISIBLE_MARKER;
    
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const summarizeChat = async (
    history: ChatMessage[],
    apiKey: string
  ): Promise<string> => {
    try {
      const ai = getClient(apiKey);
      const historyText = history.map(msg => `${msg.sender.toUpperCase()}: ${msg.text}`).join('\n');
      const prompt = `Summarize this chat into 2-3 short bullet points. Focus on facts, plans, and mood. Ignore greetings.\n\nChat:\n${historyText}`;
  
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview', // Use efficient model for summarization
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });
  
      return response.text || "";
    } catch (error) {
      return "";
    }
  };