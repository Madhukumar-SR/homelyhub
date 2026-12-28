import assert from 'node:assert/strict';
const base=process.env.HUB_TEST_URL||'https://homelyhub-madhu.onrender.com';
const api=(action,options)=>fetch(base+'/api/hub?action='+action,{...options,signal:AbortSignal.timeout(90000)});
const times=[];for(let i=0;i<10;i++){const t=performance.now();const r=await api('properties');assert.equal(r.status,200);assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.equal(r.headers.get('x-frame-options'),'DENY');assert.ok(Array.isArray((await r.json()).properties));times.push(performance.now()-t);}
for(const action of ['workspace','mybookings']){const r=await api(action);assert.equal(r.status,401);}
const r=await api('demoPayment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'invalid',confirm:true})});assert.equal(r.status,400);
times.sort((a,b)=>a-b);console.log(JSON.stringify({checks:'passed',samples:times.length,medianMs:Math.round((times[4]+times[5])/2),p95Ms:Math.round(times[9])},null,2));
