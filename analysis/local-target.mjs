import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
export const fixturePath='analysis/private/local-fixture.json';
export function localUrl(value) {
  if(typeof value!=='string' || !/^http:\/\/(localhost|127\.0\.0\.1)(?::[0-9]+)?\/?$/i.test(value)) throw new Error('Only literal localhost or 127.0.0.1 origins are allowed.');
  let url;
  try { url=new URL(value); } catch { throw new Error('Explicit local HTTP URL required; no remote fallback.'); }
  if(url.protocol!=='http:' || !['localhost','127.0.0.1'].includes(url.hostname) || url.username || url.password || url.search || url.hash || !['','/'].includes(url.pathname)) throw new Error('Only localhost or 127.0.0.1 HTTP origins are allowed.');
  return url.origin;
}
export function localTarget(env=process.env) {
  const url=localUrl(env.LOCAL_SUPABASE_URL);
  if(!env.LOCAL_SUPABASE_SERVICE_ROLE_KEY) throw new Error('Missing LOCAL_SUPABASE_SERVICE_ROLE_KEY.');
  const localFetch=(input,init)=>{
    const destination=new URL(input instanceof Request?input.url:String(input));
    if(destination.origin!==url) throw new Error('Refusing non-local API request.');
    return fetch(input,{...init,redirect:'error'});
  };
  return { url,admin:createClient(url,env.LOCAL_SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:localFetch}}) };
}
export function localFixture(url) {
  const f=JSON.parse(fs.readFileSync(fixturePath,'utf8'));
  if(f.url!==url || f.marker!=='centsibility-synthetic-local') throw new Error('Local fixture target or marker mismatch.');
  return f;
}
