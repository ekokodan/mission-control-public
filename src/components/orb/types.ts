/**
 * Orb Component — Shared Type Definitions
 *
 * Types shared across the Gemini Live service layer, audio utilities,
 * and React hooks for Mission Control's Classroom Orb experience.
 */

// ---------------------------------------------------------------------------
// Orb UI State
// ---------------------------------------------------------------------------

/** The high-level state of the Orb session from the user's perspective. */
export type OrbState =
  | 'idle'        // Not yet started; waiting for user to activate
  | 'connecting'  // WebSocket handshake in progress
  | 'listening'   // Microphone open, sending audio to Gemini
  | 'processing'  // User went quiet; Gemini is thinking
  | 'speaking'    // Gemini audio is playing back
  | 'error';      // Unrecoverable error occurred

// ---------------------------------------------------------------------------
// Lesson / Block Context
// ---------------------------------------------------------------------------

/**
 * Contextual information about the current lesson block.
 * Injected into the Gemini system instruction so the Orb is aware
 * of what the student is currently studying.
 */
export interface OrbContext {
  /** Human-readable lesson title, e.g. "Introduction to Quadratics". */
  lessonTitle: string;
  /** Curriculum track name, e.g. "Grade 10 Math". */
  trackName: string;
  /** The raw content of the current block (markdown, question text, etc.). */
  blockContent: string;
  /** Block type — drives how the Orb frames its help. */
  blockType: 'concept' | 'example' | 'question' | 'quiz' | 'summary' | 'video';
  /** Difficulty label for grade-appropriate language. */
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  /** Zero-based index of the current block within the lesson. */
  blockIndex: number;
  /** Total number of blocks in the lesson. */
  totalBlocks: number;
}

// ---------------------------------------------------------------------------
// Gemini Live WebSocket Messages
// ---------------------------------------------------------------------------

/** An inline audio/data payload from Gemini's server turn. */
export interface GeminiInlineData {
  /** Base64-encoded PCM audio (24 kHz, mono, int16-LE). */
  data: string;
  /** MIME type, typically `"audio/pcm"`. */
  mimeType: string;
}

/** A single part within a Gemini model turn. */
export interface GeminiPart {
  /** Inline media data (present for audio responses). */
  inlineData?: GeminiInlineData;
  /** Plain-text content (present for text responses). */
  text?: string;
}

/** A model turn in Gemini's server content payload. */
export interface GeminiModelTurn {
  parts: GeminiPart[];
}

/** Server-to-client message from the Gemini Live WebSocket. */
export interface GeminiServerMessage {
  serverContent?: {
    /** The model's response turn, containing audio or text parts. */
    modelTurn?: GeminiModelTurn;
    /**
     * True when Gemini interrupts itself (e.g. user spoke while Gemini
     * was still talking). The client should stop playback immediately.
     */
    interrupted?: boolean;
  };
  /** Echoed back when the session setup message is accepted. */
  setupComplete?: Record<string, never>;
}

/** Client-to-server realtime audio chunk sent over the WebSocket. */
export interface GeminiRealtimeInput {
  realtimeInput: {
    mediaChunks: Array<{
      mimeType: string;
      /** Base64-encoded PCM audio data. */
      data: string;
    }>;
  };
}

/** Client-to-server text message sent over the WebSocket. */
export interface GeminiClientContent {
  clientContent: {
    turns: Array<{
      role: 'user';
      parts: Array<{ text: string }>;
    }>;
    /** If true, signals end of user turn so Gemini can respond. */
    turnComplete: boolean;
  };
}

/** Union of all valid client-to-server message shapes. */
export type GeminiClientMessage = GeminiRealtimeInput | GeminiClientContent;

// ---------------------------------------------------------------------------
// Session Configuration & Callbacks
// ---------------------------------------------------------------------------

/** Speech output configuration for Gemini Live. */
export interface SpeechConfig {
  voiceConfig?: {
    prebuiltVoiceConfig?: {
      /** Gemini voice name, e.g. `"Orus"`. */
      voiceName: string;
    };
  };
  /** BCP-47 language code, e.g. `"en-US"`. */
  languageCode?: string;
}

/** Configuration passed to `GeminiLiveService.connect()`. */
export interface SessionConfig {
  /**
   * Gemini model identifier.
   * @default "gemini-2.0-flash-exp"
   */
  model: string;
  /**
   * Response modalities the client expects.
   * Use `['AUDIO']` for voice-to-voice; `['TEXT']` for text-only.
   */
  responseModalities: Array<'AUDIO' | 'TEXT'>;
  /** Voice and language settings for audio output. */
  speechConfig?: SpeechConfig;
  /**
   * System instruction injected at session start to personalise the Orb
   * with lesson context and persona.
   */
  systemInstruction?: string;
}

/** Callbacks registered with `GeminiLiveService.connect()`. */
export interface SessionCallbacks {
  /** Fired when the WebSocket connection is established and configured. */
  onOpen: () => void;
  /** Fired for every server message received during the session. */
  onMessage: (message: GeminiServerMessage) => void;
  /** Fired on WebSocket-level errors. */
  onError: (error: ErrorEvent) => void;
  /** Fired when the connection closes (clean or otherwise). */
  onClose: (event: CloseEvent) => void;
}
