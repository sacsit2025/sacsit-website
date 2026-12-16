(function(){
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const IO="IntersectionObserver" in window;

const setS=()=>document.body.setAttribute("data-scrolled",scrollY>24?"1":"0");
addEventListener("scroll",setS,{passive:true});setS();
$$("body>header nav a").forEach(a=>a.addEventListener("click",()=>{const m=$("#mt");if(m)m.checked=false;}));

function seen(el,cb){
  if(!IO){cb(true,1);return;}
  new IntersectionObserver(es=>es.forEach(e=>cb(e.isIntersecting,e.intersectionRatio)),{threshold:[0,.15,.35,.5,.75,1]}).observe(el);
}

const MAXL=1.9;
function look(svg,dx,dy){
  const e=svg&&svg.querySelector(".fc-eyes");if(!e)return;
  const L=Math.hypot(dx,dy)||1,k=Math.min(1,L/90);
  e.style.setProperty("--lx",(dx/L*MAXL*k).toFixed(2)+"px");
  e.style.setProperty("--ly",(dy/L*MAXL*k).toFixed(2)+"px");
}
function centre(el){const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];}
function lookAt(svg,x,y){const c=centre(svg);look(svg,x-c[0],y-c[1]);}
function rest(svg){const e=svg&&svg.querySelector(".fc-eyes");if(e){e.style.removeProperty("--lx");e.style.removeProperty("--ly");}}

const vis=new Set();
const fio=IO&&!reduce?new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target))):null;
function reg(root){if(!fio)return;$$("svg.fc",root).forEach(f=>{if(f._nb)return;f._nb=performance.now()+600+Math.random()*4200;fio.observe(f);});}
function blink(f){
  if(f.classList.contains("blink"))return;
  f.classList.add("blink");setTimeout(()=>f.classList.remove("blink"),210);
  if(Math.random()<.2)setTimeout(()=>{f.classList.add("blink");setTimeout(()=>f.classList.remove("blink"),210);},330);
}
if(fio){
  reg(document);
  setInterval(()=>{if(document.hidden)return;const t=performance.now();vis.forEach(f=>{if(!f.isConnected){vis.delete(f);return;}if(t>f._nb){blink(f);f._nb=t+2400+Math.random()*5200;}});},140);
}

const hero=$(".cr-hero"),leadLi=$(".cr-lead"),lead=leadLi&&$(".fc",leadLi),mem=$$(".cr-m:not(.cr-lead)"),ask=$(".cr-ask");
let hi=0,heroIn=true,pointerT=0;
function call(i){
  const m=mem[i];if(!m)return;
  mem.forEach(o=>o.classList.toggle("is-on",o===m));
  leadLi.classList.add("is-on");
  $$(".cr-pl").forEach(p=>p.classList.remove("on"));
  const pl=$('.cr-pl[data-k="'+m.dataset.k+'"]');
  if(pl)requestAnimationFrame(()=>requestAnimationFrame(()=>pl.classList.add("on")));
  if(ask){
    const set=()=>{$("q",ask).textContent=m.dataset.ask||"";$("b",ask).textContent=$(".cr-lab b",m).textContent;ask.style.setProperty("--a",m.style.getPropertyValue("--a"));ask.classList.remove("fade");};
    if(reduce)set();else{ask.classList.add("fade");setTimeout(set,320);}
  }
  if(performance.now()-pointerT>1600&&getComputedStyle($(".cr-links")).display!=="none"){
    const a=$(".fc",m),ca=centre(a),cl=centre(lead);
    look(lead,ca[0]-cl[0],ca[1]-cl[1]);look(a,cl[0]-ca[0],cl[1]-ca[1]);
    mem.forEach(o=>{if(o!==m)rest($(".fc",o));});
  }
}
if(mem.length){
  call(0);
  if(!reduce){
    seen(hero,on=>heroIn=on);
    setInterval(()=>{if(!heroIn||document.hidden)return;hi=(hi+1)%mem.length;call(hi);},3000);
    if(fine){
      let raf=0,px=0,py=0;
      hero.addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY;pointerT=performance.now();if(raf)return;raf=requestAnimationFrame(()=>{raf=0;$$(".fc",hero).forEach(f=>lookAt(f,px,py));});});
      hero.addEventListener("pointerleave",()=>{pointerT=0;$$(".fc",hero).forEach(rest);});
    }
  }
}

$$(".cr-card").forEach(c=>{
  const fw=$(".cr-face",c),f=$(".fc",fw);
  const on=()=>fw.classList.add("is-on"),off=()=>{fw.classList.remove("is-on");rest(f);};
  c.addEventListener("pointerenter",on);c.addEventListener("pointerleave",off);
  c.addEventListener("focus",on);c.addEventListener("blur",off);
  if(fine&&!reduce)c.addEventListener("pointermove",e=>lookAt(f,e.clientX,e.clientY));
});

