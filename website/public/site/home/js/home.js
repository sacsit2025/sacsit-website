(function(){
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];

const setS=()=>document.body.setAttribute("data-scrolled",scrollY>24?"1":"0");
addEventListener("scroll",setS,{passive:true});setS();

$$("body>header nav a").forEach(a=>a.addEventListener("click",()=>{const m=$("#mt");if(m)m.checked=false;}));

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
function dots(root,n,go){const d=$(".dots",root);if(!d)return ()=>{};d.innerHTML=Array.from({length:n},(_,k)=>'<button type="button" aria-label="Screen '+(k+1)+'"></button>').join("");const b=[...d.children];b.forEach((x,k)=>x.addEventListener("click",()=>go(k)));return k=>b.forEach((x,j)=>x.classList.toggle("on",j===k));}
function cap(root,html){const c=$(".ctl .cp",root);if(c)c.innerHTML=html;}

$$('[data-fx="fade"]').forEach(root=>{
  const sl=$$(".fx-fade .sl",root);let i=0;
  const show=k=>{sl.forEach((e,j)=>{if(j===k){e.classList.remove("out");e.classList.add("on");}else if(e.classList.contains("on")){e.classList.remove("on");e.classList.add("out");}});i=k;cap(root,sl[k].dataset.cap||"");mark(k);};
  const mark=dots(root,sl.length,k=>{show(k);s.kick();});
  const s=ctl(root,+root.dataset.every||6500,()=>show((i+1)%sl.length));
  show(0);
});

$$('[data-fx="layers"]').forEach(root=>{
  const st=$(".fx-layers",root);const C=[st.dataset.c0,st.dataset.c1];let o=false;
  const set=v=>{o=v;st.classList.toggle("open",o);cap(root,C[o?1:0]);};
  const s=ctl(root,+root.dataset.every||4200,()=>set(!o));
  st.addEventListener("click",()=>{set(!o);s.kick();});
  st.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();set(!o);s.kick();}});
  set(reduce);
});

$$('[data-fx="road"]').forEach(root=>{
  const r=$(".road",root);const fit=()=>r.style.setProperty("--roadh",(r.offsetHeight+40)+"px");fit();addEventListener("resize",fit);
  ctl(root,0,null);
});

$$('[data-fx="ask"]').forEach(root=>{
  const Q=JSON.parse($("script[type='application/json']",root).textContent);
  const q=$(".askb .q",root),ah=$(".ah",root),kn=$(".kn",root),nx=$(".nx",root),sh=$(".shot",root),S=$$(".shot img",root),picks=$$(".qpick button",root);
  let qi=0,shown=-1,last=0;const TY=34;
  const fill=i=>{const d=Q[i];ah.textContent=d.h;kn.innerHTML=d.k.map(x=>'<span class="bld"><b>'+x[0]+"</b>"+x[1]+"</span>").join("");nx.innerHTML="<small>Ask next</small>"+d.n.map(x=>"<span>"+x+"</span>").join("");S.forEach((e,j)=>e.classList.toggle("on",j===i));picks.forEach((b,j)=>b.classList.toggle("on",j===i));cap(root,d.c);shown=i;};
  const T0=()=>Q[qi].q.length*TY;let tt=reduce?1e9:0;
  const draw=()=>{if(shown!==qi)fill(qi);const d=Q[qi];q.textContent=d.q.slice(0,Math.min(d.q.length,Math.floor(tt/TY)));const a=tt-T0()-300;ah.classList.toggle("in",a>0);[...kn.children].forEach((c,j)=>c.classList.toggle("in",a>350+j*280));sh.classList.toggle("in",a>1300);nx.classList.toggle("in",a>2000);};
  const s=ctl(root,0,null);s.reset=()=>{qi=0;tt=0;};
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(s.run){tt+=dt;if(tt>T0()+300+2000+5200){tt=0;qi=(qi+1)%Q.length;}}draw();});
  picks.forEach((b,j)=>b.addEventListener("click",()=>{qi=j;tt=s.user?0:1e9;}));
  sh.addEventListener("click",()=>{qi=(qi+1)%Q.length;tt=s.user?0:1e9;});
});

