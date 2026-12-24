
/* ===== Projects row: continuous auto-scroll + arrow buttons + swipe ===== */
(function(){
const box=document.getElementById('projMarquee'),track=box&&box.querySelector('.projects');
if(!box||!track)return;
const prev=document.getElementById('projPrev'),next=document.getElementById('projNext'),nav=box.parentElement;
const base=[...track.children].filter(c=>c.classList.contains('project'));
if(!base.length)return;
const SECS=44;            /* seconds for the row to travel one full set (auto-scroll speed) */
let step=0,W=0,copies=1,pos=0,anim=null,hold=0,hovering=false,inView=true,lastT=0,lastSet=0;
const now=()=>performance.now();
function measure(){
  const a=base[0].getBoundingClientRect(),b=base[1]&&base[1].getBoundingClientRect();
  step=b?Math.abs(b.left-a.left):a.width+18; W=step*base.length;
}
function ensure(){
  const need=2+Math.ceil(Math.max(innerWidth,1920)/Math.max(W,1));
  while(copies<need){
    base.forEach(b=>{const c=b.cloneNode(true);c.setAttribute('aria-hidden','true');c.tabIndex=-1;
      c.querySelectorAll('.gh').forEach(g=>g.remove());track.appendChild(c)});
    copies++;
  }
}
const mod=v=>((v%W)+W)%W;
function write(){const v=W+mod(pos);lastSet=v;box.scrollLeft=v}
function go(dir){
  measure();
  const start=anim?anim.to:pos, to=(Math.round(start/step)+dir)*step;
  anim={from:pos,to:to,t0:now(),d:Math.min(750,420+Math.abs(to-pos)/4)};
  hold=now()+3200;
}
function tick(t){
  const dt=Math.min(.25,(t-(lastT||t))/1000);lastT=t;let moved=false;
  if(anim){
    const k=Math.min(1,(now()-anim.t0)/anim.d),e=1-Math.pow(1-k,3);
    pos=anim.from+(anim.to-anim.from)*e;moved=true;
    if(k>=1){pos=mod(anim.to);anim=null}
  }else if(!hovering&&now()>hold&&inView&&!document.hidden){
    pos-=W/SECS*dt;if(pos<0)pos+=W;moved=true;   /* projects drift RIGHT, opposite to the skills strip and the design gallery */
  }else if(now()>hold&&(pos<0||pos>=W)){pos=mod(pos);moved=true}
  if(moved)write();
  requestAnimationFrame(tick);
}
box.addEventListener('scroll',()=>{
  if(Math.abs(box.scrollLeft-lastSet)>2){pos=box.scrollLeft-W;anim=null;hold=now()+3500;lastSet=box.scrollLeft}
},{passive:true});
['touchstart','wheel'].forEach(ev=>box.addEventListener(ev,()=>{hold=now()+3500},{passive:true}));
nav.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovering=true});
nav.addEventListener('pointerleave',()=>{hovering=false});
prev.addEventListener('click',()=>go(-1));
next.addEventListener('click',()=>go(1));
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){go(-1);e.preventDefault()}if(e.key==='ArrowRight'){go(1);e.preventDefault()}});
if('IntersectionObserver' in window)new IntersectionObserver(es=>{inView=es[0].isIntersecting}).observe(nav);
function init(){measure();ensure();write()}
addEventListener('resize',()=>{const f=pos/(W||1);measure();ensure();pos=f*W;write()});
addEventListener('load',()=>{const f=pos/(W||1);measure();ensure();pos=f*W;write()});
prev.hidden=false;next.hidden=false;
init();requestAnimationFrame(tick);
})();

;

