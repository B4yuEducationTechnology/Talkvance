/**
 * TalkVance Netlify Function: Health Check
 */

export default async () => {
  const hasGroqKey = Boolean(
    (
      (typeof Netlify !== "undefined" && Netlify.env?.get("GROQ_API_KEY")) ||
      process.env.GROQ_API_KEY ||
      ""
    ).trim()
  );

  return new Response(
    JSON.stringify({
      status: "ok",
      app: "TalkVance",
      platform: "netlify",
      asr_configured: hasGroqKey,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
};

export const config = {
  path: "/health",
  method: ["GET"],
};
