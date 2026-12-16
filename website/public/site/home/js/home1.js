(function(){
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];

const stages=[];
function ctl(root,every,tick){
  const s={root,every,tick,last:performance.now(),run:!reduce};
  const pp=$(".pp",root);
  const paint=()=>{root.classList.toggle("paused",!s.run);if(pp){pp.setAttribute("aria-pressed",String(!s.run));pp.lastChild.nodeValue=s.run?"Pause":"Play";}};
  if(pp){if(!pp.lastChild||pp.lastChild.nodeType!==3)pp.appendChild(document.createTextNode(""));pp.addEventListener("click",()=>{s.run=!s.run;s.last=performance.now();paint();});}
  s.kick=()=>{s.last=performance.now();};
  paint();stages.push(s);return s;
}
setInterval(()=>{const now=performance.now();for(const s of stages){if(s.run&&s.every&&s.tick&&now-s.last>=s.every){s.last=now;s.tick();}}},150);
const loops=[];(function frame(t){for(const f of loops)f(t);requestAnimationFrame(frame);})(performance.now());
function cap(root,html){const c=$(".ctl .cp",root);if(c)c.innerHTML=html||"";}

$$('[data-fx="hseq"]').forEach(root=>{
  const L=$$(".hl",root);
  const H0=+root.dataset.hold||2000, F0=+root.dataset.fade||2000, EV=+root.dataset.every||4000, F1=1200;
  const setOn=k=>L.forEach((l,j)=>{const on=j===k;l.classList.toggle("on",on);l.setAttribute("aria-hidden",String(!on));l.inert=!on;});
  if(reduce){root.classList.add("still");setOn(0);return;}
  const D=$(".hdots",root);
  D.innerHTML=L.map(l=>'<button type="button" aria-label="'+(l.dataset.name||"")+'"></button>').join("");
  const B=[...D.children];
  let i=0,tt=0,last=0,fd=0;
  const show=(k,f)=>{fd=f;L.forEach(l=>{l.style.transitionDuration=f+"ms";});setOn(k);B.forEach((b,j)=>{b.classList.toggle("on",j===k);b.setAttribute("aria-pressed",String(j===k));});i=k;tt=0;};
  const s=ctl(root,0,null);
  B.forEach((b,k)=>b.addEventListener("click",()=>{if(k!==i)show(k,700);else tt=0;}));
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(!s.run)return;tt+=dt;const hold=i===0?H0:EV;if(tt>=fd+hold){const n=(i+1)%L.length;show(n,(i===0||n===0)?F0:F1);}});
  show(0,0);
});

$$('[data-fx="stack"]').forEach(root=>{
  const C=$$(".sk",root),N=$$(".snames button",root),go=$(".ctl .go",root);
  const every=+root.dataset.every||4200;root.style.setProperty("--dur",every+"ms");
  let order=C.map((_,k)=>k),busy=false;
  const lay=()=>{
    order.forEach((ci,k)=>{const c=C[ci];c.style.setProperty("--k",String(k));c.style.zIndex=String(10-k);c.setAttribute("aria-label",(k===0?"Next: ":"Bring to the front: ")+$(".chrome b",c).textContent);});
    const f=C[order[0]];cap(root,f.dataset.cap);
    if(go){go.href=f.dataset.href;go.textContent="Explore "+f.dataset.short;}
    N.forEach((b,j)=>{const on=j===order[0];b.setAttribute("aria-pressed",String(on));b.classList.remove("on");if(on){void b.offsetWidth;b.classList.add("on");}});
  };
  const next=()=>{
    if(busy)return;busy=true;const f=C[order[0]];
    if(reduce){order.push(order.shift());lay();busy=false;return;}
    f.classList.add("out");
    setTimeout(()=>{f.classList.add("jump");order.push(order.shift());lay();f.classList.remove("out");void f.offsetWidth;f.classList.remove("jump");busy=false;},520);
  };
  const front=j=>{if(order[0]===j||busy)return;while(order[0]!==j)order.push(order.shift());lay();};
  const s=ctl(root,every,next);
  C.forEach((c,j)=>c.addEventListener("click",()=>{if(order[0]===j)next();else front(j);s.kick();}));
  N.forEach((b,j)=>b.addEventListener("click",()=>{front(j);s.kick();}));
  lay();
});

$$('[data-fx="berg"]').forEach(root=>{ctl(root,0,null);});
})();
