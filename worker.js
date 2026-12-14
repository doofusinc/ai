// Cloudflare Worker: set OPENROUTER_API_KEY as a secret in Cloudflare.
// Set ALLOWED_ORIGIN to your exact GitHub Pages origin, e.g. https://username.github.io
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Title',
      'Vary': 'Origin'
    };
    const json = (value, status = 200) => new Response(JSON.stringify(value), {
      status, headers: { 'Content-Type': 'application/json', ...cors }
    });
    if (!allowed || origin !== allowed) return new Response('Forbidden', {status:403});
    if (request.method === 'OPTIONS') return new Response(null, {status:204,headers:cors});
    if (request.method !== 'POST') return json({error:{message:'Method not allowed'}},405);
    if (!env.OPENROUTER_API_KEY) return json({error:{message:'Worker API key is not configured'}},500);
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > 100000) return json({error:{message:'Request too large'}},413);
    let body;
    try { body = await request.json(); } catch { return json({error:{message:'Invalid JSON'}},400); }
    if (!body || !Array.isArray(body.messages) || body.messages.length > 41 ||
        typeof body.model !== 'string' || body.model.length > 150 ||
        body.messages.some(m => !['system','user','assistant'].includes(m.role) || typeof m.content !== 'string' || m.content.length > 16000) ||
        JSON.stringify(body).length > 100000) return json({error:{message:'Invalid request'}},400);
    try {
      const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method:'POST', headers: {
          'Authorization': 'Bearer ' + env.OPENROUTER_API_KEY,
          'Content-Type': 'application/json', 'X-Title':'Marlon AI'
        },
        body: JSON.stringify({model:body.model,messages:body.messages,max_completion_tokens: Math.min(8192, Math.max(256, Number(body.max_tokens)||2048))})
      });
      return new Response(await upstream.text(), {status:upstream.status,headers:{'Content-Type':'application/json',...cors}});
    } catch { return json({error:{message:'OpenRouter connection failed'}},502); }
  }
};
