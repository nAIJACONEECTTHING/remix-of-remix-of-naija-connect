// Demo profiles that cycle endlessly for testing
// Uses Unsplash photos for realistic avatars - 50+ profiles for comprehensive testing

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

// Generate random age between min and max (always 18+)
const randomAge = (min: number, max: number) => {
  const safeMin = Math.max(min, 18);
  const age = Math.floor(Math.random() * (max - safeMin + 1)) + safeMin;
  const date = new Date();
  date.setFullYear(date.getFullYear() - age);
  date.setMonth(Math.floor(Math.random() * 12));
  date.setDate(Math.floor(Math.random() * 28) + 1);
  return date.toISOString().split("T")[0];
};

// Random distance
const randomDistance = () => Math.floor(Math.random() * 50) + 1;

// Random last active time
const randomLastActive = () => {
  const options = ["Just now", "1m ago", "5m ago", "15m ago", "1h ago", "2h ago", "Today", "Yesterday"];
  return options[Math.floor(Math.random() * options.length)];
};

// Interest pool - expanded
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
  { id: "26", name: "Concerts", icon: "🎤" },
  { id: "27", name: "Brunch", icon: "🥞" },
  { id: "28", name: "Beach", icon: "🏖️" },
  { id: "29", name: "Skiing", icon: "⛷️" },
  { id: "30", name: "Tattoos", icon: "🎭" },
  { id: "31", name: "Astrology", icon: "♈" },
  { id: "32", name: "Gardening", icon: "🌱" },
  { id: "33", name: "Podcasts", icon: "🎧" },
  { id: "34", name: "Volunteering", icon: "🤝" },
  { id: "35", name: "DIY", icon: "🔧" },
];

// Looking for options
const lookingForOptions = ["Relationship", "Something Casual", "Not Sure Yet", "New Friends", "Hookup"];

