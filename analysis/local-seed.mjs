import fs from 'node:fs';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { localTarget,localFixture,fixturePath } from './local-target.mjs';
const {url,admin}=localTarget(); // Validation runs before any request or fixture mutation.
if(process.argv.includes('--teardown')) {
  const f=localFixture(url);
  const {data,error}=await admin.auth.admin.getUserById(f.parentId);
  if(error || data.user?.user_metadata?.synthetic_marker!==f.marker || data.user?.user_metadata?.synthetic_run!==f.run) throw new Error('Synthetic identity mismatch; refusing deletion.');
  if(f.kidId) {
    const {data:kid,error:lookup}=await admin.from('kids').select('parent_id,name').eq('id',f.kidId).maybeSingle();
    if(lookup || (kid && (kid.parent_id!==f.parentId || kid.name!=='Synthetic local child'))) throw new Error('Synthetic child mismatch; refusing deletion.');
    const {error:removed}=await admin.from('kids').delete().eq('id',f.kidId).eq('parent_id',f.parentId);
    if(removed) throw new Error('Child cleanup failed; manifest retained.');
  }
  const {error:removed}=await admin.auth.admin.deleteUser(f.parentId);
  if(removed) throw new Error('Parent cleanup failed; manifest retained.');
  fs.unlinkSync(fixturePath);console.log('Removed local synthetic fixture only.');
} else {
  if(fs.existsSync(fixturePath)) throw new Error('Local manifest exists; tear down before seeding again.');
  // Never seed an API database containing restored real children or accounts.
  const {count,error:lookup}=await admin.from('kids').select('id',{head:true,count:'exact'});
  const {data:users,error:authError}=await admin.auth.admin.listUsers({page:1,perPage:1});
  if(lookup || authError || count!==0 || users.users.length!==0) throw new Error('Synthetic AI API database must have no existing users or children. Use a separate fresh local stack.');
  const run=crypto.randomUUID(),marker='centsibility-synthetic-local';
  const email=`synthetic-${run}@example.invalid`,password=crypto.randomBytes(24).toString('base64url');
  const pin=String(crypto.randomInt(100000,1000000)),sessionToken=crypto.randomBytes(32).toString('hex');
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{display_name:'Synthetic local parent',synthetic_marker:marker,synthetic_run:run}});
  if(error) throw new Error('Local synthetic parent creation failed.');
  const f={url,marker,run,parentId:data.user.id,email,password,pin,sessionToken,kidId:null};
  fs.mkdirSync('analysis/private',{recursive:true});fs.writeFileSync(fixturePath,JSON.stringify(f,null,2),{mode:0o600});
  const {data:kid,error:kidError}=await admin.from('kids').insert({parent_id:f.parentId,name:'Synthetic local child',comfort_name:'Test Buddy',username:`synthetic_${run.replaceAll('-','')}`,login_code:`SYN${run.replaceAll('-','').slice(0,16)}`,hashed_pin:await bcrypt.hash(pin,10),session_token:sessionToken,balance:10,coins:0}).select('id').single();
  if(kidError) throw new Error('Child creation failed; run --teardown using the retained manifest.');
  f.kidId=kid.id;fs.writeFileSync(fixturePath,JSON.stringify(f,null,2),{mode:0o600});console.log('Created one local synthetic parent and child. Credentials remain in the ignored manifest.');
}
