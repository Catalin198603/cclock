/* Experimental page fullscreen navigation. Keep the existing HTML pages and
 * their scripts isolated in a single same-origin browsing context.
 * Preview only until fullscreen, advertising and consent regression tests pass. */
(()=>{'use strict';
if(window.top!==window)return;
if(!(/^(?:[a-z0-9-]+\.)?cclock-3g5\.pages\.dev$/.test(location.hostname)||['127.0.0.1','localhost'].includes(location.hostname)))return;
const routes=new Set(["/","/de/","/es/","/fr/","/pt/","/timer","/de/timer","/es/temporizador","/fr/minuteur","/pt/temporizador","/stopwatch","/de/stoppuhr","/es/cronometro","/fr/chronometre","/pt/cronometro","/alarm","/de/wecker","/es/despertador","/fr/reveil","/pt/despertador","/pomodoro-timer","/de/pomodoro-timer","/es/temporizador-pomodoro","/fr/minuteur-pomodoro","/pt/temporizador-pomodoro","/world-clock","/de/weltzeituhr","/es/reloj-mundial","/fr/horloge-mondiale","/pt/relogio-mundial","/classroom-timer","/de/unterrichts-timer","/es/temporizador-para-clases","/fr/minuteur-pour-la-classe","/pt/temporizador-para-sala-de-aula","/timer-with-music","/de/timer-mit-musik","/es/temporizador-con-musica","/fr/minuteur-avec-musique","/pt/temporizador-com-musica","/time-calculator","/de/zeitrechner","/es/calculadora-de-tiempo","/fr/calculateur-de-temps","/pt/calculadora-de-tempo","/1-minute-timer","/de/1-minuten-timer","/es/temporizador-de-1-minuto","/fr/minuteur-1-minute","/pt/temporizador-de-1-minuto","/2-minute-timer","/de/2-minuten-timer","/es/temporizador-de-2-minutos","/fr/minuteur-2-minutes","/pt/temporizador-de-2-minutos","/3-minute-timer","/de/3-minuten-timer","/es/temporizador-de-3-minutos","/fr/minuteur-3-minutes","/pt/temporizador-de-3-minutos","/5-minute-timer","/de/5-minuten-timer","/es/temporizador-de-5-minutos","/fr/minuteur-5-minutes","/pt/temporizador-de-5-minutos","/10-minute-timer","/de/10-minuten-timer","/es/temporizador-de-10-minutos","/fr/minuteur-10-minutes","/pt/temporizador-de-10-minutos","/15-minute-timer","/de/15-minuten-timer","/es/temporizador-de-15-minutos","/fr/minuteur-15-minutes","/pt/temporizador-de-15-minutos","/20-minute-timer","/de/20-minuten-timer","/es/temporizador-de-20-minutos","/fr/minuteur-20-minutes","/pt/temporizador-de-20-minutos","/30-minute-timer","/de/30-minuten-timer","/es/temporizador-de-30-minutos","/fr/minuteur-30-minutes","/pt/temporizador-de-30-minutos","/45-minute-timer","/de/45-minuten-timer","/es/temporizador-de-45-minutos","/fr/minuteur-45-minutes","/pt/temporizador-de-45-minutos","/1-hour-timer","/de/1-stunden-timer","/es/temporizador-de-1-hora","/fr/minuteur-1-heure","/pt/temporizador-de-1-hora","/90-minute-timer","/de/90-minuten-timer","/es/temporizador-de-90-minutos","/fr/minuteur-90-minutes","/pt/temporizador-de-90-minutos","/2-hour-timer","/de/2-stunden-timer","/es/temporizador-de-2-horas","/fr/minuteur-2-heures","/pt/temporizador-de-2-horas"]);
const normalize=p=>p.replace(/\/index\.html$/,'/').replace(/\.html$/,'');
const allowed=url=>url.origin===location.origin&&routes.has(normalize(url.pathname));
if(!allowed(new URL(location.href)))return;
const copy={
 en:['Fullscreen','Exit fullscreen','cClock fullscreen navigation'],
 de:['Vollbild','Vollbild beenden','cClock im Vollbild'],
 es:['Pantalla completa','Salir de pantalla completa','cClock en pantalla completa'],
 fr:['Plein écran','Quitter le plein écran','cClock en plein écran'],
 pt:['Tela cheia','Sair da tela cheia','cClock em tela cheia']
};
const labels=d=>copy[d.documentElement.lang]||copy.en;
const supported=()=>typeof document.documentElement.requestFullscreen==='function'&&document.fullscreenEnabled!==false;
if(!supported())return;
let shell=null,frame=null,active=false;
let currentDoc=null, loadTimer=null;
const origin=location.origin;
const fullscreen=()=>Boolean(document.fullscreenElement);
const samePage=(a,b)=>a.origin===b.origin&&a.pathname===b.pathname&&a.search===b.search;

function syncControls(d){
 const [enter,exit]=labels(d),on=fullscreen();
 for(const id of ['fullscreen-btn','hero-fullscreen']){
  const b=d.getElementById(id);if(!b)continue;
  b.setAttribute('aria-pressed',String(on));
  b.title=on?exit:enter;b.setAttribute('aria-label',b.title);
  if(id==='hero-fullscreen')b.textContent=(on?'× ':'⛶ ')+(on?exit:enter);
  else b.textContent=on?'×':'⛶';
 }
}
async function toggle(){
 try{
  if(fullscreen())await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch(e){/* browser denial leaves the normal page usable */}
 syncControls(document);
 if(currentDoc)syncControls(currentDoc);
}
function bindControls(d){
 const actions=d.querySelector('.top-actions');
 if(actions&&!d.getElementById('fullscreen-btn')){
  const b=d.createElement('button');b.id='fullscreen-btn';
  b.type='button';b.className='icon-btn';
  // Keep the existing header order, with the control next to theme.
  const theme=d.getElementById('theme-toggle');
  if(theme&&theme.parentElement===actions)theme.after(b);else actions.prepend(b);
 }
 for(const id of ['fullscreen-btn','hero-fullscreen']){
  const b=d.getElementById(id);if(b)b.onclick=toggle;
 }
 syncControls(d);
}
function linkFrom(e){
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return null;
 const a=e.target.closest?.('a[href]');
 if(!a||a.hasAttribute('download')||(a.target&&a.target.toLowerCase()!=='_self'))return null;
 try{return new URL(a.href)}catch(e){return null}
}
// Never leave a running tool or alarm invisible in the original document.
function busy(){
 const stop=document.getElementById('stop-alarm');
 const start=document.getElementById('start');
 return Boolean(document.querySelector('.is-running,.alarm-row input[type=checkbox]:checked,#ambient-toggle[aria-pressed=true],[data-timer-state=running]')||
 (stop&&!stop.disabled)||
 (start&&/^(pause|pausa|pausar|pausieren)$/i.test(start.textContent.trim()))||
 [...document.querySelectorAll('audio,video')].some(a=>!a.paused&&!a.ended));
}
function syncLocation(){
 if(!active)return;
 try{
  const url=new URL(frame.contentWindow.location.href);
  if(!allowed(url))return;
  const path=url.pathname+url.search+url.hash;
  if(path!==location.pathname+location.search+location.hash)
   history.replaceState({cclockFullscreen:true},'',path);
  document.title=frame.contentDocument.title;
 }catch(e){}
}
function normalPage(url){
 // A normal link must restore the real top-level document, never nest a
 // legal page, external website, or a second fullscreen shell.
 location.assign(url.href);
}
function bindFrame(){
 if(!active)return;
 clearTimeout(loadTimer);
 let url,d;
 try{url=new URL(frame.contentWindow.location.href);d=frame.contentDocument}catch(e){
  location.reload();return;
 }
 if(url.href==='about:blank')return;
 if(!allowed(url)||!d||!d.querySelector('.topbar')){
  if(url.origin===origin)normalPage(url);else location.reload();
  return;
 }
 currentDoc=d;
 frame.title=labels(d)[2];
 bindControls(d);
 d.addEventListener('click',e=>{
  const u=linkFrom(e);
  if(!u||!['http:','https:'].includes(u.protocol))return;
  const here=new URL(frame.contentWindow.location.href);
  if(samePage(u,here)&&u.hash)return;
  // After exiting fullscreen, the live tool remains mounted (no reset);
  // the next navigation resumes ordinary top-level browsing.
  if(!fullscreen()||!allowed(u)){
   e.preventDefault();normalPage(u);
  }
 },true);
 frame.contentWindow.addEventListener('hashchange',syncLocation);
 syncLocation();
}
function mount(url){
 shell=document.createElement('div');shell.id='fullscreen-app-shell';
 shell.style.cssText='position:fixed;inset:0;z-index:2147483640;display:block;background:var(--bg,#080b10);';
 shell.className='active';
 frame=document.createElement('iframe');frame.id='fullscreen-app-frame';
 frame.title=labels(document)[2];frame.setAttribute('allow','fullscreen');
 frame.style.cssText='display:block;width:100%;height:100%;border:0;background:var(--bg,#080b10);';
 frame.addEventListener('load',bindFrame);
 shell.appendChild(frame);
 // Native links still work when not fullscreen; the parent is only
 // made inert once a navigation inside this opt-in session takes place.
 for(const child of document.body.children)child.inert=true;
 active=true;
 history.pushState({cclockFullscreen:true},'',location.href);
 document.body.appendChild(shell);
 frame.src=url.href;
 loadTimer=setTimeout(()=>{if(!currentDoc)normalPage(url)},12000);
}
document.addEventListener('click',e=>{
 if(active||document.fullscreenElement!==document.documentElement)return;
 const u=linkFrom(e);
 if(!u||!allowed(u)||samePage(u,new URL(location.href))||busy())return;
 e.preventDefault();mount(u);
},true);
document.addEventListener('fullscreenchange',()=>{
 syncControls(document);
 if(currentDoc)syncControls(currentDoc);
 // Do not reload on Escape: that would erase a running stopwatch/timer.
});
window.addEventListener('popstate',e=>{
 if(active&&!e.state?.cclockFullscreen)location.reload();
});
bindControls(document);
})();
