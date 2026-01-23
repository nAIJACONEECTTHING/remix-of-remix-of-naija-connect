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
            temperature: 0.7,
            maxOutputTokens: 2048,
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
        max_tokens: 2048,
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

    feedback.provider = provider;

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
