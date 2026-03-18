// Convex action: creates a single-use ephemeral Gemini token.
// The real API key is stored as a Convex environment variable (GEMINI_API_KEY).
// Client calls this action → gets a short-lived token → uses it for WebSocket.
//
// The token embeds full session config (model, responseModalities, speechConfig)
// so the Constrained WebSocket endpoint can validate the session setup.
// The client MUST pass the full "auth_tokens/<hex>" name as access_token.

import { action } from "./_generated/server";

export const createEphemeralToken = action({
  args: {},
  handler: async () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY not configured in Convex environment");
    }

    // POST to v1alpha/auth_tokens — must include full generationConfig
    // in bidiGenerateContentSetup so the Constrained endpoint accepts it.
    // Without responseModalities + speechConfig here, WS returns 1007:
    // "Cannot extract voices from a non-audio request."
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1alpha/auth_tokens?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uses: 1,
          expireTime: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
          bidiGenerateContentSetup: {
            model: "models/gemini-2.5-flash-native-audio-latest",
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Orus" },
                },
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini token API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    // Response: { "name": "auth_tokens/<hex>" }
    // IMPORTANT: Return the FULL name including "auth_tokens/" prefix.
    // The Constrained WS endpoint requires the full token name as access_token.
    return { token: data.name as string };
  },
});
