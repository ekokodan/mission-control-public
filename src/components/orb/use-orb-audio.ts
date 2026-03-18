/**
 * useOrbAudio — React Hook for Orb Audio Capture & Playback
 *
 * Manages the full audio lifecycle for the Classroom Orb:
 *  - AudioContext creation (deferred to user gesture)
 *  - Microphone capture at 16 kHz with echo cancellation
 *  - Realtime input level monitoring via AnalyserNode
 *  - Queue-based gapless playback of Gemini's audio responses
 *  - Output level monitoring during playback
 *  - Full cleanup on unmount
 *
 * Usage:
 * ```tsx
 * const { activateAudio, startMic, stopMic, playAudio, inputLevel, outputLevel, isRecording } =
 *   useOrbAudio({ onAudioData: (chunk) => geminiService.sendAudio(encodeAudioToBase64(chunk)) });
 * ```
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { INPUT_SAMPLE_RATE, OUTPUT_SAMPLE_RATE, createAudioBuffer, decodeBase64Audio } from './audio-utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UseOrbAudioOptions {
  /**
   * Called with each Float32 PCM chunk captured from the microphone.
   * Encode the chunk with `encodeAudioToBase64()` before sending to Gemini.
   */
  onAudioData: (data: Float32Array) => void;
}

export interface UseOrbAudioReturn {
  /**
   * Must be called inside a user-gesture handler (click, keydown, etc.)
   * to create the AudioContext. Web browsers block audio until user has
   * interacted with the page.
   */
  activateAudio: () => Promise<void>;

  /**
   * Request microphone access and start streaming audio chunks to `onAudioData`.
   * Requires `activateAudio()` to have been called first.
   */
  startMic: () => Promise<void>;

  /** Stop microphone capture and release the media stream. */
  stopMic: () => void;

  /**
   * Enqueue a base64-encoded PCM audio chunk (from Gemini) for gapless playback.
   * Chunks are decoded and scheduled on the Web Audio timeline in order.
   *
   * @param base64 - Base64-encoded 16-bit PCM audio at 24 kHz.
   */
  playAudio: (base64: string) => void;

  /**
   * Normalised (0 … 1) RMS level of the microphone input.
   * Updated ~60 fps while recording; useful for Orb visualisation.
   */
  inputLevel: number;

  /**
   * Normalised (0 … 1) RMS level during audio playback.
   * Updated ~60 fps while speaking; useful for Orb visualisation.
   */
  outputLevel: number;

  /** True while the microphone is open and streaming. */
  isRecording: boolean;
}

// ---------------------------------------------------------------------------
// Internal Constants
// ---------------------------------------------------------------------------

/** ScriptProcessorNode buffer size in samples. */
const SCRIPT_PROCESSOR_BUFFER = 2048;

/** fftSize for the AnalyserNode (power of 2; 32 → 16 frequency bins). */
const ANALYSER_FFT_SIZE = 32;

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * React hook that encapsulates all audio I/O for the Classroom Orb.
 *
 * @param options - `onAudioData` callback invoked with each mic chunk.
 * @returns Audio controls and live level meters.
 */
