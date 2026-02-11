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

    const toneDescriptions: Record<string, string> = {
      funny: "humorous, witty, and playful",
      flirty: "subtly flirtatious and charming, without being creepy",
      casual: "friendly, relaxed, and approachable",
      intellectual: "thoughtful, curious, and engaging",
      bold: "confident and direct, but respectful",
    };

    const prompt = `You are a Nigerian dating coach helping someone start a conversation on a dating app. You write in natural Nigerian English (NOT Pidgin English). Your tone is warm, friendly, and sounds like a real person texting — not robotic or overly formal.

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
- Write in natural Nigerian English — casual and conversational, the way young Nigerians actually text
- Do NOT use Pidgin English (no "wetin", "abeg", "na", "dey" etc.)
- Each message should be 1-2 sentences max
- Reference specific details from their profile when possible
- Be creative and unique - avoid generic openers like "hey" or "what's up"
- Never be inappropriate, creepy, or pushy
- Messages should feel natural, warm, and human — like someone you'd actually want to reply to
- Make them conversation starters that invite a response
- Use Nigerian cultural references where appropriate (food, music, lifestyle)

Return ONLY a JSON array of strings with the ${count} messages. No other text.
Example format: ["message1", "message2", "message3"]`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are an expert dating coach. Return only valid JSON." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Lovable AI error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later.", icebreakers: [] }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add more credits.", icebreakers: [] }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error("AI provider error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Parse the JSON response
    let icebreakers: string[];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        icebreakers = JSON.parse(jsonMatch[0]);
      } else {
        icebreakers = content.split("\n")
          .filter((line: string) => line.trim())
          .map((line: string) => line.replace(/^[\d\.\-\*]+\s*/, "").replace(/^["']|["']$/g, "").trim())
          .filter((line: string) => line.length > 10 && line.length < 200)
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
        provider: "lovable-ai",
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
