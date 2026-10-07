import fs from 'node:fs';
import {stagingTarget,stagingFixture,fixturePath} from './staging-target.mjs';
const {ref,admin}=stagingTarget(),fixture=stagingFixture(ref);
const {data,error}=await admin.auth.admin.getUserById(fixture.parentId);
if(error || data.user?.user_metadata?.synthetic_marker!==fixture.marker || data.user?.user_metadata?.synthetic_run!==fixture.run) throw new Error('Parent identity/marker mismatch; refusing deletion.');
if(fixture.kidId) {
  const {data:kid,error:lookupError}=await admin.from('kids').select('parent_id,name').eq('id',fixture.kidId).maybeSingle();
  if(lookupError || (kid && (kid.parent_id!==fixture.parentId || kid.name!=='Synthetic staging child'))) throw new Error('Child identity mismatch; refusing deletion.');
  const {error:deleteError}=await admin.from('kids').delete().eq('id',fixture.kidId).eq('parent_id',fixture.parentId);
  if(deleteError) throw new Error('Synthetic child teardown failed.');
}
const {error:deleteError}=await admin.auth.admin.deleteUser(fixture.parentId);
if(deleteError) throw new Error('Synthetic parent teardown failed. Manifest retained for retry.');
fs.unlinkSync(fixturePath);
console.log('Removed the synthetic child and parent, their cascading database records and local test credentials.');
