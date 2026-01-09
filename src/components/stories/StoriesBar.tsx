import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StoryRing } from "./StoryRing";
import { StoryViewer } from "./StoryViewer";
import { CreateStoryModal } from "./CreateStoryModal";
import { useStories } from "@/hooks/useStories";
import { useAuth } from "@/hooks/useAuth";
import { useUserPhotos } from "@/hooks/useProfile";

export function StoriesBar() {
  const { user } = useAuth();
  const { data: storyUsers, isLoading } = useStories();
  const { data: photos } = useUserPhotos();
  const [viewerData, setViewerData] = useState<{ users: typeof storyUsers; index: number } | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  if (isLoading || !storyUsers) {
    return (
      <div className="scroll-horizontal py-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 min-w-[72px]">
            <div className="w-16 h-16 rounded-full bg-muted animate-pulse" />
            <div className="w-12 h-3 bg-muted rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  const currentUserStory = storyUsers.find((u) => u.user_id === user?.id);
  const otherStories = storyUsers.filter((u) => u.user_id !== user?.id);

  const handleStoryClick = (userId: string) => {
    const index = storyUsers.findIndex((u) => u.user_id === userId);
    if (index !== -1) {
      setViewerData({ users: storyUsers, index });
    }
  };

  return (
    <>
      <div className="scroll-horizontal py-2">
        {/* Current user's story or add story button */}
        <StoryRing
          photoUrl={photos?.[0]?.photo_url || null}
          name="Your Story"
          hasStory={!!currentUserStory}
          hasUnviewed={false}
          isOwnStory
          onClick={() => {
            if (currentUserStory) {
              handleStoryClick(user!.id);
            } else {
              setShowCreate(true);
            }
          }}
        />

        {/* Other users' stories */}
        {otherStories.map((storyUser) => (
          <StoryRing
            key={storyUser.user_id}
            photoUrl={storyUser.photo_url}
            name={storyUser.display_name}
            hasStory={true}
            hasUnviewed={storyUser.hasUnviewed}
            onClick={() => handleStoryClick(storyUser.user_id)}
          />
        ))}
      </div>

      {/* Story Viewer */}
      <AnimatePresence>
        {viewerData && (
          <StoryViewer
            users={viewerData.users}
            initialUserIndex={viewerData.index}
            onClose={() => setViewerData(null)}
          />
        )}
      </AnimatePresence>

      {/* Create Story Modal */}
      <AnimatePresence>
        {showCreate && <CreateStoryModal onClose={() => setShowCreate(false)} />}
      </AnimatePresence>
    </>
  );
}