// Decorative particle field: lightweight canvas, no external dependencies.
const canvas=document.getElementById('particles'),ctx=canvas.getContext('2d');let w,h,pts=[];function resize(){const dpr=innerWidth<760?1:Math.min(devicePixelRatio||1,2);w=canvas.width=innerWidth*dpr;h=canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);pts=Array.from({length:Math.min(100,Math.floor(innerWidth/(innerWidth<760?20:13)))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:Math.random()*1.4+.3}))}function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);for(let i=0;i<pts.length;i++){let p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>innerWidth)p.vx*=-1;if(p.y<0||p.y>innerHeight)p.vy*=-1;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='#f5c2ce';ctx.globalAlpha=.45;ctx.fill();for(let j=i+1;j<pts.length;j++){let q=pts[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<100){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle='#f3b3c3';ctx.globalAlpha=(1-d/100)*.09;ctx.stroke()}}}ctx.globalAlpha=1;requestAnimationFrame(draw)}addEventListener('resize',resize);resize();draw();
// Reveal content as it enters the viewport.
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px 60px 0px'});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const projects={goals:{type:'BIG DATA / SPORTS ANALYTICS / 001 · TEAM PROJECT',title:'Beyond Goals and Assists: Exploring Soccer Player Contributions',body:'Goals and assists only credit the last one or two touches of an attack, so the defenders and midfielders who start and build chances go unnoticed. For QST843 Big Data Analytics for Business, our team of five cleaned 13.7 million StatsBomb events from 3,926 matches across 19 men\'s and women\'s competitions with PySpark on a Google Cloud Dataproc cluster. We studied what makes an attack dangerous, then trained Spark MLlib models to predict whether a possession ends in a shot. Gradient-boosted trees reached a test AUC of 0.921 (logistic regression 0.870), stayed well calibrated, and held up across men\'s and women\'s football. Crediting every player in a possession with the model\'s shot probability revealed defenders and midfielders whose value the scoresheet hides.',tags:['PYSPARK','SPARK MLLIB','GOOGLE CLOUD DATAPROC','GRADIENT-BOOSTED TREES','SPORTS ANALYTICS'],video:'assets/video/beyond-goals-demo.mp4',poster:'assets/video/beyond-goals-poster.jpg'},gospel:{type:'CLIENT PROJECT · BU SPARK! / 002',title:'Harm-Tracking Framework for Gospel',body:'Semester-long client project through the BU Spark! course (Fall 2026). Working directly with the partner, our team built evidence-based criteria for classifying and documenting incidents of harm, evaluated sources, supported data collection and validation, and shaped the framework for a harm-tracking tool delivered to the client at the end of the semester.',tags:['CLIENT PROJECT','BU SPARK!','DATA VALIDATION','CLASSIFICATION'],video:'assets/video/gospel-demo.mp4',poster:'assets/video/gospel-poster.jpg'},games:{type:'LLM EVALUATION / 003',title:'Game Reasoning in LLMs',body:'Developed evaluation benchmarks for LLM reasoning in sequential perfect-information games: Tic-Tac-Toe, Connect 4 and Chopsticks. Built automated minimax-based pipelines that measure decision optimality, regret and legal-move accuracy across thousands of game states, then benchmarked GPT-4o, Claude Sonnet and Gemini to expose limits in multi-step reasoning, strategic lookahead and backward induction.',tags:['MINIMAX','LLM EVALUATION','REGRET SCORING','BENCHMARKS']},virality:{type:'PREDICTIVE ANALYTICS / 004',title:'TikTok Virality Prediction',body:'Cleaned and engineered features from 19,000+ TikTok records to predict above-median views, with leakage checks that excluded view count and post-posting metrics. A fine-tuned multimodal DistilBERT reached 0.994 ROC-AUC against 0.989 for a Random Forest baseline. On an unseen 565-video dataset AUC fell to 0.52, and the causes and limitations are documented. Includes unit tests and CI with GitHub Actions.',tags:['DISTILBERT','RANDOM FOREST','FEATURE ENGINEERING','GITHUB ACTIONS']},therapify:{type:'HUMAN-CENTERED AI / 005',title:'Therapify: An AI Wellness Companion',body:'A Flutter app you can talk to by voice or text. On-device speech-to-text captures what the user says, Google Gemini writes a supportive reply, and ElevenLabs reads it back in a natural voice. A two-step safety layer checks every message for crisis signals, first with keyword matching and then with a Gemini classifier, and points the user to real help when needed. Gemini also writes a short summary after each session so users can look back on their progress. A student project, not a substitute for professional care.',tags:['FLUTTER','GEMINI','ELEVENLABS','CRISIS DETECTION']},sih:{type:'PRIVACY / RAG / 006',title:'ForgetMeRAG: Verifiable Deletion in RAG Systems',body:'When a document enters a RAG pipeline it stops being one file: it becomes chunks, embeddings, metadata, cached answers and version history, often shared between users. ForgetMeRAG records that lineage and uses it to delete every derived piece, keep shared documents available to collaborators who still have access, and prove the deletion from the content itself with a content-based certificate, not just from metadata labels. In testing with ChromaDB, both baseline approaches still returned a deleted secret in generated answers 100% of the time, through the answer cache, including with a real LLM (Llama 3.2); ForgetMeRAG returned it 0% of the time. It also recovered and verified 60 of 60 crashed deletions, and deleted documents in about 20 ms at the median with 9,000 documents. One finding: ChromaDB\'s delete is logical, not physical, so a batch scrub was added to remove deleted text from its files on disk.',tags:['RAG','CHROMADB','SQLITE','PRIVACY','VERIFIABLE DELETION'],video:'assets/video/forgetmerag-demo.mp4',poster:'assets/video/forgetmerag-poster.jpg'}};const modal=document.getElementById('projectModal');document.querySelectorAll('[data-project]').forEach(btn=>btn.addEventListener('click',()=>{const p=projects[btn.dataset.project];document.getElementById('modalType').textContent=p.type;document.getElementById('modalTitle').textContent=p.title;document.getElementById('modalBody').textContent=p.body;document.getElementById('modalTags').innerHTML=p.tags.map(t=>`<span class="tag">${t}</span>`).join('');const mm=document.getElementById('modalMedia');mm.innerHTML='';modal.querySelector('.modal-card').classList.toggle('has-media',!!p.video);if(p.video){const v=document.createElement('video');v.src=p.video;if(p.poster)v.poster=p.poster;v.controls=true;v.muted=true;v.playsInline=true;v.autoplay=true;v.loop=true;v.preload='metadata';mm.appendChild(v)}modal.classList.add('show')}));function closeModal(){modal.classList.remove('show');const mm=document.getElementById('modalMedia');if(mm)mm.innerHTML=''}document.getElementById('closeModal').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
document.getElementById('contactForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget),subject=encodeURIComponent('Portfolio contact from '+f.get('name')),body=encodeURIComponent('Name: '+f.get('name')+'\nEmail: '+f.get('email')+'\n\n'+f.get('message'));location.href='mailto:athilakoli@gmail.com?subject='+subject+'&body='+body;const toast=document.getElementById('toast');toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)});
// Interactive moodboard: move the cursor for depth, or shift the visual atmosphere.
const moodScene=document.getElementById('moodScene');
const moodCaption=document.getElementById('moodCaption');
const moodVibes=[{cls:'',caption:'A STUDY IN LIGHT, DEPTH & POSSIBILITY'},{cls:'vibe-two',caption:'A STUDY IN FLOW, SPACE & CLARITY'},{cls:'vibe-three',caption:'A STUDY IN FORM, CONTRAST & EXPRESSION'}];let moodIndex=0;
document.getElementById('shuffleMood').addEventListener('click',()=>{moodScene.classList.remove('vibe-two','vibe-three');moodIndex=(moodIndex+1)%moodVibes.length;if(moodVibes[moodIndex].cls)moodScene.classList.add(moodVibes[moodIndex].cls);moodCaption.textContent=moodVibes[moodIndex].caption;});

// Subtle pointer parallax on the simulation.


;

(()=>{const $=id=>document.getElementById(id),rm=false;
/* fairy lights, like the string lights in your photo */
const vb=$('vibeBg');for(let i=0;i<30;i++){const f=document.createElement('i'),z=4+Math.random()*9;f.className='fl';f.style.cssText=`left:${Math.random()*100}%;top:${Math.pow(Math.random(),1.6)*100}%;width:${z}px;height:${z}px;--d:${3+Math.random()*4}s;--l:-${Math.random()*6}s`;vb.appendChild(f)}
/* Spotify: real embedded player + custom play button */
const ID='56st9CBVooIK3J5A4lQzJ5',card=$('spCard'),slot=$('current-fav'),emb=$('spEmbed'),btn=$('spPlay'),bar=$('spBar'),sub=$('spSub');let ctrl=null,docked=false;
function setP(v){card.classList.toggle('playing',v);btn.setAttribute('aria-pressed',v);btn.setAttribute('aria-label',v?'Pause':'Play');sub.textContent=v?'♫ NOW PLAYING · it follows you as you scroll':'⏸ PAUSED · press play to continue'}
function fallback(){if(ctrl||emb.querySelector('iframe'))return;emb.innerHTML=`<iframe title="Spotify player" src="https://open.spotify.com/embed/playlist/${ID}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`}
window.onSpotifyIframeApiReady=api=>{if(emb.querySelector('iframe'))return;api.createController($('spMount'),{uri:'spotify:playlist:'+ID,width:'100%',height:152},c=>{ctrl=c;c.addListener('playback_update',e=>{const d=e.data;setP(!d.isPaused);if(d.duration)bar.style.width=(d.position/d.duration*100)+'%'})})};
let spStarted=false;const startSpotify=()=>{if(spStarted)return;spStarted=true;const sc=document.createElement('script');sc.src='https://open.spotify.com/embed/iframe-api/v1';sc.async=true;sc.onerror=fallback;document.body.appendChild(sc);setTimeout(()=>{if(!ctrl)fallback()},5000)};
/* load the Spotify player after the page is showing, so it never slows the first view */
const spLater=()=>setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(startSpotify,{timeout:3000}):startSpotify()),1200);if(document.readyState==='complete')spLater();else addEventListener('load',spLater);['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,startSpotify,{once:true,passive:true}));
btn.onclick=()=>ctrl?ctrl.togglePlay():window.open('https://open.spotify.com/playlist/'+ID,'_blank','noopener');
$('spMin').onclick=()=>card.classList.toggle('min');
function dock(v){if(v===docked)return;if(v)slot.style.height=card.offsetHeight+'px';else slot.style.height='';docked=v;card.classList.toggle('docked',v);if(!v)card.classList.remove('min')}
/* player stays in the hero section; it no longer follows the visitor while scrolling */
/* hero simulation: cosmic vinyl, record grooves as planet orbits, with a sound ring and editorial type */
const sn=$('moodScene'),cv=$('sceneNet'),rmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(sn&&cv){const x=cv.getContext('2d'),ph=sn.querySelector('.image-main'),ps=sn.querySelector('.image-small');let W,H,ST=[],shoot=null,m={x:-1e3,y:-1e3},vis=true,px=0,py=0,tx=0,ty=0,spin=1,rot=0,last=0,lvl=0;
const PAL={'':['240,165,184','243,179,195','238,148,170','246,241,223'],'vibe-two':['127,208,255','120,150,255','159,240,220','215,235,255'],'vibe-three':['240,165,184','255,190,130','210,130,153','255,225,210']};
const pal=()=>PAL[sn.classList.contains('vibe-two')?'vibe-two':sn.classList.contains('vibe-three')?'vibe-three':''];
const TXT='NOW ORBITING · ATHILA KOLI · DATA × DESIGN · SIDE A · ';
const PL=[{o:.34,s:.55,z:6,c:1,ring:0},{o:.55,s:-.3,z:10,c:0,ring:1},{o:.74,s:.2,z:5.5,c:3,ring:0},{o:.86,s:-.12,z:7.5,c:2,ring:0}];
let DZ=[];const placeDoodles=()=>{const s=sn.getBoundingClientRect(),ob=[...sn.querySelectorAll('.glass-photo,.glass-panel,.scene-caption'),document.getElementById('spCard')].filter(Boolean).map(e=>{const b=e.getBoundingClientRect();return[b.left-s.left,b.top-s.top,b.right-s.left,b.bottom-s.top]});const lab={x:W*.5,y:H*.56,r:Math.max(W,H)*.5*.14+6};const clear=(px,py)=>{let d=Math.min(px-14,W-30-px,py-14,H-14-py);for(const [l,tp,r,b] of ob){const dx=Math.max(l-px,0,px-r),dy=Math.max(tp-py,0,py-b);d=Math.min(d,Math.hypot(dx,dy))}d=Math.min(d,Math.hypot(px-lab.x,py-lab.y)-lab.r);if(px>W-70&&py<80)d=Math.min(d,0);return d};const C=[];for(let gx=20;gx<W-20;gx+=6)for(let gy=20;gy<H-20;gy+=6){const d=clear(gx,gy);if(d>=20)C.push({x:gx,y:gy,d})}C.sort((a,b)=>b.d-a.d);DZ=[];for(const p of C){if(DZ.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>W*.2))DZ.push(p);if(DZ.length===5)break}};
const fit=()=>{const r=sn.getBoundingClientRect(),d=innerWidth<760?1.5:Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);placeDoodles();ST=Array.from({length:Math.round(W*H/4200)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.1+.3,p:Math.random()*6.28}))};fit();addEventListener('resize',fit);setTimeout(placeDoodles,1200);
sn.addEventListener('pointermove',e=>{const r=sn.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top;if(e.pointerType!=='touch'){tx=m.x/W-.5;ty=m.y/H-.5}});
sn.addEventListener('pointerleave',()=>{m.x=m.y=-1e3;tx=ty=0});
new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(sn);
const loop=T=>{requestAnimationFrame(loop);if(!vis||document.hidden){last=T;return}const dt=Math.min(.05,(T-last)/1000||0);last=T;const t=T/1000,c=pal(),music=document.body.classList.contains('music');
spin+=((music?1.6:1)-spin)*.02;lvl+=((music?1:0)-lvl)*.04;rot+=dt*(rmo?.07:.16)*spin;px+=(tx-px)*.05;py+=(ty-py)*.05;
const cx=W*(.5+px*.05),cy=H*(.56+py*.05),R=Math.max(W,H)*.5;x.clearRect(0,0,W,H);
/* stars and a rare shooting star */
for(const s of ST){x.fillStyle=`rgba(252,250,243,${.2+.3*Math.sin(t*.5+s.p)})`;x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill()}
if(!shoot&&!rmo&&Math.random()<.0012)shoot={x:Math.random()*W*.6,y:Math.random()*H*.3,l:1};if(shoot){shoot.x+=3.2;shoot.y+=1.4;shoot.l-=.012;const g=x.createLinearGradient(shoot.x-70,shoot.y-30,shoot.x,shoot.y);g.addColorStop(0,'rgba(252,250,243,0)');g.addColorStop(1,`rgba(252,250,243,${shoot.l*.9})`);x.strokeStyle=g;x.lineWidth=1.4;x.beginPath();x.moveTo(shoot.x-70,shoot.y-30);x.lineTo(shoot.x,shoot.y);x.stroke();if(shoot.l<=0)shoot=null}
/* record body: metallic pink vinyl */
const body=x.createRadialGradient(cx-R*.25,cy-R*.3,R*.05,cx,cy,R);body.addColorStop(0,'#fbe3ea');body.addColorStop(.35,'#efbccb');body.addColorStop(.62,'#f6d0db');body.addColorStop(.86,'#e3a3b8');body.addColorStop(1,'#f2c4d1');x.fillStyle=body;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
x.lineWidth=1;for(let r=R*.16,i=0;r<R;r+=R/46,i++){x.strokeStyle=`rgba(${i%4===0?'255,255,255':'140,60,92'},${i%4===0?.35:.10+.06*Math.sin(i*1.7)})`;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke()}
/* white groove highlights that turn with the record, so the spin is visible */
x.lineCap='round';[[.3,.12,1.1],[.47,.08,.8],[.64,.1,1.3],[.82,.07,.9],[.93,.05,.7]].forEach(([o,wd,len],k)=>{const a=rot*1.6+k*1.9;x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=R*wd*.5;x.beginPath();x.arc(cx,cy,R*o,a,a+len);x.stroke()});x.lineCap='butt';
/* soft rim */
x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,R-1,0,7);x.stroke();
/* contrast on the pink: dark outer edge, a dark groove ring, and cream sparkles that turn with the record */
x.strokeStyle='rgba(22,10,16,.82)';x.lineWidth=R*.055;x.beginPath();x.arc(cx,cy,R-R*.03,0,7);x.stroke();
x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();x.arc(cx,cy,R-R*.06,0,7);x.stroke();
x.strokeStyle='rgba(60,24,40,.45)';x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,R*.55,0,7);x.stroke();
x.strokeStyle='rgba(60,24,40,.3)';x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,R*.36,0,7);x.stroke();
for(let k=0;k<9;k++){const a=rot*1.6+k*0.698+(k%3)*.21,rr=R*(.24+((k*37)%60)/100),X=cx+Math.cos(a)*rr,Y=cy+Math.sin(a)*rr,sz=(k%3===0?6:3.6)*(0.75+0.25*Math.sin(t*1.3+k));x.fillStyle=k%2?'rgba(255,250,228,.95)':'rgba(255,255,255,.9)';x.beginPath();x.moveTo(X,Y-sz);x.quadraticCurveTo(X,Y,X+sz,Y);x.quadraticCurveTo(X,Y,X,Y+sz);x.quadraticCurveTo(X,Y,X-sz,Y);x.quadraticCurveTo(X,Y,X,Y-sz);x.fill()}

