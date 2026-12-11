// Cloudflare Worker: perantara ke Omnify API. API key disimpan sebagai Secret `OMNIFY_KEY`
// (Settings -> Variables and Secrets). Jangan pernah menaruh key di file ini.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "GET")
      return new Response("Method not allowed", { status: 405, headers: cors });

    const url = new URL(request.url);
    if (!/^\/(anime|comic)\//.test(url.pathname)) {
      return new Response(JSON.stringify({ ok: true, name: "kitsunime-api" }), {
        headers: { ...cors, "content-type": "application/json" },
      });
    }

    const upstream = new URL("https://anime.omnifylabs.sbs" + url.pathname + url.search);
    upstream.searchParams.delete("api_key");

    const res = await fetch(upstream, {
      headers: { "X-API-Key": env.OMNIFY_KEY },
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
    return out;
  },
};
