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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, matchProfile, myProfile, helpType }: ConversationHelpRequest = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const helpTypeGuides: Record<string, string> = {
      continue: "Suggest natural follow-up messages that keep the conversation flowing based on what they said.",
      revive: "Suggest messages to restart a stalled conversation in an engaging way without seeming desperate.",
      "ask-out": "Suggest smooth ways to transition from chat to suggesting a real meetup or date.",
      flirt: "Suggest playful, flirtatious messages that show interest without being inappropriate.",
    };

    const conversationContext = messages
      .slice(-10) // Last 10 messages for context
      .map(m => `${m.role === "user" ? "Me" : matchProfile.display_name}: ${m.content}`)
      .join("\n");

    const systemPrompt = `You are a conversation coach for a dating app. Help the user craft their next message.

Guidelines:
- Suggest 3 different message options
- Messages should feel natural and authentic to the conversation
- Never suggest anything inappropriate, pushy, or creepy
- Match the tone and energy of the existing conversation
- Be specific to their situation

Goal: ${helpTypeGuides[helpType]}

Format your response as JSON:
{
  "suggestions": ["message1", "message2", "message3"],
  "tip": "A brief tip about the conversation",
  "conversation_health": "good" | "needs-attention" | "stalled"
}`;

    const userPrompt = `Help me with this conversation:

Match's name: ${matchProfile.display_name}
Match's bio: ${matchProfile.bio || "Not provided"}
Match's interests: ${matchProfile.interests?.join(", ") || "Unknown"}
Match's occupation: ${matchProfile.occupation || "Unknown"}

My interests: ${myProfile.interests?.join(", ") || "Various"}

Recent conversation:
${conversationContext || "No messages yet - this is a new match!"}

What I need help with: ${helpType}

Suggest 3 message options I could send next.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later.", suggestions: [] }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";
    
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
      result = {
        suggestions: [
          "Hey! How's your day going?",
          "I noticed we both like " + (matchProfile.interests?.[0] || "similar things") + "!",
          "What are you up to this weekend?",
        ],
        tip: "Keep the conversation light and ask open-ended questions.",
        conversation_health: "good",
      };
    }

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
