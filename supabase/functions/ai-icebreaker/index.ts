import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UserProfile {
  display_name: string;
  bio?: string;
  occupation?: string;
  interests?: string[];
  looking_for?: string[];
}

interface IcebreakerRequest {
  myProfile: UserProfile;
  theirProfile: UserProfile;
  tone?: "funny" | "flirty" | "casual" | "intellectual" | "bold";
  count?: number;
}

// Call Gemini API directly
async function callGemini(prompt: string): Promise<string | null> {
  const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
  if (!GEMINI_API_KEY) {
    console.log("GEMINI_API_KEY not configured");
    return null;
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (error) {
    console.error("Gemini call failed:", error);
    return null;
  }
}

// Call Claude API as fallback
async function callClaude(prompt: string): Promise<string | null> {
  const CLAUDE_API_KEY = Deno.env.get("CLAUDE_API_KEY");
  if (!CLAUDE_API_KEY) {
    console.log("CLAUDE_API_KEY not configured");
    return null;
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": CLAUDE_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      console.error("Claude API error:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    return data.content?.[0]?.text || null;
  } catch (error) {
    console.error("Claude call failed:", error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { myProfile, theirProfile, tone = "casual", count = 3 }: IcebreakerRequest = await req.json();

    const toneDescriptions: Record<string, string> = {
      funny: "humorous, witty, and playful",
      flirty: "subtly flirtatious and charming, without being creepy",
      casual: "friendly, relaxed, and approachable",
      intellectual: "thoughtful, curious, and engaging",
      bold: "confident and direct, but respectful",
    };

    const prompt = `You are an expert dating coach helping someone start a conversation on a dating app.

Generate ${count} unique icebreaker messages from ${myProfile.display_name} to ${theirProfile.display_name}.

ABOUT THE PERSON SENDING (${myProfile.display_name}):
- Bio: ${myProfile.bio || "Not provided"}
- Occupation: ${myProfile.occupation || "Not specified"}
- Interests: ${myProfile.interests?.join(", ") || "Various"}

ABOUT THE PERSON RECEIVING (${theirProfile.display_name}):
- Bio: ${theirProfile.bio || "Not provided"}
- Occupation: ${theirProfile.occupation || "Not specified"}
- Interests: ${theirProfile.interests?.join(", ") || "Various"}

TONE: Make the messages ${toneDescriptions[tone]}.

RULES:
- Each message should be 1-2 sentences max
- Reference specific details from their profile when possible
- Be creative and unique - avoid generic openers like "hey" or "what's up"
- Never be inappropriate, creepy, or pushy
- Messages should feel natural and genuine
- Make them conversation starters that invite a response

Return ONLY a JSON array of strings with the ${count} messages. No other text.
Example format: ["message1", "message2", "message3"]`;

    // Try Gemini first, fall back to Claude
    let content = await callGemini(prompt);
    let provider = "gemini";
    
    if (!content) {
      content = await callClaude(prompt);
      provider = "claude";
    }

    if (!content) {
      throw new Error("Both AI providers failed. Please check GEMINI_API_KEY and CLAUDE_API_KEY secrets.");
    }

    // Parse the JSON response
    let icebreakers: string[];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        icebreakers = JSON.parse(jsonMatch[0]);
      } else {
        icebreakers = content.split("\n")
          .filter(line => line.trim())
          .map(line => line.replace(/^[\d\.\-\*]+\s*/, "").replace(/^["']|["']$/g, "").trim())
          .filter(line => line.length > 10 && line.length < 200)
          .slice(0, count);
      }
    } catch (parseError) {
      console.error("Failed to parse icebreakers:", parseError);
      icebreakers = [
        `Hey ${theirProfile.display_name}! I noticed we have some things in common - would love to chat!`,
        `Hi there! Your profile caught my eye. What are you up to this weekend?`,
        `Hey! I'm curious - what's the story behind your first photo?`,
      ];
    }

    return new Response(
      JSON.stringify({
        icebreakers,
        tone,
        generated_for: theirProfile.display_name,
        provider,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Icebreaker generation error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to generate icebreakers",
        icebreakers: [],
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
