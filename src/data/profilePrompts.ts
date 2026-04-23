/**
 * Tinder/Hinge-style prompt question bank.
 * Users pick prompts and answer them — answers are stored in
 * `profiles.lifestyle.prompts` as an array of { id, question, answer }.
 */

export interface PromptQuestion {
  id: string;
  question: string;
  category: "personality" | "lifestyle" | "fun" | "dating" | "vibes";
}

export const PROMPT_BANK: PromptQuestion[] = [
  // Personality
  { id: "simple_pleasures", question: "My simple pleasures…", category: "personality" },
  { id: "weird_skill", question: "A weirdly specific skill I have…", category: "personality" },
  { id: "two_truths", question: "Two truths and a lie…", category: "personality" },
  { id: "love_language", question: "My love language is…", category: "personality" },
  { id: "petty_hill", question: "The hill I will die on (pettily)…", category: "personality" },

  // Lifestyle
  { id: "perfect_sunday", question: "My perfect Sunday looks like…", category: "lifestyle" },
  { id: "sleeps_late", question: "I'm probably awake at 2am because…", category: "lifestyle" },
  { id: "comfort_food", question: "My comfort food is…", category: "lifestyle" },
  { id: "go_to_song", question: "My go-to karaoke song…", category: "lifestyle" },
  { id: "current_obsession", question: "Currently obsessed with…", category: "lifestyle" },

  // Fun
  { id: "wont_shut_up", question: "I won't shut up about…", category: "fun" },
  { id: "guilty_pleasure", question: "My guilty pleasure…", category: "fun" },
  { id: "bad_pickup", question: "The worst pickup line that worked on me…", category: "fun" },
  { id: "irrational_fear", question: "An irrational fear of mine…", category: "fun" },
  { id: "hot_take", question: "My hot take is…", category: "fun" },

  // Dating
  { id: "perfect_first_date", question: "The perfect first date…", category: "dating" },
  { id: "looking_for", question: "What I'm looking for…", category: "dating" },
  { id: "green_flag", question: "A green flag I look for…", category: "dating" },
  { id: "deal_breaker", question: "Non-negotiable in a partner…", category: "dating" },
  { id: "best_trip", question: "The best trip I've taken…", category: "dating" },

  // Vibes
  { id: "energy", question: "My energy in 3 emojis…", category: "vibes" },
  { id: "soundtrack", question: "If my life had a soundtrack…", category: "vibes" },
  { id: "happy_place", question: "My happy place is…", category: "vibes" },
  { id: "after_dark", question: "After dark you'll find me…", category: "vibes" },
  { id: "treat_myself", question: "How I treat myself…", category: "vibes" },
];

export interface PromptAnswer {
  id: string;
  question: string;
  answer: string;
}

// Specific interest sub-categories (Tinder-style)
export const INTEREST_SUBCATEGORIES = {
  music: ["Afrobeats", "Hip-Hop", "R&B", "Amapiano", "Indie", "Pop", "Rock", "Jazz", "Electronic", "Reggae"],
  sports: ["Football", "Basketball", "Tennis", "Boxing", "Yoga", "Running", "Gym", "Swimming", "Cycling"],
  food: ["Jollof Wars", "Suya nights", "Vegan", "Sushi", "Pizza", "Fine dining", "Street food", "Coffee", "Cocktails"],
  travel: ["Beach trips", "City breaks", "Road trips", "Backpacking", "Luxury travel", "Camping", "Festivals abroad"],
  entertainment: ["Netflix", "Anime", "K-Drama", "Nollywood", "Marvel", "Stand-up", "Reality TV", "Podcasts"],
  creative: ["Photography", "Painting", "Writing", "DJing", "Dancing", "Fashion", "Makeup", "Design"],
  social: ["Brunch", "Clubbing", "Game nights", "Concerts", "Art galleries", "Lounges", "House parties"],
};

export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export const RELATIONSHIP_GOALS = [
  { id: "long_term", label: "Long-term partner", icon: "heart" },
  { id: "long_term_open_short", label: "Long-term, open to short", icon: "heart" },
  { id: "short_term_open_long", label: "Short-term, open to long", icon: "sparkles" },
  { id: "short_term", label: "Short-term fun", icon: "flame" },
  { id: "new_friends", label: "New friends", icon: "users" },
  { id: "still_figuring", label: "Still figuring it out", icon: "help-circle" },
] as const;

export const FAMILY_PLANS = [
  "Want children",
  "Don't want children",
  "Open to children",
  "Have & want more",
  "Have & don't want more",
  "Not sure yet",
] as const;

export const COMMUNICATION_STYLES = [
  "Big time texter",
  "Phone caller",
  "Video chatter",
  "Bad texter",
  "Better in person",
] as const;

export const LOVE_STYLES = [
  "Touch", "Words", "Quality time", "Gifts", "Acts of service",
] as const;

export const PET_OPTIONS = [
  "Dog", "Cat", "Both", "Bird", "Fish", "Reptile", "Don't have, but love",
  "Don't have, allergic", "Other",
] as const;

export const DRINKING_OPTIONS = [
  "Not for me", "Sober", "Sober curious", "On special occasions", "Socially", "Most nights",
] as const;

export const SMOKING_OPTIONS = [
  "Non-smoker", "Smoker", "Smoker when drinking", "Trying to quit", "Social smoker",
] as const;

export const CANNABIS_OPTIONS = [
  "Yes", "Sometimes", "No", "Curious",
] as const;

export const WORKOUT_OPTIONS = [
  "Everyday", "Often", "Sometimes", "Never",
] as const;

export const DIETARY_OPTIONS = [
  "Omnivore", "Pescatarian", "Vegetarian", "Vegan", "Halal", "Kosher", "Gluten-free", "Other",
] as const;

export const SLEEPING_HABITS = [
  "Early bird", "Night owl", "In a spectrum", "It varies",
] as const;

export const SOCIAL_BATTERY = [
  "Introvert", "Extrovert", "Ambivert",
] as const;

export const POLITICS_OPTIONS = [
  "Liberal", "Moderate", "Conservative", "Apolitical", "Other", "Prefer not to say",
] as const;

export const RELIGION_OPTIONS = [
  "Christian", "Muslim", "Jewish", "Hindu", "Buddhist", "Spiritual", "Agnostic", "Atheist", "Other",
] as const;

export const PERSONALITY_TRAITS = [
  "Adventurous", "Ambitious", "Caring", "Creative", "Confident", "Curious",
  "Funny", "Honest", "Loyal", "Passionate", "Romantic", "Spontaneous",
] as const;

// Faith: how seriously someone practices their religion
export const FAITH_LEVELS = [
  "Very religious",
  "Religious",
  "Spiritual but not religious",
  "Open to all faiths",
  "Not religious",
  "Prefer not to say",
] as const;

// Love language (distinct from love style — how they receive love)
export const LOVE_LANGUAGES = [
  "Words of affirmation",
  "Quality time",
  "Physical touch",
  "Acts of service",
  "Receiving gifts",
] as const;

// Common deal-breakers (multi-select)
export const DEALBREAKERS_LIST = [
  "Smoking",
  "Heavy drinking",
  "No job / ambition",
  "Doesn't want kids",
  "Wants kids",
  "Different religion",
  "Long distance",
  "Married / taken",
  "Doesn't like pets",
  "Poor hygiene",
  "Bad communicator",
  "Closed-minded",
] as const;

// Love values: priority traits a user looks for in a partner
export const LOVE_VALUES = [
  "Loyalty", "Honesty", "Ambition", "Humor", "Family-oriented",
  "Spiritual", "Independent", "Affectionate", "Adventurous",
] as const;
