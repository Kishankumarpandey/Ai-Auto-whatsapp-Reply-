import { ChatMessage, ContactProfile, GlobalMode, ReplyLength, NightModeConfig } from "../types";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const getLengthInstruction = (len: ReplyLength): string => {
    switch (len) {
        case 'short': return "Keep reply extremely short (under 6 words).";
        case 'detailed': return "Write a detailed, engaging reply (2-3 sentences).";
        default: return "Keep reply natural length (1-2 sentences).";
    }
};

export const generateGroqReply = async (
  incomingMessage: string,
  history: ChatMessage[],
  systemPrompt: string,
  contact: ContactProfile | null,
  globalMode: GlobalMode,
  apiKey: string,
  detectedEmotion: string,
  replyLength: ReplyLength,
  nightMode: NightModeConfig,
  model: string // Added param
): Promise<string> => {
  if (!apiKey) throw new Error("Groq API Key is missing");

  let finalSystemPrompt = systemPrompt;

  // Emotion Injection
  finalSystemPrompt += `\n\n[REAL-TIME EMOTIONAL CONTEXT]:
The user seems: ${detectedEmotion.toUpperCase()}.
CRITICAL: You must adapt your tone immediately to this emotion.
- If Angry: De-escalate, be calm, apologize if needed.
- If Romantic: Be affectionate, reciprocate love.
- If Sad: Be supportive and empathetic.
- If Funny: Be witty and casual.`;

  // Contact Injection
  if (contact) {
    finalSystemPrompt += `\n\n[CONTEXT DATA]:
contact_name: ${contact.name}
contact_id: ${contact.id}
contact_relationship: ${contact.relationship}
contact_is_vip: ${contact.isVip}
contact_memory: ${contact.memorySummary || "No prior memory."}
Specific Instructions: ${contact.customInstructions}`;

    if (contact.learningExamples.length > 0) {
      finalSystemPrompt += `\n\n[LEARNED STYLE EXAMPLES]:
      ${contact.learningExamples.map(ex => `User: "${ex.input}" -> You: "${ex.output}"`).join('\n')}`;
    }
  }

    // Night Mode Logic
    const currentHour = new Date().getHours();
    if (nightMode.enabled) {
        const isNight = nightMode.startHour > nightMode.endHour 
            ? (currentHour >= nightMode.startHour || currentHour < nightMode.endHour)
            : (currentHour >= nightMode.startHour && currentHour < nightMode.endHour);
        
        if (isNight) {
            finalSystemPrompt += `\n\n[NIGHT MODE ACTIVE]: It is late night (${currentHour}:00).
            The user is disturbing your sleep.
            Be sleepy, use sleep emojis 😴, or say "${nightMode.sleepMessage}".
            Keep it very short.`;
        }
    }

  finalSystemPrompt += `\n\n[FORMAT CONSTRAINT]:
${getLengthInstruction(replyLength)}`;

  const messages = [
    { role: "system", content: finalSystemPrompt },
    ...history.map(msg => ({ role: msg.sender === 'user' ? "user" : "assistant", content: msg.text })),
    { role: "user", content: incomingMessage }
  ];

  // Use selected model or fallback
  const targetModel = model || "llama-3.3-70b-versatile";

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: messages,
        model: targetModel,
        temperature: detectedEmotion === 'Angry' ? 0.2 : 0.7,
        max_tokens: 150,
      })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(`Groq API Error: ${err.error?.message || response.statusText}`);
    }

    const data = await response.json();
    let text = data.choices?.[0]?.message?.content || "";

    return text + '\u200B';

  } catch (error) {
    console.error("Groq Service Error:", error);
    throw error;
  }
};
