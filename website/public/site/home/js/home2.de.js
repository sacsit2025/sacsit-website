(function(){
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];

const stages=[];

const IO=!reduce&&"IntersectionObserver" in window;
function inView(el,cb){const T=[];for(let k=0;k<=20;k++)T.push(k/20);new IntersectionObserver(es=>es.forEach(e=>{const H=innerHeight||document.documentElement.clientHeight;cb(e.isIntersecting&&(e.intersectionRatio>=.4||e.intersectionRect.height>=.4*H),!e.isIntersecting);}),{threshold:T}).observe(el);}
function rewind(el){if(el.getAnimations)el.getAnimations({subtree:true}).forEach(a=>{if(a.animationName)try{a.currentTime=0;}catch(e){}});}
function ctl(root,every,tick){
  const s={root,every,tick,last:performance.now(),user:!reduce,vis:!IO||!!root.closest(".hx3"),run:false};
  const pp=$(".pp",root);
  const paint=()=>{s.run=s.user&&s.vis;root.classList.toggle("paused",!s.run);if(pp){pp.setAttribute("aria-pressed",String(!s.user));pp.lastChild.nodeValue=s.user?"Pause":"Play";}};
  if(pp){if(!pp.lastChild||pp.lastChild.nodeType!==3)pp.appendChild(document.createTextNode(""));pp.addEventListener("click",()=>{s.user=!s.user;s.last=performance.now();paint();});}
  s.kick=()=>{s.last=performance.now();};
  if(!s.vis)inView(root,(on,gone)=>{if(gone){if(s.reset)s.reset();rewind(root);}if(on&&!s.vis)s.last=performance.now();s.vis=on;paint();});
  paint();stages.push(s);return s;
}
setInterval(()=>{const now=performance.now();for(const s of stages){if(s.run&&s.every&&s.tick&&now-s.last>=s.every){s.last=now;s.tick();}}},150);
const loops=[];(function frame(t){for(const f of loops)f(t);requestAnimationFrame(frame);})(performance.now());
function cap(root,html){const c=$(".ctl .cp",root);if(c)c.innerHTML=html||"";}

$$('[data-fx="h2seq"]').forEach(root=>{
  const L=$$(".h2l",root),capEl=$(".h2cap",root),T=$(".h2t",root),mq=matchMedia("(max-width:820px)");
  const HOLD=+root.dataset.hold||2000,FIRST=+root.dataset.first||4000,FADE=+root.dataset.fade||1200;
  const D=$(".hdots",root);
  D.innerHTML=L.map(l=>'<button type="button" aria-label="'+(l.dataset.name||"")+'"></button>').join("");
  const B=[...D.children];
  let i=0,tt=0,last=0,fd=0,gt=0;
  const show=(k,f)=>{
    const prev=L[i];
    L.forEach(l=>{l.style.transitionDuration=f+"ms";});if(T)T.style.transitionDuration=f+"ms";
    if(prev!==L[k]&&f>0){prev.classList.add("going");clearTimeout(gt);gt=setTimeout(()=>prev.classList.remove("going"),f+80);}
    L.forEach((l,j)=>{const on=j===k;l.classList.toggle("on",on);l.setAttribute("aria-hidden",String(!on));});
    root.classList.toggle("t-on",k===0);if(T)T.inert=!mq.matches&&k!==0;
    B.forEach((b,j)=>{b.classList.toggle("on",j===k);b.setAttribute("aria-pressed",String(j===k));});
    if(capEl)capEl.innerHTML=L[k].dataset.cap||"";
    i=k;tt=0;fd=f;
  };
  mq.addEventListener("change",()=>{if(T)T.inert=!mq.matches&&i!==0;});
  const s=ctl(root,0,null);
  if(reduce)root.classList.add("still");
  B.forEach((b,k)=>b.addEventListener("click",()=>{if(k!==i)show(k,reduce?0:700);else tt=0;}));
  if(!reduce)loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(!s.run)return;tt+=dt;if(tt>=fd+(i===0?FIRST:HOLD))show((i+1)%L.length,FADE);});
  show(0,0);
});

$$('[data-fx="stack"]').forEach(root=>{
  const C=$$(".sk",root),N=$$(".snames button",root),go=$(".ctl .go",root);
  const every=+root.dataset.every||6000;root.style.setProperty("--dur",every+"ms");
  const OUT=520,PER=+root.dataset.pic||Math.round((every-OUT)/3);
  const pics=c=>$$(".body img.cp",c),setPic=(c,k)=>pics(c).forEach((im,j)=>im.classList.toggle("on",j===k));
  let order=C.map((_,k)=>k),busy=false,el=0,last=0,pi=0;
  const lay=()=>{
    order.forEach((ci,k)=>{const c=C[ci];c.style.setProperty("--k",String(k));c.style.zIndex=String(10-k);c.setAttribute("aria-label",(k===0?"Next: ":"In den Vordergrund holen: ")+$(".chrome b",c).textContent);if(k)setPic(c,0);});
    const f=C[order[0]],P=pics(f);el=0;pi=0;setPic(f,0);cap(root,(P[0]||f).dataset.cap);
    if(go){go.href=f.dataset.href;go.textContent="Explore "+f.dataset.short;}
    N.forEach((b,j)=>{const on=j===order[0];b.setAttribute("aria-pressed",String(on));b.classList.remove("on");if(on){void b.offsetWidth;b.classList.add("on");}});
  };
  const next=()=>{
    if(busy)return;busy=true;const f=C[order[0]];
    if(reduce){order.push(order.shift());lay();busy=false;return;}
    f.classList.add("out");
    setTimeout(()=>{f.classList.add("jump");order.push(order.shift());lay();f.classList.remove("out");void f.offsetWidth;f.classList.remove("jump");busy=false;},OUT);
  };
  const front=j=>{if(order[0]===j||busy)return;while(order[0]!==j)order.push(order.shift());lay();};
  const s=ctl(root,every,next);
  C.forEach((c,j)=>c.addEventListener("click",()=>{if(order[0]===j)next();else front(j);s.kick();}));
  N.forEach((b,j)=>b.addEventListener("click",()=>{front(j);s.kick();}));
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(!s.run||busy)return;el+=dt;const P=pics(C[order[0]]),k=Math.min(P.length-1,Math.floor(el/PER));if(k!==pi&&P[k]){pi=k;setPic(C[order[0]],k);cap(root,P[k].dataset.cap);}});
  lay();
});

$$('[data-fx="berg"]').forEach(root=>{ctl(root,0,null);});
})();
