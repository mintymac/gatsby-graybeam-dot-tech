import test from 'node:test';
import assert from 'node:assert/strict';
import {makePlan,composePlan} from '../lib/handoff-plan.mjs';
import {handle} from '../netlify/functions/handoff-plan.mjs';
const env={HANDOFF_RESEND_KEY:'mock'};
const input={description:'We take appointments and deposits; our team handles invoices.',email:'test@example.org'};
const request=data=>new Request('https://www.graybeam.tech/api/handoff/plan',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://www.graybeam.tech'},body:JSON.stringify(data)});
test('plan selects relevant checks and excludes submitted prose from messages',()=>{
 const steps=makePlan(input.description+' https://untrusted.example/');
 const message=composePlan(steps);
 assert.match(message.html,/Bookings and appointments/); assert.match(message.text,/Payments and billing/);
 assert.doesNotMatch(JSON.stringify(message),/untrusted|fulfilment/); assert.match(makePlan('We make bread.')[0].title,/day-one/);
});
test('sender is required and invalid submissions never send',async()=>{
 const noSend=()=>assert.fail('unexpected delivery');
 assert.equal((await handle(request(input),{},noSend)).status,503);
 for(const change of [{email:'two@a.com,three@a.com'},{email:'a@a.com\r\nBCC:b@b.com'},{description:'hi'},{website:'spam'}]) assert.equal((await handle(request({...input,...change}),env,noSend)).status,400);
 assert.equal((await handle(new Request('https://www.graybeam.tech/api/handoff/plan'),env)).status,200);
});
test('only provider acceptance succeeds, identical retries share a key',async()=>{
 const keys=[];
 const send=async(url,init)=>{keys.push(init.headers['Idempotency-Key']); const mail=JSON.parse(init.body);assert.deepEqual(mail.to,[input.email]);assert.match(mail.html,/GrayBeam/); return Response.json({id:'test-message'});};
 for(let i=0;i<2;i++)assert.equal((await handle(request(input),env,send)).status,202);
 assert.equal(keys[0],keys[1]);
 assert.equal((await handle(request(input),env,async()=>Response.json({error:'fail'},{status:403}))).status,502);
 assert.equal((await handle(request(input),env,async()=>{throw Error('timeout')})).status,502);
});
