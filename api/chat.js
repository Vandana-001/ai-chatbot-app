// Runs on Vercel's server, so the Groq key never reaches the browser.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const { GROQ_API_KEY, FIREBASE_API_KEY, GROQ_MODEL } = process.env;
  if (!GROQ_API_KEY || !FIREBASE_API_KEY)
    return res.status(500).json({ error: "Server environment variables are missing" });

  try {
    // 1. Only logged-in users: ask Firebase whether the ID token is valid
    const idToken = (req.headers.authorization || "").replace("Bearer ", "");
    const check = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!check.ok) return res.status(401).json({ error: "Please log in again" });

    // 2. Keep only recent, well-formed messages
    const messages = (Array.isArray(req.body?.messages) ? req.body.messages : [])
      .filter((m) => ["user", "assistant"].includes(m?.role) && typeof m.content === "string")
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    if (!messages.length) return res.status(400).json({ error: "No message sent" });

    // 3. Call Groq
    const groq = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: "You are a helpful assistant. Answer concisely in plain text, without Markdown." },
          ...messages,
        ],
      }),
    });
    const data = await groq.json();
    if (!groq.ok) return res.status(groq.status).json({ error: data.error?.message || "Groq request failed" });

    res.status(200).json({ reply: data.choices[0].message.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong on the server" });
  }
}