const peek0=$(".cr-peek .fc");if(peek0)look(peek0,-60,40);
const live=$("[data-live]");
if(live&&!reduce){
  let on=false;seen(live,i=>on=i);
  setInterval(()=>{
    if(!on||document.hidden)return;
    $$("b[data-v]",live).forEach(b=>{
      const v=+b.dataset.v,j=+b.dataset.j,d=+b.dataset.d,u=$("small",b).outerHTML;
      b.innerHTML=(v+(Math.random()*2-1)*j).toFixed(d)+u;b.classList.add("tk");setTimeout(()=>b.classList.remove("tk"),520);
    });
  },1700);
}

const chat=$(".cr-chat"),src=$("#cr-story");
if(chat&&src){
  const D=JSON.parse(src.textContent),S=D.story,box=$(".cr-msgs",chat),steps=$$(".cr-steps li"),pp=$(".cr-pp"),bar=$$(".cr-crewbar .f",chat);
  let idx=0,user=!reduce,inView=false,gen=0,timer=null;
  const head=(w,t)=>'<span class="av">'+D.av[w]+'</span><div><p class="who">'+D.who[w][0]+' <em>'+((D.role&&D.role[w])||'AI engineer')+'</em> <small>'+D.who[w][1]+(t?' \u00b7 '+t:'')+'</small></p>';
  function el(m,still){
    const d=document.createElement("div");
    if(m.w==="me"){d.className="msg me";d.innerHTML='<span class="av">'+D.me+'</span><div><p class="who">You <small>'+(m.t||'')+'</small></p><div class="bub">'+m.h+"</div></div>";}
    else{d.className="msg";d.innerHTML=head(m.w,m.t)+'<div class="bub'+(m.res?" res":"")+'">'+m.h+"</div></div>";}
    if(still)d.classList.add("still");
    return d;
  }
  function paint(){
    const s=idx?S[idx-1].s:0;
    steps.forEach((li,i)=>{li.classList.toggle("on",i===s);li.classList.toggle("done",i<s);});
    const said=new Set(S.slice(0,idx).map(m=>m.w));
    bar.forEach(f=>f.classList.toggle("on",f.dataset.k==="sol"||said.has(f.dataset.k)));
  }
  function end(smooth){box.scrollTo({top:box.scrollHeight,behavior:smooth&&!reduce?"smooth":"auto"});}
  function show(d){
    const max=box.scrollHeight-box.clientHeight;box.scrollTo({top:Math.max(0,Math.min(max,d.offsetTop-12)),behavior:reduce?"auto":"smooth"});

    if(!reduce&&d.offsetHeight>box.clientHeight-24){const g=gen;setTimeout(()=>{if(g===gen&&d.isConnected)box.scrollTo({top:d.offsetTop+d.offsetHeight-box.clientHeight+14,behavior:"smooth"});},2300);}
  }
  function add(m){const d=el(m,false);box.appendChild(d);reg(d);idx++;paint();show(d);}
  function renderTo(n){gen++;clearTimeout(timer);box.innerHTML='<p class="day">Today</p>';for(let i=0;i<n;i++){const d=el(S[i],true);box.appendChild(d);reg(d);}idx=n;paint();end(false);}
  function later(ms,fn){const g=gen;clearTimeout(timer);timer=setTimeout(()=>{if(g===gen)fn();},ms);}
  const running=()=>user&&inView&&!document.hidden;
  function next(){
    if(!running())return;
    if(idx>=S.length){later(7000,()=>{renderTo(1);later(1800,next);});return;}
    const m=S[idx];
    if(m.w==="me"){add(m);later(3000,next);return;}
    const t=document.createElement("div");t.className="msg typing";
    t.innerHTML='<span class="av">'+D.av[m.w]+'</span><div><p class="who">'+D.who[m.w][0]+' <em>'+((D.role&&D.role[m.w])||'AI engineer')+'</em></p><div class="bub"><i></i><i></i><i></i></div></div>';
    box.appendChild(t);end(true);
    later(1100,()=>{t.remove();add(m);later(m.hold||2000,next);});
  }
  function stop(){gen++;clearTimeout(timer);$$(".typing",box).forEach(t=>t.remove());}
  function go(){if(!running())return;stop();later(idx<=1?900:700,next);}
  if(pp){
    if(reduce)pp.hidden=true;
    pp.addEventListener("click",()=>{user=!user;pp.setAttribute("aria-pressed",String(!user));pp.lastChild.nodeValue=user?"Pause":"Play";user?go():stop();});
  }
  steps.forEach((li,i)=>{const b=$("button",li);if(b)b.addEventListener("click",()=>{let n=1;S.forEach((m,j)=>{if(m.s<=i)n=j+1;});renderTo(n);if(running())later(2600,next);});});
  renderTo(reduce?S.length:1);
  if(!reduce){
    seen(chat,(isI,r)=>{
      if(!isI){inView=false;stop();renderTo(1);return;}
      const was=inView;inView=r>=.35;
      if(inView&&!was)go();else if(!inView&&was)stop();
    });
    document.addEventListener("visibilitychange",()=>document.hidden?stop():go());
  }
}
})();