/* light sweeping across the grooves */
if(x.createConicGradient){const sh=x.createConicGradient(rot*1.1,cx,cy);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.06,'rgba(255,255,255,.42)');sh.addColorStop(.12,'rgba(255,255,255,0)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(.56,'rgba(255,255,255,.32)');sh.addColorStop(.62,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=sh;x.beginPath();x.arc(cx,cy,R,0,7);x.arc(cx,cy,R*.16,0,7,true);x.fill()}
/* sound ring around the edge */
x.lineCap='round';x.lineWidth=2;for(let i=0;i<96;i++){const a=i/96*6.283+rot*.5,h=4+(3+lvl*12)*Math.abs(Math.sin(t*(.5+lvl*1.1)+i*.55)*Math.sin(t*.3+i*.21));x.strokeStyle=`rgba(${c[i%2?0:1]},${.35+lvl*.35})`;x.beginPath();x.moveTo(cx+Math.cos(a)*(R+4),cy+Math.sin(a)*(R+4));x.lineTo(cx+Math.cos(a)*(R+4+h),cy+Math.sin(a)*(R+4+h));x.stroke()}
/* planets on their grooves, with glowing trails */
for(const p of PL){const a=rot*p.s*2.4+p.o*9,rr=R*p.o,col=['62,22,42','255,255,255','36,32,40','250,244,212'][p.c];x.strokeStyle=`rgba(${col},.4)`;x.lineWidth=1.6;x.beginPath();x.arc(cx,cy,rr,a-1.1*Math.sign(p.s),a,p.s<0);x.stroke();const X=cx+Math.cos(a)*rr,Y=cy+Math.sin(a)*rr,g=x.createRadialGradient(X,Y,0,X,Y,p.z*4);g.addColorStop(0,`rgba(${col},.55)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.beginPath();x.arc(X,Y,p.z*4,0,7);x.fill();x.fillStyle=`rgb(${col})`;x.beginPath();x.arc(X,Y,p.z,0,7);x.fill();if(p.ring){x.strokeStyle='rgba(252,250,243,.7)';x.lineWidth=1;x.beginPath();x.ellipse(X,Y,p.z*2.3,p.z*.7,-.4,0,7);x.stroke()}}
/* centre label: silver, with type that turns with the record */
{const LR=R*.16;const lg=x.createRadialGradient(cx-LR*.3,cy-LR*.35,0,cx,cy,LR);lg.addColorStop(0,'#f7f6f8');lg.addColorStop(.6,'#d6d2d8');lg.addColorStop(1,'#aaa4ad');x.fillStyle=lg;x.beginPath();x.arc(cx,cy,LR,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,LR*1.12,0,7);x.stroke();x.save();x.translate(cx,cy);x.rotate(rot*2.6);x.fillStyle='rgba(40,34,42,.7)';x.font=`600 ${Math.max(6,LR*.15)}px ui-monospace,Menlo,Consolas,monospace`;x.textAlign='center';const lt='SIDE A · ATHILA KOLI · ';for(let i=0;i<lt.length;i++){x.save();x.rotate(i/lt.length*6.283);x.fillText(lt[i],0,-LR*.7);x.restore()}x.restore();x.fillStyle='#0b0b0b';x.beginPath();x.arc(cx,cy,3.5,0,7);x.fill()}
/* editorial ring of type */
x.save();x.translate(cx,cy);x.rotate(-rot*.6);x.fillStyle='rgba(249,246,234,.6)';x.font='600 9px ui-monospace,Menlo,Consolas,monospace';x.textAlign='center';const n=Math.max(1,Math.floor(R*6.283/(TXT.length*7.2))),full=TXT.repeat(n);for(let i=0;i<full.length;i++){x.save();x.rotate(i/full.length*6.283);x.fillText(full[i],0,-R-26);x.restore()}x.restore();
/* tonearm: base, counterweight, arm and headshell */
{const bx=W-30,by=34,hx=cx+R*.6,hy=cy-R*.46+Math.sin(t*.8)*.5,ex=bx-(bx-hx)*.25,ey=by+(hy-by)*.62;
x.fillStyle='rgba(249,246,234,.12)';x.beginPath();x.arc(bx,by,15,0,7);x.fill();x.strokeStyle='rgba(249,246,234,.5)';x.lineWidth=1;x.beginPath();x.arc(bx,by,15,0,7);x.stroke();
const ang=Math.atan2(ey-by,ex-bx);x.save();x.translate(bx,by);x.rotate(ang+Math.PI);x.fillStyle='rgba(249,246,234,.7)';x.fillRect(6,-4,9,8);x.restore();
x.fillStyle='rgba(249,246,234,.85)';x.beginPath();x.arc(bx,by,5,0,7);x.fill();
x.strokeStyle='rgba(249,246,234,.7)';x.lineWidth=2.2;x.lineJoin='round';x.beginPath();x.moveTo(bx,by);x.lineTo(ex,ey);x.lineTo(hx,hy);x.stroke();
x.save();x.translate(hx,hy);x.rotate(Math.atan2(hy-ey,hx-ex)+.35);x.fillStyle=`rgba(${c[1]},.9)`;x.fillRect(-3,-5,12,10);x.restore()}
/* small doodles placed in the open spaces */
for(const [i,dz] of DZ.entries()){const X=dz.x,Y=dz.y+Math.sin(t*.6+i*2)*3;x.save();x.translate(X,Y);x.scale(1.45,1.45);x.shadowColor=`rgba(${c[3]},.7)`;x.shadowBlur=10;
if(i===0){x.fillStyle=`rgba(${c[3]},.85)`;x.beginPath();x.arc(0,0,11,0,7);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(5,-4,10,0,7);x.fill();x.globalCompositeOperation='source-over';x.fillStyle=`rgba(252,250,243,${.6+.3*Math.sin(t*.9)})`;const s=(ox,oy,k)=>{x.beginPath();x.moveTo(ox,oy-k);x.quadraticCurveTo(ox,oy,ox+k,oy);x.quadraticCurveTo(ox,oy,ox,oy+k);x.quadraticCurveTo(ox,oy,ox-k,oy);x.quadraticCurveTo(ox,oy,ox,oy-k);x.fill()};s(17,-12,5);s(24,3,3)}
else if(i===1){x.rotate(-.12);x.fillStyle=`rgba(${c[1]},.85)`;x.strokeStyle=`rgba(${c[1]},.85)`;x.lineWidth=1.8;x.beginPath();x.ellipse(-7,8,4.2,3,-.4,0,7);x.fill();x.beginPath();x.ellipse(7,5,4.2,3,-.4,0,7);x.fill();x.beginPath();x.moveTo(-3.4,7);x.lineTo(-3.4,-10);x.lineTo(10.6,-13);x.lineTo(10.6,4);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(-3.4,-9);x.lineTo(10.6,-12);x.stroke()}
else if(i===2){const g=x.createRadialGradient(-3,-3,0,0,0,8);g.addColorStop(0,`rgba(${c[3]},1)`);g.addColorStop(1,`rgba(${c[2]},.9)`);x.fillStyle=g;x.beginPath();x.arc(0,0,7,0,7);x.fill();x.strokeStyle=`rgba(${c[3]},.8)`;x.lineWidth=1.3;x.beginPath();x.ellipse(0,0,14,4,-.35,0,7);x.stroke()}
else if(i===3){x.fillStyle='rgba(252,250,243,.9)';const s4=(ox,oy,k)=>{x.beginPath();x.moveTo(ox,oy-k);x.quadraticCurveTo(ox,oy,ox+k,oy);x.quadraticCurveTo(ox,oy,ox,oy+k);x.quadraticCurveTo(ox,oy,ox-k,oy);x.quadraticCurveTo(ox,oy,ox,oy-k);x.fill()};x.globalAlpha=.6+.4*Math.sin(t*1.2);s4(0,0,6);x.globalAlpha=.6+.4*Math.sin(t*1.2+2);s4(11,-8,3.5);x.globalAlpha=.6+.4*Math.sin(t*1.2+4);s4(-9,7,2.5);x.globalAlpha=1}
else{x.rotate(.5);const g=x.createLinearGradient(-22,0,4,0);g.addColorStop(0,`rgba(${c[0]},0)`);g.addColorStop(1,`rgba(${c[0]},.8)`);x.strokeStyle=g;x.lineWidth=2;x.beginPath();x.moveTo(-22,0);x.lineTo(2,0);x.stroke();x.fillStyle=`rgb(${c[3]})`;x.beginPath();x.arc(3,0,2.6,0,7);x.fill()}x.restore()}
if(ph)ph.style.translate=`${-px*22+Math.sin(T/2600)*3}px ${-py*18+Math.cos(T/3000)*4}px`;if(ps)ps.style.translate=`${px*28+Math.sin(T/2400+2)*3}px ${py*22+Math.cos(T/2800+1)*4}px`};requestAnimationFrame(loop)}
/* sparkle trail */
if(!rm&&matchMedia('(pointer:fine)').matches){const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none';document.body.appendChild(c);const g=c.getContext('2d');let P=[],run=false,lx=0,ly=0;const fit=()=>{c.width=innerWidth;c.height=innerHeight};fit();addEventListener('resize',fit);
const tick=()=>{g.clearRect(0,0,c.width,c.height);P=P.filter(p=>p.l>0);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.l-=.022;const s=p.s*p.l;g.fillStyle=`rgba(${p.c},${p.l})`;g.beginPath();g.moveTo(p.x,p.y-s*1.6);g.quadraticCurveTo(p.x,p.y,p.x+s*1.6,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y+s*1.6);g.quadraticCurveTo(p.x,p.y,p.x-s*1.6,p.y);g.closePath();g.fill()}if(P.length)requestAnimationFrame(tick);else run=false};
addEventListener('pointermove',e=>{const d=Math.hypot(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;for(let i=0;i<Math.min(3,d/14+.3);i++)P.push({x:e.clientX,y:e.clientY,vx:(Math.random()-.5)*.8,vy:Math.random()*.6+.2,l:1,s:Math.random()*3+2,c:['241,197,208','243,179,195','255,240,210'][i%3]});if(!run){run=true;requestAnimationFrame(tick)}})}
})();

;

(()=>{const vb=document.getElementById('vibeBg');let p='';for(let i=0;i<16;i++){const o=i*9;p+=`<path d="M1000 ${40+o} C820 ${110+o*1.4} 760 ${250+o} 640 ${330+o*1.2} S470 ${540+o} 260 ${640+o*.6}" style="animation-delay:-${i*.7}s"/>`}
vb.insertAdjacentHTML('beforeend',`<svg class="silk" viewBox="0 0 1000 800" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="sg" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9f6ea"/><stop offset=".5" stop-color="#dd6f8e"/><stop offset="1" stop-color="#dd6f8e" stop-opacity="0"/></linearGradient><radialGradient id="stg"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f0a5b8" stop-opacity="0"/></radialGradient></defs><g class="ribbons" fill="none" stroke="url(#sg)" stroke-width="1.1">${p}</g></svg><svg class="orbits" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="760" cy="230" r="190"/><circle cx="760" cy="230" r="330"/><path d="M760 40V420M560 230H960"/><path class="star" d="M760 130Q760 230 860 230Q760 230 760 330Q760 230 660 230Q760 230 760 130Z"/></svg>`)})();

;

(()=>{const $=id=>document.getElementById(id);
/* GitHub links per project: paste each exact repo URL below */
const LIVE={goals:'https://beyond-goals-and-assists.vercel.app'};
const GH='https://github.com/Athilaaa',REPOS={goals:'https://github.com/Athilaaa/Beyond_Goals-Assists',sih:'https://github.com/Athilaaa/ForgetMeRAG',games:'https://github.com/Athilaaa/Making-LLM-s-Better-at-Games',virality:'https://github.com/Athilaaa/Tiktok-Trend-Analysis',therapify:'https://github.com/Athilaaa/Therapify'};
document.querySelectorAll('.project').forEach(b=>{const k=b.dataset.project,f=b.querySelector('.project-foot'),a=document.createElement('span');a.className='gh';a.textContent='GITHUB ↗';if(REPOS[k]){a.onclick=e=>{e.stopPropagation();window.open(REPOS[k],'_blank','noopener')};f&&f.insertBefore(a,f.lastElementChild)}if(LIVE[k]&&f){const l=document.createElement('span');l.className='gh live';l.textContent='LIVE SITE ↗';l.onclick=e=>{e.stopPropagation();window.open(LIVE[k],'_blank','noopener')};f.insertBefore(l,f.lastElementChild)}b.addEventListener('click',()=>{const m=$('modalGh'),lv=$('modalLive');if(REPOS[k]){m.href=REPOS[k];m.style.display='inline-block'}else{m.style.display='none'}if(lv){if(LIVE[k]){lv.href=LIVE[k];lv.style.display='inline-block'}else{lv.style.display='none'}}},true)});
/* project card videos: load and play only while visible */
(()=>{const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(v.preload==='none')v.preload='auto';const pr=v.play();pr&&pr.catch(()=>{})}else v.pause()}),{threshold:.25}):null;const hook=()=>document.querySelectorAll('video.project-video').forEach(v=>{if(v.dataset.hooked)return;v.dataset.hooked=1;v.muted=true;io?io.observe(v):v.play().catch(()=>{})});hook();setTimeout(hook,800);addEventListener('load',hook)})();
/* simulation reacts to the song */
const cd=$('spCard');if(cd)new MutationObserver(()=>document.body.classList.toggle('music',cd.classList.contains('playing'))).observe(cd,{attributes:true,attributeFilter:['class']});
})();

;
(()=>{const t=document.querySelector(".artist-track");if(t)[...t.children].forEach(c=>{const k=c.cloneNode(true);k.setAttribute("aria-hidden","true");t.appendChild(k)})})();
;

;
(()=>{const cd=document.getElementById('spCard'),mb=document.getElementById('spMin');if(!cd||!mb)return;mb.addEventListener('click',e=>{if(innerWidth<=560){e.stopImmediatePropagation();cd.classList.toggle('open')}},true)})();