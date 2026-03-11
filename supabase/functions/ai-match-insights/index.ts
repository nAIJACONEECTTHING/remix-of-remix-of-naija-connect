import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { profileA, profileB } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const prompt = `Given two dating app profiles, provide a brief compatibility insight.

Profile A: ${profileA.display_name}, interests: ${(profileA.interests || []).join(", ")}, bio: ${profileA.bio || "none"}, occupation: ${profileA.occupation || "none"}

Profile B: ${profileB.display_name}, interests: ${(profileB.interests || []).join(", ")}, bio: ${profileB.bio || "none"}, occupation: ${profileB.occupation || "none"}

Respond with a JSON object with these fields:
- compatibilityPct: number 0-100
- sharedTraits: string[] (2-3 items)
- conversationStarter: string (a fun icebreaker question)
Keep it brief and fun.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a dating compatibility AI. Return only valid JSON." },
          { role: "user", content: prompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "match_insight",
              description: "Return compatibility insight between two profiles",
              parameters: {
                type: "object",
                properties: {
                  compatibilityPct: { type: "number" },
                  sharedTraits: { type: "array", items: { type: "string" } },
                  conversationStarter: { type: "string" },
                },
                required: ["compatibilityPct", "sharedTraits", "conversationStarter"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "match_insight" } },
      }),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, try again later" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    const result = toolCall ? JSON.parse(toolCall.function.arguments) : { compatibilityPct: 75, sharedTraits: ["Similar interests"], conversationStarter: "What's your favorite thing to do on weekends?" };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-match-insights error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
