import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';

export function prepareInput(body) {
  if (!body || !['en-US','ml-IN'].includes(body.language) || !Array.isArray(body.messages) ||
      body.messages.length < 1 || body.messages.length > 7) throw new Error('Invalid request');
  const messages = body.messages.map(m => {
    if (!m || !['user','assistant'].includes(m.role) || typeof m.content !== 'string' ||
        !m.content.trim() || m.content.length > 6000) throw new Error('Invalid message');
    return { role: m.role, content: m.content };
  });
  if (messages.at(-1).role !== 'user') throw new Error('Expected a user message');
  return {
    model: process.env.OPENAI_MODEL || 'gpt-5-mini',
    store: false,
    max_output_tokens: 500,
    instructions: 'You are Aura, a warm, respectful wellness companion. Reply in ' +
      (body.language === 'ml-IN' ? 'natural Malayalam in Malayalam script' : 'English') +
      '. Listen and reflect briefly. Ask at most one gentle question. Offer small optional calming steps. ' +
      'Do not diagnose, prescribe, claim to monitor the user, or present yourself as a human or therapist. ' +
      'If the user may be in immediate danger, encourage contacting local emergency services and a trusted person. ' +
      'Keep the response concise and suitable for reading aloud.',
    input: messages
  };
}

export function extractReply(data) {
  return (data.output || []).filter(item => item.type === 'message')
    .flatMap(item => item.content || []).filter(part => part.type === 'output_text')
    .map(part => part.text || '').join('\n').trim();
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
      res.end(JSON.stringify(data));
    };
    if (req.method === 'GET') {
      const files = {'/':'index.html','/index.html':'index.html','/style.css':'style.css',
        '/app.js':'app.js','/platform.js':'platform.js','/companion.js':'companion.js','/health-link.js':'health-link.js','/sw.js':'sw.js',
        '/manifest.webmanifest':'manifest.webmanifest','/icons/aura-192.png':'icons/aura-192.png',
        '/icons/aura-512.png':'icons/aura-512.png'};
      const file = files[req.url];
      if (!file) return send(404, {error:'Not found'});
      try {
        const bytes = await readFile(new URL('../aura-companion/' + file, import.meta.url));
        const ext = file.split('.').at(-1);
        const mime = {html:'text/html',css:'text/css',js:'text/javascript',webmanifest:'application/manifest+json',png:'image/png'};
        res.writeHead(200, {'Content-Type':mime[ext] || 'application/octet-stream'});
        return res.end(bytes);
      } catch { return send(404, {error:'Website files unavailable'}); }
    }
    if (req.method !== 'POST' || req.url !== '/api/reply') return send(404, {error:'Not found'});
    if (!process.env.OPENAI_API_KEY) return send(503, {error:'Service not configured'});
    try {
      let size = 0; const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 50000) return send(413, {error:'Request too large'});
        chunks.push(chunk);
      }
      const input = prepareInput(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      const response = await fetch('https://api.openai.com/v1/responses', {
        method:'POST',
        headers:{'Content-Type':'application/json', Authorization:'Bearer ' + process.env.OPENAI_API_KEY},
        body:JSON.stringify(input),
        signal:AbortSignal.timeout(40000)
      });
      if (!response.ok) return send(502, {error:'AI service unavailable'});
      const reply = extractReply(await response.json());
      return reply ? send(200, {reply}) : send(502, {error:'Empty reply'});
    } catch {
      return send(400, {error:'Request could not be completed'});
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8787);
  createServer().listen(port, '127.0.0.1', () => {
    console.log('Aura development service listening on http://127.0.0.1:' + port);
  });
}
