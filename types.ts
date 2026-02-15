
export interface MessageLog {
  id: string;
  timestamp: number;
  sender: string;
  message: string;
  reply: string | null;
  status: 'pending' | 'sent' | 'failed' | 'ignored';
  error?: string;
  contactId?: string;
  detectedEmotion?: string; // Analytics for emotion
}

export type GlobalMode = 'normal' | 'funny' | 'romantic' | 'professional' | 'angry';
export type AIProvider = 'gemini' | 'groq';
export type ReplyLength = 'short' | 'medium' | 'detailed';

export interface LearningExample {
  input: string;
  output: string;
}

export interface ContactProfile {
  id: string;
  name: string;
  relationship: string;
  tone: string;
  pronouns?: string;
  customInstructions: string;
  learningExamples: LearningExample[];
  memorySummary: string;
  isVip: boolean; // Priority Contact (Instant Reply)
}

export interface NativeSettings {
  backgroundService: boolean;
  batteryOptimizationDisabled: boolean;
  notificationListener: boolean;
  screenOffMode: boolean;
}

export interface NightModeConfig {
  enabled: boolean;
  startHour: number; // e.g., 23 (11 PM)
  endHour: number;   // e.g., 7 (7 AM)
  sleepMessage: string; // "Sone ja raha hu..."
}

export interface AppConfig {
  isActive: boolean;
  systemPrompt: string;
  globalMode: GlobalMode;
  batchingDelay: number;
  
  // Intelligence Settings
  aiProvider: AIProvider;
  aiModel: string; // Specific model string (e.g., 'gemini-2.0-flash', 'llama3-70b')
  groqApiKey: string;
  geminiApiKey: string; // User override for Gemini
  
  // Logic Settings
  enableMemory: boolean;        // Toggle context injection
  loopProtection: boolean;      // Toggle infinite loop guard
  enableGroupReplies: boolean;  // Toggle replying in groups
  speedMode: 'fast' | 'normal'; // Prioritize speed or quality

  nativeSettings: NativeSettings;
  requireApproval: boolean;
  urgentKeywords: string[];
  nightMode: NightModeConfig;
  defaultReplyLength: ReplyLength;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  status?: 'draft' | 'sent';
  emotion?: string; // UI display for detected emotion
}

export interface ContactMemory {
  summary: string;
  lastUpdated: number;
}

export enum BotStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  ERROR = 'ERROR'
}