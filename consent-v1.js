(()=>{'use strict';

const localeCopy={"de":{"Privacy choices":"Datenschutzauswahl","Your privacy choices":"Deine Datenschutzauswahl","cClock uses optional Google Analytics to understand how the site is used and improve it. Analytics stays off unless you allow it. Essential site functions work without analytics.":"cClock verwendet optional Google Analytics, um die Nutzung der Website zu verstehen und sie zu verbessern. Analytics bleibt deaktiviert, bis du zustimmst. Wesentliche Funktionen sind auch ohne Analytics verfügbar.","Accept analytics":"Analytics akzeptieren","Reject":"Ablehnen","Settings":"Einstellungen","Privacy settings":"Datenschutzeinstellungen","Choose whether cClock may use optional analytics. You can change this choice at any time using “Privacy settings” in the footer.":"Entscheide, ob cClock optional Analytics verwenden darf. Du kannst diese Auswahl jederzeit über „Datenschutzeinstellungen“ in der Fußzeile ändern.","Essential":"Notwendig","Required for basic site functions and remembering your privacy choice.":"Erforderlich für grundlegende Funktionen und zum Speichern deiner Datenschutzauswahl.","Always on":"Immer aktiv","Google Analytics helps us understand visits and improve cClock. It is disabled until you consent.":"Google Analytics hilft uns, Besuche zu verstehen und cClock zu verbessern. Es bleibt bis zu deiner Zustimmung deaktiviert.","Allow analytics":"Analytics erlauben","Cancel":"Abbrechen","Save choices":"Auswahl speichern"},"es":{"Privacy choices":"Opciones de privacidad","Your privacy choices":"Tus opciones de privacidad","cClock uses optional Google Analytics to understand how the site is used and improve it. Analytics stays off unless you allow it. Essential site functions work without analytics.":"cClock utiliza Google Analytics de forma opcional para comprender el uso del sitio y mejorarlo. Analytics permanece desactivado hasta que lo autorices. Las funciones esenciales funcionan sin Analytics.","Accept analytics":"Aceptar Analytics","Reject":"Rechazar","Settings":"Configuración","Privacy settings":"Configuración de privacidad","Choose whether cClock may use optional analytics. You can change this choice at any time using “Privacy settings” in the footer.":"Elige si cClock puede utilizar Analytics de forma opcional. Puedes cambiar esta opción en cualquier momento mediante «Configuración de privacidad» en el pie de página.","Essential":"Esencial","Required for basic site functions and remembering your privacy choice.":"Necesario para las funciones básicas y para recordar tu elección de privacidad.","Always on":"Siempre activo","Google Analytics helps us understand visits and improve cClock. It is disabled until you consent.":"Google Analytics nos ayuda a comprender las visitas y mejorar cClock. Está desactivado hasta que das tu consentimiento.","Allow analytics":"Permitir Analytics","Cancel":"Cancelar","Save choices":"Guardar preferencias"},"fr":{"Privacy choices":"Choix de confidentialité","Your privacy choices":"Vos choix de confidentialité","cClock uses optional Google Analytics to understand how the site is used and improve it. Analytics stays off unless you allow it. Essential site functions work without analytics.":"cClock utilise Google Analytics de manière facultative pour comprendre l’utilisation du site et l’améliorer. Analytics reste désactivé sans votre autorisation. Les fonctions essentielles sont disponibles sans Analytics.","Accept analytics":"Accepter Analytics","Reject":"Refuser","Settings":"Paramètres","Privacy settings":"Paramètres de confidentialité","Choose whether cClock may use optional analytics. You can change this choice at any time using “Privacy settings” in the footer.":"Choisissez si cClock peut utiliser Analytics de manière facultative. Vous pouvez modifier ce choix à tout moment via « Paramètres de confidentialité » en bas de page.","Essential":"Essentiel","Required for basic site functions and remembering your privacy choice.":"Nécessaire au fonctionnement de base du site et à la mémorisation de votre choix de confidentialité.","Always on":"Toujours actif","Google Analytics helps us understand visits and improve cClock. It is disabled until you consent.":"Google Analytics nous aide à comprendre les visites et à améliorer cClock. Il reste désactivé jusqu’à votre consentement.","Allow analytics":"Autoriser Analytics","Cancel":"Annuler","Save choices":"Enregistrer les choix"},"pt":{"Privacy choices": "Opções de privacidade", "Your privacy choices": "Suas opções de privacidade", "cClock uses optional Google Analytics to understand how the site is used and improve it. Analytics stays off unless you allow it. Essential site functions work without analytics.": "O cClock usa o Google Analytics de forma opcional para entender como o site é utilizado e melhorá-lo. O Analytics fica desativado até que você o autorize. As funções essenciais funcionam sem Analytics.", "Accept analytics": "Aceitar Analytics", "Reject": "Recusar", "Settings": "Configurações", "Privacy settings": "Configurações de privacidade", "Choose whether cClock may use optional analytics. You can change this choice at any time using “Privacy settings” in the footer.": "Escolha se o cClock pode usar a análise de dados opcional. Você pode alterar essa escolha a qualquer momento em “Configurações de privacidade” no rodapé.", "Essential": "Essencial", "Required for basic site functions and remembering your privacy choice.": "Necessário para as funções básicas do site e para lembrar sua escolha de privacidade.", "Always on": "Sempre ativo", "Google Analytics helps us understand visits and improve cClock. It is disabled until you consent.": "O Google Analytics nos ajuda a compreender as visitas e melhorar o cClock. Ele permanece desativado até que você dê seu consentimento.", "Allow analytics": "Permitir Analytics", "Cancel": "Cancelar", "Save choices": "Salvar preferências"}};const tr=key=>localeCopy[document.documentElement.lang]?.[key]??key;
const KEY='cclock_consent_v1';
const GA='G-58B9TLL9QE';
let gaLoaded=false;
let sessionChoice=null;
const DISABLE='ga-disable-'+GA;
window[DISABLE]=true;

window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){dataLayer.push(arguments)};

function defaultConsent(){
  gtag('consent','default',{
    analytics_storage:'denied',
    ad_storage:'denied',
    ad_user_data:'denied',
    ad_personalization:'denied',
    wait_for_update:500
  });
}
if(!window.cclockConsentDefaults){
  defaultConsent();
  window.cclockConsentDefaults=true;
}

function loadAnalytics(){
  if (!['cclock.eu', 'www.cclock.eu'].includes(window.location.hostname)) return;
  window[DISABLE]=false;
  gtag('consent','update',{analytics_storage:'granted'});
  if(gaLoaded)return;
  gaLoaded=true;
  const s=document.createElement('script');
  s.async=true;
  s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA);
  document.head.appendChild(s);
  gtag('js',new Date());
  gtag('config',GA,{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false});
}
function denyAnalytics(){
  window[DISABLE]=true;
  gtag('consent','update',{analytics_storage:'denied'});
  // Remove accessible first-party Analytics cookies on withdrawal.
  for(const item of document.cookie.split(';')){
    const name=item.split('=')[0].trim();
    if(!/^_ga(?:_|$)/.test(name))continue;
    for(const domain of ['',location.hostname,'.cclock.eu']){
      document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');
    }
  }
}
function read(){
  try{return sessionChoice??JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return sessionChoice}
}
function save(analytics){
  sessionChoice={analytics:!!analytics,ts:Date.now(),version:1};
  try{localStorage.setItem(KEY,JSON.stringify(sessionChoice))}catch(e){}
  analytics?loadAnalytics():denyAnalytics();
  closeAll();
}
function closeAll(){
  document.getElementById('cc-consent')?.classList.remove('show');
  document.getElementById('cc-modal')?.classList.remove('show');
  document.getElementById('cc-backdrop')?.classList.remove('show');
}
function openBanner(){
  document.getElementById('cc-consent')?.classList.add('show');
}
function openSettings(){
  closeAll();
  const saved=read();
  const toggle=document.getElementById('cc-analytics');
  if(toggle)toggle.checked=!!(saved&&saved.analytics);
  document.getElementById('cc-modal')?.classList.add('show');
  document.getElementById('cc-backdrop')?.classList.add('show');
  document.getElementById('cc-modal')?.querySelector('h2')?.focus();
}
function dismissSettings(){
  closeAll();
  if(typeof read()?.analytics!=='boolean')openBanner();
}
function openFromLink(){
  if(location.hash!=='#privacy-settings')return;
  openSettings();
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
}
function build(){
  const backdrop=document.createElement('div');
  backdrop.id='cc-backdrop';backdrop.className='cc-consent-backdrop';backdrop.setAttribute('aria-hidden','true');

  const banner=document.createElement('section');
  banner.id='cc-consent';banner.className='cc-consent';
  banner.setAttribute('role','dialog');banner.setAttribute('aria-label',tr("Privacy choices"));
  banner.innerHTML='<div class="cc-copy"><div class="cc-title"><span class="cc-shield" aria-hidden="true">✓</span><span>'+tr("Your privacy choices")+'</span></div><p class="cc-text">'+tr("cClock uses optional Google Analytics to understand how the site is used and improve it. Analytics stays off unless you allow it. Essential site functions work without analytics.")+'</p></div><div class="cc-actions"><button class="cc-btn primary" id="cc-accept" type="button">'+tr("Accept analytics")+'</button><button class="cc-btn" id="cc-reject" type="button">'+tr("Reject")+'</button><button class="cc-btn ghost" id="cc-settings" type="button">'+tr("Settings")+'</button></div>';

  const modal=document.createElement('section');
  modal.id='cc-modal';modal.className='cc-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','cc-modal-title');
  modal.innerHTML='<h2 id="cc-modal-title" tabindex="-1">'+tr("Privacy settings")+'</h2><p>'+tr("Choose whether cClock may use optional analytics. You can change this choice at any time using “Privacy settings” in the footer.")+'</p><div class="cc-row"><div><strong>'+tr("Essential")+'</strong><small>'+tr("Required for basic site functions and remembering your privacy choice.")+'</small></div><span class="cc-state">'+tr("Always on")+'</span></div><div class="cc-row"><div><strong>Analytics</strong><small>'+tr("Google Analytics helps us understand visits and improve cClock. It is disabled until you consent.")+'</small></div><label class="cc-switch" aria-label="'+tr("Allow analytics")+'"><input id="cc-analytics" type="checkbox"><span class="cc-slider"></span></label></div><div class="cc-modal-actions"><button class="cc-btn" id="cc-cancel" type="button">'+tr("Cancel")+'</button><button class="cc-btn primary" id="cc-save" type="button">'+tr("Save choices")+'</button></div>';

  document.body.append(backdrop,banner,modal);

  document.getElementById('cc-accept').onclick=()=>save(true);
  document.getElementById('cc-reject').onclick=()=>save(false);
  document.getElementById('cc-settings').onclick=openSettings;
  document.getElementById('cc-save').onclick=()=>save(document.getElementById('cc-analytics').checked);
  document.getElementById('cc-cancel').onclick=dismissSettings;
  backdrop.onclick=dismissSettings;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('show'))dismissSettings()});

  const footer=document.querySelector('footer');
  if(footer){
    const p=document.createElement('p');
    const b=document.createElement('button');
    b.type='button';b.className='cc-settings-link';b.textContent=tr("Privacy settings");b.onclick=openSettings;
    p.appendChild(b);footer.appendChild(p);
  }

  const saved=read();
  if(saved&&typeof saved.analytics==='boolean'){
    saved.analytics?loadAnalytics():denyAnalytics();
  }else{
    openBanner();
  }
  openFromLink();
  window.addEventListener('hashchange',openFromLink);
  // A fullscreen navigation frame shares this origin with its parent.
  // Honor changes to the saved consent in every live document immediately.
  window.addEventListener('storage',e=>{
    if(e.key!==KEY&&e.key!==null)return;
    sessionChoice=null;
    const updated=read();
    if(updated?.analytics===true)loadAnalytics();else denyAnalytics();
    if(typeof updated?.analytics==='boolean')closeAll();else openBanner();
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
})();
