// Relays GET /api/app/version to the Cloudflare Worker. Explicit per-endpoint functions,
// because plain (non-framework) Vercel projects do not support catch-all filenames, and a
// function is needed (not a rewrite) so POST bodies are carried through on the other routes.
const ORIGIN = "https://hope-api.lucky-task-tracker.workers.dev";

module.exports = async (req, res) => {
  try {
    const r = await fetch(ORIGIN + "/api/app/version");
    const text = await r.text();
    res.statusCode = r.status;
    res.setHeader("content-type", r.headers.get("content-type") || "application/json");
    res.end(text);
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "relay could not reach the server" }));
  }
};
