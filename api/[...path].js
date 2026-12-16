// Hope relay: forwards every /api/* request to the real Cloudflare Worker and returns its
// reply unchanged. It runs on Vercel (different infrastructure from Cloudflare), so when a
// network blocks Cloudflare from the user's device, the app reaches this relay instead and
// the relay reaches Cloudflare from Vercel's data center, where the block does not apply.
//
// It holds no secrets and no data: the database and all logic stay on the Cloudflare Worker.

export const config = { api: { bodyParser: false } };

const ORIGIN = "https://hope-api.lucky-task-tracker.workers.dev";

export default async function handler(req, res) {
  try {
    const target = ORIGIN + req.url; // req.url is e.g. /api/license/login?x=y

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);

    const headers = {};
    if (req.headers["content-type"]) headers["content-type"] = req.headers["content-type"];

    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
    });

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.statusCode = upstream.status;
    const ct = upstream.headers.get("content-type");
    if (ct) res.setHeader("content-type", ct);
    res.end(buf);
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "relay could not reach the server" }));
  }
}
