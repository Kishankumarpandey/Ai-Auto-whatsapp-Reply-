import { GoogleGenAI } from "@google/genai";
import { AppConfig } from "../types";

// Cheap/Fast Prompt just for classification
const EMOTION_PROMPT = `Classify the emotional tone of the following message.
Options: [Romantic, Angry, Stressed, Sad, Funny, Professional, Neutral].
Return ONLY the one word label. Nothing else.`;

export const detectEmotion = async (
  message: string,
  config: AppConfig
): Promise<string> => {
  try {
    // We default to Gemini for sentiment as it's cheaper/faster for classification tasks usually
    // Or reuse the active provider config
    
    if (config.aiProvider === 'groq' && config.groqApiKey) {
       // Groq Implementation for Sentiment
       const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${config.groqApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
              { role: "system", content: EMOTION_PROMPT },
              { role: "user", content: message }
          ],
          model: "llama-3.3-70b-versatile",
          temperature: 0.1, // Low temp for classification accuracy
          max_tokens: 10,
        })
      });
      const data = await response.json();
      const emotion = data.choices?.[0]?.message?.content?.trim() || "Neutral";
      return cleanEmotionStr(emotion);
    } else {
        // Gemini Implementation
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [
                { role: 'user', parts: [{ text: `${EMOTION_PROMPT}\nMessage: "${message}"` }] }
            ]
        });
        const emotion = response.text?.trim() || "Neutral";
        return cleanEmotionStr(emotion);
    }
  } catch (error) {
    console.warn("Sentiment detection failed, defaulting to Neutral", error);
    return "Neutral";
  }
};

const cleanEmotionStr = (str: string) => {
    // Remove punctuation like "Romantic." -> "Romantic"
    return str.replace(/[^a-zA-Z]/g, '');
};