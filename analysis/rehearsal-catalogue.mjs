import fs from 'node:fs';
import { sourceUrl } from '../tests/runtime/source-loader.mjs';
// The DB snapshot contains catalogue public fields only. Quotes are never requested.
const snapshot=JSON.parse(fs.readFileSync('analysis/private/rehearsal-after.json','utf8'));
const {getCuratedSymbols}=await import(await sourceUrl('supabase/functions/_shared/market.ts'));
const builder={select(){return this},eq(){return this},order(){return this},then(resolve){resolve({data:snapshot.symbols.filter(r=>r.active),error:null})}};
const rows=await getCuratedSymbols({from:table=>{if(table!=='market_symbols')throw new Error('Unexpected query');return builder;}});
if(rows.length!==27 || !rows.some(r=>r.symbol==='NVDA') || rows.some(r=>r.verified!==true || !r.halal_source || !r.halal_checked_on))throw new Error('Unexpected verified catalogue');
fs.writeFileSync('analysis/private/rehearsal-catalogue.json',JSON.stringify({label:'CONFIRMED',scope:'Real local DB rows through actual helper; mocked transport, not HTTP Edge execution',count:rows.length,nvda_verified:rows.find(r=>r.symbol==='NVDA').verified},null,2));
console.log('CONFIRMED: 27 local catalogue rows, NVDA and verified metadata through actual helper. Local Edge response still requires HTTP check.');
