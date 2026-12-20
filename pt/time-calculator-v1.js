(()=>{'use strict';
const $=id=>document.getElementById(id);
const source=$('calc-source'),custom=$('calc-time'),direction=$('calc-direction'),hours=$('calc-hours'),minutes=$('calc-minutes'),format=$('calc-format'),out=$('calc-result'),day=$('calc-day'),label=$('calc-label'),baseLabel=$('calc-base'),zone=$('calc-zone');
let hour24=true;const locale='pt-BR';
const timeText=d=>new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hour12:!hour24}).format(d);
const dateText=d=>new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
const compactDateText=d=>new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit',year:'numeric'}).format(d);
const compactLayout=window.matchMedia('(max-width:560px)');
function render(){
 const now=new Date(),base=new Date(now);custom.disabled=source.value!=='custom';
 if(!custom.disabled){const parts=custom.value.split(':').map(Number);if(!custom.value||parts.length!==2){out.textContent='—';day.textContent='Informe um horário inicial válido.';return;}base.setHours(parts[0],parts[1],0,0);}
 const h=Number(hours.value),m=Number(minutes.value);
 baseLabel.textContent=compactLayout.matches?timeText(base)+'\n'+compactDateText(base):timeText(base)+' · '+dateText(base);
 if(!hours.validity.valid||!minutes.validity.valid||hours.value===''||minutes.value===''||!Number.isInteger(h)||!Number.isInteger(m)){out.textContent='—';day.textContent='Informe horas (0–8760) e minutos (0–59) válidos.';return;}
 const total=h*60+m,sign=Number(direction.value),result=new Date(base.getTime()+sign*total*60000);
 const duration=[h?h+' '+(h===1?'hora':'horas'):'',m?m+' '+(m===1?'minuto':'minutos'):''].filter(Boolean).join(' e ')||'0 minuto';
 label.textContent=sign===1?'Que horas serão em '+duration+'?':'Que horas eram há '+duration+'?';
 out.textContent=timeText(result);day.textContent=dateText(result)+(result.toDateString()===base.toDateString()?' · Mesmo dia':'');
 zone.textContent=Intl.DateTimeFormat().resolvedOptions().timeZone||'Hora local';
 document.querySelectorAll('[data-duration]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.duration)===total)));
}
[source,custom,direction,hours,minutes].forEach(el=>{el.addEventListener('input',render);el.addEventListener('change',render);});
document.querySelectorAll('[data-duration]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.duration);hours.value=Math.floor(n/60);minutes.value=n%60;render();}));
format.addEventListener('click',()=>{hour24=!hour24;format.textContent=hour24?'24H':'12H';render();});
compactLayout.addEventListener('change',render);
render();setInterval(()=>{if(source.value==='now')render();},1000);
})();
