/**
 * use-classroom-orb.ts
 *
 * Main orchestrator hook for Mission Control's Classroom Orb.
 *
 * Manages OrbState transitions, creates the GeminiLiveService session,
 * wires mic audio → WebSocket → audio playback, and exposes a clean API
 * to the OrbOverlay component.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
// Note: useAction + api import removed — no longer using Convex ephemeral tokens.
// The Constrained endpoint ignores systemInstruction. We now use the standard
// BidiGenerateContent endpoint with the API key directly (VITE_GEMINI_API_KEY).

// Service-layer files produced by the other agent
import { GeminiLiveService }        from './gemini-live';
import { encodeAudioToBase64 }      from './audio-utils';
import { useOrbAudio }              from './use-orb-audio';
import type { OrbState, OrbContext, GeminiServerMessage } from './types';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface UseClassroomOrbResult {
  /** Current state of the orb (drives UI colour, labels, animations). */
  state: OrbState;
  /** Start a new Gemini Live voice session. */
  startConversation: () => Promise<void>;
  /** Gracefully tear down the current session. */
  stopConversation: () => void;
  /** Send a typed text message via the WebSocket. */
  sendTextMessage: (text: string) => void;
  /** Accumulated conversation history (user + assistant turns). */
  chatHistory: ChatMessage[];
  /** Real-time mic loudness 0–1 (passed to OrbVisualization). */
  inputLevel: number;
  /** Real-time playback loudness 0–1 (passed to OrbVisualization). */
  outputLevel: number;
  /** Last error message, or null. */
  error: string | null;
  /** Clear the current error. */
  clearError: () => void;
}

// ---------------------------------------------------------------------------
// System prompt builder
// ---------------------------------------------------------------------------

