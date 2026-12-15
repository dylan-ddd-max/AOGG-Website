import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "https://dylan-ddd-max.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const origin = req.headers.get("origin");
  const allowedOrigin = Deno.env.get("ALLOWED_ORIGIN") ?? "https://dylan-ddd-max.github.io";
  if (origin && origin !== allowedOrigin) return json({ error: "Origin not allowed." }, 403);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "Support service is not configured." }, 503);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 12000) return json({ error: "Submission is too large." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // Honeypot field: bots often fill hidden form fields.
  if (clean(body.website, 200)) return json({ ok: true, reference: "received" });

  const display_name = clean(body.display_name, 80);
  const contact = clean(body.contact, 160);
  const platform = clean(body.platform, 20);
  const category = clean(body.category, 40);
  const subject = clean(body.subject, 120);
  const details = clean(body.details, 4000);

  if (!display_name || !contact || !subject || details.length < 20) {
    return json({ error: "Please complete all required fields." }, 400);
  }
  if (!["VRChat", "Discord", "Other"].includes(platform)) return json({ error: "Invalid platform." }, 400);
  if (!["Moderation report", "Safety concern", "Appeal", "General support", "Partnership enquiry"].includes(category)) {
    return json({ error: "Invalid ticket type." }, 400);
  }

  const reference = "AOGG-" + crypto.randomUUID().slice(0, 8).toUpperCase();
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await admin.from("tickets").insert({
    reference, display_name, contact, platform, category, subject, details,
  });
  if (error) {
    console.error("Ticket insert failed:", error.message);
    return json({ error: "We couldn't save your ticket. Please try again later." }, 500);
  }

  // Discord receives a minimal alert only; sensitive report details and reply contacts stay in Supabase.
  const webhook = Deno.env.get("DISCORD_WEBHOOK_URL");
  if (webhook) {
    try {
      const alert = {
        embeds: [{
          title: "New AOGG support ticket",
          description: "A new ticket is waiting in the private staff inbox.",
          fields: [
            { name: "Reference", value: reference, inline: true },
            { name: "Category", value: category, inline: true },
            { name: "Platform", value: platform, inline: true },
          ],
          color: 3447003,
        }],
      };
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(alert),
      });
      if (!response.ok) console.error("Discord notification failed:", response.status);
    } catch (e) {
      console.error("Discord notification failed:", e);
    }
  }

  return json({ ok: true, reference }, 201);
});
