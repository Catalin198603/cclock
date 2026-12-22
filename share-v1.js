/* cClock share button — available on every page. */
(function(){
const localeCopy={"de":{"Share this page":"Diese Seite teilen","Share":"Teilen","Check out this cClock tool":"Entdecke dieses cClock-Werkzeug","Link copied! Share it anywhere.":"Link kopiert! Du kannst ihn jetzt teilen.","Copy this page link:":"Link dieser Seite kopieren:"},"es":{"Share this page":"Compartir esta página","Share":"Compartir","Check out this cClock tool":"Descubre esta herramienta de cClock","Link copied! Share it anywhere.":"¡Enlace copiado! Compártelo donde quieras.","Copy this page link:":"Copia el enlace de esta página:"},"fr":{"Share this page":"Partager cette page","Share":"Partager","Check out this cClock tool":"Découvrez cet outil cClock","Link copied! Share it anywhere.":"Lien copié ! Vous pouvez le partager.","Copy this page link:":"Copiez le lien de cette page :"},"pt":{"Share this page": "Compartilhar esta página", "Share": "Compartilhar", "Check out this cClock tool": "Conheça esta ferramenta do cClock", "Link copied! Share it anywhere.": "Link copiado! Compartilhe onde quiser.", "Copy this page link:": "Copie o link desta página:"}};const tr=key=>localeCopy[document.documentElement.lang]?.[key]??key;

  function initShare(){
    const actions=document.querySelector('.top-actions');
    if(!actions||document.getElementById('cclock-share'))return;
    const style=document.createElement('style');
    style.textContent='#cclock-share{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}#cclock-share svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#cclock-share-status{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:9999;padding:11px 18px;background:#202833;color:#fff;border:1px solid #596473;border-radius:10px;font:600 14px system-ui,sans-serif;box-shadow:0 6px 22px #0006}#cclock-share-status[hidden]{display:none}@media(max-width:560px){#cclock-share{min-width:40px;padding:9px!important}#cclock-share .share-label{display:none}.top-actions{gap:5px!important}}';
    document.head.appendChild(style);
    const button=document.createElement('button');
    button.id='cclock-share';button.type='button';button.className='compact-btn';button.title=tr("Share this page");button.setAttribute('aria-label',tr("Share this page"));
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.7 10.7 15.3 6.3M8.7 13.3l6.6 4.4"/></svg><span class="share-label">'+tr("Share")+'</span>';
    actions.appendChild(button);
    const status=document.createElement('div');status.id='cclock-share-status';status.setAttribute('role','status');status.hidden=true;document.body.appendChild(status);
    let timeout;
    function notice(message){status.textContent=message;status.hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>{status.hidden=true},3200)}
    button.addEventListener('click',async()=>{
      // Always share the published page URL, even when testing on a preview host.
      const canonical=document.querySelector('link[rel="canonical"]');
      let url;
      try{const candidate=new URL(canonical?.href||location.href);url=candidate.origin==='https://cclock.eu'?candidate.href:'https://cclock.eu/'+location.pathname.split('/').pop()}catch(e){url='https://cclock.eu/'}
      const data={title:document.title,text:tr("Check out this cClock tool"),url};
      if(navigator.share){try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}}
      try{await navigator.clipboard.writeText(url);notice(tr("Link copied! Share it anywhere."));return}catch(e){}
      // Fallback for browsers without clipboard permissions.
      const input=document.createElement('input');input.value=url;input.setAttribute('readonly','');input.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(input);input.select();
      let copied=false;try{copied=document.execCommand('copy')}catch(e){}input.remove();
      if(copied)notice(tr("Link copied! Share it anywhere."));
      else{window.prompt(tr("Copy this page link:"),url)}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initShare);else initShare();
})();


/* Load the fullscreen controller on tool pages. Home pages
 * already load it explicitly; embedded pages are controlled by their parent. */
(()=>{'use strict';
 if(window.top!==window)return;
 if(!(/^(?:[a-z0-9-]+\.)?cclock-3g5\.pages\.dev$/.test(location.hostname)||['cclock.eu','www.cclock.eu','127.0.0.1','localhost'].includes(location.hostname)))return;
 if([...document.scripts].some(s=>s.src&&new URL(s.src).pathname==='/fullscreen-app-v1.js'))return;
 const script=document.createElement('script');
 script.src='/fullscreen-app-v1.js';script.async=true;document.head.appendChild(script);
})();