$$('[data-fx="loupe"]').forEach(root=>{
  const st=$(".fx-loupe",root),L=$(".lens",root),B=$$(".lb",root),Z=$$(".lens img",root);const K=2.4;
  let tt=0,last=0,cx=.5,cy=.45,drag=false,which=-1,sw=0;
  const place=()=>{const W=st.clientWidth,H=st.clientHeight,r=L.offsetWidth/2;if(!W)return;if(W!==sw){sw=W;for(const z of Z){z.style.width=W*K+"px";z.style.height=H*K+"px";}}L.style.transform="translate("+(cx*W-r)+"px,"+(cy*H-r)+"px)";for(const z of Z)z.style.transform="translate("+(r-cx*W*K)+"px,"+(r-cy*H*K)+"px)";};
  const show=k=>{which=k;B.forEach((b,j)=>b.classList.toggle("on",j===k));Z.forEach((z,j)=>z.classList.toggle("on",j===k));cap(root,B[k].dataset.cap||"");mark(k);};
  const mark=dots(root,B.length,k=>{show(k);tt=k*16;});
  const s=ctl(root,0,null);show(0);
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(s.run&&!drag){tt+=dt/1000;const tx=.5+.33*Math.sin(tt*.45),ty=.5+.27*Math.sin(tt*.72+1.1);cx+=(tx-cx)*.05;cy+=(ty-cy)*.05;const k=Math.floor(tt/16)%B.length;if(k!==which)show(k);}place();});
  const at=e=>{const R=st.getBoundingClientRect();cx=Math.max(.05,Math.min(.95,(e.clientX-R.left)/R.width));cy=Math.max(.08,Math.min(.92,(e.clientY-R.top)/R.height));};
  st.addEventListener("pointerdown",e=>{drag=true;st.setPointerCapture(e.pointerId);at(e);});
  st.addEventListener("pointermove",e=>{if(drag)at(e);});
  const up=()=>{drag=false;};st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
});

$$('[data-fx="steps"]').forEach(root=>{
  const im=$$(".slides img",root),li=$$(".stl li",root);let i=0;const every=+root.dataset.every||5200;
  root.style.setProperty("--dur",every+"ms");
  const show=k=>{i=k;im.forEach((e,j)=>e.classList.toggle("on",j===k));li.forEach((e,j)=>{e.classList.remove("on");if(j===k){void e.offsetWidth;e.classList.add("on");}});cap(root,im[k].dataset.cap||"");};
  const s=ctl(root,every,()=>show((i+1)%im.length));s.reset=()=>show(0);
  li.forEach((e,k)=>{e.tabIndex=0;e.addEventListener("click",()=>{show(k);s.kick();});e.addEventListener("keydown",ev=>{if(ev.key==="Enter"){show(k);s.kick();}});});
  show(0);
});

$$('[data-fx="deck"]').forEach(root=>{
  const box=$(".fx-deck",root);const cards=$$(".dk",box);let order=cards.map((_,k)=>k);
  const P=[[0,0,0,1],[3.2,4.5,1.6,.97],[6.4,9,-1.4,.94],[9.6,13.5,1,.91]];
  const lay=()=>{order.forEach((ci,k)=>{const c=cards[ci],p=P[Math.min(k,P.length-1)];c.style.transform="translate("+p[0]+"%,"+p[1]+"%) rotate("+p[2]+"deg) scale("+p[3]+")";c.style.zIndex=10-k;});cap(root,cards[order[0]].dataset.cap||"");mark(order[0]);};
  const next=()=>{const top=cards[order[0]];top.classList.add("out");setTimeout(()=>{top.classList.remove("out");order.push(order.shift());lay();},700);};
  const mark=dots(root,cards.length,k=>{while(order[0]!==k)order.push(order.shift());lay();s.kick();});
  const s=ctl(root,+root.dataset.every||3600,next);
  box.addEventListener("click",()=>{next();s.kick();});
  lay();
});

$$('[data-fx="desk"]').forEach(root=>{
  const st=$(".fx-desk",root);const C=[st.dataset.c0,st.dataset.c1,st.dataset.c2];let i=0;
  const show=k=>{i=k;st.classList.remove("s1","s2");if(k)st.classList.add("s"+k);cap(root,C[k]);mark(k);};
  const mark=dots(root,3,k=>{show(k);s.kick();});
  const s=ctl(root,+root.dataset.every||3800,()=>show((i+1)%3));
  st.addEventListener("click",()=>{show((i+1)%3);s.kick();});
  show(0);
});

$$('[data-fx="wipe"]').forEach(root=>{
  const w=$$(".fx-wipe .wp",root);const D=["go-l","go-u","go-r"];let i=0,d=0;
  const show=(k,first)=>{const p=i;i=k;w.forEach((e,j)=>{e.classList.remove("cur","prev","hide","go-l","go-u","go-r");if(j===k){if(!first){void e.offsetWidth;e.classList.add("cur",D[d]);}else e.classList.add("cur");}else if(j===p&&!first)e.classList.add("prev");else e.classList.add("hide");});d=(d+1)%D.length;cap(root,w[k].dataset.cap||"");mark(k);};
  const mark=dots(root,w.length,k=>{if(k!==i){show(k);s.kick();}});
  const s=ctl(root,+root.dataset.every||4200,()=>show((i+1)%w.length));
  show(0,true);
});

$$('[data-fx="tabs"]').forEach(root=>{
  const tabs=$$("[data-tab]",root),im=$$(".tslides .ts",root);let i=0;const every=5500;
  root.style.setProperty("--dur",every+"ms");
  const show=k=>{i=k;im.forEach((e,j)=>e.classList.toggle("on",j===k));tabs.forEach((e,j)=>{e.classList.remove("on");e.setAttribute("aria-selected",String(j===k));if(j===k){void e.offsetWidth;e.classList.add("on");}});cap(root,im[k].dataset.cap||"");};
  const s=ctl(root,every,()=>show((i+1)%im.length));s.reset=()=>show(0);
  tabs.forEach((b,k)=>b.addEventListener("click",()=>{show(k);s.kick();}));
  show(0);
});

