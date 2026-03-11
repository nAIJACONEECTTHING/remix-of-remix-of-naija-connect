import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface AssistantRequest {
  type: "chat" | "profile-help" | "analyze-swipes" | "style-image" | "generate-image" | "analyze-image";
  message?: string;
  messages?: { role: "user" | "assistant"; content: string }[];
  profileData?: {
    display_name: string;
    bio?: string;
    occupation?: string;
    interests?: string[];
  };
  imageUrl?: string;
  style?: "anime" | "ghibli" | "lego" | "simpsons" | "pixar" | "cartoon" | "oil-painting";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const body: AssistantRequest = await req.json();
    const { type, message, messages = [], profileData, imageUrl, style } = body;

    let systemPrompt = "";
    let userContent: any = message || "";

    switch (type) {
      case "chat":
        systemPrompt = `You are Meet&Fvck's friendly AI dating assistant. You help users with their dating profile, suggest conversation starters, and give dating advice. 

Key traits:
- You're fluent in Nigerian Pidgin English and slang (wetin dey, how far, no wahala, e go be, na so, abeg, etc.) but can switch to proper English
- You're encouraging, supportive, and have a sense of humor
- You give practical, actionable advice
- You understand Nigerian culture and dating norms
- You never give inappropriate or harmful advice

When asked to analyze profiles or suggest improvements, be specific and helpful. Use a mix of English and Pidgin where appropriate to feel relatable.`;
        break;

      case "profile-help":
        systemPrompt = `You are an expert dating profile writer who specializes in creating engaging, authentic profiles. You understand Nigerian culture and dating.

Your task: Help improve the user's dating profile. Be specific, give examples, and make suggestions that show personality while remaining authentic.

Current profile data:
- Name: ${profileData?.display_name || "Unknown"}
- Bio: ${profileData?.bio || "Not set"}
- Occupation: ${profileData?.occupation || "Not specified"}
- Interests: ${profileData?.interests?.join(", ") || "None selected"}

Provide:
1. An improved bio (2-3 options)
2. Specific photo tips
3. Interest suggestions
4. Conversation starter ideas

Be encouraging and use some Nigerian Pidgin where it feels natural.`;
        userContent = message || "Please help me improve my dating profile";
        break;

      case "analyze-swipes":
        systemPrompt = `You are a dating pattern analyst. Based on the user's swiping patterns and preferences, provide insights about:
1. What types of people they seem to prefer
2. Patterns in their matches (if any)
3. Suggestions for expanding preferences
4. Tips for getting more quality matches

Be insightful but not judgmental.`;
        break;

      case "analyze-image":
        // Analyze an uploaded image
        const analyzeResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content: "You are Meet&Fvck's AI photo analyst. Analyze dating profile photos and give constructive feedback on lighting, composition, expression, and how appealing it would be on a dating app. Be encouraging and specific. Use some Nigerian Pidgin naturally."
              },
              {
                role: "user",
                content: [
                  { type: "text", text: message || "Analyze this photo for my dating profile. Give me honest feedback and tips." },
                  { type: "image_url", image_url: { url: imageUrl } }
                ]
              }
            ]
          }),
        });

        if (!analyzeResponse.ok) {
          const errorText = await analyzeResponse.text();
          console.error("Image analysis error:", errorText);
          throw new Error("Failed to analyze image");
        }

        const analyzeData = await analyzeResponse.json();
        const analysisMessage = analyzeData.choices?.[0]?.message?.content || "I couldn't analyze that image. Try another one!";

        return new Response(
          JSON.stringify({ success: true, message: analysisMessage, type: "analyze-image" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

      case "generate-image":
        // Generate an illustration
        const genResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-image",
            messages: [
              {
                role: "user",
                content: message || "Generate a beautiful romantic illustration with warm colors, showing a couple silhouette at sunset. Modern flat illustration style with vibrant gradients."
              }
            ],
            modalities: ["image", "text"]
          }),
        });

        if (!genResponse.ok) {
          const errorText = await genResponse.text();
          console.error("Image generation error:", errorText);
          throw new Error("Failed to generate image");
        }

        const genData = await genResponse.json();
        const generatedImage = genData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        const genText = genData.choices?.[0]?.message?.content || "Here's your illustration!";

        return new Response(
          JSON.stringify({
            success: true,
            imageUrl: generatedImage,
            message: genText,
            type: "generate-image"
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

      case "style-image":
        const stylePrompts: Record<string, string> = {
          "anime": "Transform this photo into a beautiful anime style portrait, Studio Ghibli inspired, with big expressive eyes and soft shading",
          "ghibli": "Transform into a Studio Ghibli movie character, hand-drawn animation style, warm colors, dreamy atmosphere",
          "lego": "Transform into a Lego minifigure version, blocky plastic texture, official Lego style portrait",
          "simpsons": "Transform into The Simpsons cartoon character style, yellow skin, overbite, Matt Groening style",
          "pixar": "Transform into a Pixar 3D animated movie character, big eyes, smooth skin, Disney Pixar style",
          "cartoon": "Transform into a modern cartoon style, bold outlines, vibrant colors, fun exaggerated features",
          "oil-painting": "Transform into a classical oil painting portrait, Renaissance style, dramatic lighting"
        };

        const imageResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-image",
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: stylePrompts[style || "anime"] },
                  { type: "image_url", image_url: { url: imageUrl } }
                ]
              }
            ],
            modalities: ["image", "text"]
          }),
        });

        if (!imageResponse.ok) {
          const errorText = await imageResponse.text();
          console.error("Image generation error:", errorText);
          throw new Error("Failed to generate styled image");
        }

        const imageData = await imageResponse.json();
        const styledImage = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        return new Response(
          JSON.stringify({
            success: true,
            imageUrl: styledImage,
            style: style,
            message: `Your ${style} style is ready!`
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

      default:
        throw new Error("Unknown request type");
    }

    // Build messages for chat
    const chatMessages = [
      { role: "system", content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: userContent }
    ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: chatMessages,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later!" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please top up your workspace!" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error("AI request failed");
    }

    const data = await response.json();
    const assistantMessage = data.choices?.[0]?.message?.content || "I couldn't respond right now. Please try again!";

    return new Response(
      JSON.stringify({
        success: true,
        message: assistantMessage,
        type: type
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("AI Assistant error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Something went wrong. Please try again!",
        success: false
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
