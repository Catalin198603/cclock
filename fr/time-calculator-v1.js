(()=>{'use strict';
const $=id=>document.getElementById(id);
const source=$('calc-source'),custom=$('calc-time'),direction=$('calc-direction'),hours=$('calc-hours'),minutes=$('calc-minutes'),format=$('calc-format'),out=$('calc-result'),day=$('calc-day'),label=$('calc-label'),baseLabel=$('calc-base'),zone=$('calc-zone');
let hour24=true;const locale='fr-FR';
const timeText=d=>new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hour12:!hour24}).format(d);
const dateText=d=>new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
function render(){
 const now=new Date(),base=new Date(now);custom.disabled=source.value!=='custom';
 if(!custom.disabled){const parts=custom.value.split(':').map(Number);if(!custom.value||parts.length!==2){out.textContent='—';day.textContent='Saisissez une heure de départ valide.';return;}base.setHours(parts[0],parts[1],0,0);}
 const h=Number(hours.value),m=Number(minutes.value);
 baseLabel.textContent=timeText(base)+' · '+dateText(base);
 if(!hours.validity.valid||!minutes.validity.valid||hours.value===''||minutes.value===''||!Number.isInteger(h)||!Number.isInteger(m)){out.textContent='—';day.textContent='Saisissez des heures (0–8760) et des minutes (0–59) valides.';return;}
 const total=h*60+m,sign=Number(direction.value),result=new Date(base.getTime()+sign*total*60000);
 const duration=[h?h+' '+(h===1?'heure':'heures'):'',m?m+' '+(m===1?'minute':'minutes'):''].filter(Boolean).join(' et ')||'0 minute';
 label.textContent=sign===1?'Quelle heure sera-t-il dans '+duration+' ?':'Quelle heure était-il il y a '+duration+' ?';
 out.textContent=timeText(result);day.textContent=dateText(result)+(result.toDateString()===base.toDateString()?' · Même jour':'');
 zone.textContent=Intl.DateTimeFormat().resolvedOptions().timeZone||'Heure locale';
 document.querySelectorAll('[data-duration]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.duration)===total)));
}
[source,custom,direction,hours,minutes].forEach(el=>{el.addEventListener('input',render);el.addEventListener('change',render);});
document.querySelectorAll('[data-duration]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.duration);hours.value=Math.floor(n/60);minutes.value=n%60;render();}));
format.addEventListener('click',()=>{hour24=!hour24;format.textContent=hour24?'24H':'12H';render();});
render();setInterval(()=>{if(source.value==='now')render();},1000);
})();