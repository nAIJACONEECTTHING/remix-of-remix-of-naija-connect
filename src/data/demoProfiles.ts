// Demo profiles removed - app uses real data from Supabase only

export interface DemoPhoto {
  id: string;
  photo_url: string;
  is_primary: boolean;
}

export interface DemoInterest {
  id: string;
  name: string;
  icon: string | null;
}

export interface DemoProfile {
  id: string;
  user_id: string;
  display_name: string;
  date_of_birth: string;
  gender: "male" | "female" | "non_binary" | "other";
  bio: string | null;
  occupation: string | null;
  education: string | null;
  location_city: string | null;
  height_cm: number | null;
  is_verified: boolean;
  is_active: boolean;
  photos: DemoPhoto[];
  interests: DemoInterest[];
  distance_km?: number;
  looking_for?: string[];
  last_active?: string;
}

export interface DemoConversation {
  id: string;
  name: string;
  photo: string;
  lastMessage: string;
  time: string;
  unread: number;
  isOnline: boolean;
}

// Return empty arrays - no demo data
export const getShuffledDemoProfiles = (): DemoProfile[] => [];
export const generateDemoConversations = (_count: number): DemoConversation[] => [];
