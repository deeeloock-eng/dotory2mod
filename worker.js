/** 도토리마을 3.0 관리자 인증 Worker
 * Cloudflare Worker Secrets: ADMIN_PASSWORD, ADMIN_SESSION_SECRET
 * Allowed origin: https://deeeloock-eng.github.io
 */
const ORIGIN = 'https://deeeloock-eng.github.io';
const enc = new TextEncoder();
function safeEqual(a, b) {
  const aa = enc.encode(String(a)), bb = enc.encode(String(b));
  let diff = aa.length ^ bb.length;
  const n = Math.max(aa.length, bb.length);
  for (let i = 0; i < n; i++) diff |= (aa[i % (aa.length || 1)] || 0) ^ (bb[i % (bb.length || 1)] || 0);
  return diff === 0;
}
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function sign(payload, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(body));
  return body + '.' + b64url(sig);
}
async function verify(token, secret) {
  if (!token || token.length > 2048) return false;
  const [body, sig] = token.split('.'); if (!body || !sig) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['verify']);
  let raw; try { raw = Uint8Array.from(atob(sig.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0)); } catch { return false; }
  const ok = await crypto.subtle.verify('HMAC', key, raw, enc.encode(body)); if (!ok) return false;
  try { const p = JSON.parse(atob(body.replace(/-/g,'+').replace(/_/g,'/'))); return p.role === 'admin' && p.exp > Math.floor(Date.now()/1000); } catch { return false; }
}
function response(data, status=200) { return new Response(JSON.stringify(data), {status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':ORIGIN,'vary':'Origin'}}); }
export default {
 async fetch(request, env) {
  const origin = request.headers.get('Origin');
  if (origin !== ORIGIN) return response({error:'origin_not_allowed'},403);
  if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type, authorization','access-control-max-age':'86400','vary':'Origin'}});
  if (request.method !== 'POST') return response({error:'method_not_allowed'},405);
  if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET || env.ADMIN_SESSION_SECRET.length < 32) return response({error:'server_not_configured'},503);
  const url = new URL(request.url);
  if (url.pathname === '/admin/verify') {
   let body; try { body=await request.json(); } catch { return response({error:'invalid_json'},400); }
   const supplied = typeof body.password === 'string' ? body.password : '';
   if (!supplied || supplied.length > 256 || !safeEqual(supplied, env.ADMIN_PASSWORD)) return response({error:'invalid_credentials'},401);
   const now=Math.floor(Date.now()/1000);
   const token=await sign({role:'admin',iat:now,exp:now+900},env.ADMIN_SESSION_SECRET);
   return response({token,expiresIn:900});
  }
  if (url.pathname === '/admin/check') {
   const token=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
   return verify(token,env.ADMIN_SESSION_SECRET) ? response({valid:true}) : response({valid:false},401);
  }
  return response({error:'not_found'},404);
 }
};
