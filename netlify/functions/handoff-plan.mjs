import { createHash } from 'node:crypto';
import { composePlan, makePlan } from '../../lib/handoff-plan.mjs';

export const config = { path:'/api/handoff/plan', rateLimit:{ windowLimit:6, windowSize:120, aggregateBy:['ip','domain'] } };
const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function handle(request, env, send=fetch) {
  const ready = Boolean(env.HANDOFF_RESEND_KEY);
  if (request.method === 'GET') return json({emailAvailable:ready});
  if (request.method !== 'POST') return json({error:'Use the Handoff form.'},405);
  if (!ready) return json({error:'Email delivery is currently unavailable.'},503);
  const origin = request.headers.get('origin');
  if (!['https://graybeam.tech','https://www.graybeam.tech'].includes(origin)) return json({error:'Open the form on graybeam.tech.'},403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return json({error:'Expected JSON.'},415);
  const raw = await request.text();
  if (Buffer.byteLength(raw)>12000) return json({error:'Shorten your description.'},413);
  let data;
  try { data=JSON.parse(raw); } catch { return json({error:'Check your submission.'},400); }
  if (!data || typeof data.email!=='string' || typeof data.description!=='string' || data.website) return json({error:'Check your submission.'},400);
  const email=data.email.trim(), description=data.description.trim();
  if (email.length>254 || !/^[^\s@,;<>:"\\]+@(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(email) || description.length<10 || description.length>1500) return json({error:'Enter one email address and a description of 10–1,500 characters.'},400);
  const plan=composePlan(makePlan(description));
  const message={from:'GrayBeam Handoff <handoff@graybeam.tech>',to:[email],reply_to:'origin@graybeam.tech',...plan};
  const key=createHash('sha256').update(JSON.stringify(message)).digest('hex');
  try {
    const response=await send('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.HANDOFF_RESEND_KEY,'Content-Type':'application/json','Idempotency-Key':'handoff/'+key},body:JSON.stringify(message),signal:AbortSignal.timeout(8500)});
    if (response.ok && (await response.json()).id) return json({state:'accepted'},202);
  } catch { /* The provider may already have the message. An identical retry uses the same key. */ }
  return json({error:'We couldn’t confirm email delivery. Your plan is available below. You can retry.'},502);
}
export default request => handle(request,process.env);
