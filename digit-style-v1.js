(()=>{'use strict';
const KEY='cclock_digit_style_v1';
const btn=document.getElementById('digit-style-toggle');
if(!btn)return;
let digital=false;
try{digital=localStorage.getItem(KEY)==='digital'}catch(e){}
const apply=()=>{
  document.body.classList.toggle('digital-digits',digital);
  btn.setAttribute('aria-pressed',String(digital));
  btn.textContent='DIGI';
  const fr=document.documentElement.lang==='fr',pt=document.documentElement.lang==='pt';
  btn.title=pt?(digital?'Usar dígitos clássicos':'Usar dígitos digitais'):fr?(digital?'Utiliser les chiffres classiques':'Utiliser les chiffres numériques'):(digital?'Use standard digits':'Use digital digits');
  btn.setAttribute('aria-label',pt?(digital?'Usar estilo clássico':'Usar estilo digital'):fr?(digital?'Utiliser les chiffres classiques':'Utiliser les chiffres numériques'):(digital?'Use standard digit style':'Use digital digit style'));
};
btn.addEventListener('click',()=>{
  digital=!digital;
  try{localStorage.setItem(KEY,digital?'digital':'standard')}catch(e){}
  apply();
});
apply();
})();
