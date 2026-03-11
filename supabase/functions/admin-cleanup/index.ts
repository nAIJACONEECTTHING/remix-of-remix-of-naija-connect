import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { action } = await req.json();
    const results: string[] = [];

    if (action === "cleanup_demo_and_confirm") {
      // Demo user IDs
      const demoIds = [
        "11111111-1111-1111-1111-111111111111",
        "22222222-2222-2222-2222-222222222222",
        "33333333-3333-3333-3333-333333333333",
        "44444444-4444-4444-4444-444444444444",
        "55555555-5555-5555-5555-555555555555",
      ];

      // Delete demo user data from all tables
      for (const id of demoIds) {
        await supabase.from("messages").delete().or(`sender_id.eq.${id},match_id.in.(select id from matches where user_a_id='${id}' or user_b_id='${id}')`);
        await supabase.from("swipes").delete().or(`swiper_id.eq.${id},swiped_id.eq.${id}`);
        await supabase.from("matches").delete().or(`user_a_id.eq.${id},user_b_id.eq.${id}`);
        await supabase.from("user_interests").delete().eq("user_id", id);
        await supabase.from("user_photos").delete().eq("user_id", id);
        await supabase.from("credits").delete().eq("user_id", id);
        await supabase.from("credit_transactions").delete().eq("user_id", id);
        await supabase.from("profile_views").delete().or(`viewer_id.eq.${id},profile_id.eq.${id}`);
        await supabase.from("profile_boosts").delete().eq("user_id", id);
        await supabase.from("user_roles").delete().eq("user_id", id);
        await supabase.from("user_statuses").delete().eq("user_id", id);
        await supabase.from("virtual_gifts").delete().or(`sender_id.eq.${id},receiver_id.eq.${id}`);
        await supabase.from("blocks").delete().or(`blocker_id.eq.${id},blocked_id.eq.${id}`);
        await supabase.from("profiles").delete().eq("user_id", id);
        
        // Delete auth user
        const { error } = await supabase.auth.admin.deleteUser(id);
        if (error) {
          results.push(`Error deleting auth user ${id}: ${error.message}`);
        } else {
          results.push(`Deleted demo user ${id}`);
        }
      }

      // Also find and delete seeded demo users (from seed-demo-users function)
      const demoEmails = [
        "sophie@demo.com", "emma@demo.com", "olivia@demo.com", "ava@demo.com",
        "isabella@demo.com", "jake@demo.com", "marcus@demo.com", "ethan@demo.com",
        "noah@demo.com", "liam@demo.com"
      ];

      const { data: seedUsers } = await supabase.auth.admin.listUsers();
      if (seedUsers?.users) {
        for (const user of seedUsers.users) {
          if (demoEmails.includes(user.email || "")) {
            const uid = user.id;
            await supabase.from("swipes").delete().or(`swiper_id.eq.${uid},swiped_id.eq.${uid}`);
            await supabase.from("matches").delete().or(`user_a_id.eq.${uid},user_b_id.eq.${uid}`);
            await supabase.from("user_interests").delete().eq("user_id", uid);
            await supabase.from("user_photos").delete().eq("user_id", uid);
            await supabase.from("credits").delete().eq("user_id", uid);
            await supabase.from("user_roles").delete().eq("user_id", uid);
            await supabase.from("profiles").delete().eq("user_id", uid);
            await supabase.auth.admin.deleteUser(uid);
            results.push(`Deleted seeded demo user: ${user.email}`);
          }
        }
      }

      // Confirm all unconfirmed users
      if (seedUsers?.users) {
        for (const user of seedUsers.users) {
          if (!user.email_confirmed_at && !demoEmails.includes(user.email || "")) {
            const { error } = await supabase.auth.admin.updateUserById(user.id, {
              email_confirm: true,
            });
            if (error) {
              results.push(`Error confirming ${user.email}: ${error.message}`);
            } else {
              results.push(`Confirmed email for: ${user.email}`);
            }
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
