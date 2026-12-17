(function(){
var CK='sop_consent',DOM=/(^|\.)sacsit\.com$/.test(location.hostname)?'; domain=.sacsit.com':'';
function getC(){var m=document.cookie.match(/(?:^|; )sop_consent=(granted|denied)/);return m?m[1]:null;}
function setC(v){document.cookie=CK+'='+v+'; path=/; max-age=15552000; SameSite=Lax; Secure'+DOM;}
function delC(){document.cookie=CK+'=; path=/; max-age=0; SameSite=Lax; Secure'+DOM;}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#cookie-settings"]');if(!a)return;e.preventDefault();try{localStorage.removeItem('sop-consent');sessionStorage.setItem('sop-cb-force','1');}catch(x){}delC();location.reload();});
var C=window.SOP_TAG||{},ids=C.ids||[];if(!ids.length)return;
var K='sop-consent',EEA=['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH','TR','BR','ZA','KR','CN'];
var gm=document.cookie.match(/(?:^|; )sop_geo=([A-Z]{2})/),GEO=gm?gm[1]:null,NEED=!!GEO&&EEA.indexOf(GEO)>=0;
try{if(sessionStorage.getItem('sop-cb-force')){NEED=true;sessionStorage.removeItem('sop-cb-force');}}catch(e){}
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var D={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'},G={ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'};
gtag('consent','default',Object.assign({wait_for_update:500,region:EEA},D));gtag('consent','default',G);
var s=getC();if(!s){try{s=localStorage.getItem(K);}catch(e){}if(s)setC(s);}
if(s==='granted')gtag('consent','update',G);if(s==='denied')gtag('consent','update',D);
gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);
gtag('set','linker',{domains:['sacsit.com','www.sacsit.com','portal.sacsit.com']});
gtag('js',new Date());for(var i=0;i<ids.length;i++)gtag('config',ids[i]);
var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ids[0]);document.head.appendChild(g);
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
if(h.indexOf('portal.sacsit.com/signup')>=0)gtag('event','start_free_click',{link_text:(a.textContent||'').trim().slice(0,60)});
else if(/^\/(?:(?:fr|de|es|ar)\/)?crew(?:#|$)/.test(h))gtag('event','meet_crew_click',{link_text:(a.textContent||'').trim().slice(0,60)});
else if(h.indexOf('mailto:')===0)gtag('event','mail_click');},true);
if(s||!NEED)return;
function bar(){var b=document.createElement('div');b.className='sop-cb';b.setAttribute('role','dialog');b.setAttribute('aria-label','Cookies');
var L=(document.documentElement.lang||'en').slice(0,2),T={en:['We use cookies to measure our ads and improve this site.','Cookie policy','Refuse','Accept'],fr:['Nous utilisons des cookies pour mesurer nos annonces et am\u00e9liorer ce site.','Politique cookies','Refuser','Accepter'],de:['Wir verwenden Cookies, um unsere Anzeigen zu messen und diese Website zu verbessern.','Cookie-Richtlinie','Ablehnen','Akzeptieren'],es:['Usamos cookies para medir nuestros anuncios y mejorar este sitio.','Pol\u00edtica de cookies','Rechazar','Aceptar']},w=T[L]||T.en,cp=T[L]&&L!=='en'?'/'+L+'/cookies':'/cookies';b.innerHTML='<p>'+w[0]+' <a href="'+cp+'">'+w[1]+'</a></p><div><button type="button" data-v="denied">'+w[2]+'</button><button type="button" data-v="granted">'+w[3]+'</button></div>';
var st=document.createElement('style');st.textContent='.sop-cb{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:760px;margin:0 auto;display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#14202F;color:#E8EEF5;border:1px solid rgba(70,195,238,.45);border-radius:10px;padding:14px 18px;font:14px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.45)}.sop-cb p{margin:0;flex:1 1 320px}.sop-cb a{color:#46C3EE}.sop-cb div{display:flex;gap:10px}.sop-cb button{font:600 14px Inter,system-ui,sans-serif;border-radius:6px;padding:9px 18px;cursor:pointer;border:1px solid #46C3EE;background:transparent;color:#E8EEF5}.sop-cb button[data-v=granted]{background:#46C3EE;color:#14202F}';
document.head.appendChild(st);document.body.appendChild(b);
b.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v');if(!v)return;try{localStorage.setItem(K,v);}catch(x){}setC(v);gtag('consent','update',v==='granted'?G:D);b.remove();});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();
})();
