'use strict';
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ico=n=>document.createElement('i');
/* ---------- 3D snowfall (perspective-projected particles) ---------- */
const cv=document.getElementById('snow-canvas');
if(cv&&!reduce){
 const ctx=cv.getContext('2d');let W,H,D=Math.min(devicePixelRatio||1,2),mx=0,my=0,tx=0,ty=0,t=0,run=true;
 const N=matchMedia('(max-width:700px)').matches?70:150;
 const P=Array.from({length:N},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()*.9+.1,s:Math.random()*6,r:Math.random()*6.28}));
 const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;ctx.setTransform(D,0,0,D,0,0)};
 size();addEventListener('resize',size);
 addEventListener('pointermove',e=>{tx=e.clientX/W-.5;ty=e.clientY/H-.5},{passive:true});
 document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run)loop()});
 const flake=(x,y,r,a,rot)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle=`rgba(70,140,190,${a*.55})`;ctx.lineWidth=Math.max(.6,r/6);ctx.beginPath();for(let i=0;i<3;i++){ctx.rotate(Math.PI/3);ctx.moveTo(-r,0);ctx.lineTo(r,0)}ctx.stroke();ctx.restore()};
 function loop(){if(!run)return;t+=.016;mx+=(tx-mx)*.04;my+=(ty-my)*.04;ctx.clearRect(0,0,W,H);
  for(const p of P){p.y+=.0016/p.z*.9+.0005;p.x+=Math.sin(t*.6+p.s)*.0004/p.z;p.r+=.004;
   if(p.y>1.1){p.y=-1.1;p.x=Math.random()*2-1}
   const k=1/(p.z*1.6+.2),sx=(p.x*W/2)*k*1.4+W/2-mx*80*k,sy=(p.y*H/2)*k*1.4+H/2-my*50*k,r=(1.4+3.2/p.z*.35)*(1-p.z*.4),a=(1-p.z)*.75+.12;
   if(r>3.2)flake(sx,sy,r*1.6,a,p.r);else{ctx.fillStyle=`rgba(90,160,205,${a*.5})`;ctx.beginPath();ctx.arc(sx,sy,r*.7,0,6.28);ctx.fill()}}
  requestAnimationFrame(loop)}
 loop();
}
/* ---------- Hero: replace missing photo with live 3D phone scene ---------- */
const svg=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const frame=document.querySelector('.hero-visual .image-frame');
let scene=null;
if(frame){
 scene=document.createElement('div');scene.className='scene3d';scene.id='scene3d';
 scene.innerHTML=`<div class="glow"></div><div class="ring"></div><div class="ring r2"></div><div class="photo"></div>
 <div class="float-card fc1">${svg('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>')}<div><strong>I'm doing well today.</strong><small>Check-in recorded · 9:05 AM</small></div></div>
 <div class="float-card fc2">${svg('<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/>')}<div><strong>Cold-wave monitoring</strong><small>Demo mode active</small></div></div>`;
 frame.parentNode.insertBefore(scene,frame);scene.querySelector('.photo').appendChild(frame);
}
/* tilt: smooth lerp toward pointer */
function tilt(el,max,host=el){
 if(reduce||!el)return;let rx=0,ry=0,tr=0,tY=0,on=false;
 host.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();tY=((e.clientX-b.left)/b.width-.5)*max;tr=-((e.clientY-b.top)/b.height-.5)*max;if(!on){on=true;tick()}},{passive:true});
 host.addEventListener('pointerleave',()=>{tY=0;tr=0});
 function tick(){rx+=(tr-rx)*.1;ry+=(tY-ry)*.1;el.style.setProperty('--rx',rx.toFixed(2)+'deg');el.style.setProperty('--ry',ry.toFixed(2)+'deg');
  if(Math.abs(tr-rx)+Math.abs(tY-ry)>.02||tr||tY)requestAnimationFrame(tick);else on=false}
}
if(scene)tilt(scene,22,scene.closest('.hero'));
/* cards: gentle tilt */
document.querySelectorAll('.step-card,.tech-grid article').forEach(c=>{
 if(reduce)return;
 c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;c.style.transform=`perspective(900px) rotateX(${-y*9}deg) rotateY(${x*11}deg) translateY(-4px)`});
 c.addEventListener('pointerleave',()=>c.style.transform='');
});
/* scroll reveal with depth + live timeline */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.classList.contains('timeline-panel')&&e.target.classList.add('live');io.unobserve(e.target)}}),{threshold:.18});
document.querySelectorAll('.section-heading,.step-card,.feature-item,.timeline-panel,.tech-grid article,.cta-section').forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});
document.querySelectorAll('.timeline-static .tl-row').forEach((r,i)=>r.style.setProperty('--i',i));
})();

const hd=document.getElementById('site-header');addEventListener('scroll',()=>hd&&hd.classList.toggle('scrolled',scrollY>8),{passive:true});
