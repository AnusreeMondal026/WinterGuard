'use strict';
const paths={
 shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="M8 12h2l2-4 2 8 2-4h1"/>',
 heart:'<path d="M20.8 8.6c0 4.4-8.8 10-8.8 10s-8.8-5.6-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 'check-circle':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 snowflake:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 'bell-ring':'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M2 8a10 10 0 0 1 2-5M22 8a10 10 0 0 0-2-5"/>',
 smartphone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15l2 2 5-5"/>',
 'heart-hand':'<path d="M3 14h3l3 3h5a2 2 0 0 1 0 4H8l-5-3M14 15l3-3a2 2 0 0 1 3 3l-5 5M12 11S6 7 6 4.5A3 3 0 0 1 12 3a3 3 0 0 1 6 1.5C18 7 12 11 12 11Z"/>',
 alert:'<path d="M12 3 2 21h20L12 3ZM12 10v4M12 18h.01"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19 12l2-2-2-4-3 1-2-2V2h-4v3L8 7 5 6l-2 4 2 2-2 2 2 4 3-1 2 2v3h4v-3l2-2 3 1 2-4-2-2Z"/>',
 play:'<path d="m8 5 12 7-12 7V5Z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
 hand:'<path d="M8 13V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-2a5 5 0 0 1-4-2l-4-5a2 2 0 0 1 3-2l2 2"/>',
 phone:'<path d="M6 3H3c0 10 8 18 18 18v-5l-5-2-2 2c-4-2-6-4-8-8l2-2-2-3Z"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 inbox:'<path d="M4 3h16l2 12v6H2v-6L4 3Zm-2 12h6l2 3h4l2-3h6"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>'
};
const icon=(n)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[n]||paths.info)+'</svg>';
const hydrate=(root=document)=>root.querySelectorAll('[data-icon]').forEach(el=>{if(!el.innerHTML.trim())el.innerHTML=icon(el.dataset.icon)});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const key='winterguard-demo-v1';
const defaults=()=>({
 language:'en', cold:true, time:'09:00', reminder:30, primary:60, backup:15,
 clock:540, scenario:'missed', personStatus:'Pending', stage:'pending', selected:'INC-102',
 people:[{id:'r',name:'Ramesh Kumar',age:72,initials:'RK',status:'Pending',detail:'Awaiting today’s check-in'},{id:'s',name:'Sunita Devi',age:68,initials:'SD',status:'Checked in',detail:'9:05 AM · Self-reported okay'},{id:'m',name:'Mohan Singh',age:76,initials:'MS',status:'Urgent',detail:'Emergency help requested'},{id:'h',name:'Shanti Devi',age:70,initials:'SD',status:'Checked in',detail:'9:12 AM · Self-reported okay'}],
 contacts:[{id:'cg1',name:'Anita (demo)',kind:'Primary',available:true},{id:'cg2',name:'Vikram (demo)',kind:'Secondary',available:true}],
 incidents:[{id:'INC-102',person:'Mohan Singh',kind:'Emergency request',severity:'Urgent',status:'Open',assigned:'Unassigned',events:[{time:'09:02 AM',text:'Emergency help requested'},{time:'09:02 AM',text:'Simulated urgent caregiver notifications queued'}]}],
 events:[{time:'09:00 AM',text:'Daily check-in sent to Ramesh (simulated)'}],
 records:[{person:'Sunita Devi',time:'09:05 AM',status:'Checked in',response:'I am okay'},{person:'Shanti Devi',time:'09:12 AM',status:'Checked in',response:'I am okay'},{person:'Mohan Singh',time:'09:02 AM',status:'Urgent',response:'Emergency help'}]
});
let state;try{const s=JSON.parse(localStorage.getItem(key));state=s&&Array.isArray(s.people)&&Array.isArray(s.events)?{...defaults(),...s}:defaults()}catch{state=defaults()}
let filter='All', historyFilter='All', toastTimer;
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const timeText=(m)=>{let h=Math.floor(m/60)%24;return ((h+11)%12+1).toString().padStart(2,'0')+':'+String(m%60).padStart(2,'0')+' '+(h>=12?'PM':'AM')};
const now=()=>timeText(state.clock);
const color=(status)=>({'Checked in':'green','Resolved':'green','Pending':'amber','Reminder sent':'amber','Missed':'orange','Assistance needed':'orange','Urgent':'red','Open':'red','Acknowledged':'amber','Escalated':'orange','Active':'green','Unavailable':'gray'}[status]||'gray');
const badge=s=>'<span class="status '+color(s)+'">'+esc(s)+'</span>';
const btn=(label,action,variant='btn-outline',ico='')=>'<button class="btn '+variant+'" data-action="'+esc(action)+'">'+(ico?icon(ico):'')+esc(label)+'</button>';
const routeBtn=(label,route,variant='btn-outline',ico='')=>'<button class="btn '+variant+'" data-route="'+route+'">'+(ico?icon(ico):'')+esc(label)+'</button>';
const toast=(text)=>{const el=document.getElementById('toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500)};
function setR(status,detail){state.personStatus=status;const p=state.people.find(x=>x.id==='r');if(p){p.status=status;p.detail=detail}}
function log(text){state.events.push({time:now(),text});}
function record(status,response){state.records=state.records.filter(r=>r.person!=='Ramesh Kumar');state.records.unshift({person:'Ramesh Kumar',time:now(),status,response})}
function rIncident(){return state.incidents.find(x=>x.id==='INC-101')}
function openR(kind,severity){let inc=rIncident();if(!inc||inc.status==='Resolved'){inc={id:'INC-101',person:'Ramesh Kumar',kind,severity,status:'Open',assigned:'Unassigned',events:[]};state.incidents=state.incidents.filter(x=>x.id!=='INC-101');state.incidents.unshift(inc)}else if(severity==='Urgent'){inc.severity='Urgent';inc.kind=kind;inc.status='Open';inc.assigned='Unassigned'}return inc}
function eventFor(inc,text){inc.events.push({time:now(),text});log(text)}
function notify(stage,inc,fallback=true){
  const kind=stage==='secondary'?'Secondary':'Primary',contact=state.contacts.find(c=>c.kind===kind&&c.available);
  inc.notifications=inc.notifications||[];
  const token=stage+'|'+(contact?.id||'unavailable')+'|'+(inc.severity==='Urgent'?'urgent':'routine');
  if(inc.notifications.includes(token))return false;
  inc.notifications.push(token);
  if(contact){eventFor(inc,kind+' caregiver '+contact.name+' alerted (simulated)');return true}
  if(stage==='primary'){eventFor(inc,'Primary caregiver unavailable');if(fallback)return notify('secondary',inc)}
  else eventFor(inc,'No available backup — direct welfare verification needed');
  return false;
}
function respond(type){
  const inc=rIncident();
  if(type==='safe'){
    if(state.personStatus==='Checked in'&&['completed','resolved'].includes(state.stage)){toast('Today’s check-in is already recorded.');render();return}
    setR('Checked in',now()+' · Self-reported okay');record('Checked in','I am okay');log('Ramesh confirmed wellbeing');
    if(inc&&inc.status!=='Resolved'&&inc.severity!=='Urgent'){inc.status='Resolved';eventFor(inc,'Late check-in received; routine incident resolved');state.stage='resolved'}
    else if(inc&&inc.severity==='Urgent'&&inc.status!=='Resolved'){setR('Urgent','Self-report received; urgent verification remains open');eventFor(inc,'Self-report received; urgent incident requires separate verification');state.stage='urgent'}
    else state.stage='completed';
  }else if(type==='help'){
    if(inc?.severity==='Urgent'&&inc.status!=='Resolved'){eventFor(inc,'Additional assistance request recorded');setR('Urgent','Urgent verification remains open')}else if(inc?.status!=='Resolved'&&inc?.kind==='Assistance request'){log('Duplicate assistance request ignored')}else{
      setR('Assistance needed','Help requested at '+now());record('Assistance needed','I need assistance');const i=openR('Assistance request','Assistance needed');eventFor(i,'Assistance requested');notify('primary',i);state.stage='primary';state.followup=state.clock+Number(state.backup)}
  }else if(type==='sos'){
    if(inc?.severity==='Urgent'&&inc.status!=='Resolved'){log('Duplicate emergency request ignored')}else{setR('Urgent','Urgent help requested at '+now());record('Urgent','Emergency help');const i=openR('Emergency request','Urgent');eventFor(i,'Emergency help requested — immediate simulated alerts');notify('primary',i,false);notify('secondary',i);state.stage='urgent';state.followup=state.clock+Number(state.backup)}
  }
  state.selected='INC-101';persist();render();toast(type==='safe'?'Check-in recorded.':type==='help'?'Demo assistance request recorded.':'Demo urgent request recorded. No real alert sent.');
}
function advance(minutes){
  const old=state.clock;state.clock=Math.min(23*60+59,state.clock+minutes);
  const due=540;
  if(!state.cold&&['pending','reminded'].includes(state.stage)){toast('Monitoring is paused; no new enhanced reminders.');persist();render();return}
  if(state.stage==='pending'&&state.clock>=due+Number(state.reminder)){
      setR('Reminder sent','Gentle reminder sent · '+now());state.stage='reminded';log('Gentle reminder sent (simulated)');
  }
  if(state.stage==='reminded'&&state.clock>=due+Number(state.primary)){
      setR('Missed','Missed check-in · primary caregiver alerted');record('Missed','No response');
      const inc=openR('Missed check-in','Missed');eventFor(inc,'Missed check-in incident opened');notify('primary',inc);state.stage='primary';state.followup=due+Number(state.primary)+Number(state.backup);
  }
  let i=rIncident();
  if(i&&i.status!=='Resolved'&&['primary','urgent','acknowledged'].includes(state.stage)&&state.clock>=Number(state.followup||9999)){
    if(state.stage==='primary'||state.stage==='acknowledged'){const alerted=notify('secondary',i);i.status='Escalated';if(alerted){state.stage='secondary';state.followup=state.clock+Number(state.backup);setR(i.severity==='Urgent'?'Urgent':'Missed','Backup caregiver escalation · '+now())}else{eventFor(i,'Welfare verification still outstanding — keep incident open');state.stage='verification';setR('Urgent','Welfare verification needed')}}
    else{eventFor(i,'Urgent welfare verification is still outstanding');state.stage='verification';setR('Urgent','Urgent welfare verification outstanding')}
  }else if(i&&i.status!=='Resolved'&&state.stage==='secondary'&&state.clock>=Number(state.followup||9999)){
      i.status='Escalated';eventFor(i,'Welfare verification still outstanding — keep incident open');state.stage='verification';setR('Urgent','Welfare verification needed');
  }
  if(old===state.clock)toast('End of demo day reached. Reset to start again.');else toast('Demo time advanced to '+now());persist();render();
}
function resetR(scenario){
  state.scenario=scenario;state.clock=540;state.stage='pending';state.followup=null;state.events=[{time:now(),text:'Daily check-in sent to Ramesh (simulated)'}];state.incidents=state.incidents.filter(i=>i.id!=='INC-101');state.records=state.records.filter(r=>r.person!=='Ramesh Kumar');setR('Pending','Awaiting today’s check-in');state.selected='INC-101';
  if(scenario==='safe')respond('safe');else if(scenario==='help')respond('help');else if(scenario==='sos')respond('sos');else{persist();render();toast('Missed check-in scenario ready. Advance demo time.')}
}
function acknowledge(id){
  const inc=state.incidents.find(i=>i.id===id);if(!inc||inc.status==='Resolved')return;const caregiver=state.contacts.find(c=>c.kind==='Primary'&&c.available)||state.contacts.find(c=>c.available);if(!caregiver){toast('No available demo caregiver. Update caregiver availability.');return}
  if(inc.status==='Acknowledged'){toast('This incident is already acknowledged.');return}inc.status='Acknowledged';inc.assigned=caregiver.name;eventFor(inc,caregiver.name+' accepted responsibility');if(id==='INC-101'){state.stage='acknowledged';state.followup=state.clock+Number(state.backup)}persist();render();toast('Responsibility acknowledged. Welfare verification is still required.');
}
function resolve(id,note){const inc=state.incidents.find(i=>i.id===id);if(!inc||inc.status==='Resolved')return;inc.status='Resolved';inc.resolution=note;eventFor(inc,'Wellbeing verified — '+note);if(id==='INC-101'){state.stage='resolved';setR('Checked in','Caregiver verified wellbeing · '+now());record('Checked in','Caregiver verified wellbeing')}else{const p=state.people.find(p=>p.name===inc.person);if(p){p.status='Checked in';p.detail='Caregiver verified wellbeing · '+now()}state.records=state.records.filter(r=>r.person!==inc.person);state.records.unshift({person:inc.person,time:now(),status:'Checked in',response:'Caregiver verified wellbeing'})}persist();render();toast('Demo incident resolved.')}
const labels={checkin:'Daily check-in',dashboard:'Family dashboard',incidents:'Incidents',history:'Check-in history',contacts:'Caregivers',settings:'Settings',simulation:'Escalation simulator'};
const tr={
 en:{hello:'Good morning, Ramesh Ji!',question:'How are you feeling today?',safe:'I am okay',safeSub:'Let my family know I am doing well',help:'I need assistance',helpSub:'Ask a caregiver to check on me',sos:'Emergency help',sosSub:'Request urgent support immediately',complete:'Thank you for checking in!',safeMsg:'Your response is recorded in this demo.',need:'Assistance requested',urgent:'Urgent help requested',urgentMsg:'This is a simulation. No real emergency alert was sent.',helpMsg:'A simulated caregiver notification has been recorded.',footer:'This is a demo. In a real emergency, contact local emergency services directly.',again:'Back to check-in',dash:'Family dashboard'},
 hi:{hello:'सुप्रभात, रमेश जी!',question:'आज आप कैसा महसूस कर रहे हैं?',safe:'मैं ठीक हूँ',safeSub:'परिवार को बताएं कि मैं ठीक हूँ',help:'मुझे सहायता चाहिए',helpSub:'देखभाल करने वाले से सहायता माँगें',sos:'आपातकालीन सहायता',sosSub:'तुरंत जरूरी मदद माँगें',complete:'चेक-इन करने के लिए धन्यवाद!',safeMsg:'इस डेमो में आपका जवाब दर्ज हो गया है।',need:'सहायता का अनुरोध दर्ज',urgent:'आपातकालीन सहायता का अनुरोध',urgentMsg:'यह केवल डेमो है। कोई वास्तविक अलर्ट नहीं भेजा गया।',helpMsg:'डेमो में सहायता का अनुरोध दर्ज हुआ है।',footer:'यह केवल डेमो है। वास्तविक आपातकाल में स्थानीय आपातकालीन सेवाओं से संपर्क करें।',again:'चेक-इन पर लौटें',dash:'परिवार डैशबोर्ड'},
 bn:{hello:'সুপ্রভাত, রমেশজি!',question:'আজ আপনি কেমন আছেন?',safe:'আমি ভালো আছি',safeSub:'পরিবারকে জানান আমি ভালো আছি',help:'আমার সাহায্য দরকার',helpSub:'পরিচর্যাকারীর সাহায্য চান',sos:'জরুরি সাহায্য',sosSub:'এখনই জরুরি সহায়তা চান',complete:'চেক-ইন করার জন্য ধন্যবাদ!',safeMsg:'এই ডেমোতে আপনার উত্তর রেকর্ড হয়েছে।',need:'সাহায্যের অনুরোধ করা হয়েছে',urgent:'জরুরি সাহায্যের অনুরোধ',urgentMsg:'এটি একটি ডেমো। কোনো বাস্তব সতর্কতা পাঠানো হয়নি।',helpMsg:'ডেমোতে সাহায্যের অনুরোধ রেকর্ড হয়েছে।',footer:'এটি একটি ডেমো। বাস্তব জরুরি অবস্থায় স্থানীয় জরুরি পরিষেবার সঙ্গে যোগাযোগ করুন।',again:'চেক-ইনে ফিরে যান',dash:'পরিবারের ড্যাশবোর্ড'}
};
const heading=(title,subtitle,actions='')=>'<div class="app-heading"><div><div class="eyebrow">WINTERGUARD CARE WORKSPACE</div><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+actions+'</div>';
const notice=(txt,kind='')=>'<div class="app-notice '+kind+'">'+icon('info')+'<span>'+txt+'</span></div>';
let renderOptions=false;
function checkinPage(){
 let t=tr[state.language]||tr.en;const status=state.personStatus;
 let response='';
 if(!renderOptions&&['Checked in','Assistance needed','Urgent'].includes(status)){
   const cls=status==='Checked in'?'':status==='Urgent'?'urgent':'helped';response='<div class="checkin-completed '+cls+'" role="status"><span>'+icon(status==='Checked in'?'check-circle':status==='Urgent'?'alert':'hand')+'</span><h2>'+esc(status==='Checked in'?t.complete:status==='Urgent'?t.urgent:t.need)+'</h2><p>'+esc(status==='Checked in'?t.safeMsg:status==='Urgent'?t.urgentMsg:t.helpMsg)+'</p></div><div class="checkin-actions-small">'+btn(t.again,'show-options')+routeBtn(t.dash,'app/dashboard')+'</div>';
 }else response='<div class="checkin-buttons"><button class="checkin-option safe" data-action="respond-safe">'+icon('check-circle')+'<div>'+t.safe+'<small>'+t.safeSub+'</small></div></button><button class="checkin-option help" data-action="respond-help">'+icon('hand')+'<div>'+t.help+'<small>'+t.helpSub+'</small></div></button><button class="checkin-option sos" data-action="respond-sos">'+icon('phone')+'<div>'+t.sos+'<small>'+t.sosSub+'</small></div></button></div>';
 return '<div class="checkin-wrapper"><div class="checkin-top"><span class="date">'+icon('calendar')+' Demo day · '+now()+'</span><label class="language-select">'+icon('globe')+'<span>Language</span><select id="language"><option value="en" '+(state.language==='en'?'selected':'')+'>English</option><option value="hi" '+(state.language==='hi'?'selected':'')+'>हिन्दी</option><option value="bn" '+(state.language==='bn'?'selected':'')+'>বাংলা</option></select></label></div>'+notice('Interactive preview. Responses are simulated and stay in this browser.')+'<section class="app-card checkin-card" lang="'+state.language+'"><div class="checkin-avatar">'+icon('user')+'</div><h1>'+t.hello+'</h1><p>'+t.question+'</p>'+response+'<div class="checkin-footer">'+t.footer+'</div></section></div>';
}
function metric(name,value,iconName,col,desc){return '<div class="metric"><div class="metric-top"><span>'+name+'</span><span class="metric-icon '+col+'">'+icon(iconName)+'</span></div><div class="metric-value">'+value+'</div><small>'+desc+'</small></div>'}
function filters(items,current,kind='filter'){return '<div class="filters">'+items.map(x=>'<button class="chip '+(x===current?'active':'')+'" aria-pressed="'+(x===current)+'" data-action="'+kind+':'+esc(x)+'">'+x+'</button>').join('')+'</div>'}
function dashboardPage(){
 const active=state.incidents.filter(i=>i.status!=='Resolved'), completed=state.people.filter(p=>p.status==='Checked in').length, pending=state.people.filter(p=>['Pending','Reminder sent'].includes(p.status)).length, urgent=active.filter(i=>i.severity==='Urgent'||i.status==='Escalated').length;
 const people=state.people.filter(p=>filter==='All'||(filter==='Needs attention'?['Missed','Assistance needed','Urgent'].includes(p.status):filter==='Pending'?['Pending','Reminder sent'].includes(p.status):p.status===filter));
 return heading('Family dashboard','Keep track of check-ins and concerns in one place.',routeBtn('Open simulator','app/simulation','btn-primary','play'))+notice('Sample profiles and simulated activity. No live monitoring or real alerts are connected.')+'<div class="metrics-grid">'+metric('Monitored seniors',state.people.length,'users','','Demo profiles')+metric('Checked in',completed,'check-circle','green','Today')+metric('Pending',pending,'clock','amber','Awaiting response')+metric('Urgent incidents',urgent,'alert','red','Require attention')+'</div><div class="dashboard-grid"><section class="app-card"><div class="card-head"><div><h2>My care circle</h2><p class="subline">Today’s check-in status</p></div></div>'+filters(['All','Checked in','Pending','Needs attention'],filter)+'<div class="people-list">'+(people.length?people.map((p,i)=>'<div class="person-row"><div class="person-avatar '+(i%2?'alt':'')+'">'+p.initials+'</div><div class="person-detail"><strong>'+p.name+'</strong><small>'+p.detail+'</small></div>'+badge(p.status)+(p.id==='r'?routeBtn('View','app/checkin'):state.incidents.find(x=>x.person===p.name&&x.status!=='Resolved')?btn('View','view:'+state.incidents.find(x=>x.person===p.name&&x.status!=='Resolved').id):'')+'</div>').join(''):'<div class="empty-state">'+icon('inbox')+'<p>No matching profiles.</p></div>')+'</div></section><section class="app-card"><div class="card-head"><div><h2>Active incidents</h2><p class="subline">Unresolved welfare concerns</p></div><span class="status red">'+active.length+' open</span></div>'+(active.length?active.map(i=>'<article class="incident-card">'+badge(i.status)+' <span class="status '+color(i.severity)+'">'+esc(i.severity)+'</span><h3>'+esc(i.person)+'</h3><p>'+esc(i.kind)+' · '+esc(i.assigned)+'</p>'+btn('View incident','view:'+i.id,'btn-primary')+'</article>').join(''):'<div class="empty-state">'+icon('check-circle')+'<p>No open incidents.</p></div>')+'</section></div><section class="app-card dash-weather"><div class="weather-icon">'+icon('snowflake')+'</div><div><h3>'+ (state.cold?'Cold-wave mode active':'Cold-wave mode paused')+'</h3><p>Manual demonstration setting — not live weather information.</p></div>'+routeBtn('Settings','app/settings')+'</section>';
}
function incidentPage(){
 const selected=state.incidents.find(i=>i.id===state.selected)||state.incidents[0];
 return heading('Incidents','Acknowledge, follow up, and record verified outcomes.',routeBtn('Simulator','app/simulation'))+notice('Acknowledgement is not a resolution. Verify wellbeing before closing an incident.')+'<div class="page-grid"><section class="app-card"><div class="card-head"><h2>Incident queue</h2><span class="status gray">'+state.incidents.length+' total</span></div><div class="incident-list">'+(state.incidents.length?state.incidents.map(i=>'<button class="incident-selector '+(selected?.id===i.id?'active':'')+'" data-action="select:'+i.id+'"><div>'+badge(i.severity)+'<strong>'+esc(i.person)+'</strong><small>'+esc(i.kind)+' · '+esc(i.id)+'</small></div>'+badge(i.status)+'</button>').join(''):'<div class="empty-state">'+icon('inbox')+'<p>No incidents yet.</p></div>')+'</div></section><section class="app-card">'+(selected?'<div class="card-head"><div><h2>'+esc(selected.person)+'</h2><p class="subline">'+esc(selected.id)+' · '+esc(selected.kind)+'</p></div>'+badge(selected.status)+'</div><div class="details-meta"><div>Priority <strong>'+esc(selected.severity)+'</strong></div><div>Assigned caregiver <strong>'+esc(selected.assigned)+'</strong></div></div><h3 style="margin-top:18px">Incident timeline</h3>'+timeline(selected.events)+(selected.status==='Resolved'?notice('Verified outcome: '+esc(selected.resolution||'Wellbeing confirmed.')):'<div class="incident-actions">'+(selected.status==='Acknowledged'?'':btn('Acknowledge','ack:'+selected.id,'btn-primary','check'))+btn('Verify and resolve','resolve:'+selected.id,'btn-outline','shield')+'</div><p class="small-note">All actions are simulations. Verification in real life must happen outside the app.</p>'):'<div class="empty-state">Select an incident to view details.</div>')+'</section></div>';
}
function timeline(events){return '<ol class="app-timeline">'+events.map(e=>'<li><span class="tl-icon">'+icon('clock')+'</span><div><strong>'+esc(e.text)+'</strong><small>'+esc(e.time)+'</small></div></li>').join('')+'</ol>'}
function historyPage(){const rows=state.records.filter(r=>historyFilter==='All'||r.status===historyFilter);return heading('Check-in history','Review the demo check-in record for each person.',btn('Export demo CSV','export','btn-outline','download'))+'<section class="app-card"><div class="card-head"><div><h2>Today’s records</h2><p class="subline">Demo day · All times shown in local format</p></div></div>'+filters(['All','Checked in','Missed','Assistance needed','Urgent'],historyFilter,'history-filter')+'<div class="scroll-table"><table class="data-table"><thead><tr><th>Person</th><th>Time</th><th>Response</th><th>Status</th></tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr><td><strong>'+esc(r.person)+'</strong></td><td>'+esc(r.time)+'</td><td>'+esc(r.response)+'</td><td>'+badge(r.status)+'</td></tr>').join(''):'<tr><td colspan="4">No matching records.</td></tr>')+'</tbody></table></div></section>'}
function contactsPage(){return heading('Caregivers','Manage the priority and availability of fictional demo contacts.',btn('Add demo caregiver','add-contact','btn-primary','plus'))+notice('Only use fictional aliases in this demo. Contact details and real notification delivery are not collected.')+'<div class="contact-grid">'+state.contacts.map((c,i)=>'<section class="app-card contact-card"><div class="card-head"><div class="person-row"><span class="person-avatar '+(i%2?'alt':'')+'">'+esc(c.name[0]?.toUpperCase()||'C')+'</span><div class="person-detail"><strong>'+esc(c.name)+'</strong><small>'+esc(c.kind)+' caregiver</small></div></div>'+badge(c.available?'Active':'Unavailable')+'</div><div class="toggle-row"><div><h3>Available to respond</h3><p>Can receive simulated escalations</p></div><label class="switch"><input type="checkbox" data-contact-toggle="'+c.id+'" '+(c.available?'checked':'')+' aria-label="Availability for '+esc(c.name)+'"><span></span></label></div><div class="contact-actions">'+btn('Remove contact','remove:'+c.id,'btn-outline')+'</div></section>').join('')+'</div>'}
function settingsPage(){return heading('Settings','Configure the prototype’s language, monitoring and escalation windows.')+notice('All timing values are demonstration settings, not medically validated response intervals.')+'<form class="app-card" id="settings-form"><h2>Monitoring preferences</h2><div class="toggle-row"><div><h3>Cold-wave monitoring</h3><p>Enable enhanced monitoring in the simulator.</p></div><label class="switch"><input type="checkbox" name="cold" '+(state.cold?'checked':'')+' aria-label="Cold-wave monitoring"><span></span></label></div><div class="form-grid"><div class="field"><label for="setting-lang">Preferred language</label><select name="language" id="setting-lang"><option value="en" '+(state.language==='en'?'selected':'')+'>English</option><option value="hi" '+(state.language==='hi'?'selected':'')+'>हिन्दी</option><option value="bn" '+(state.language==='bn'?'selected':'')+'>বাংলা</option></select></div><div class="field"><label for="setting-time">Daily check-in time</label><input type="time" name="time" id="setting-time" value="'+esc(state.time)+'" required><small>Profile preference; simulator starts at 9 AM.</small></div></div><h2>Escalation policy</h2><p class="subline">Response windows measured from the simulated 9 AM check-in.</p><div class="form-grid"><div class="field"><label for="reminder">Reminder after (minutes)</label><input id="reminder" name="reminder" type="number" min="1" max="120" value="'+state.reminder+'" required></div><div class="field"><label for="primary">Primary alert after (minutes)</label><input id="primary" name="primary" type="number" min="2" max="240" value="'+state.primary+'" required></div><div class="field"><label for="backup">Follow-up period (minutes)</label><input id="backup" name="backup" type="number" min="1" max="120" value="'+state.backup+'" required></div></div><button type="submit" class="btn btn-primary">'+icon('check')+' Save demo settings</button></form><section class="app-card"><h2>Demo data</h2><p style="margin:8px 0 17px">Reset this browser’s fictional profiles, incidents and check-in records to the initial demonstration.</p>'+btn('Reset all demo data','reset-all','danger-btn','refresh')+'</section>'}
function simulatorPage(){
 let inc=rIncident();return heading('Escalation simulator','Explore how WinterGuard moves from a missed response to verified resolution.',btn('Reset scenario','reset-scenario','btn-outline','refresh'))+notice('Simulation only. Advance the virtual clock manually; no real messages or emergency calls will be sent.')+'<div class="sim-grid"><div><section class="app-card sim-panel"><h2>Scenario controls</h2><div class="field"><label for="scenario">Choose a scenario</label><select id="scenario"><option value="missed" '+(state.scenario==='missed'?'selected':'')+'>Missed check-in</option><option value="safe" '+(state.scenario==='safe'?'selected':'')+'>Successful check-in</option><option value="help" '+(state.scenario==='help'?'selected':'')+'>Assistance request</option><option value="sos" '+(state.scenario==='sos'?'selected':'')+'>Emergency request</option></select></div><div class="clock-display"><small>VIRTUAL CLOCK</small><strong>'+now()+'</strong><p>Demo starts at 09:00 AM</p></div><div class="sim-controls">'+btn('Advance 15 min','advance:15','btn-outline','clock')+btn('Advance 30 min','advance:30','btn-primary','clock')+'</div><div class="sim-status"><strong>Check-in status</strong>'+badge(state.personStatus)+'</div><div class="sim-buttons">'+btn('Respond: okay','respond-safe','btn-outline','check')+btn('Request help','respond-help','btn-outline','hand')+btn('Send demo SOS','respond-sos','danger-btn','alert')+'</div><p class="small-note">Reminder after '+state.reminder+' min · primary alert after '+state.primary+' min · follow-up every '+state.backup+' min.</p></section>'+(inc?'<section class="app-card" style="margin-top:18px"><div class="card-head"><h2>Current incident</h2>'+badge(inc.status)+'</div><p>'+esc(inc.kind)+' · '+esc(inc.assigned)+'</p><div class="incident-actions">'+(inc.status==='Resolved'?'':(inc.status==='Acknowledged'?'':btn('Acknowledge','ack:'+inc.id,'btn-primary','check'))+btn('Verify and resolve','resolve:'+inc.id))+'</div></section>':'')+'</div><section class="app-card"><div class="card-head"><div><h2>Live event log</h2><p class="subline">Simulated events in chronological order</p></div><span class="status gray">'+state.events.length+' events</span></div>'+timeline(state.events)+'</section></div>';
}
let memHash=location.hash;
const curHash=()=>memHash;
window.addEventListener('hashchange',()=>{memHash=location.hash});
function route(){const h=curHash().slice(1);return h.startsWith('app/')?h.slice(4):null}
function afterNav(){renderOptions=false;render();document.getElementById('sidebar').classList.remove('open');if(route()){window.scrollTo(0,0);document.getElementById('app-content').focus({preventScroll:true})}else{const id=curHash().slice(1)||'home';requestAnimationFrame(()=>{const el=document.getElementById(id);id==='home'||!el?window.scrollTo({top:0,behavior:'smooth'}):el.scrollIntoView({behavior:'smooth'})})}}
function navigate(r){memHash='#'+r;try{if(location.hash!=='#'+r)history.pushState(null,'','#'+r)}catch{try{location.hash=r}catch{}}afterNav()}
function render(){
 const page=route();const l=document.getElementById('landing'),a=document.getElementById('app'),hdr=document.getElementById('site-header');const workspace=!!page;
 l.hidden=workspace;a.hidden=!workspace;hdr.hidden=workspace;document.body.classList.toggle('workspace',workspace);
 document.getElementById('main-nav').classList.remove('open');document.getElementById('menu-toggle').setAttribute('aria-expanded','false');
 if(!workspace){hydrate();return}
 const p=labels[page]?page:'checkin';
 document.getElementById('app-crumb').textContent=labels[p];
 document.getElementById('weather-tag').classList.toggle('off',!state.cold);document.getElementById('weather-tag').innerHTML=icon('snowflake')+(state.cold?' Cold-wave mode':' Monitoring paused');
 document.querySelectorAll('.app-nav button').forEach(b=>{b.classList.toggle('active',b.dataset.route==='app/'+p);if(b.dataset.route==='app/'+p)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const count=state.incidents.filter(i=>i.status!=='Resolved').length;document.getElementById('incident-badge').textContent=count||'';
 document.getElementById('app-content').innerHTML=({checkin:checkinPage,dashboard:dashboardPage,incidents:incidentPage,history:historyPage,contacts:contactsPage,settings:settingsPage,simulation:simulatorPage}[p])();
 hydrate();
}
function dialog(title,body,actions){const d=document.getElementById('modal');document.getElementById('modal-body').innerHTML='<div class="dialog-heading"><h2>'+title+'</h2><button class="icon-btn" data-action="close-dialog" aria-label="Close">'+icon('close')+'</button></div>'+body+'<div class="dialog-actions">'+actions+'</div>';d.showModal()}
const cancel=btn('Cancel','close-dialog');
function confirmResolve(id){dialog('Verify and resolve','<form id="resolve-form"><p class="dialog-body-text">For this demo, select how the caregiver confirmed the person’s wellbeing. In real use, do not close an incident before direct verification.</p><div class="field" style="margin-top:15px"><label for="resolution">Verification outcome</label><select id="resolution" name="resolution" required><option value="Direct phone contact verified">Verified by phone</option><option value="In-person welfare check verified">Verified in person</option><option value="Assistance provided and confirmed">Assistance provided</option></select></div><input type="hidden" name="incident" value="'+esc(id)+'"></form>',cancel+'<button type="submit" form="resolve-form" class="btn btn-primary">Confirm resolution</button>')}
function csv(){const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';const rows=[['Person','Time','Status','Response'],...state.records.map(r=>[r.person,r.time,r.status,r.response])];const blob=new Blob([rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);let a=document.createElement('a');a.href=url;a.download='winterguard-demo-checkins.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);toast('Demo CSV prepared.')}
document.addEventListener('click',e=>{
 const r=e.target.closest('[data-route]');if(r){renderOptions=false;navigate(r.dataset.route);document.getElementById('sidebar').classList.remove('open');return}
 if(e.target.closest('#menu-toggle')){const nav=document.getElementById('main-nav');const open=nav.classList.toggle('open');document.getElementById('menu-toggle').setAttribute('aria-expanded',String(open));return}
 if(e.target.closest('#app-menu')){document.getElementById('sidebar').classList.toggle('open');return}
 const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;const [cmd,arg]=a.split(':');
 if(cmd==='filter'){filter=arg;render()}else if(cmd==='history-filter'){historyFilter=arg;render()}else if(cmd==='view'){state.selected=arg;persist();navigate('app/incidents')}else if(cmd==='select'){state.selected=arg;persist();render()}else if(cmd==='advance'){advance(Number(arg))}else if(cmd==='ack'){acknowledge(arg)}else if(cmd==='resolve'){confirmResolve(arg)}else if(cmd==='respond-safe'){renderOptions=false;respond('safe')}else if(cmd==='respond-help'){renderOptions=false;respond('help')}else if(cmd==='respond-sos'){
 dialog('Request emergency help?','<p class="dialog-body-text">This will record an urgent request in the demonstration and simulate caregiver notifications immediately.</p><div class="modal-help">No real emergency alert is sent. For a real emergency, contact local emergency services directly.</div>',cancel+btn('Confirm demo SOS','confirm-sos','danger-btn'));
 }else if(cmd==='confirm-sos'){document.getElementById('modal').close();renderOptions=false;respond('sos')}
 else if(cmd==='show-options'){renderOptions=true;render()}
 else if(cmd==='close-dialog'){document.getElementById('modal').close()}
 else if(cmd==='reset-scenario'){resetR('missed')}
 else if(cmd==='reset-all'){dialog('Reset all demo data?','<p class="dialog-body-text">Your browser’s demonstration changes will be removed and the initial fictional data restored.</p>',cancel+btn('Reset data','confirm-reset','danger-btn'))}
 else if(cmd==='confirm-reset'){document.getElementById('modal').close();state=defaults();filter='All';historyFilter='All';persist();render();toast('Demo data restored.')}
 else if(cmd==='export'){csv()}
 else if(cmd==='add-contact'){dialog('Add a demo caregiver','<form id="contact-form"><div class="field"><label for="alias">Fictional display name</label><input id="alias" name="alias" placeholder="Example: Backup caregiver" maxlength="35" required></div><div class="field" style="margin-top:12px"><label for="priority">Priority</label><select id="priority" name="priority"><option>Primary</option><option>Secondary</option></select></div></form>',cancel+'<button class="btn btn-primary" type="submit" form="contact-form">Add contact</button>')}
 else if(cmd==='remove'){dialog('Remove demo caregiver?','<p class="dialog-body-text">This removes the fictional contact from future simulated escalation routing.</p>',cancel+btn('Remove','confirm-remove:'+arg,'danger-btn'))}
 else if(cmd==='confirm-remove'){document.getElementById('modal').close();state.contacts=state.contacts.filter(c=>c.id!==arg);persist();render();toast('Demo caregiver removed.')}
});
document.addEventListener('change',e=>{
 if(e.target.id==='language'){state.language=e.target.value;persist();render()}
 if(e.target.id==='scenario'){resetR(e.target.value)}
 if(e.target.matches('[data-contact-toggle]')){const c=state.contacts.find(c=>c.id===e.target.dataset.contactToggle);if(c){c.available=e.target.checked;persist();render();toast('Caregiver availability updated.')}}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='settings-form'){e.preventDefault();const d=new FormData(e.target);if(Number(d.get('primary'))<=Number(d.get('reminder'))){toast('Primary alert must be after the reminder.');return}state.cold=d.has('cold');state.language=d.get('language');state.time=d.get('time');state.reminder=Number(d.get('reminder'));state.primary=Number(d.get('primary'));state.backup=Number(d.get('backup'));persist();render();toast('Demo settings saved.')}
 if(e.target.id==='resolve-form'){e.preventDefault();const d=new FormData(e.target);document.getElementById('modal').close();resolve(d.get('incident'),d.get('resolution'))}
 if(e.target.id==='contact-form'){e.preventDefault();const d=new FormData(e.target),alias=d.get('alias').trim();if(!alias){toast('Enter a fictional alias.');return}state.contacts.push({id:'cg'+Date.now(),name:alias,kind:d.get('priority'),available:true});document.getElementById('modal').close();persist();render();toast('Demo caregiver added.')}
});
window.addEventListener('popstate',()=>{memHash=location.hash;afterNav()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!e.defaultPrevented){e.preventDefault();navigate(a.getAttribute('href').slice(1))}});
hydrate();render();