// Get random interests
const getRandomInterests = (count: number = 4): DemoInterest[] => {
  const shuffled = [...interestPool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Get random looking for
const getRandomLookingFor = (): string[] => {
  const count = Math.floor(Math.random() * 2) + 1;
  const shuffled = [...lookingForOptions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Female profiles with realistic Unsplash photos - 25 profiles
const femaleProfiles: Omit<DemoProfile, "interests" | "distance_km" | "looking_for" | "last_active">[] = [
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
  // Additional female profiles for 50+ total
  {
    id: "demo-f11",
    user_id: "demo-f11",
    display_name: "Harper",
    date_of_birth: randomAge(23, 28),
    gender: "female",
    bio: "Nurse by day, wine lover by night 🍷 | Looking for spontaneity",
    occupation: "Registered Nurse",
    education: "Duke",
    location_city: "Raleigh",
    height_cm: 165,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f11-1", photo_url: "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=600", is_primary: true },
      { id: "f11-2", photo_url: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f12",
    user_id: "demo-f12",
    display_name: "Lily",
    date_of_birth: randomAge(22, 27),
    gender: "female",
    bio: "Entrepreneur 💼 | Weekend chef | Let's create memories",
    occupation: "Startup Founder",
    education: "Northwestern",
    location_city: "Chicago",
    height_cm: 162,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f12-1", photo_url: "https://images.unsplash.com/photo-1504703395950-b89145a5425b?w=600", is_primary: true },
      { id: "f12-2", photo_url: "https://images.unsplash.com/photo-1519742866993-66d3cfef4bbd?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f13",
    user_id: "demo-f13",
    display_name: "Grace",
    date_of_birth: randomAge(25, 30),
    gender: "female",
    bio: "Lawyer with a soft side ⚖️ | Jazz enthusiast | Looking for depth",
    occupation: "Attorney",
    education: "Harvard Law",
    location_city: "Boston",
    height_cm: 171,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f13-1", photo_url: "https://images.unsplash.com/photo-1514315384763-ba401779410f?w=600", is_primary: true },
      { id: "f13-2", photo_url: "https://images.unsplash.com/photo-1517365830460-955ce3ccd263?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f14",
    user_id: "demo-f14",
    display_name: "Chloe",
    date_of_birth: randomAge(21, 25),
    gender: "female",
    bio: "College senior 📚 | Festival hopper | Down for anything fun",
    occupation: "Student",
    education: "NYU",
    location_city: "New York",
    height_cm: 164,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f14-1", photo_url: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=600", is_primary: true },
      { id: "f14-2", photo_url: "https://images.unsplash.com/photo-1517365830460-955ce3ccd263?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f15",
    user_id: "demo-f15",
    display_name: "Ella",
    date_of_birth: randomAge(24, 29),
    gender: "female",
    bio: "Interior designer with good taste 🏡 | Coffee dates preferred",
    occupation: "Interior Designer",
    education: "Savannah College",
    location_city: "Savannah",
    height_cm: 168,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f15-1", photo_url: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=600", is_primary: true },
      { id: "f15-2", photo_url: "https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f16",
    user_id: "demo-f16",
    display_name: "Scarlett",
    date_of_birth: randomAge(26, 31),
    gender: "female",
    bio: "Flight attendant ✈️ | World traveler | Home is wherever I land",
    occupation: "Flight Attendant",
    education: "University of Miami",
    location_city: "Miami",
    height_cm: 174,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f16-1", photo_url: "https://images.unsplash.com/photo-1464863979621-258859e62245?w=600", is_primary: true },
      { id: "f16-2", photo_url: "https://images.unsplash.com/photo-1523264939339-c89f9dadde2e?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f17",
    user_id: "demo-f17",
    display_name: "Victoria",
    date_of_birth: randomAge(27, 33),
    gender: "female",
    bio: "Doctor with a sense of humor 🩺 | Weekends = hiking | Looking for real",
    occupation: "Physician",
    education: "Johns Hopkins",
    location_city: "Baltimore",
    height_cm: 166,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f17-1", photo_url: "https://images.unsplash.com/photo-1542596768-5d1d21f1cf98?w=600", is_primary: true },
      { id: "f17-2", photo_url: "https://images.unsplash.com/photo-1481214110143-ed630356e1bb?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f18",
    user_id: "demo-f18",
    display_name: "Penelope",
    date_of_birth: randomAge(22, 27),
    gender: "female",
    bio: "Social media guru 📱 | Brunch enthusiast | Making memories",
    occupation: "Social Media Manager",
    education: "USC",
    location_city: "Los Angeles",
    height_cm: 163,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f18-1", photo_url: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=600", is_primary: true },
      { id: "f18-2", photo_url: "https://images.unsplash.com/photo-1529940340007-8ef64abc360a?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f19",
    user_id: "demo-f19",
    display_name: "Riley",
    date_of_birth: randomAge(23, 28),
    gender: "female",
    bio: "Veterinarian 🐕 | Animal lover | Looking for my human bestie",
    occupation: "Veterinarian",
    education: "Cornell",
    location_city: "Ithaca",
    height_cm: 165,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f19-1", photo_url: "https://images.unsplash.com/photo-1533973860717-d49dfd14cf64?w=600", is_primary: true },
      { id: "f19-2", photo_url: "https://images.unsplash.com/photo-1523264939339-c89f9dadde2e?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f20",
    user_id: "demo-f20",
    display_name: "Layla",
    date_of_birth: randomAge(24, 29),
    gender: "female",
    bio: "DJ by night 🎧 | Coffee addict by day | Let's vibe",
    occupation: "DJ / Producer",
    education: "Berklee",
    location_city: "Boston",
    height_cm: 168,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f20-1", photo_url: "https://images.unsplash.com/photo-1520466809213-7b9a56adcd45?w=600", is_primary: true },
      { id: "f20-2", photo_url: "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f21",
    user_id: "demo-f21",
    display_name: "Nora",
    date_of_birth: randomAge(25, 30),
    gender: "female",
    bio: "Architect 🏛️ | Design obsessed | Looking for a co-creator",
    occupation: "Architect",
    education: "Yale",
    location_city: "New Haven",
    height_cm: 170,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f21-1", photo_url: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600", is_primary: true },
      { id: "f21-2", photo_url: "https://images.unsplash.com/photo-1524502397800-2eeaad7c3fe5?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f22",
    user_id: "demo-f22",
    display_name: "Zoey",
    date_of_birth: randomAge(22, 26),
    gender: "female",
    bio: "Surfer girl 🏄‍♀️ | Salt in my hair | Sun in my soul",
    occupation: "Surf Instructor",
    education: "UCSD",
    location_city: "San Diego",
    height_cm: 172,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f22-1", photo_url: "https://images.unsplash.com/photo-1503185912284-5271ff81b9a8?w=600", is_primary: true },
      { id: "f22-2", photo_url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f23",
    user_id: "demo-f23",
    display_name: "Hannah",
    date_of_birth: randomAge(26, 31),
    gender: "female",
    bio: "Professor 📖 | Wine connoisseur | Seeking intellectual chemistry",
    occupation: "University Professor",
    education: "Oxford",
    location_city: "Cambridge",
    height_cm: 167,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f23-1", photo_url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600", is_primary: true },
      { id: "f23-2", photo_url: "https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f24",
    user_id: "demo-f24",
    display_name: "Stella",
    date_of_birth: randomAge(23, 28),
    gender: "female",
    bio: "Actress 🎭 | Broadway dreamer | Life is my stage",
    occupation: "Actress",
    education: "Juilliard",
    location_city: "New York",
    height_cm: 173,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "f24-1", photo_url: "https://images.unsplash.com/photo-1516726817505-f5ed825624d8?w=600", is_primary: true },
      { id: "f24-2", photo_url: "https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-f25",
    user_id: "demo-f25",
    display_name: "Aubrey",
    date_of_birth: randomAge(24, 29),
    gender: "female",
    bio: "Journalist ✍️ | Storyteller | Looking for my next chapter",
    occupation: "Journalist",
    education: "Columbia",
    location_city: "Washington DC",
    height_cm: 165,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "f25-1", photo_url: "https://images.unsplash.com/photo-1479936343636-73cdc5aae0c3?w=600", is_primary: true },
      { id: "f25-2", photo_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600", is_primary: false },
    ],
  },
];

// Male profiles with realistic Unsplash photos - 25 profiles
const maleProfiles: Omit<DemoProfile, "interests" | "distance_km" | "looking_for" | "last_active">[] = [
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
  // Additional male profiles for 50+ total
  {
    id: "demo-m11",
    user_id: "demo-m11",
    display_name: "Tyler",
    date_of_birth: randomAge(24, 29),
    gender: "male",
    bio: "Physical therapist 💪 | Marathon runner | Let's go on an adventure",
    occupation: "Physical Therapist",
    education: "Boston University",
    location_city: "Boston",
    height_cm: 185,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m11-1", photo_url: "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=600", is_primary: true },
      { id: "m11-2", photo_url: "https://images.unsplash.com/photo-1501196354995-cbb51c65adc9?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m12",
    user_id: "demo-m12",
    display_name: "Brandon",
    date_of_birth: randomAge(25, 30),
    gender: "male",
    bio: "Investment banker 📊 | Whiskey enthusiast | Work hard, play harder",
    occupation: "Investment Banker",
    education: "Wharton",
    location_city: "New York",
    height_cm: 183,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m12-1", photo_url: "https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=600", is_primary: true },
      { id: "m12-2", photo_url: "https://images.unsplash.com/photo-1480429370612-2cd0cecb46b4?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m13",
    user_id: "demo-m13",
    display_name: "Cameron",
    date_of_birth: randomAge(23, 28),
    gender: "male",
    bio: "Graphic designer 🎨 | Sneakerhead | Creating beautiful things",
    occupation: "Graphic Designer",
    education: "RISD",
    location_city: "Providence",
    height_cm: 178,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m13-1", photo_url: "https://images.unsplash.com/photo-1528892952291-009c663ce843?w=600", is_primary: true },
      { id: "m13-2", photo_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m14",
    user_id: "demo-m14",
    display_name: "Jordan",
    date_of_birth: randomAge(22, 27),
    gender: "male",
    bio: "Law student ⚖️ | Basketball player | Looking for my teammate",
    occupation: "Law Student",
    education: "Yale Law",
    location_city: "New Haven",
    height_cm: 191,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m14-1", photo_url: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=600", is_primary: true },
      { id: "m14-2", photo_url: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m15",
    user_id: "demo-m15",
    display_name: "Derek",
    date_of_birth: randomAge(27, 33),
    gender: "male",
    bio: "ER doctor 🏥 | Adrenaline junkie | Saving lives and having fun",
    occupation: "Emergency Physician",
    education: "Stanford Med",
    location_city: "San Jose",
    height_cm: 182,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m15-1", photo_url: "https://images.unsplash.com/photo-1492288991661-058aa541ff43?w=600", is_primary: true },
      { id: "m15-2", photo_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m16",
    user_id: "demo-m16",
    display_name: "Chris",
    date_of_birth: randomAge(24, 29),
    gender: "male",
    bio: "Personal trainer 🏋️ | Health nut | Let's get active together",
    occupation: "Personal Trainer",
    education: "Florida State",
    location_city: "Tampa",
    height_cm: 188,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m16-1", photo_url: "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?w=600", is_primary: true },
      { id: "m16-2", photo_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m17",
    user_id: "demo-m17",
    display_name: "Matt",
    date_of_birth: randomAge(25, 30),
    gender: "male",
    bio: "Mechanical engineer ⚙️ | Car enthusiast | Building cool things",
    occupation: "Mechanical Engineer",
    education: "Georgia Tech",
    location_city: "Atlanta",
    height_cm: 180,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m17-1", photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600", is_primary: true },
      { id: "m17-2", photo_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m18",
    user_id: "demo-m18",
    display_name: "Nick",
    date_of_birth: randomAge(23, 28),
    gender: "male",
    bio: "Bartender 🍸 | Night owl | Making your nights memorable",
    occupation: "Bartender",
    education: "ASU",
    location_city: "Scottsdale",
    height_cm: 181,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m18-1", photo_url: "https://images.unsplash.com/photo-1485206412256-701ccc5b93ca?w=600", is_primary: true },
      { id: "m18-2", photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m19",
    user_id: "demo-m19",
    display_name: "Patrick",
    date_of_birth: randomAge(26, 31),
    gender: "male",
    bio: "Real estate agent 🏠 | Dog lover | Finding you your dream home... and date",
    occupation: "Real Estate Agent",
    education: "UCLA",
    location_city: "Los Angeles",
    height_cm: 184,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m19-1", photo_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600", is_primary: true },
      { id: "m19-2", photo_url: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m20",
    user_id: "demo-m20",
    display_name: "Kevin",
    date_of_birth: randomAge(24, 29),
    gender: "male",
    bio: "Film director 🎬 | Storyteller | Looking for my leading lady",
    occupation: "Film Director",
    education: "USC Film",
    location_city: "Los Angeles",
    height_cm: 179,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m20-1", photo_url: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600", is_primary: true },
      { id: "m20-2", photo_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m21",
    user_id: "demo-m21",
    display_name: "Andrew",
    date_of_birth: randomAge(25, 30),
    gender: "male",
    bio: "Tech CEO 💼 | Investor | Building the future one startup at a time",
    occupation: "CEO",
    education: "MIT",
    location_city: "San Francisco",
    height_cm: 182,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m21-1", photo_url: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=600", is_primary: true },
      { id: "m21-2", photo_url: "https://images.unsplash.com/photo-1542178243-bc20204b769f?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m22",
    user_id: "demo-m22",
    display_name: "Jason",
    date_of_birth: randomAge(23, 28),
    gender: "male",
    bio: "Firefighter 🚒 | Hero in training | Looking for someone to come home to",
    occupation: "Firefighter",
    education: "Fire Academy",
    location_city: "Chicago",
    height_cm: 187,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m22-1", photo_url: "https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=600", is_primary: true },
      { id: "m22-2", photo_url: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m23",
    user_id: "demo-m23",
    display_name: "Dylan",
    date_of_birth: randomAge(22, 27),
    gender: "male",
    bio: "Graduate student 📚 | Philosophy major | Deep conversations welcome",
    occupation: "PhD Student",
    education: "Princeton",
    location_city: "Princeton",
    height_cm: 178,
    is_verified: false,
    is_active: true,
    photos: [
      { id: "m23-1", photo_url: "https://images.unsplash.com/photo-1548372290-8d01b6c8e78c?w=600", is_primary: true },
      { id: "m23-2", photo_url: "https://images.unsplash.com/photo-1480429370612-2cd0cecb46b4?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m24",
    user_id: "demo-m24",
    display_name: "Eric",
    date_of_birth: randomAge(26, 31),
    gender: "male",
    bio: "Pro skateboarder 🛹 | Extreme sports | Living life on the edge",
    occupation: "Professional Skateboarder",
    education: "Self-taught",
    location_city: "Venice Beach",
    height_cm: 175,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m24-1", photo_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600", is_primary: true },
      { id: "m24-2", photo_url: "https://images.unsplash.com/photo-1501196354995-cbb51c65adc9?w=600", is_primary: false },
    ],
  },
  {
    id: "demo-m25",
    user_id: "demo-m25",
    display_name: "Mike",
    date_of_birth: randomAge(27, 33),
    gender: "male",
    bio: "Veterinarian 🐾 | Animal whisperer | Looking for someone who loves pets",
    occupation: "Veterinarian",
    education: "UC Davis",
    location_city: "Sacramento",
    height_cm: 183,
    is_verified: true,
    is_active: true,
    photos: [
      { id: "m25-1", photo_url: "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=600", is_primary: true },
      { id: "m25-2", photo_url: "https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=600", is_primary: false },
    ],
  },
];

// Generate full demo profiles with interests, distance, and looking_for
export const generateDemoProfiles = (): DemoProfile[] => {
  const allProfiles = [...femaleProfiles, ...maleProfiles];
  
  return allProfiles.map(profile => ({
    ...profile,
    interests: getRandomInterests(Math.floor(Math.random() * 3) + 3),
    distance_km: randomDistance(),
    looking_for: getRandomLookingFor(),
    last_active: randomLastActive(),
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

// Demo messages for testing chat - expanded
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
  "I love that you're into photography! What's your favorite subject?",
  "Beach or mountains? 🏖️ or 🏔️",
  "What's the best trip you've ever taken?",
  "You have great music taste! What's on your playlist right now?",
  "I'm looking for someone to try that new place downtown with",
  "What's your ideal first date?",
  "I love your energy in your photos!",
  "Netflix and actually watching, or...? 😏",
  "What are you looking for on here?",
  "Your bio made me laugh! You seem fun",
];

// Demo icebreakers for AI suggestions
export const demoIcebreakers = [
  "I noticed you're into hiking - have you done any trails around here recently?",
  "Your travel photos are amazing! What's next on your bucket list?",
  "A fellow coffee enthusiast! What's your go-to order?",
  "I see we both love dogs - tell me about your furry friend!",
  "Your bio says you're a foodie - what's the best thing you've eaten lately?",
  "I love that we share an interest in photography! What gear do you use?",
  "You seem like someone who's always up for an adventure - true?",
  "Beach vibes or mountain getaway - which do you prefer?",
];

// Demo conversations for testing
export interface DemoConversation {
  matchId: string;
  profile: DemoProfile;
  messages: { content: string; isMe: boolean; timestamp: Date }[];
  lastActive: Date;
  unreadCount?: number;
}

export const generateDemoConversations = (count: number = 12): DemoConversation[] => {
  const profiles = getShuffledDemoProfiles().slice(0, count);
  
  return profiles.map((profile, index) => {
    const messageCount = Math.floor(Math.random() * 6) + 2;
    const messages = [];
    const baseTime = new Date();
    baseTime.setHours(baseTime.getHours() - Math.floor(Math.random() * 48));
    
    for (let i = 0; i < messageCount; i++) {
      const isMe = i % 2 === 1;
      const messageTime = new Date(baseTime.getTime() + i * (15 + Math.random() * 30) * 60000);
      messages.push({
        content: demoMessages[Math.floor(Math.random() * demoMessages.length)],
        isMe,
        timestamp: messageTime,
      });
    }
    
    return {
      matchId: `demo-match-${profile.id}`,
      profile,
      messages,
      lastActive: messages[messages.length - 1]?.timestamp || baseTime,
      unreadCount: index < 3 ? Math.floor(Math.random() * 3) + 1 : 0,
    };
  });
};

// Demo matches for testing
export interface DemoMatch {
  id: string;
  profile: DemoProfile;
  matchedAt: Date;
  isNew: boolean;
}

export const generateDemoMatches = (count: number = 10): DemoMatch[] => {
  const profiles = getShuffledDemoProfiles().slice(0, count);
  
  return profiles.map((profile, index) => {
    const matchedAt = new Date();
    matchedAt.setHours(matchedAt.getHours() - Math.floor(Math.random() * 72));
    
    return {
      id: `demo-match-${profile.id}`,
      profile,
      matchedAt,
      isNew: index < 3,
    };
  });
};

// Demo likes for testing "Who Liked You" feature
export const generateDemoLikes = (count: number = 15): DemoProfile[] => {
  return getShuffledDemoProfiles().slice(0, count);
};