$$('[data-fx="tiles"]').forEach(root=>{
  const tiles=$$(".tile",root);const lists=tiles.map(t=>JSON.parse(t.dataset.list));const idx=tiles.map(()=>0);
  const flip=k=>{const el=tiles[k],L=lists[k];idx[k]=(idx[k]+1)%L.length;const back=!el.classList.contains("flip");const hid=$(back?".face.b img":".face.a img",el);hid.src=L[idx[k]][0];hid.alt=L[idx[k]][1];$(back?".face.b i":".face.a i",el).innerHTML="<b>"+el.dataset.m+"</b> "+L[idx[k]][1];el.classList.toggle("flip");};
  tiles.forEach((el,k)=>{el.tabIndex=0;el.addEventListener("click",()=>flip(k));el.addEventListener("keydown",e=>{if(e.key==="Enter")flip(k);});});
  const ORD=[1,3,0,2,4,1,0,3,2,4];let n=0;
  ctl(root,+root.dataset.every||2300,()=>{flip(ORD[n%ORD.length]%tiles.length);n++;});
});

$$('[data-fx="trace"]').forEach(root=>{
  const st=$(".fx-trace",root),P=$(".trk",st),G=$(".glw",st),V=$(".vchip",st),N=$$(".nd",st);const len=P.getTotalLength();
  G.style.strokeDasharray=len;G.style.strokeDashoffset=len;
  const pts=N.map(nd=>{const x=parseFloat(nd.dataset.x),y=parseFloat(nd.dataset.y);let best=0,bd=1e9;for(let l=0;l<=len;l+=len/400){const p=P.getPointAtLength(l),dd=(p.x-x)**2+(p.y-y)**2;if(dd<bd){bd=dd;best=l;}}return best;});
  const RUN=5600,HOLD=1800;let tt=reduce?RUN:0,last=0;const s=ctl(root,0,null);
  const draw=()=>{const l=Math.min(len,len*Math.min(1,tt/RUN));G.style.strokeDashoffset=String(len-l);N.forEach((nd,j)=>nd.classList.toggle("hit",l>=pts[j]-2));const p=P.getPointAtLength(l),W=st.clientWidth,H=st.clientHeight;V.style.transform="translate("+(p.x/1600*W+10)+"px,"+(p.y/1000*H-30)+"px)";V.style.opacity=tt>RUN?0:1;};
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(s.run){tt+=dt;if(tt>RUN+HOLD)tt=0;}draw();});
});

$$('[data-fx="ba"]').forEach(root=>{
  const ba=$(".fx-ba",root),r=$("input[type=range]",root);
  const setP=v=>{v=Math.max(0,Math.min(100,v));ba.style.setProperty("--p",v+"%");if(r)r.value=Math.round(v);};
  if(r)r.addEventListener("input",()=>setP(+r.value));
  let drag=false;const mv=e=>{const R=ba.getBoundingClientRect();setP((e.clientX-R.left)/R.width*100);};
  ba.addEventListener("pointerdown",e=>{drag=true;ba.setPointerCapture(e.pointerId);mv(e);});
  ba.addEventListener("pointermove",e=>{if(drag)mv(e);});
  ba.addEventListener("pointerup",()=>{drag=false;});
  const s=ctl(root,0,null);let tt=0,last=0;
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(s.run&&!drag){tt+=dt/1000;setP(50+38*Math.sin(tt*.55));}});
  setP(50);
});

$$('[data-fx="tilt"]').forEach(root=>{
  const st=$(".fx-tilt",root),t3=$(".t3",st);let hov=false;const s=ctl(root,0,null);let tt=0,last=0;
  st.addEventListener("pointermove",e=>{hov=true;const R=st.getBoundingClientRect();const x=(e.clientX-R.left)/R.width,y=(e.clientY-R.top)/R.height;t3.style.transform="rotateY("+((x-.5)*14)+"deg) rotateX("+(-(y-.5)*10)+"deg)";});
  st.addEventListener("pointerleave",()=>{hov=false;});
  loops.push(t=>{const dt=Math.min(64,t-(last||t));last=t;if(!hov&&s.run){tt+=dt/1000;t3.style.transform="rotateY("+(7*Math.sin(tt*.5))+"deg) rotateX("+(3*Math.sin(tt*.37+1))+"deg)";}});
});

$$('[data-fx="wall"]').forEach(root=>{ctl(root,0,null);});

if(IO)$$(".ba3").forEach(root=>{if(!root.getAnimations)return;const A=()=>root.getAnimations({subtree:true}).filter(a=>a.animationName);inView(root,(on,gone)=>{const L=A();if(gone)L.forEach(a=>{try{a.currentTime=0;}catch(e){}});L.forEach(a=>{try{on?a.play():a.pause();}catch(e){}});});});
})();
