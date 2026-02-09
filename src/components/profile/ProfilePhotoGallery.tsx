import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useImageUpload } from "@/hooks/useImageUpload";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { UserPhoto } from "@/hooks/useProfile";

interface ProfilePhotoGalleryProps {
  photos: UserPhoto[];
}

export function ProfilePhotoGallery({ photos }: ProfilePhotoGalleryProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { uploadImage, isUploading } = useImageUpload();
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      const url = await uploadImage(file, "photos");
      if (url) {
        const { error } = await supabase
          .from("user_photos")
          .insert({
            user_id: user.id,
            photo_url: url,
            is_primary: photos.length === 0,
            display_order: photos.length,
          });

        if (error) throw error;
        
        queryClient.invalidateQueries({ queryKey: ["userPhotos"] });
        toast.success("Photo uploaded successfully!");
      }
    } catch (err) {
      toast.error("Failed to upload photo");
    }
  };

  const handleDelete = async (photoId: string) => {
    if (!user) return;
    setDeletingId(photoId);

    try {
      const { error } = await supabase
        .from("user_photos")
        .delete()
        .eq("id", photoId)
        .eq("user_id", user.id);

      if (error) throw error;

      queryClient.invalidateQueries({ queryKey: ["userPhotos"] });
      toast.success("Photo deleted");
      setSelectedPhoto(null);
    } catch (err) {
      toast.error("Failed to delete photo");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetPrimary = async (photoId: string) => {
    if (!user) return;

    try {
      // First, unset all primary photos
      await supabase
        .from("user_photos")
        .update({ is_primary: false } as any)
        .eq("user_id", user.id);

      // Then set the selected one as primary
      await supabase
        .from("user_photos")
        .update({ is_primary: true } as any)
        .eq("id", photoId);

      queryClient.invalidateQueries({ queryKey: ["userPhotos"] });
      toast.success("Profile photo updated!");
      setSelectedPhoto(null);
    } catch (err) {
      toast.error("Failed to update profile photo");
    }
  };

  const maxPhotos = 6;
  const emptySlots = maxPhotos - photos.length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">My Photos</h3>
        <span className="text-xs text-muted-foreground">{photos.length}/{maxPhotos}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <motion.button
            key={photo.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedPhoto(photo.id)}
            className="relative aspect-[3/4] rounded-xl overflow-hidden group"
          >
            <img
              src={photo.photo_url}
              alt={`Photo ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {photo.is_primary && (
              <div className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-medium">
                Main
              </div>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          </motion.button>
        ))}

        {/* Empty upload slots */}
        {Array.from({ length: Math.min(emptySlots, 3) }).map((_, index) => (
          <label
            key={`empty-${index}`}
            className="relative aspect-[3/4] rounded-xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
              disabled={isUploading}
            />
            {isUploading && index === 0 ? (
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
            ) : (
              <Plus className="h-6 w-6 text-muted-foreground" />
            )}
          </label>
        ))}
      </div>

      {/* Photo action modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-2xl p-4 w-full max-w-sm space-y-4"
            >
              <div className="aspect-[3/4] rounded-xl overflow-hidden">
                <img
                  src={photos.find(p => p.id === selectedPhoto)?.photo_url}
                  alt="Selected photo"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                {!photos.find(p => p.id === selectedPhoto)?.is_primary && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleSetPrimary(selectedPhoto)}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Set as Profile Photo
                  </Button>
                )}
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => handleDelete(selectedPhoto)}
                  disabled={deletingId === selectedPhoto}
                >
                  {deletingId === selectedPhoto ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <X className="h-4 w-4 mr-2" />
                  )}
                  Delete Photo
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
