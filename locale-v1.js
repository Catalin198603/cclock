/* Shared locale helpers. English remains the default. */
(()=>{'use strict';
const lang=['de','es'].includes(document.documentElement.lang)?document.documentElement.lang:'en';
const dictionaries={de:{Start:'Start',Pause:'Pause',Continue:'Fortsetzen',Reset:'Zurücksetzen','♪ Sound On':'♪ Ton an','♪ Sound Off':'♪ Ton aus','Alarm is ringing!':'Der Wecker klingelt!','No alarm set':'Kein Wecker gestellt','Alarm set for ':'Wecker gestellt auf ','Fullscreen':'Vollbild','Exit fullscreen':'Vollbild beenden'},es:{Start:'Iniciar',Pause:'Pausar',Continue:'Continuar',Reset:'Reiniciar','♪ Sound On':'♪ Sonido activado','♪ Sound Off':'♪ Sonido desactivado','Alarm is ringing!':'¡Está sonando la alarma!','No alarm set':'Ninguna alarma programada','Alarm set for ':'Alarma programada para ','Fullscreen':'Pantalla completa','Exit fullscreen':'Salir de pantalla completa'}};
window.cclockLocale=Object.freeze({lang,locale:{en:'en-US',de:'de-DE',es:'es-ES'}[lang],t:key=>dictionaries[lang]?.[key]??key});
})();
