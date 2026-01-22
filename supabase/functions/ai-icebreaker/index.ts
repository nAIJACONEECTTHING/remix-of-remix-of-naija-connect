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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { myProfile, theirProfile, tone = "casual", count = 3 }: IcebreakerRequest = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context from profiles
    const myInterests = myProfile.interests?.join(", ") || "various things";
    const theirInterests = theirProfile.interests?.join(", ") || "various things";
    const theirName = theirProfile.display_name;
    const theirBio = theirProfile.bio || "";
    const theirOccupation = theirProfile.occupation || "";

    const toneGuides: Record<string, string> = {
      funny: "Be witty, playful, and use light humor. Make them smile or laugh.",
      flirty: "Be charming and subtly romantic. Show genuine interest without being creepy.",
      casual: "Be relaxed and friendly, like starting a conversation with someone at a coffee shop.",
      intellectual: "Be thoughtful and engaging. Reference shared interests in an insightful way.",
      bold: "Be confident and direct. Make a memorable first impression.",
    };

    const systemPrompt = `You are an AI assistant helping someone start a conversation on a dating app. 
Generate ${count} unique, personalized icebreaker messages that feel natural and genuine.

Key guidelines:
- Messages should be 1-3 sentences max
- Reference specific details from their profile when possible
- Never be creepy, inappropriate, or generic
- Avoid clichés like "Are you a magician?" or "Did it hurt when you fell from heaven?"
- Each message should take a different approach
- Tone: ${toneGuides[tone]}

Format your response as a JSON array of strings, like: ["message1", "message2", "message3"]`;

    const userPrompt = `Create icebreaker messages for someone named ${theirName}.

Their profile:
- Bio: ${theirBio || "Not provided"}
- Occupation: ${theirOccupation || "Not provided"}
- Interests: ${theirInterests}

My profile for context:
- Interests: ${myInterests}
- Occupation: ${myProfile.occupation || "Not provided"}

Generate ${count} icebreaker messages with a ${tone} tone.`;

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
          JSON.stringify({ error: "Rate limit exceeded. Please try again later.", icebreakers: [] }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds.", icebreakers: [] }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "[]";
    
    // Parse the JSON array from the response
    let icebreakers: string[] = [];
    try {
      // Extract JSON array from response (it might be wrapped in markdown code blocks)
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        icebreakers = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Failed to parse icebreakers:", parseError);
      // Fallback: split by newlines if JSON parsing fails
      icebreakers = content.split("\n").filter((line: string) => line.trim().length > 0).slice(0, count);
    }

    return new Response(
      JSON.stringify({ 
        icebreakers,
        tone,
        generated_for: theirName,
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
