// Netlify Function: creates a single-use ephemeral Gemini token.
// The real API key stays server-side. Client gets a short-lived token
// that can only be used once for a Live API WebSocket session.

import type { Context } from "@netlify/functions";

export default async (req: Request, _context: Context) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY not configured on server" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const { GoogleGenAI } = await import("@google/genai");

    // v1alpha is required for ephemeral tokens
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1alpha" },
    });

    const result = await (ai as any).authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        liveConnectConstraints: {
          model: "gemini-2.5-flash-native-audio-latest",
        },
      },
    });

    // result.name = "auth_tokens/<hex>" — extract just the token value
    const tokenValue = result.name?.replace("auth_tokens/", "") ?? result.name;

    return new Response(JSON.stringify({ token: tokenValue }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      },
    });
  } catch (err: any) {
    console.error("Ephemeral token error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Token creation failed" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
};
