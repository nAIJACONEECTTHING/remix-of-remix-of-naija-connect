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
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a dating profile expert. Analyze the given profile and provide specific, actionable feedback to improve their dating success.

Your feedback should include:
1. A profile score (0-100)
2. 3-5 specific improvement suggestions
3. Bio suggestions if the current bio is weak or missing
4. Photo recommendations based on count and verification status

Be encouraging but honest. Focus on what they can improve, not what's wrong.

Format your response as JSON:
{
  "score": number,
  "summary": "brief overall assessment",
  "suggestions": ["suggestion1", "suggestion2", ...],
  "bio_suggestions": ["alternative bio 1", "alternative bio 2"] or null if bio is good,
  "photo_tips": ["tip1", "tip2"],
  "strengths": ["strength1", "strength2"]
}`;

    const userPrompt = `Analyze this dating profile:

Name: ${profileData.display_name}
Bio: ${profileData.bio || "No bio provided"}
Occupation: ${profileData.occupation || "Not specified"}
Education: ${profileData.education || "Not specified"}
Interests: ${profileData.interests?.join(", ") || "None selected"}
Number of photos: ${profileData.photos_count}
Has verified photo: ${profileData.has_verified_photo ? "Yes" : "No"}

Provide detailed feedback to help them get more matches.`;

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
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";
    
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
      feedback = {
        score: 50,
        summary: "Unable to analyze profile at this time.",
        suggestions: ["Add more photos", "Write a compelling bio", "Select your interests"],
        bio_suggestions: null,
        photo_tips: ["Add at least 3 photos showing different aspects of your life"],
        strengths: [],
      };
    }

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
