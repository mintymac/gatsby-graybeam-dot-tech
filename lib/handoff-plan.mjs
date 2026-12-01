const areas = [
  [/\b(bookings?|appointments?|calendars?|reservations?|scheduling)\b/i, 'Bookings and appointments', 'Identify the booking administrator, calendar owner and reminder sender. Have the incoming operator make and cancel a test booking and check the confirmation.'],
  [/\b(shop|store|orders?|ecommerce|retail|pos|checkout|shopify)\b/i, 'Orders and fulfilment', 'List the storefront, checkout, order inbox and fulfilment accounts. Ask the buyer to trace a test order to the person who fulfils it.'],
  [/\b(pay|payments?|billing|invoic(?:e|es|ing)|refunds?|fees|stripe|deposits?)\b/i, 'Payments and billing', 'Identify the payment administrator and settlement owner. Verify access to a sample transaction and agree who handles refunds and the next charge.'],
  [/\b(register|registrations?|club|league|membership|members|teams?|volunteers?|board)\b/i, 'Membership and registration', 'Trace a signup through the roster, payment record and confirmation message. Assign someone to verify access before the next registration window.'],
  [/\b(mail|e-?mail|workspace|inbox|microsoft|outlook|gmail|tenant|shared)\b/i, 'Mail and account recovery', 'Agree which addresses and data transfer and who keeps any shared tenant. Test incoming mail and recovery access with the outgoing administrator present.'],
  [/\b(domain|dns|website|hosting|wordpress|registrar|web)\b/i, 'Website and domain control', 'Identify the registrar, DNS host, website host and renewal payer. Have the buyer verify access and record the next renewal from the provider.'],
  [/\b(files?|documents?|drive|records?|photos?|dropbox|onedrive)\b/i, 'Files and business records', 'List the shared folders that daily work depends on. Agree which records transfer and ask the buyer to open a representative file using their own account.'],
  [/\b(social|instagram|facebook|advertising|marketing|campaigns?|newsletter)\b/i, 'Customer communications', 'Identify page administrators, campaign contacts and billing owners. Ask the new operator to open the shared drafts and confirm the recovery contact.'],
  [/\b(phone|calls?|voicemail|sms|dispatch)\b/i, 'Calls and messages', 'Record the phone provider, number owner and routing contact. Test an inbound call with the incoming operator and record where it arrives.'],
];
export function makePlan(description) {
  const steps = areas.filter(([pattern]) => pattern.test(description)).map(([,title,task]) => ({title,task}));
  if (!steps.length) steps.push({title:'Map your day-one workflow',task:'Walk through one customer interaction from start to finish. Record the tools, people and recovery accounts it touches, then ask the incoming operator to repeat it.'});
  return steps.concat([
    {title:'Confirm the running costs',task:'Request recent invoices for services in scope. Record price, currency, billing period, next charge and payer. Separate shared and per-seat charges.'},
    {title:'Agree what changes hands',task:'Give each asset a disposition, a named seller action, a due date and a check the buyer can perform. Resolve shared ownership before freezing the schedule.'},
    {title:'Record delivery and acceptance',task:'Keep the seller’s delivery reference and the buyer’s confirmation. Give each unfinished item an owner and deadline. Retain the closing receipt and ledger digest.'},
  ]);
}
export function composePlan(steps) {
  const subject = 'Your GrayBeam Handoff starter plan';
  const intro = 'Use these checks with the outgoing and incoming owners. Attach evidence as you confirm each item.';
  const sample = 'https://www.graybeam.tech/handoff/example/';
  const text = [subject, intro, ...steps.map(({title, task}, i) => (i + 1) + '. ' + title + '\n' + task), 'See a sample report: ' + sample, 'For a managed inventory, reply to origin@graybeam.tech.'].join('\n\n');
  // All fragments in the message come from the plan catalogue.
  const html = '<!doctype html><html lang="en"><body style="margin:0;background:#f2eef5;color:#25212b;font:16px/1.55 Arial,sans-serif"><div style="max-width:600px;margin:20px auto;background:#fff"><div style="padding:24px 28px;background:#24192d;color:#fff"><strong>GrayBeam</strong> &nbsp; / &nbsp; Handoff</div><div style="padding:24px 28px"><h1 style="font:32px Georgia,serif">Your handoff starter plan</h1><p>'+intro+'</p><ol style="padding-left:24px">'+steps.map(s=>'<li style="margin:18px 0"><strong>'+s.title+'</strong><br>'+s.task+'</li>').join('')+'</ol><p><a href="'+sample+'" style="color:#64378a">Read the sample report</a></p><p>For a managed inventory, reply to this email.</p></div></div></body></html>';
  return {subject,text,html};
}
