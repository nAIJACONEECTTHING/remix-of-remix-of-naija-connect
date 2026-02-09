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
      // Generate unique file name
      const fileName = `voice-${Date.now()}-${Math.random().toString(36).substring(7)}.webm`;
      const folderPath = matchId ? `voice-notes/${user.id}/${matchId}` : `voice-notes/${user.id}`;
      const filePath = `${folderPath}/${fileName}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("user-photos") // Reuse existing bucket
        .upload(filePath, audioBlob, { 
          contentType: 'audio/webm',
          upsert: false 
        });

      if (uploadError) throw uploadError;

      // Get public URL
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
