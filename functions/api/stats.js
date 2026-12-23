// Totals for the stats page. Reads the anonymous counters from Workers Analytics Engine.
// Needs two settings in the Cloudflare Pages project (Settings > Variables and Secrets):
//   CF_ACCOUNT_ID  your Cloudflare account ID
//   CF_API_TOKEN   an API token with the permission "Account Analytics: Read" (add it as a Secret)
const DATASET = 'tft_events';

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const days = [7, 30, 90].includes(+url.searchParams.get('days')) ? +url.searchParams.get('days') : 30;
  if (!env.CF_ACCOUNT_ID || !env.CF_API_TOKEN) return json({ error: 'not_configured' }, 503);
  if (!/^[0-9a-f]{32}$/i.test(String(env.CF_ACCOUNT_ID).trim())) return json({ error: 'bad_account_id' }, 503);

  const cache = caches.default, key = new Request(`${url.origin}/api/stats?days=${days}`);
  const hit = await cache.match(key);
  if (hit) return hit;

  const since = `timestamp > NOW() - INTERVAL '${days}' DAY`;
  const q = sql => fetch(`https://api.cloudflare.com/client/v4/accounts/${String(env.CF_ACCOUNT_ID).trim()}/analytics_engine/sql`, {
    method: 'POST', headers: { Authorization: `Bearer ${String(env.CF_API_TOKEN).trim()}` }, body: sql + ' FORMAT JSON',
  }).then(async r => { if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`); return (await r.json()).data; });

  try {
    const [daily, items, langs] = await Promise.all([
      q(`SELECT toStartOfDay(timestamp) AS day, blob1 AS e, SUM(_sample_interval) AS n FROM ${DATASET} WHERE ${since} GROUP BY day, e ORDER BY day`),
      q(`SELECT blob1 AS e, blob2 AS x, SUM(_sample_interval) AS n FROM ${DATASET} WHERE ${since} AND blob2 != '' GROUP BY e, x ORDER BY n DESC LIMIT 1000`),
      q(`SELECT blob3 AS l, SUM(_sample_interval) AS n FROM ${DATASET} WHERE ${since} AND blob1 IN ('visit', 'app') GROUP BY l`),
    ]);
    const res = json({ days, generated: new Date().toISOString(), daily, items, langs });
    res.headers.set('Cache-Control', 'public, max-age=300');
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (err) {
    return json({ error: 'query_failed', detail: String(err.message || err) }, 502);
  }
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
