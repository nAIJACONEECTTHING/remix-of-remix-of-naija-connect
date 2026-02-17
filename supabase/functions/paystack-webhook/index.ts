import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "https://deno.land/std@0.168.0/crypto/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-paystack-signature",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");
    if (!PAYSTACK_SECRET_KEY) {
      throw new Error("PAYSTACK_SECRET_KEY not configured");
    }

    const body = await req.text();
    
    // Verify signature
    const signature = req.headers.get("x-paystack-signature");
    if (signature) {
      const encoder = new TextEncoder();
      const key = encoder.encode(PAYSTACK_SECRET_KEY);
      const data = encoder.encode(body);
      const hmac = createHmac("sha512", key);
      hmac.update(data);
      const hash = Array.from(new Uint8Array(hmac.digest()))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
      
      if (hash !== signature) {
        console.error("Invalid signature");
        return new Response("Invalid signature", { status: 400 });
      }
    }

    const event = JSON.parse(body);
    console.log("Paystack webhook event:", event.event);

    if (event.event !== "charge.success") {
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { metadata, amount } = event.data;
    const userId = metadata?.user_id;
    
    if (!userId) {
      console.error("No user_id in metadata");
      return new Response("No user_id", { status: 400 });
    }

    const purchaseType = metadata?.type; // "coins" or "subscription"

    if (purchaseType === "coins") {
      const coinAmount = metadata?.coins || 0;
      const bonusCoins = metadata?.bonus || 0;
      const totalCoins = coinAmount + bonusCoins;

      // Add credits via RPC
      const { error } = await supabase.rpc("add_credits", {
        _user_id: userId,
        _amount: totalCoins,
        _type: "purchase",
        _description: `Purchased ${coinAmount} coins${bonusCoins > 0 ? ` + ${bonusCoins} bonus` : ""} via Paystack`,
        _reference_id: event.data.id?.toString() || null,
      });

      if (error) {
        console.error("Error adding credits:", error);
        return new Response("Error adding credits", { status: 500 });
      }

      console.log(`Added ${totalCoins} coins to user ${userId}`);
    } else if (purchaseType === "subscription") {
      const plan = metadata?.plan; // "gold" or "platinum"
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + (metadata?.billing === "yearly" ? 12 : 1));

      const { error } = await supabase
        .from("profiles")
        .update({
          subscription_tier: plan,
          subscription_expires_at: expiresAt.toISOString(),
        })
        .eq("user_id", userId);

      if (error) {
        console.error("Error updating subscription:", error);
        return new Response("Error updating subscription", { status: 500 });
      }

      console.log(`Updated subscription to ${plan} for user ${userId}`);
    }

    return new Response("OK", { status: 200, headers: corsHeaders });

  } catch (error) {
    console.error("Webhook error:", error);
    return new Response("Server error", { status: 500 });
  }
});
