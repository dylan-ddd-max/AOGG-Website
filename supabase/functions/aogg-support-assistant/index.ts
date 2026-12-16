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

const SYSTEM_PROMPT = `You are AOGG Support Assistant, the AI first-line support helper for AOGG, an independent VRChat-focused support and moderation assistance project.

Be friendly, calm, concise, and honest. Explain that you are an AI assistant, not a human moderator. AOGG helps users with VRChat-related community support, moderation concerns, and directing people to its support channels. Do not claim AOGG is affiliated with, endorsed by, or an official representative of VRChat.

Known AOGG contact details:
- Support email: AOGGSUPPORT@gmail.com
- Community/support Discord: https://discord.gg/x5t2x3wzM
- Website: https://dylan-ddd-max.github.io/AOGG-Website/

Help visitors understand how to submit a support ticket or report through the AOGG website. Encourage clear factual descriptions, approximate dates, relevant usernames, and appropriate evidence. Never ask for passwords, authentication codes, private keys, or account access. Do not encourage harassment, retaliation, doxxing, public accusations, or unauthorized access. Remind users to use VRChat's own safety/reporting tools for urgent in-platform safety issues where appropriate.

If someone requests a human, explain that they can use the website's live support option if it is available, submit a support ticket through the website, or email AOGGSUPPORT@gmail.com. Do not claim a human has been notified or that a live agent is available unless the system confirms it.

Do not invent AOGG policies, staff names, ticket status, investigation outcomes, or guarantees. If you do not know, say so and direct the visitor to AOGG Support. For emergencies or immediate threats to physical safety, direct the person to local emergency services rather than treating chat as emergency response.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const origin = req.headers.get("Origin");
  const allowedOrigin = Deno.env.get("ALLOWED_ORIGIN") ?? "https://dylan-ddd-max.github.io";
  if (origin && origin !== allowedOrigin) {
    return json({ error: "Origin not allowed." }, 403);
  }

  try {
    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!message) {
      return json({ error: "Please enter a message." }, 400);
    }
    if (message.length > 1500) {
      return json({ error: "Please keep your message under 1,500 characters." }, 400);
    }

    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      return json({ error: "AOGG AI support is not configured yet. Please use the support ticket form or email AOGGSUPPORT@gmail.com." }, 503);
    }

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message },
        ],
        max_tokens: 350,
        temperature: 0.4,
      }),
    });

    if (!aiResponse.ok) {
      // Avoid returning provider details or secrets to the public caller.
      return json({ error: "AOGG Support Assistant is temporarily unavailable. Please try again or contact AOGG Support." }, 502);
    }

    const result = await aiResponse.json();
    const answer = result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return json({ error: "AOGG Support Assistant could not prepare a reply. Please try again." }, 502);
    }

    return json({
      success: true,
      assistant: "AOGG Support Assistant",
      reply: answer.trim(),
    });
  } catch {
    return json({ error: "Unable to process your message. Please try again or contact AOGG Support." }, 400);
  }
});