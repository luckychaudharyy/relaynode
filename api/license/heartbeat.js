// Relays POST /api/license/heartbeat to the Cloudflare Worker, forwarding the JSON body.
const ORIGIN = "https://hope-api.lucky-task-tracker.workers.dev";

module.exports = async (req, res) => {
  try {
    const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    const r = await fetch(ORIGIN + "/api/license/heartbeat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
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
