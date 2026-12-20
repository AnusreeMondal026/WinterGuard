'use strict';
const $=s=>document.querySelector(s);
const API=(new URLSearchParams(location.search).get('api')||window.WINTERGUARD_API||'').replace(/\/$/,'');
let S=null,busy=false;
const fmt=t=>new Date(t*1000).toLocaleTimeString('en-IN',{hour12:false});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function api(path,method='GET',body){
  const r=await fetch(API+path,{method,headers:body?{'content-type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j;
}
function conn(ok,t){const c=$('#conn');c.textContent=t;c.classList.toggle('bad',!ok)}
async function refresh(){try{S=await api('/state');conn(true,'Connected to AWS API');render()}catch(e){conn(false,'API unreachable')}}
function note(t,warn){const m=$('#msg');m.textContent=t||'';m.className='note'+(warn?' warn':'')}
async function act(fn){if(busy)return;busy=true;try{await fn()}catch(e){note(e.message,true)}busy=false;refresh()}
function render(){
  const c=S.checkins[0],p=S.profile,t=p.timings,inc=S.incidents[0];
  const st=$('#status');
  if(!c){st.textContent='No check-in yet';st.className='pill'}
  else if(c.status==='PENDING'){st.textContent='Waiting for response';st.className='pill amber'}
  else if(c.status==='MISSED'){st.textContent='Missed check-in';st.className='pill red'}
  else{st.textContent='Completed: '+c.response;st.className='pill green'}
  // escalation clock
  const steps=[['Check-in sent',!!c],['Reminder to Ramesh (+'+t.reminder+'s)',c&&c.reminderCount>0],['Primary caregiver alerted (+'+t.primary+'s)',!!inc],
    ['Secondary caregiver alerted',inc&&['SECONDARY','VERIFY','RESOLUTION_OVERDUE','AWAITING_MANUAL_VERIFICATION'].includes(inc.stage)],
    ['Urgent welfare verification',inc&&['VERIFY','AWAITING_MANUAL_VERIFICATION'].includes(inc.stage)],['Safety verified by caregiver',inc&&inc.status==='RESOLVED']];
  let nowSet=!!((inc&&inc.status==='RESOLVED')||(c&&c.status==='COMPLETED'));$('#clock').innerHTML=steps.map(([l,d])=>{const cls=d?'done':(!nowSet&&c?(nowSet=true,'now'):'');return `<div class="step ${cls}"><i></i>${esc(l)}</div>`}).join('');
  // incident
  const box=$('#inc');
  if(!S.incidents.length)box.innerHTML='<p class="muted">No incident. Let a check-in go unanswered, or press “I need assistance” / “Emergency help”.</p>';
  else box.innerHTML=S.incidents.slice(0,2).map(i=>{
    const pill={RESOLVED:'green',ACKNOWLEDGED:'amber'}[i.status]||'red',cg=p.caregivers;
    let actions='';
    if(i.status!=='RESOLVED')actions=`<div class="row"><b>Acknowledge as:</b>${cg.map(g=>`<button class="btn btn-outline" data-ack="${i.incidentId}" data-cg="${g.id}">${esc(g.name)} (${g.role})</button>`).join('')}</div>`+
      (i.status==='ACKNOWLEDGED'?`<div class="row"><select id="m-${i.incidentId}"><option value="DIRECT_CONTACT">Spoke to them directly</option><option value="IN_PERSON">Verified in person</option><option value="ASSISTANCE_PROVIDED">Assistance provided</option><option value="FALSE_ALARM">False alarm</option></select><input id="n-${i.incidentId}" placeholder="Notes (optional)"><button class="btn btn-primary" data-res="${i.incidentId}" data-cg="${i.assignedCaregiverId}">Record verified resolution</button></div>`:'');
    return `<div class="incident ${i.status==='RESOLVED'?'resolved':'open'}"><div class="tags"><span class="status ${pill}">${i.status}</span><span class="status gray">${i.type}</span><span class="status ${i.priority==='URGENT'?'red':'amber'}">${i.priority}</span></div><b>${esc(i.incidentId)}</b><p class="muted">Stage: ${esc(i.stage)}${i.assignedCaregiverId?' · owner '+esc(i.assignedCaregiverId):''}${i.resolutionMethod?' · '+esc(i.resolutionMethod):''}</p>${actions}</div>`}).join('');
  $('#tl').innerHTML=S.events.slice().reverse().map(e=>`<li><time>${fmt(e.ts)}</time><span class="dot k-${e.kind}"></span><span>${esc(e.text)}</span></li>`).join('')||'<li class="muted">Nothing yet.</li>';
  $('#nt').innerHTML=S.notifications.slice().reverse().map(n=>`<tr><td>${fmt(n.createdAt)}</td><td>${esc(n.recipientName)}</td><td>${esc(n.stage)}</td><td><span class="status ${n.status==='PUBLISHED'?'green':n.status==='FAILED'?'red':'gray'}">${n.status}</span></td><td><code>${esc(n.snsMessageId||'-')}</code></td></tr>`).join('');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='start')act(async()=>{await api('/checkins/start','POST');note('Check-in sent. Now wait, or answer.')});
  if(b.dataset.r)act(async()=>{const r=await api('/checkins/respond','POST',{response:b.dataset.r,requestId:'REQ-'+Date.now()+'-'+Math.random().toString(36).slice(2,6)});note(r.message,b.dataset.r==='SOS')});
  if(b.dataset.ack)act(()=>api(`/incidents/${b.dataset.ack}/acknowledge`,'POST',{caregiverId:b.dataset.cg}));
  if(b.dataset.res){const id=b.dataset.res;act(()=>api(`/incidents/${id}/resolve`,'POST',{caregiverId:b.dataset.cg,method:$('#m-'+id).value,notes:$('#n-'+id).value}))}
  if(b.id==='reset')act(async()=>{await api('/admin/reset','POST');note('Demo data reset.')});
});
if(!API){$('#setup').hidden=false;conn(false,'Not configured')}
else{$('#main').hidden=false;refresh();setInterval(refresh,2000);
  setInterval(()=>{if($('#auto').checked)api('/admin/tick','POST').catch(()=>{})},3000)}