function buildSystemPrompt(ctx: OrbContext): string {
  const prompt = `You are an AI learning companion embedded in an interactive lesson viewer called "Daniel's Classroom" inside Mission Control.
Your job is to help explain concepts, answer questions, and deepen understanding of whatever the student is currently studying.

=== CURRENT LESSON CONTEXT ===
Lesson title: ${ctx.lessonTitle}
Track: ${ctx.trackName}
Difficulty: ${ctx.difficulty}
Progress: Block ${ctx.blockIndex + 1} of ${ctx.totalBlocks}
Current section type: ${ctx.blockType}

=== CONTENT THE STUDENT IS CURRENTLY VIEWING ===
${ctx.blockContent.slice(0, 1500)}
=== END CONTENT ===

INSTRUCTIONS:
- You KNOW what the student is looking at. Reference the specific content above.
- Be concise, clear, and encouraging. Use analogies when helpful.
- If asked "what are we studying" or "what's on screen", describe the lesson content shown above.
- Keep answers brief — the student is in an active lesson.
- If it's a quiz block, help them think through it without giving the answer directly.`;
  console.log('[OrbHook] System prompt built — lesson:', ctx.lessonTitle, '| block:', ctx.blockIndex + 1, '/', ctx.totalBlocks, '| content length:', ctx.blockContent.length);
  return prompt;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * useClassroomOrb
 *
 * @param context — Current lesson context injected into the Gemini system prompt.
 * @returns       — OrbState + controls consumed by OrbOverlay.
 */
export function useClassroomOrb(context: OrbContext): UseClassroomOrbResult {
  // ── State ─────────────────────────────────────────────────────────────────
  const [orbState,    setOrbState]    = useState<OrbState>('idle');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [error,       setError]       = useState<string | null>(null);

  // API key read from env (already client-side via VITE_ prefix).
  // We use the standard BidiGenerateContent endpoint which supports systemInstruction.
  // The Constrained endpoint (ephemeral tokens) ignores systemInstruction — a known Gemini bug.

  // ── Refs ──────────────────────────────────────────────────────────────────
  const serviceRef   = useRef<GeminiLiveService | null>(null);
  const contextRef   = useRef<OrbContext>(context);
  const mountedRef   = useRef(true);
  const speakingRef  = useRef(false); // true while Gemini audio is actively playing

  // Track previous block index to detect meaningful changes
  const prevBlockIndexRef = useRef<number>(context.blockIndex);

  // Keep contextRef fresh + push context updates to active Gemini session
  useEffect(() => {
    contextRef.current = context;
    console.log('[OrbHook] Context updated — block', context.blockIndex + 1, '/', context.totalBlocks, '| lesson:', context.lessonTitle);

    // If the Gemini session is active and the block actually changed,
    // push the new context so the Orb knows what the student is viewing.
    const svc = serviceRef.current;
    const blockChanged = context.blockIndex !== prevBlockIndexRef.current;
    prevBlockIndexRef.current = context.blockIndex;

    if (svc?.isConnected && blockChanged && context.blockContent) {
      const contextText = buildSystemPrompt(context);
      svc.sendContextUpdate(contextText);
      console.log('[OrbHook] Pushed context update to live session — block', context.blockIndex + 1);
    }
  }, [context]);

  // ── Audio hook ────────────────────────────────────────────────────────────
  /**
   * onAudioData — called for each ~128ms mic chunk.
   * Encodes Float32 → base64 Int16 PCM and forwards to Gemini Live.
   */
  const handleMicData = useCallback((data: Float32Array) => {
    const svc = serviceRef.current;
    if (!svc) return;
    const base64 = encodeAudioToBase64(data);
    svc.sendAudio(base64);
  }, []);

  const { startMic, stopMic, playAudio, inputLevel, outputLevel, activateAudio } =
    useOrbAudio({ onAudioData: handleMicData });

  // ── Gemini message handler ────────────────────────────────────────────────
  const handleGeminiMessage = useCallback((msg: GeminiServerMessage) => {
    if (!mountedRef.current) return;

    // ── Interruption ──────────────────────────────────────────────────────
    if (msg.serverContent?.interrupted) {
      speakingRef.current = false;
      setOrbState('listening');
      return;
    }

    const parts = msg.serverContent?.modelTurn?.parts ?? [];

    for (const part of parts) {
      // ── Audio parts ───────────────────────────────────────────────────
      if (part.inlineData?.data) {
        if (!speakingRef.current) {
          speakingRef.current = true;
          setOrbState('speaking');
        }
        // playAudio accepts base64-encoded PCM string directly
        playAudio(part.inlineData.data);
      }

      // ── Text parts ────────────────────────────────────────────────────
      if (part.text) {
        setChatHistory(prev => {
          const last = prev[prev.length - 1];
          // Append to an in-progress assistant turn (within 5 s window)
          if (last?.role === 'assistant' && Date.now() - last.timestamp < 5000) {
            return [...prev.slice(0, -1), { ...last, content: last.content + part.text }];
          }
          return [...prev, { id: genId(), role: 'assistant', content: part.text!, timestamp: Date.now() }];
        });
      }
    }

    // After delivering audio parts, return to listening
    if (speakingRef.current && parts.some(p => p.inlineData?.data)) {
      speakingRef.current = false;
      if (mountedRef.current) setOrbState('listening');
    }
  }, [playAudio]);

  // ── startConversation ─────────────────────────────────────────────────────
  const startConversation = useCallback(async () => {
    if (orbState !== 'idle' && orbState !== 'error') return;

    setError(null);
    setOrbState('connecting');

    try {
      // AudioContext requires a user gesture — call before anything else
      await activateAudio();

      // Lazy-create the service (no-arg constructor reads VITE_GEMINI_API_KEY)
      if (!serviceRef.current) {
        serviceRef.current = new GeminiLiveService();
      }

      const currentCtx = contextRef.current;
      const sysPrompt = buildSystemPrompt(currentCtx);
      console.log('[OrbHook] startConversation — contextRef snapshot:', {
        lessonTitle: currentCtx.lessonTitle,
        blockIndex: currentCtx.blockIndex,
        totalBlocks: currentCtx.totalBlocks,
        contentLength: currentCtx.blockContent.length,
        contentPreview: currentCtx.blockContent.slice(0, 100),
      });
      console.log('[OrbHook] System prompt length:', sysPrompt.length, '| first 200 chars:', sysPrompt.slice(0, 200));

      await serviceRef.current.connect({
        systemInstruction: sysPrompt,
        callbacks: {
          onOpen: () => {
            if (mountedRef.current) setOrbState('listening');
            startMic();
          },
          onMessage: handleGeminiMessage,
          onError: (ev: ErrorEvent) => {
            console.error('[OrbHook] WebSocket error', ev);
            if (mountedRef.current) {
              setOrbState('error');
              setError('Connection error — please try again.');
            }
          },
          onClose: () => {
            speakingRef.current = false;
            stopMic();
            if (mountedRef.current) setOrbState('idle');
          },
        },
      });
    } catch (e: unknown) {
      console.error('[OrbHook] startConversation failed', e);
      setOrbState('error');
      setError(e instanceof Error ? e.message : 'Failed to start conversation.');
    }
  }, [orbState, activateAudio, startMic, stopMic, handleGeminiMessage]);

  // ── stopConversation ──────────────────────────────────────────────────────
  const stopConversation = useCallback(() => {
    stopMic();
    speakingRef.current = false;
    serviceRef.current?.disconnect();
    // Don't null out serviceRef — can reconnect with same instance
    setOrbState('idle');
  }, [stopMic]);

  // ── sendTextMessage ───────────────────────────────────────────────────────
  const sendTextMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setChatHistory(prev => [
      ...prev,
      { id: genId(), role: 'user', content: trimmed, timestamp: Date.now() },
    ]);

    // Always inject current lesson context with every message
    // Gemini Live doesn't retain context between turns reliably
    const ctx = contextRef.current;
    let messageToSend = trimmed;
    if (ctx.lessonTitle) {
      messageToSend = `[CURRENT CONTEXT: Lesson "${ctx.lessonTitle}" — Section ${ctx.blockIndex + 1} of ${ctx.totalBlocks} (${ctx.difficulty}). On-screen content: ${ctx.blockContent.slice(0, 1000)}]\n\nQuestion: ${trimmed}`;
    }

    // Auto-connect if not connected yet
    if (orbState === 'idle' || orbState === 'error' || !serviceRef.current) {
      setError(null);
      setOrbState('connecting');

      try {
        await activateAudio();

        if (!serviceRef.current) {
          serviceRef.current = new GeminiLiveService();
        }

        await serviceRef.current.connect({
          systemInstruction: buildSystemPrompt(contextRef.current),
          callbacks: {
            onOpen: () => {
              if (mountedRef.current) setOrbState('listening');
            },
            onMessage: handleGeminiMessage,
            onError: (ev: ErrorEvent) => {
              console.error('[OrbHook] WebSocket error', ev);
              if (mountedRef.current) {
                setOrbState('error');
                setError('Connection error — please try again.');
              }
            },
            onClose: () => {
              speakingRef.current = false;
              stopMic();
              if (mountedRef.current) setOrbState('idle');
            },
          },
        });

        // connect() now resolves after setupComplete — safe to send
        serviceRef.current.sendText(messageToSend);
        setOrbState('processing');
      } catch (e: unknown) {
        console.error('[OrbHook] auto-connect for text failed', e);
        setOrbState('error');
        setError(e instanceof Error ? e.message : 'Failed to connect.');
      }
      return;
    }

    serviceRef.current.sendText(messageToSend);
    setOrbState('processing');
  }, [orbState, activateAudio, stopMic, handleGeminiMessage]);

  // ── Inactivity timeout (5 minutes) ─────────────────────────────────────────
  const inactivityRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_MS = 5 * 60 * 1000; // 5 minutes

  const resetInactivityTimer = useCallback(() => {
    if (inactivityRef.current) clearTimeout(inactivityRef.current);
    inactivityRef.current = setTimeout(() => {
      if (mountedRef.current && serviceRef.current) {
        console.log('[OrbHook] Inactivity timeout — disconnecting');
        stopConversation();
      }
    }, INACTIVITY_MS);
  }, [stopConversation]);

  // Reset timer on any state change that indicates activity
  useEffect(() => {
    if (orbState === 'listening' || orbState === 'processing' || orbState === 'speaking') {
      resetInactivityTimer();
    }
    if (orbState === 'idle' || orbState === 'error') {
      if (inactivityRef.current) clearTimeout(inactivityRef.current);
    }
  }, [orbState, resetInactivityTimer]);

  // Reset timer when user sends a message
  useEffect(() => {
    if (chatHistory.length > 0) resetInactivityTimer();
  }, [chatHistory.length, resetInactivityTimer]);

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (inactivityRef.current) clearTimeout(inactivityRef.current);
      stopMic();
      serviceRef.current?.disconnect();
      serviceRef.current = null;
    };
  }, [stopMic]);

  // ── Exposed API ───────────────────────────────────────────────────────────
  return {
    state:             orbState,
    startConversation,
    stopConversation,
    sendTextMessage,
    chatHistory,
    inputLevel,
    outputLevel,
    error,
    clearError:        () => setError(null),
  };
}

export default useClassroomOrb;
