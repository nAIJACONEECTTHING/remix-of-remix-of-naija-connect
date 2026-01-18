// Demo profiles that cycle endlessly for testing
// Uses Unsplash photos for realistic avatars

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
}

// Generate random age between min and max
const randomAge = (min: number, max: number) => {
  const age = Math.floor(Math.random() * (max - min + 1)) + min;
  const date = new Date();
  date.setFullYear(date.getFullYear() - age);
  date.setMonth(Math.floor(Math.random() * 12));
  date.setDate(Math.floor(Math.random() * 28) + 1);
  return date.toISOString().split("T")[0];
};

// Random distance
const randomDistance = () => Math.floor(Math.random() * 50) + 1;

// Interest pool
const interestPool: DemoInterest[] = [
  { id: "1", name: "Photography", icon: "📷" },
  { id: "2", name: "Travel", icon: "✈️" },
  { id: "3", name: "Cooking", icon: "👨‍🍳" },
  { id: "4", name: "Fitness", icon: "💪" },
  { id: "5", name: "Music", icon: "🎵" },
  { id: "6", name: "Movies", icon: "🎬" },
  { id: "7", name: "Reading", icon: "📚" },
  { id: "8", name: "Gaming", icon: "🎮" },
  { id: "9", name: "Art", icon: "🎨" },
  { id: "10", name: "Yoga", icon: "🧘" },
  { id: "11", name: "Hiking", icon: "🥾" },
  { id: "12", name: "Coffee", icon: "☕" },
  { id: "13", name: "Dogs", icon: "🐕" },
  { id: "14", name: "Cats", icon: "🐱" },
  { id: "15", name: "Wine", icon: "🍷" },
  { id: "16", name: "Dancing", icon: "💃" },
  { id: "17", name: "Surfing", icon: "🏄" },
  { id: "18", name: "Climbing", icon: "🧗" },
  { id: "19", name: "Camping", icon: "⛺" },
  { id: "20", name: "Foodie", icon: "🍕" },
  { id: "21", name: "Fashion", icon: "👗" },
  { id: "22", name: "Tech", icon: "💻" },
  { id: "23", name: "Cycling", icon: "🚴" },
  { id: "24", name: "Running", icon: "🏃" },
  { id: "25", name: "Meditation", icon: "🧠" },
];

