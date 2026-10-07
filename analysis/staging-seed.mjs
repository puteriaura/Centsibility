import fs from 'node:fs';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { stagingTarget,fixturePath } from './staging-target.mjs';
const {ref,admin}=stagingTarget();
if(fs.existsSync(fixturePath)) throw new Error('A fixture manifest already exists. Tear it down before seeding again.');
const run=crypto.randomUUID(), marker='centsibility-synthetic-staging';
const email=`synthetic-${run}@example.invalid`,password=crypto.randomBytes(24).toString('base64url');
const pin=String(crypto.randomInt(100000,1000000)),sessionToken=crypto.randomBytes(32).toString('hex');
const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{display_name:'Synthetic staging parent',synthetic_marker:marker,synthetic_run:run}});
if(error) throw new Error('Synthetic parent creation failed.');
const fixture={ref,marker,run,parentId:data.user.id,email,password,pin,sessionToken,kidId:null};
// Save immediately so partial creation is recoverable. This ignored file contains test-only secrets.
fs.writeFileSync(fixturePath,JSON.stringify(fixture,null,2),{mode:0o600});
const {data:kid,error:kidError}=await admin.from('kids').insert({parent_id:fixture.parentId,name:'Synthetic staging child',comfort_name:'Test Buddy',username:`synthetic_${run.replaceAll('-','')}`,login_code:`SYN${run.replaceAll('-','').slice(0,16)}`,hashed_pin:await bcrypt.hash(pin,10),session_token:sessionToken,balance:10,coins:0}).select('id').single();
if(kidError) { console.error('Synthetic child creation failed; run teardown to remove the recorded synthetic parent.');process.exitCode=1; }
else { fixture.kidId=kid.id;fs.writeFileSync(fixturePath,JSON.stringify(fixture,null,2),{mode:0o600});console.log('Created one synthetic parent and one synthetic child in the explicitly selected staging project. Test credentials are in the ignored local manifest.'); }
