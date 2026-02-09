import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProfileData {
  display_name: string;
  bio?: string;
  occupation?: string;
  education?: string;
  interests?: string[];
  photos_count: number;
  has_verified_photo: boolean;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const profileData: ProfileData = await req.json();

    const prompt = `You are a dating profile expert. Analyze this dating profile and provide specific, actionable feedback to improve their dating success.

PROFILE TO ANALYZE:
- Name: ${profileData.display_name}
- Bio: ${profileData.bio || "No bio provided"}
- Occupation: ${profileData.occupation || "Not specified"}
- Education: ${profileData.education || "Not specified"}
- Interests: ${profileData.interests?.join(", ") || "None selected"}
- Number of photos: ${profileData.photos_count}
- Has verified photo: ${profileData.has_verified_photo ? "Yes" : "No"}

Your feedback should include:
1. A profile score (0-100)
2. 3-5 specific improvement suggestions
3. Bio suggestions if the current bio is weak or missing
4. Photo recommendations based on count and verification status
5. Key strengths of the profile

Be encouraging but honest. Focus on what they can improve, not what's wrong.

Return ONLY valid JSON in this exact format:
{
  "score": number,
  "summary": "brief overall assessment (1-2 sentences)",
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "bio_suggestions": ["alternative bio 1", "alternative bio 2"] or null if bio is good,
  "photo_tips": ["tip1", "tip2"],
  "strengths": ["strength1", "strength2"]
}`;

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
          { role: "system", content: "You are a dating profile expert. Return only valid JSON." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Lovable AI error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later.", score: 0 }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add more credits.", score: 0 }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error("AI provider error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Parse the JSON response
    let feedback;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        feedback = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse feedback:", parseError);
      // Fallback response
      feedback = {
        score: 50,
        summary: "Your profile has potential! Here are some ways to make it even better.",
        suggestions: [
          "Add more photos showing different aspects of your life",
          "Write a bio that shows your personality",
          "Select interests that truly represent you",
        ],
        bio_suggestions: profileData.bio ? null : [
          "I'm someone who loves good conversations, spontaneous adventures, and trying new restaurants. Looking for someone to share experiences with!",
          "Life's too short for boring dates. Let's grab coffee and see where the conversation takes us!",
        ],
        photo_tips: [
          profileData.photos_count < 3 ? "Add at least 3-4 photos for better engagement" : "Great photo count!",
          !profileData.has_verified_photo ? "Verify your main photo to boost trust" : "Verified photo is a great trust signal!",
        ],
        strengths: [],
      };
    }

    feedback.provider = "lovable-ai";

    return new Response(
      JSON.stringify(feedback),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Profile feedback error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to analyze profile",
        score: 0,
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
