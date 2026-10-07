import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
export const fixturePath='analysis/staging-fixture.local';
export function stagingTarget() {
  const required=['STAGING_SUPABASE_URL','STAGING_SUPABASE_SERVICE_ROLE_KEY','STAGING_PROJECT_REF'];
  for(const name of required) if(!process.env[name]) throw new Error(`Missing ${name}; no production fallback is permitted.`);
  const url=new URL(process.env.STAGING_SUPABASE_URL);
  const ref=process.env.STAGING_PROJECT_REF;
  const configured=fs.readFileSync('supabase/config.toml','utf8').match(/project_id\s*=\s*"([^"]+)"/)?.[1];
  const repoUrls=['.env','.env.local'].filter(p=>fs.existsSync(p)).flatMap(p=>[...fs.readFileSync(p,'utf8').matchAll(/^VITE_SUPABASE_URL\s*=\s*["']?([^\s"']+)/gm)].map(m=>m[1]));
  if(url.protocol!=='https:' || url.hostname!==`${ref}.supabase.co` || ref===configured || repoUrls.some(u=>new URL(u).hostname===url.hostname)) throw new Error('Target must be an explicitly named separate staging project, not any repo-configured project.');
  return {ref,url:url.origin,admin:createClient(url.origin,process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})};
}
export function stagingFixture(ref) {
  const f=JSON.parse(fs.readFileSync(fixturePath,'utf8'));
  if(f.ref!==ref || f.marker!=='centsibility-synthetic-staging') throw new Error('Fixture does not belong to this staging project.');
  return f;
}
