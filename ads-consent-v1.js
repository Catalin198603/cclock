(()=>{'use strict';
if(!['cclock.eu','www.cclock.eu'].includes(location.hostname))return;
// The top-level page owns advertising. Do not initialize a second ad/CMP
// instance inside an opt-in fullscreen navigation frame.
if(window.top!==window&&window.frameElement?.id==='fullscreen-app-frame')return;
window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
if(!window.cclockConsentDefaults){
 window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
 window.cclockConsentDefaults=true;
}
window.googlefc=window.googlefc||{};
window.googlefc.callbackQueue=window.googlefc.callbackQueue||[];
const script=document.createElement('script');
script.async=true;
script.crossOrigin='anonymous';
script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2305525768599419';
document.head.appendChild(script);
function addLink(){
 const target=document.querySelector('footer')||document.querySelector('main')||document.body;
 const p=document.createElement('p');
 p.style.textAlign='center';
 const link=document.createElement('button');
 link.type='button';
 link.textContent=({de:'Datenschutzeinstellungen für Werbung',es:'Configuración de privacidad publicitaria',fr:'Paramètres de confidentialité publicitaire',pt:'Configurações de privacidade de anúncios'}[document.documentElement.lang]||'Advertising privacy settings');
 link.style.cssText='font:inherit;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer;padding:8px';
 link.hidden=true;
 link.onclick=()=>{if(typeof window.googlefc.showRevocationMessage==='function')window.googlefc.showRevocationMessage();};
 p.appendChild(link);target.appendChild(p);
 window.googlefc.callbackQueue.push({CONSENT_API_READY:()=>{if(typeof window.googlefc.showRevocationMessage==='function')link.hidden=false;}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLink,{once:true});else addLink();
})();

