/* The cookie bar shows only where a law asks for consent (the list below, by the visitor's country in the sop_geo cookie; unknown country = no bar).
   Outside the list nobody is asked and the Cookie settings link is not shown (28 Dec 2026). In the list a refusal is kept: consent mode denied, no cookie left.
   Shared with portal.sacsit.com through one cookie, sop_consent, on .sacsit.com (180 days). */
(function(){
var CK='sop_consent',DOM=/(^|\.)sacsit\.com$/.test(location.hostname)?'; domain=.sacsit.com':'';
function getC(){var m=document.cookie.match(/(?:^|; )sop_consent=(granted|denied)/);return m?m[1]:null;}
function setC(v){document.cookie=CK+'='+v+'; path=/; max-age=15552000; SameSite=Lax; Secure'+DOM;}
/* a refusal also deletes what Google wrote before it: _ga, _ga_*, _gcl_*, on this host and on every parent domain (28 Dec 2026) */
function wipeG(){document.cookie.split('; ').forEach(function(c){var n=c.split('=')[0];if(!/^(_ga|_gid|_gat|_gcl)(_|$)/.test(n))return;var p=location.hostname.split('.'),d=[''];
for(var i=0;i<p.length-1;i++)d.push('; domain=.'+p.slice(i).join('.'));d.forEach(function(x){document.cookie=n+'=; path=/; max-age=0'+x;});});}
function delC(){document.cookie=CK+'=; path=/; max-age=0; SameSite=Lax; Secure'+DOM;}
var K='sop-consent',EEA=['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH','TR','BR','ZA','KR','CN'];
var gm=document.cookie.match(/(?:^|; )sop_geo=([A-Z]{2})/),GEO=gm?gm[1]:null,NEED=!!GEO&&EEA.indexOf(GEO)>=0;
if(!NEED){var hs=document.createElement('style');hs.textContent='a[href="#cookie-settings"]{display:none!important}';document.head.appendChild(hs);}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#cookie-settings"]');if(!a)return;e.preventDefault();if(!NEED)return;try{localStorage.removeItem(K);}catch(x){}delC();location.reload();});
var C=window.SOP_TAG||{},ids=C.ids||[];if(!ids.length)return;
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var D={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'},G={ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'};
gtag('consent','default',Object.assign({wait_for_update:500,region:EEA},D));gtag('consent','default',G);
var s=getC();if(!s){try{s=localStorage.getItem(K);}catch(e){}if(s)setC(s);}
if(s==='granted')gtag('consent','update',G);if(s==='denied'){gtag('consent','update',D);wipeG();setTimeout(wipeG,2000);}
gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);
gtag('set','linker',{domains:['sacsit.com','www.sacsit.com','portal.sacsit.com']});
gtag('js',new Date());for(var i=0;i<ids.length;i++)gtag('config',ids[i]);
var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ids[0]);document.head.appendChild(g);
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
if(h.indexOf('portal.sacsit.com/signup')>=0)gtag('event','start_free_click',{link_text:(a.textContent||'').trim().slice(0,60)});
else if(/^\/(?:(?:fr|de|es|it|ar)\/)?(?:crew|build-with-you)(?:#|$)/.test(h))gtag('event','meet_crew_click',{link_text:(a.textContent||'').trim().slice(0,60)});
else if(h.indexOf('mailto:')===0)gtag('event','mail_click');},true);
if(s||!NEED)return;
function bar(){var b=document.createElement('div');b.className='sop-cb';b.setAttribute('role','dialog');b.setAttribute('aria-label','Cookies');
var L=(document.documentElement.lang||'en').slice(0,2),T={en:['We use cookies to measure our ads and improve this site.','Cookie policy','Refuse','Accept'],fr:['Nous utilisons des cookies pour mesurer nos annonces et am\u00e9liorer ce site.','Politique cookies','Refuser','Accepter'],de:['Wir verwenden Cookies, um unsere Anzeigen zu messen und diese Website zu verbessern.','Cookie-Richtlinie','Ablehnen','Akzeptieren'],es:['Usamos cookies para medir nuestros anuncios y mejorar este sitio.','Pol\u00edtica de cookies','Rechazar','Aceptar'],it:['Usiamo i cookie per misurare i nostri annunci e migliorare questo sito.','Informativa sui cookie','Rifiuta','Accetta'],ar:['نستخدم ملفات الارتباط لقياس إعلاناتنا وتحسين هذا الموقع.','سياسة ملفات الارتباط','رفض','قبول']},w=T[L]||T.en,cp=T[L]&&L!=='en'?'/'+L+'/cookies':'/cookies';b.innerHTML='<p>'+w[0]+' <a href="'+cp+'">'+w[1]+'</a></p><div><button type="button" data-v="denied">'+w[2]+'</button><button type="button" data-v="granted">'+w[3]+'</button></div>';
var st=document.createElement('style');st.textContent='.sop-cb{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:760px;margin:0 auto;display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#14202F;color:#E8EEF5;border:1px solid rgba(70,195,238,.45);border-radius:10px;padding:14px 18px;font:14px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.45)}.sop-cb p{margin:0;flex:1 1 320px}.sop-cb a{color:#46C3EE}.sop-cb div{display:flex;gap:10px}.sop-cb button{font:600 14px Inter,system-ui,sans-serif;border-radius:6px;padding:9px 18px;cursor:pointer;border:1px solid #46C3EE;background:transparent;color:#E8EEF5}.sop-cb button[data-v=granted]{background:#46C3EE;color:#14202F}';
document.head.appendChild(st);document.body.appendChild(b);
b.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v');if(!v)return;try{localStorage.setItem(K,v);}catch(x){}setC(v);gtag('consent','update',v==='granted'?G:D);if(v==='denied'){wipeG();setTimeout(wipeG,2000);}b.remove();});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();
})();
