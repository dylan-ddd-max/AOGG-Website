
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://dylan-ddd-max.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const { message } = await req.json();

    if (typeof message !== "string" || !message.trim()) {
      return json({ error: "Please enter a message." }, 400);
    }

    if (message.length > 2000) {
      return json({ error: "Message is too long." }, 400);
    }

    const text = message.toLowerCase();

    let reply =
      "I'm the AOGG Support Assistant! I can help with AOGG services, reports, moderation, and support tickets. What would you like help with?";

    if (text.includes("report") || text.includes("reporting")) {
      reply =
        "To submit a report, visit the AOGG website and use the reporting or support ticket section. Include what happened, when it happened, and any available evidence. Please don't share passwords or private account credentials.";
    } else if (text.includes("moderator") || text.includes("moderation")) {
      reply =
        "AOGG moderators help maintain safer VRChat experiences. If you need moderation assistance, contact AOGG through the website's support system.";
    } else if (text.includes("ticket") || text.includes("support")) {
      reply =
        "You can contact AOGG through the website's support ticket system. For additional assistance, email AOGGSUPPORT@gmail.com.";
    } else if (text.includes("discord")) {
      reply =
        "You can join the AOGG community and support Discord here: https://discord.gg/x5t2x3wzM";
    } else if (text.includes("vrchat")) {
      reply =
        "AOGG focuses on VRChat-related community support, moderation assistance, and helping users report concerns.";
    } else if (text.includes("human") || text.includes("person") || text.includes("agent")) {
      reply =
        "For help from a real AOGG team member, please submit a support ticket on our website or email AOGGSUPPORT@gmail.com.";
    } else if (text.includes("hello") || text.includes("hi")) {
      reply =
        "Hello! Welcome to AOGG Support. How can I help you today?";
    }

    return json({
      success: true,
      assistant: "AOGG Support Assistant",
      reply,
    });
  } catch {
    return json({ error: "Unable to process your message." }, 400);
  }
});