export function useOrbAudio({ onAudioData }: UseOrbAudioOptions): UseOrbAudioReturn {
  // ----------------------------------------------------------
  // State exposed to consumers
  // ----------------------------------------------------------
  const [isRecording, setIsRecording] = useState(false);
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);

  // ----------------------------------------------------------
  // Refs — AudioContext and capture graph
  // ----------------------------------------------------------
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Capture chain
  const micStreamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  // ⚠️ ScriptProcessorNode is deprecated in favour of AudioWorkletNode.
  //    It remains in use here for broad browser compatibility.
  //    Migration to AudioWorklet is tracked as a future improvement.
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);

  // Playback chain
  const playbackAnalyserRef = useRef<AnalyserNode | null>(null);
  const nextPlaybackTimeRef = useRef<number>(0);
  const playbackSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // Animation frame handles
  const inputRafRef = useRef<number | null>(null);
  const outputRafRef = useRef<number | null>(null);

  // Stable callback ref — avoids stale closure in ScriptProcessorNode
  const onAudioDataRef = useRef(onAudioData);
  useEffect(() => {
    onAudioDataRef.current = onAudioData;
  }, [onAudioData]);

  // ----------------------------------------------------------
  // AudioContext factory
  // ----------------------------------------------------------

  /**
   * Return the shared AudioContext, creating it if necessary.
   * Must only be called after `activateAudio()` has created it first —
   * this is a guard to ensure we always return a valid context.
   */
  const getAudioContext = useCallback((): AudioContext => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      throw new Error(
        '[useOrbAudio] AudioContext not yet activated. Call activateAudio() first.',
      );
    }
    return audioCtxRef.current;
  }, []);

  // ----------------------------------------------------------
  // Level monitoring helpers
  // ----------------------------------------------------------

  /** Start a rAF loop that reads the input AnalyserNode and updates `inputLevel`. */
  const startInputLevelLoop = useCallback(() => {
    const analyser = inputAnalyserRef.current;
    if (!analyser) return;

    const buf = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteFrequencyData(buf);
      // Average the first few bins as a rough overall level
      const sum = buf[0] + buf[1] + buf[2] + buf[3];
      setInputLevel((sum / 4) / 255);
      inputRafRef.current = requestAnimationFrame(tick);
    };
    inputRafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopInputLevelLoop = useCallback(() => {
    if (inputRafRef.current !== null) {
      cancelAnimationFrame(inputRafRef.current);
      inputRafRef.current = null;
    }
    setInputLevel(0);
  }, []);

  /** Start a rAF loop that reads the playback AnalyserNode and updates `outputLevel`. */
  const startOutputLevelLoop = useCallback(() => {
    if (outputRafRef.current !== null) return; // already running

    const tick = () => {
      const analyser = playbackAnalyserRef.current;
      if (!analyser) {
        outputRafRef.current = null;
        return;
      }
      const buf = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(buf);
      const sum = buf[0] + buf[1] + buf[2] + buf[3];
      setOutputLevel((sum / 4) / 255);
      outputRafRef.current = requestAnimationFrame(tick);
    };
    outputRafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopOutputLevelLoop = useCallback(() => {
    if (outputRafRef.current !== null) {
      cancelAnimationFrame(outputRafRef.current);
      outputRafRef.current = null;
    }
    setOutputLevel(0);
  }, []);

  // ----------------------------------------------------------
  // activateAudio
  // ----------------------------------------------------------

  /**
   * Create (or resume) the shared AudioContext.
   *
   * **Must be called from a user-gesture handler** (e.g. a button `onClick`).
   * Browsers will block audio context creation or suspend it automatically
   * until the user has interacted with the page.
   */
  const activateAudio = useCallback(async (): Promise<void> => {
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      // Resume if suspended (mobile browsers do this aggressively)
      if (audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume();
      }
      return;
    }

    audioCtxRef.current = new AudioContext({ sampleRate: INPUT_SAMPLE_RATE });

    // Some browsers start suspended; resume immediately while still in the gesture
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
  }, []);

  // ----------------------------------------------------------
  // startMic
  // ----------------------------------------------------------

  /**
   * Open the microphone and begin streaming PCM chunks to `onAudioData`.
   *
   * Requests audio with echoCancellation, noiseSuppression, and autoGainControl
   * to reduce unwanted background noise in tutoring sessions.
   *
   * @throws If `activateAudio()` has not been called first.
   */
  const startMic = useCallback(async (): Promise<void> => {
    if (isRecording) return;

    const ctx = getAudioContext();

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: { ideal: INPUT_SAMPLE_RATE },
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    micStreamRef.current = stream;

    // Build the capture graph: source → analyser → processor → destination
    const source = ctx.createMediaStreamSource(stream);
    micSourceRef.current = source;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = ANALYSER_FFT_SIZE;
    inputAnalyserRef.current = analyser;

    source.connect(analyser);

    const processor = ctx.createScriptProcessor(SCRIPT_PROCESSOR_BUFFER, 1, 1);
    micProcessorRef.current = processor;

    processor.onaudioprocess = (event: AudioProcessingEvent) => {
      const raw = event.inputBuffer.getChannelData(0);
      onAudioDataRef.current(new Float32Array(raw));
    };

    analyser.connect(processor);
    // ScriptProcessorNode must be connected to destination to fire events
    processor.connect(ctx.destination);

    setIsRecording(true);
    startInputLevelLoop();
  }, [isRecording, getAudioContext, startInputLevelLoop]);

  // ----------------------------------------------------------
  // stopMic
  // ----------------------------------------------------------

  /** Tear down the microphone capture graph and release the stream. */
  const stopMic = useCallback((): void => {
    stopInputLevelLoop();

    if (micProcessorRef.current) {
      micProcessorRef.current.disconnect();
      micProcessorRef.current.onaudioprocess = null;
      micProcessorRef.current = null;
    }

    if (inputAnalyserRef.current) {
      inputAnalyserRef.current.disconnect();
      inputAnalyserRef.current = null;
    }

    if (micSourceRef.current) {
      micSourceRef.current.disconnect();
      micSourceRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }

    setIsRecording(false);
  }, [stopInputLevelLoop]);

  // ----------------------------------------------------------
  // playAudio
  // ----------------------------------------------------------

  /**
   * Decode a base64 PCM audio chunk and schedule it for gapless playback.
   *
   * Chunks are queued using `AudioContext.currentTime` scheduling so each
   * buffer starts exactly where the previous one ended, eliminating gaps
   * between Gemini response packets.
   *
   * @param base64 - Base64-encoded 16-bit PCM audio at `OUTPUT_SAMPLE_RATE` (24 kHz).
   */
  const playAudio = useCallback((base64: string): void => {
    let ctx: AudioContext;
    try {
      ctx = getAudioContext();
    } catch {
      console.warn('[useOrbAudio] playAudio called before AudioContext is active.');
      return;
    }

    // Ensure the playback AnalyserNode and gain node exist
    if (!playbackAnalyserRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = ANALYSER_FFT_SIZE;
      analyser.connect(ctx.destination);
      playbackAnalyserRef.current = analyser;
    }

    const rawBytes = decodeBase64Audio(base64);
    const buffer = createAudioBuffer(rawBytes, OUTPUT_SAMPLE_RATE, ctx);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(playbackAnalyserRef.current);

    // Schedule gaplessly: start at the later of now or the end of the previous chunk
    const startAt = Math.max(ctx.currentTime, nextPlaybackTimeRef.current);
    source.start(startAt);
    nextPlaybackTimeRef.current = startAt + buffer.duration;

    playbackSourcesRef.current.push(source);
    startOutputLevelLoop();

    source.onended = () => {
      playbackSourcesRef.current = playbackSourcesRef.current.filter((s) => s !== source);
      // When the queue drains, stop the level monitor
      if (playbackSourcesRef.current.length === 0) {
        stopOutputLevelLoop();
        nextPlaybackTimeRef.current = 0;
      }
    };
  }, [getAudioContext, startOutputLevelLoop, stopOutputLevelLoop]);

  // ----------------------------------------------------------
  // Cleanup on unmount
  // ----------------------------------------------------------

  useEffect(() => {
    return () => {
      // Stop recording
      stopInputLevelLoop();
      stopOutputLevelLoop();

      if (micProcessorRef.current) {
        micProcessorRef.current.disconnect();
        micProcessorRef.current.onaudioprocess = null;
      }
      if (inputAnalyserRef.current) inputAnalyserRef.current.disconnect();
      if (micSourceRef.current) micSourceRef.current.disconnect();
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }

      // Stop playback
      playbackSourcesRef.current.forEach((s) => {
        try { s.stop(); } catch { /* already ended */ }
        s.disconnect();
      });
      playbackSourcesRef.current = [];

      if (playbackAnalyserRef.current) {
        playbackAnalyserRef.current.disconnect();
      }

      // Close the AudioContext last
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {/* ignore */});
      }
    };
  }, [stopInputLevelLoop, stopOutputLevelLoop]);

  // ----------------------------------------------------------
  // Return
  // ----------------------------------------------------------

  return {
    activateAudio,
    startMic,
    stopMic,
    playAudio,
    inputLevel,
    outputLevel,
    isRecording,
  };
}
