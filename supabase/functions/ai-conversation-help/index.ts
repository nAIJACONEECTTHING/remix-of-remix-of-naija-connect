import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConversationMessage {
  role: "user" | "match";
  content: string;
  timestamp?: string;
}

interface ConversationHelpRequest {
  messages: ConversationMessage[];
  matchProfile: {
    display_name: string;
    bio?: string;
    interests?: string[];
    occupation?: string;
  };
  myProfile: {
    display_name: string;
    interests?: string[];
  };
  helpType: "continue" | "revive" | "ask-out" | "flirt";
}

// Call Gemini API
async function callGemini(prompt: string): Promise<string | null> {
  const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
  if (!GEMINI_API_KEY) return null;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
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
  if (!CLAUDE_API_KEY) return null;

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
    const { messages, matchProfile, myProfile, helpType }: ConversationHelpRequest = await req.json();

    const helpTypeGuides: Record<string, string> = {
      continue: "Suggest natural follow-up messages that keep the conversation flowing based on what they said. Ask engaging questions or share related experiences.",
      revive: "Suggest messages to restart a stalled conversation in an engaging way without seeming desperate. Reference something from earlier in the chat or their profile.",
      "ask-out": "Suggest smooth ways to transition from chat to suggesting a real meetup or date. Be specific about activity ideas based on their interests.",
      flirt: "Suggest playful, flirtatious messages that show interest without being inappropriate. Use humor and charm.",
    };

    const conversationContext = messages
      .slice(-10)
      .map(m => `${m.role === "user" ? "Me" : matchProfile.display_name}: ${m.content}`)
      .join("\n");

    const prompt = `You are a conversation coach for a dating app. Help the user craft their next message.

MATCH PROFILE (${matchProfile.display_name}):
- Bio: ${matchProfile.bio || "Not provided"}
- Interests: ${matchProfile.interests?.join(", ") || "Unknown"}
- Occupation: ${matchProfile.occupation || "Unknown"}

MY PROFILE (${myProfile.display_name}):
- Interests: ${myProfile.interests?.join(", ") || "Various"}

RECENT CONVERSATION:
${conversationContext || "No messages yet - this is a new match!"}

GOAL: ${helpTypeGuides[helpType]}

GUIDELINES:
- Suggest 3 different message options
- Messages should feel natural and authentic to the conversation
- Never suggest anything inappropriate, pushy, or creepy
- Match the tone and energy of the existing conversation
- Be specific to their situation
- Messages should be 1-3 sentences max

Also analyze the conversation health and provide a helpful tip.

Return ONLY valid JSON in this exact format:
{
  "suggestions": ["message1", "message2", "message3"],
  "tip": "A brief tip about the conversation",
  "conversation_health": "good" or "needs-attention" or "stalled"
}`;

    // Try Gemini first, fall back to Claude
    let content = await callGemini(prompt);
    let provider = "gemini";
    
    if (!content) {
      content = await callClaude(prompt);
      provider = "claude";
    }

    if (!content) {
      throw new Error("Both AI providers failed. Please check API keys.");
    }

    // Parse the JSON response
    let result;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found");
      }
    } catch (parseError) {
      console.error("Failed to parse suggestions:", parseError);
      // Fallback suggestions
      const sharedInterest = matchProfile.interests?.[0] || "things";
      result = {
        suggestions: [
          `Hey! How's your ${new Date().toLocaleDateString('en-US', { weekday: 'long' })} going?`,
          `I noticed we both like ${sharedInterest}! What got you into it?`,
          `What's something fun you've done recently?`,
        ],
        tip: "Keep the conversation light and ask open-ended questions to learn more about them.",
        conversation_health: messages.length === 0 ? "good" : "needs-attention",
      };
    }

    result.provider = provider;

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Conversation help error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to generate suggestions",
        suggestions: [],
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