// Get random interests
const getRandomInterests = (count: number = 4): DemoInterest[] => {
  const shuffled = [...interestPool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Female profiles with realistic Unsplash photos
const femaleProfiles: Omit<DemoProfile, "interests" | "distance_km">[] = [
  {
    id: "demo-f1",
    user_id: "demo-f1",
    display_name: "Sophie",
    date_of_birth: randomAge(22, 28),
    gender: "female",
    bio: "Adventure seeker | Coffee addict ☕ | Let's explore the city together!",
    occupation: "Marketing Manager",
    education: "UCLA",
    location_city: "Los Angeles",
    height_cm: 165,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f1-1", photo_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600", is_primary: true },
      { id: "f1-2", photo_url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600", is_primary: false },
      { id: "f1-3", photo_url: "https://images.unsplash.com/photo-1488716820095-cbe80883c496?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f2",
    user_id: "demo-f2",
    display_name: "Emma",
    date_of_birth: randomAge(24, 30),
    gender: "female",
    bio: "Yoga enthusiast 🧘‍♀️ | Dog mom | Looking for someone to binge-watch shows with",
    occupation: "Product Designer",
    education: "Stanford",
    location_city: "San Francisco",
    height_cm: 170,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f2-1", photo_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600", is_primary: true },
      { id: "f2-2", photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f3",
    user_id: "demo-f3",
    display_name: "Olivia",
    date_of_birth: randomAge(21, 26),
    gender: "female",
    bio: "Music lover 🎶 | Weekend hiker | Sushi fanatic 🍣",
    occupation: "Software Engineer",
    education: "MIT",
    location_city: "Boston",
    height_cm: 163,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f3-1", photo_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600", is_primary: true },
      { id: "f3-2", photo_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600", is_primary: false },
      { id: "f3-3", photo_url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f4",
    user_id: "demo-f4",
    display_name: "Ava",
    date_of_birth: randomAge(23, 29),
    gender: "female",
    bio: "Aspiring chef 👩‍🍳 | Travel junkie | Looking for my plus one",
    occupation: "Chef",
    education: "Le Cordon Bleu",
    location_city: "New York",
    height_cm: 168,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f4-1", photo_url: "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=600", is_primary: true },
      { id: "f4-2", photo_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f5",
    user_id: "demo-f5",
    display_name: "Isabella",
    date_of_birth: randomAge(25, 31),
    gender: "female",
    bio: "Art lover 🎨 | Wine enthusiast | Looking for genuine connections",
    occupation: "Art Director",
    education: "Parsons",
    location_city: "Brooklyn",
    height_cm: 172,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f5-1", photo_url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600", is_primary: true },
      { id: "f5-2", photo_url: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f6",
    user_id: "demo-f6",
    display_name: "Mia",
    date_of_birth: randomAge(22, 27),
    gender: "female",
    bio: "Sunset chaser 🌅 | Beach lover | Spontaneous adventures only",
    occupation: "Photographer",
    education: "RISD",
    location_city: "Miami",
    height_cm: 166,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f6-1", photo_url: "https://images.unsplash.com/photo-1524638431109-93d95c968f03?w=600", is_primary: true },
      { id: "f6-2", photo_url: "https://images.unsplash.com/photo-1499952127939-9bbf5af6c51c?w=600", is_primary: false },
      { id: "f6-3", photo_url: "https://images.unsplash.com/photo-1504439904031-93ded9f93e4e?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f7",
    user_id: "demo-f7",
    display_name: "Charlotte",
    date_of_birth: randomAge(26, 32),
    gender: "female",
    bio: "Bookworm 📖 | Cat mom | Looking for meaningful conversations",
    occupation: "Therapist",
    education: "Columbia",
    location_city: "Chicago",
    height_cm: 164,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f7-1", photo_url: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=600", is_primary: true },
      { id: "f7-2", photo_url: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f8",
    user_id: "demo-f8",
    display_name: "Luna",
    date_of_birth: randomAge(23, 28),
    gender: "female",
    bio: "Dance like nobody's watching 💃 | Foodie | Let's get tacos",
    occupation: "Dance Instructor",
    education: "Juilliard",
    location_city: "Austin",
    height_cm: 169,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f8-1", photo_url: "https://images.unsplash.com/photo-1485875437342-9b39470b3d95?w=600", is_primary: true },
      { id: "f8-2", photo_url: "https://images.unsplash.com/photo-1491349174775-aaafddd81942?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f9",
    user_id: "demo-f9",
    display_name: "Aria",
    date_of_birth: randomAge(24, 29),
    gender: "female",
    bio: "Tech girl 👩‍💻 | Board game nights | Looking for my player 2",
    occupation: "Data Scientist",
    education: "Berkeley",
    location_city: "Seattle",
    height_cm: 167,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f9-1", photo_url: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600", is_primary: true },
      { id: "f9-2", photo_url: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f10",
    user_id: "demo-f10",
    display_name: "Zoe",
    date_of_birth: randomAge(21, 26),
    gender: "female",
    bio: "Fitness freak 🏋️‍♀️ | Smoothie queen | Early bird gets the gains",
    occupation: "Personal Trainer",
    education: "USC",
    location_city: "San Diego",
    height_cm: 173,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f10-1", photo_url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600", is_primary: true },
      { id: "f10-2", photo_url: "https://images.unsplash.com/photo-1496440737103-cd596325d314?w=600", is_primary: false },
    ],
  },
];

// Male profiles with realistic Unsplash photos
const maleProfiles: Omit<DemoProfile, "interests" | "distance_km">[] = [
  {
    id: "demo-m1",
    user_id: "demo-m1",
    display_name: "Jake",
    date_of_birth: randomAge(24, 30),
    gender: "male",
    bio: "Adventure awaits 🏔️ | Coffee snob | Looking for my co-pilot",
    occupation: "Software Developer",
    education: "Carnegie Mellon",
    location_city: "Denver",
    height_cm: 183,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m1-1", photo_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600", is_primary: true },
      { id: "m1-2", photo_url: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m2",
    user_id: "demo-m2",
    display_name: "Marcus",
    date_of_birth: randomAge(26, 32),
    gender: "male",
    bio: "Architect by day, guitarist by night 🎸 | Dog dad",
    occupation: "Architect",
    education: "Yale",
    location_city: "Portland",
    height_cm: 188,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m2-1", photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600", is_primary: true },
      { id: "m2-2", photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m3",
    user_id: "demo-m3",
    display_name: "Ethan",
    date_of_birth: randomAge(23, 28),
    gender: "male",
    bio: "Gym rat 💪 | Pizza lover (ironic, I know) | Let's grab a drink",
    occupation: "Financial Analyst",
    education: "Wharton",
    location_city: "Philadelphia",
    height_cm: 180,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m3-1", photo_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600", is_primary: true },
      { id: "m3-2", photo_url: "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m4",
    user_id: "demo-m4",
    display_name: "Noah",
    date_of_birth: randomAge(25, 31),
    gender: "male",
    bio: "Surfer dude 🏄 | Taco enthusiast | Looking for beach vibes",
    occupation: "Marine Biologist",
    education: "UCSD",
    location_city: "Santa Barbara",
    height_cm: 185,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m4-1", photo_url: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=600", is_primary: true },
      { id: "m4-2", photo_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m5",
    user_id: "demo-m5",
    display_name: "Liam",
    date_of_birth: randomAge(22, 27),
    gender: "male",
    bio: "Startup founder 🚀 | Podcast addict | Always curious",
    occupation: "Entrepreneur",
    education: "Harvard Business",
    location_city: "San Francisco",
    height_cm: 178,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m5-1", photo_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600", is_primary: true },
      { id: "m5-2", photo_url: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m6",
    user_id: "demo-m6",
    display_name: "Oliver",
    date_of_birth: randomAge(27, 33),
    gender: "male",
    bio: "Chef turned foodie 👨‍🍳 | Wine collector | Let's find the best restaurant",
    occupation: "Executive Chef",
    education: "Culinary Institute",
    location_city: "New Orleans",
    height_cm: 182,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m6-1", photo_url: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=600", is_primary: true },
      { id: "m6-2", photo_url: "https://images.unsplash.com/photo-1557862921-37829c790f19?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m7",
    user_id: "demo-m7",
    display_name: "Sebastian",
    date_of_birth: randomAge(24, 29),
    gender: "male",
    bio: "Photographer 📸 | Mountain person | Capturing moments",
    occupation: "Photographer",
    education: "Art Institute",
    location_city: "Boulder",
    height_cm: 186,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m7-1", photo_url: "https://images.unsplash.com/photo-1548372290-8d01b6c8e78c?w=600", is_primary: true },
      { id: "m7-2", photo_url: "https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m8",
    user_id: "demo-m8",
    display_name: "Alex",
    date_of_birth: randomAge(23, 28),
    gender: "male",
    bio: "Music producer 🎹 | Night owl | Looking for someone to vibe with",
    occupation: "Music Producer",
    education: "Berklee",
    location_city: "Nashville",
    height_cm: 179,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m8-1", photo_url: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=600", is_primary: true },
      { id: "m8-2", photo_url: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m9",
    user_id: "demo-m9",
    display_name: "Daniel",
    date_of_birth: randomAge(26, 32),
    gender: "male",
    bio: "Doctor who doesn't take himself too seriously 🩺 | Film buff",
    occupation: "Physician",
    education: "Johns Hopkins",
    location_city: "Baltimore",
    height_cm: 184,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m9-1", photo_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600", is_primary: true },
      { id: "m9-2", photo_url: "https://images.unsplash.com/photo-1542178243-bc20204b769f?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m10",
    user_id: "demo-m10",
    display_name: "Ryan",
    date_of_birth: randomAge(25, 30),
    gender: "male",
    bio: "Pilot ✈️ | World traveler | Looking for my copilot",
    occupation: "Commercial Pilot",
    education: "Air Force Academy",
    location_city: "Atlanta",
    height_cm: 181,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m10-1", photo_url: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=600", is_primary: true },
      { id: "m10-2", photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600", is_primary: false },
    ],
  },
];

// Generate full demo profiles with interests and distance
export const generateDemoProfiles = (): DemoProfile[] => {
  const allProfiles = [...femaleProfiles, ...maleProfiles];
  
  return allProfiles.map(profile => ({
    ...profile,
    interests: getRandomInterests(Math.floor(Math.random() * 3) + 3),
    distance_km: randomDistance(),
  }));
};

// Shuffle array using Fisher-Yates
const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Get a fresh shuffled batch of demo profiles
export const getShuffledDemoProfiles = (): DemoProfile[] => {
  return shuffleArray(generateDemoProfiles());
};

// Demo messages for testing chat
export const demoMessages = [
  "Hey! How's your day going? 😊",
  "I love your photos! Where was that taken?",
  "What brings you to this app?",
  "I noticed we both love hiking! Any favorite trails?",
  "You seem really interesting. What do you do for fun?",
  "That's such a cute dog in your profile! What's their name?",
  "I'm actually from there too! Small world",
  "We should totally grab coffee sometime ☕",
  "What's your favorite restaurant in the city?",
  "Are you more of a morning person or night owl?",
];

// Demo conversations for testing
export interface DemoConversation {
  matchId: string;
  profile: DemoProfile;
  messages: { content: string; isMe: boolean; timestamp: Date }[];
  lastActive: Date;
}

export const generateDemoConversations = (count: number = 8): DemoConversation[] => {
  const profiles = getShuffledDemoProfiles().slice(0, count);
  
  return profiles.map((profile, index) => {
    const messageCount = Math.floor(Math.random() * 6) + 1;
    const messages = [];
    const baseTime = new Date();
    baseTime.setMinutes(baseTime.getMinutes() - Math.floor(Math.random() * 60 * 24));
    
    for (let i = 0; i < messageCount; i++) {
      const isMe = Math.random() > 0.5;
      const msgTime = new Date(baseTime);
      msgTime.setMinutes(msgTime.getMinutes() + i * 5);
      
      messages.push({
        content: demoMessages[Math.floor(Math.random() * demoMessages.length)],
        isMe,
        timestamp: msgTime,
      });
    }
    
    return {
      matchId: `demo-match-${index}`,
      profile,
      messages,
      lastActive: new Date(Date.now() - Math.floor(Math.random() * 60 * 60 * 1000)),
    };
  });
};
