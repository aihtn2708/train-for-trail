// Anonymous event counter for Train for Trail.
// Stores only: event name, exercise or goal id, page language. Nothing that identifies a person:
// no IP address, no user agent, no cookies, no IDs. Each call adds 1 to a total.
const EVENTS = new Set(['visit', 'app', 'install', 'view', 'add', 'listen', 'gen', 'start', 'do', 'done']);
const ID = /^[a-z0-9]{2,24}$/;

export async function onRequestPost({ request, env }) {
  try {
    const text = await request.text();
    if (text.length > 300) return new Response(null, { status: 413 });
    const { e, x = '', l = '' } = JSON.parse(text);
    if (!EVENTS.has(e) || (x && !ID.test(x))) return new Response(null, { status: 400 });
    if (env.TFT_EVENTS) {
      env.TFT_EVENTS.writeDataPoint({
        indexes: [e],
        blobs: [e, x, l === 'vi' ? 'vi' : 'en'],
        doubles: [1],
      });
    }
  } catch (err) {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

export const onRequestGet = () => new Response('Method not allowed', { status: 405 });
