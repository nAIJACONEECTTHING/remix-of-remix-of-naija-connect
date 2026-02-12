import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export const useVoiceNoteUpload = () => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);

  const uploadVoiceNote = async (audioBlob: Blob, matchId?: string): Promise<string | null> => {
    if (!user) {
      console.error("Not authenticated");
      return null;
    }

    setIsUploading(true);

    try {
      // File path MUST start with user.id/ to match storage RLS policy
      // Policy: (auth.uid())::text = (storage.foldername(name))[1]
      const fileName = `voice-${Date.now()}-${Math.random().toString(36).substring(7)}.webm`;
      const filePath = `${user.id}/voice-notes-${matchId || "general"}-${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("user-photos")
        .upload(filePath, audioBlob, { 
          contentType: audioBlob.type || 'audio/webm',
          upsert: false 
        });

      if (uploadError) {
        console.error("Voice upload error:", uploadError);
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from("user-photos")
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (error) {
      console.error("Voice note upload error:", error);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadVoiceNote,
    isUploading,
  };
};
