// Hope relay: forwards every /api/* request to the real Cloudflare Worker and returns its
// reply unchanged. It runs on Vercel (different infrastructure from Cloudflare), so when a
// network blocks Cloudflare from the user's device, the app reaches this relay instead and
// the relay reaches Cloudflare from Vercel's data center, where the block does not apply.
//
// It holds no secrets and no data: the database and all logic stay on the Cloudflare Worker.
// CommonJS on purpose, so Vercel's Node runtime always registers it as a function.

const ORIGIN = "https://hope-api.lucky-task-tracker.workers.dev";

module.exports = async (req, res) => {
  try {
    const target = ORIGIN + req.url; // req.url is e.g. /api/license/login?x=y

    let body;
    if (req.method !== "GET" && req.method !== "HEAD") {
      // Vercel has already parsed a JSON body into req.body; re-serialize it to forward on.
      body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    }

    const upstream = await fetch(target, {
      method: req.method,
      headers: { "content-type": "application/json" },
      body,
    });

    const text = await upstream.text();
    res.statusCode = upstream.status;
    res.setHeader("content-type", upstream.headers.get("content-type") || "application/json");
    res.end(text);
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "relay could not reach the server" }));
  }
};
