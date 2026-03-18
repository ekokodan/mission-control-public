/**
 * Orb Audio Utilities
 *
 * PCM codec helpers and buffer utilities for sending audio to Gemini Live
 * and playing back Gemini's responses.
 *
 * - Input (mic → Gemini):  Float32 → Int16 PCM → base64, at 16 kHz
 * - Output (Gemini → speaker): base64 → Int16 PCM → Float32 → AudioBuffer, at 24 kHz
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Sample rate for microphone capture — Gemini Live input requirement. */
export const INPUT_SAMPLE_RATE = 16_000;

/** Sample rate for Gemini audio output playback. */
export const OUTPUT_SAMPLE_RATE = 24_000;

// ---------------------------------------------------------------------------
// PCM Conversion
// ---------------------------------------------------------------------------

/**
 * Convert a Float32 PCM array (range −1.0 … 1.0) to 16-bit signed integers.
 *
 * Used to prepare microphone audio for transmission to Gemini Live.
 *
 * @param float32 - Raw Float32 PCM samples from the AudioContext.
 * @returns Int16Array ready for base64 encoding.
 */
export function float32ToPcm16(float32: Float32Array): Int16Array {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    // Clamp to valid range then scale to int16
    const clamped = Math.max(-1.0, Math.min(1.0, float32[i]));
    pcm16[i] = Math.floor(clamped * 32_767);
  }
  return pcm16;
}

/**
 * Convert a 16-bit signed integer PCM array to Float32 (range −1.0 … 1.0).
 *
 * Used to prepare Gemini's PCM response bytes for Web Audio API playback.
 *
 * @param pcm16 - Int16 PCM samples decoded from a Gemini audio response.
 * @returns Float32Array suitable for `AudioBuffer.copyToChannel()`.
 */
export function pcm16ToFloat32(pcm16: Int16Array): Float32Array {
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) {
    float32[i] = pcm16[i] / 32_768.0;
  }
  return float32;
}

// ---------------------------------------------------------------------------
// Base64 Encoding / Decoding
// ---------------------------------------------------------------------------

/**
 * Encode a Float32 audio chunk as a base64 string for sending to Gemini Live.
 *
 * Pipeline: Float32 → Int16 PCM → raw bytes → base64.
 *
 * @param audioData - Float32 PCM samples captured from the microphone.
 * @returns Base64-encoded string representing 16-bit PCM audio.
 */
export function encodeAudioToBase64(audioData: Float32Array): string {
  const pcm16 = float32ToPcm16(audioData);
  const bytes = new Uint8Array(pcm16.buffer);

  // Build a binary string from the raw bytes then base64-encode it.
  // Using a loop instead of spread to avoid stack overflow on large buffers.
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decode a base64 PCM string received from Gemini Live into raw bytes.
 *
 * The bytes represent 16-bit little-endian signed integer PCM samples
 * at `OUTPUT_SAMPLE_RATE` (24 kHz).
 *
 * @param base64 - Base64-encoded audio data from a Gemini server message.
 * @returns Raw PCM bytes ready for `createAudioBuffer()`.
 */
export function decodeBase64Audio(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// ---------------------------------------------------------------------------
// AudioBuffer Construction
// ---------------------------------------------------------------------------

/**
 * Create an `AudioBuffer` from raw PCM bytes for Web Audio API playback.
 *
 * Treats `data` as 16-bit signed integer PCM (little-endian), mono.
 * Converts to Float32 and wraps in a single-channel `AudioBuffer`.
 *
 * @param data       - Raw PCM bytes (Int16 LE, mono).
 * @param sampleRate - Target sample rate; use `OUTPUT_SAMPLE_RATE` (24 kHz) for Gemini responses.
 * @param ctx        - The active `AudioContext` to create the buffer on.
 * @returns A single-channel `AudioBuffer` ready to be scheduled on an `AudioBufferSourceNode`.
 */
export function createAudioBuffer(
  data: Uint8Array,
  sampleRate: number,
  ctx: AudioContext,
): AudioBuffer {
  // Interpret raw bytes as 16-bit signed integers (little-endian, native)
  const pcm16 = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);
  const float32 = pcm16ToFloat32(pcm16);

  const buffer = ctx.createBuffer(1, float32.length, sampleRate);
  // Cast required: pcm16ToFloat32 returns Float32Array<ArrayBufferLike> but
  // copyToChannel expects Float32Array<ArrayBuffer>. Safe because we know
  // the underlying buffer is a plain ArrayBuffer, not SharedArrayBuffer.
  buffer.copyToChannel(float32 as Float32Array<ArrayBuffer>, 0);
  return buffer;
}

// ---------------------------------------------------------------------------
// Level Analysis
// ---------------------------------------------------------------------------

/**
 * Compute a normalised RMS level (0 … 1) from a Float32 audio chunk.
 *
 * Useful for driving the Orb's input/output visualisation without
 * needing a full `AnalyserNode` in every context.
 *
 * @param samples - Float32 PCM samples (e.g. from `AudioBuffer.getChannelData()`).
 * @returns RMS level in the range [0, 1].
 */
export function computeRmsLevel(samples: ArrayLike<number>): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
}
