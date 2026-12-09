/*
 * Demo Cake demo — Meta Conversions API Cloudflare Worker
 * Training/demo implementation. No customer form fields are collected.
 * Configure secrets/vars in the Cloudflare dashboard; never commit tokens.
 */
const ALLOWED_EVENTS = new Set([
  'PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase', 'Lead'
]);

function corsHeaders(origin, allowedOrigin) {
  return {
    'Access-Control-Allow-Origin': origin === allowedOrigin ? allowedOrigin : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {})
  });
}

function cleanCustomData(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const out = {};

  if (Array.isArray(source.content_ids)) {
    out.content_ids = source.content_ids.slice(0, 20).map(String).filter(v => v.length <= 100);
  }
  if (Array.isArray(source.contents)) {
    out.contents = source.contents.slice(0, 20).map(item => ({
      id: String(item && item.id || '').slice(0, 100),
      quantity: Math.max(1, Math.min(100, Number(item && item.quantity) || 1)),
      ...(Number.isFinite(Number(item && item.item_price)) ? { item_price: Number(item.item_price) } : {})
    })).filter(item => item.id);
  }
  if (['product', 'product_group'].includes(source.content_type)) out.content_type = source.content_type;
  if (typeof source.content_name === 'string') out.content_name = source.content_name.slice(0, 120);
  if (Number.isFinite(Number(source.value))) out.value = Math.max(0, Math.min(100000000, Number(source.value)));
  if (typeof source.currency === 'string' && /^[A-Z]{3}$/.test(source.currency)) out.currency = source.currency;
  if (Number.isFinite(Number(source.num_items))) out.num_items = Math.max(0, Math.min(10000, Number(source.num_items)));
  return out;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = String(env.ALLOWED_ORIGIN || '').replace(/\/$/, '');
    const headers = corsHeaders(origin, allowedOrigin);

    if (request.method === 'OPTIONS') {
      if (!allowedOrigin || origin !== allowedOrigin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, headers);
    if (!allowedOrigin || origin !== allowedOrigin) return json({ error: 'Origin not allowed' }, 403, headers);

    const url = new URL(request.url);
    if (url.pathname !== '/api/meta-event') return json({ error: 'Not found' }, 404, headers);
    if (!env.META_PIXEL_ID || !/^\d{5,20}$/.test(String(env.META_PIXEL_ID))) {
      return json({ error: 'Worker is missing a valid META_PIXEL_ID variable.' }, 500, headers);
    }
    if (!env.META_ACCESS_TOKEN) return json({ error: 'Worker is missing META_ACCESS_TOKEN secret.' }, 500, headers);
    const contentLength = Number(request.headers.get('Content-Length') || 0);
    if (contentLength > 10000) return json({ error: 'Request too large' }, 413, headers);

    let incoming;
    try { incoming = await request.json(); }
    catch (_) { return json({ error: 'Invalid JSON' }, 400, headers); }

    const eventName = String(incoming.event_name || '');
    const eventId = String(incoming.event_id || '');
    if (!ALLOWED_EVENTS.has(eventName)) return json({ error: 'Event name not allowed' }, 400, headers);
    if (!/^[A-Za-z0-9_-]{8,100}$/.test(eventId)) return json({ error: 'Invalid event_id' }, 400, headers);

    let eventUrl;
    try { eventUrl = new URL(String(incoming.event_source_url || '')); }
    catch (_) { return json({ error: 'Invalid event_source_url' }, 400, headers); }
    if (eventUrl.origin !== allowedOrigin) return json({ error: 'Event URL origin does not match ALLOWED_ORIGIN' }, 400, headers);
    eventUrl.search = '';
    eventUrl.hash = '';

    const userAgent = request.headers.get('User-Agent') || '';
    const event = {
      event_name: eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: 'website',
      event_source_url: eventUrl.toString(),
      user_data: {
        client_user_agent: userAgent.slice(0, 500)
      },
      custom_data: cleanCustomData(incoming.custom_data)
    };

    const payload = { data: [event] };
    if (env.META_TEST_EVENT_CODE) payload.test_event_code = String(env.META_TEST_EVENT_CODE).trim();

    const apiVersion = /^v\d+\.\d+$/.test(String(env.META_API_VERSION || ''))
      ? String(env.META_API_VERSION)
      : 'v25.0';
    const endpoint = 'https://graph.facebook.com/' + apiVersion + '/' + env.META_PIXEL_ID + '/events?access_token=' + encodeURIComponent(env.META_ACCESS_TOKEN);

    let metaResponse;
    try {
      metaResponse = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (_) {
      return json({ error: 'Could not reach Meta Conversions API.' }, 502, headers);
    }

    const responseText = await metaResponse.text();
    let result;
    try { result = JSON.parse(responseText); }
    catch (_) { result = { message: 'Meta returned a non-JSON response.' }; }

    if (!metaResponse.ok) {
      return json({ error: 'Meta rejected the event.', meta: result }, 502, headers);
    }
    return json({ ok: true, meta: result }, 200, headers);
  }
};
