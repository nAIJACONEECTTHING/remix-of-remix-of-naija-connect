import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface UserProfile {
  display_name: string;
  bio?: string;
  occupation?: string;
  interests?: string[];
  looking_for?: string[];
}

interface IcebreakerResult {
  icebreakers: string[];
  tone: string;
  generated_for: string;
}

interface ProfileFeedback {
  score: number;
  summary: string;
  suggestions: string[];
  bio_suggestions: string[] | null;
  photo_tips: string[];
  strengths: string[];
}

interface ConversationMessage {
  role: "user" | "match";
  content: string;
}

interface ConversationHelp {
  suggestions: string[];
  tip: string;
  conversation_health: "good" | "needs-attention" | "stalled";
}

export function useAIIcebreakers() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const generateIcebreakers = async (
    myProfile: UserProfile,
    theirProfile: UserProfile,
    tone: "funny" | "flirty" | "casual" | "intellectual" | "bold" = "casual"
  ): Promise<IcebreakerResult | null> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-icebreaker", {
        body: { myProfile, theirProfile, tone, count: 3 },
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      return data as IcebreakerResult;
    } catch (error: any) {
      console.error("Icebreaker generation failed:", error);
      toast({
        title: "AI Assistant",
        description: "Couldn't generate icebreakers. Try again!",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { generateIcebreakers, isLoading };
}

export function useAIProfileFeedback() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const getProfileFeedback = async (profileData: {
    display_name: string;
    bio?: string;
    occupation?: string;
    education?: string;
    interests?: string[];
    photos_count: number;
    has_verified_photo: boolean;
  }): Promise<ProfileFeedback | null> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-profile-feedback", {
        body: profileData,
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      return data as ProfileFeedback;
    } catch (error: any) {
      console.error("Profile feedback failed:", error);
      toast({
        title: "AI Feedback",
        description: "Couldn't analyze your profile. Try again later!",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { getProfileFeedback, isLoading };
}

export function useAIConversationHelp() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const getConversationHelp = async (
    messages: ConversationMessage[],
    matchProfile: {
      display_name: string;
      bio?: string;
      interests?: string[];
      occupation?: string;
    },
    myProfile: {
      display_name: string;
      interests?: string[];
    },
    helpType: "continue" | "revive" | "ask-out" | "flirt" = "continue"
  ): Promise<ConversationHelp | null> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-conversation-help", {
        body: { messages, matchProfile, myProfile, helpType },
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      return data as ConversationHelp;
    } catch (error: any) {
      console.error("Conversation help failed:", error);
      toast({
        title: "AI Assistant",
        description: "Couldn't get suggestions. Try again!",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { getConversationHelp, isLoading };
}
