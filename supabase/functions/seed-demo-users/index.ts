import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Demo user data for seeding
const demoUsers = [
  { email: "sophie@demo.com", password: "Demo123!", displayName: "Sophie", gender: "female", bio: "Adventure seeker | Coffee addict ☕", occupation: "Marketing Manager", location: "Los Angeles", photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600" },
  { email: "emma@demo.com", password: "Demo123!", displayName: "Emma", gender: "female", bio: "Yoga enthusiast 🧘‍♀️ | Dog mom", occupation: "Product Designer", location: "San Francisco", photoUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600" },
  { email: "olivia@demo.com", password: "Demo123!", displayName: "Olivia", gender: "female", bio: "Music lover 🎶 | Weekend hiker", occupation: "Software Engineer", location: "Boston", photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600" },
  { email: "ava@demo.com", password: "Demo123!", displayName: "Ava", gender: "female", bio: "Aspiring chef 👩‍🍳 | Travel junkie", occupation: "Chef", location: "New York", photoUrl: "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=600" },
  { email: "isabella@demo.com", password: "Demo123!", displayName: "Isabella", gender: "female", bio: "Art lover 🎨 | Wine enthusiast", occupation: "Art Director", location: "Brooklyn", photoUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600" },
  { email: "jake@demo.com", password: "Demo123!", displayName: "Jake", gender: "male", bio: "Adventure awaits 🏔️ | Coffee snob", occupation: "Software Developer", location: "Denver", photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600" },
  { email: "marcus@demo.com", password: "Demo123!", displayName: "Marcus", gender: "male", bio: "Architect by day, guitarist by night 🎸", occupation: "Architect", location: "Portland", photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600" },
  { email: "ethan@demo.com", password: "Demo123!", displayName: "Ethan", gender: "male", bio: "Gym rat 💪 | Pizza lover", occupation: "Financial Analyst", location: "Philadelphia", photoUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600" },
  { email: "noah@demo.com", password: "Demo123!", displayName: "Noah", gender: "male", bio: "Surfer dude 🏄 | Taco enthusiast", occupation: "Marine Biologist", location: "Santa Barbara", photoUrl: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=600" },
  { email: "liam@demo.com", password: "Demo123!", displayName: "Liam", gender: "male", bio: "Startup founder 🚀 | Podcast addict", occupation: "Entrepreneur", location: "San Francisco", photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600" },
];

// Generate random date of birth (22-32 years old)
function randomDOB(): string {
  const age = Math.floor(Math.random() * 11) + 22;
  const date = new Date();
  date.setFullYear(date.getFullYear() - age);
  date.setMonth(Math.floor(Math.random() * 12));
  date.setDate(Math.floor(Math.random() * 28) + 1);
  return date.toISOString().split("T")[0];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const createdUsers: string[] = [];
    const errors: string[] = [];

    for (const user of demoUsers) {
      try {
        // Check if user already exists
        const { data: existingUsers } = await supabase
          .from("profiles")
          .select("user_id")
          .eq("display_name", user.displayName)
          .limit(1);

        if (existingUsers && existingUsers.length > 0) {
          console.log(`User ${user.displayName} already exists, skipping`);
          continue;
        }

        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: user.email,
          password: user.password,
          email_confirm: true,
        });

        if (authError) {
          errors.push(`Auth error for ${user.email}: ${authError.message}`);
          continue;
        }

        const userId = authData.user.id;

        // Create profile
        const { error: profileError } = await supabase.from("profiles").insert({
          user_id: userId,
          display_name: user.displayName,
          date_of_birth: randomDOB(),
          gender: user.gender,
          bio: user.bio,
          occupation: user.occupation,
          location_city: user.location,
          is_active: true,
          is_verified: Math.random() > 0.5,
          daily_swipes_remaining: 100,
          daily_super_likes_remaining: 5,
          subscription_tier: "free",
        });

        if (profileError) {
          errors.push(`Profile error for ${user.email}: ${profileError.message}`);
          continue;
        }

        // Create photo
        const { error: photoError } = await supabase.from("user_photos").insert({
          user_id: userId,
          photo_url: user.photoUrl,
          is_primary: true,
          display_order: 0,
        });

        if (photoError) {
          errors.push(`Photo error for ${user.email}: ${photoError.message}`);
        }

        // Add random interests (2-4)
        const { data: interests } = await supabase
          .from("interests")
          .select("id")
          .limit(20);

        if (interests && interests.length > 0) {
          const shuffled = interests.sort(() => 0.5 - Math.random());
          const selectedInterests = shuffled.slice(0, Math.floor(Math.random() * 3) + 2);
          
          for (const interest of selectedInterests) {
            await supabase.from("user_interests").insert({
              user_id: userId,
              interest_id: interest.id,
            });
          }
        }

        // Initialize credits
        const { error: creditsError } = await supabase.from("credits").insert({
          user_id: userId,
          balance: Math.floor(Math.random() * 500) + 100,
          lifetime_earned: Math.floor(Math.random() * 1000) + 100,
        });

        if (creditsError) {
          errors.push(`Credits error for ${user.email}: ${creditsError.message}`);
        }

        createdUsers.push(user.displayName);
        console.log(`Created user: ${user.displayName}`);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        errors.push(`Error creating ${user.email}: ${errorMessage}`);
      }
    }

    // Create some matches between users
    if (createdUsers.length >= 4) {
      const { data: allProfiles } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("display_name", createdUsers);

      if (allProfiles && allProfiles.length >= 4) {
        // Create 3 random matches
        for (let i = 0; i < 3; i++) {
          const user1 = allProfiles[i * 2];
          const user2 = allProfiles[i * 2 + 1];
          
          if (user1 && user2) {
            // Create mutual swipes
            await supabase.from("swipes").insert([
              { swiper_id: user1.user_id, swiped_id: user2.user_id, action: "like" },
              { swiper_id: user2.user_id, swiped_id: user1.user_id, action: "like" },
            ]);

            // The trigger should create the match, but let's also insert it directly
            await supabase.from("matches").insert({
              user_a_id: user1.user_id < user2.user_id ? user1.user_id : user2.user_id,
              user_b_id: user1.user_id < user2.user_id ? user2.user_id : user1.user_id,
              is_active: true,
            });
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        created: createdUsers,
        errors: errors.length > 0 ? errors : undefined,
        message: `Created ${createdUsers.length} demo users`,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
