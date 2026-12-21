(() => {
  'use strict';
  const integer=(value,min,max)=>{
    if(String(value).trim()==='')return null;
    const n=Number(value);
    return Number.isInteger(n)&&n>=min&&n<=max?n:null;
  };
  function pomodoro(sessions,focus,short,final){
    if([sessions,focus,short,final].some(x=>x===null))return null;
    const work=sessions*focus,rest=(sessions-1)*short+final;
    return {work,rest,total:work+rest};
  }
  function classroom(budget,parts){
    if(budget===null||parts.some(x=>x===null))return null;
    const total=parts.reduce((a,b)=>a+b,0);
    return {total,balance:budget-total};
  }
  function study(attempted,correct){
    if(attempted===null||correct===null||correct>attempted)return null;
    return {correct,missed:attempted-correct,ratio:correct/attempted};
  }
  function convertOffset(date,time,from,to){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)||from===null||to===null)return null;
    const [y,m,d]=date.split('-').map(Number),[h,mi]=time.split(':').map(Number);
    if(y<1900||y>2100||m<1||m>12||d<1||d>31||h>23||mi>59)return null;
    const source=Date.UTC(y,m-1,d,h,mi);
    if(new Date(source).toISOString().slice(0,10)!==date)return null;
    const value=source+(to-from)*60000;
    const iso=new Date(value).toISOString();
    return {date:iso.slice(0,10),time:iso.slice(11,16),dayChange:Math.round((Date.parse(iso.slice(0,10)+'T00:00:00Z')-Date.parse(date+'T00:00:00Z'))/86400000)};
  }
  function timingSample(start,now,maxGap){
    const elapsed=Math.max(0,now-start);
    return {elapsed,remaining:Math.max(0,5000-elapsed),late:Math.max(0,elapsed-5000),maxGap:Math.max(0,maxGap)};
  }
  if(typeof module==='object'&&module.exports){
    module.exports={integer,pomodoro,classroom,study,convertOffset,timingSample};return;
  }
  const lab=document.querySelector('[data-guide-workbench]');
  if(!lab)return;
  const $=name=>lab.querySelector('[data-field="'+name+'"]');
  const output=name=>lab.querySelector('[data-result="'+name+'"]');
  const write=(name,value)=>{const el=output(name);if(el)el.textContent=String(value)};
  const template=(key,value)=>lab.dataset[key].replace('{n}',String(value));
  const read=(name,min,max)=>integer($(name).value,min,max);
  const number=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:1});
  const valid=ok=>{output('error').hidden=ok;output('values').hidden=!ok};
  const type=lab.dataset.guideWorkbench;
  const actions={
    pomodoro(){
      const r=pomodoro(read('sessions',1,12),read('focus',1,180),read('short',0,60),read('final',0,60));
      valid(!!r);if(!r)return;
      write('work',r.work);write('rest',r.rest);write('total',r.total);
    },
    classroom(){
      const r=classroom(read('budget',1,240),['warmup','explain','group','practice','review'].map(k=>read(k,0,240)));
      valid(!!r);if(!r)return;
      write('total',r.total);
      write('balance',r.balance<0?template('over',-r.balance):template('spare',r.balance));
    },
    study(){
      const r=study(read('attempted',1,1000),read('correct',0,1000));
      valid(!!r);if(!r)return;
      write('missed',r.missed);write('accuracy',number.format(r.ratio*100)+'%');
      write('advice',r.missed?template('redo',r.missed):lab.dataset.allCorrect);
    },
    timezone(){
      const r=convertOffset($('date').value,$('time').value,read('from',-720,840),read('to',-720,840));
      valid(!!r);if(!r)return;
      const date=new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'long',timeZone:'UTC'}).format(new Date(r.date+'T00:00:00Z'));
      write('date',date);write('time',r.time);
      write('day',r.dayChange===0?lab.dataset.same:r.dayChange>0?template('later',r.dayChange):template('earlier',-r.dayChange));
    },
    chooser(){
      const option=$('goal').selectedOptions[0];if(!option)return;
      write('reason',option.dataset.reason);
      const link=lab.querySelector('[data-tool-link]');
      link.textContent=option.dataset.label;link.href=option.dataset.href;
    }
  };
  if(actions[type]){
    lab.addEventListener('input',actions[type]);lab.addEventListener('change',actions[type]);actions[type]();return;
  }
  if(type!=='diagnostic')return;
  const startButton=$('start'),cancelButton=$('cancel');
  let timer=null,began=0,last=0,largest=0,hidden=false;
  function reset(){
    if(timer!==null)clearInterval(timer);
    timer=null;startButton.disabled=false;cancelButton.disabled=true;
  }
  function display(sample,complete){
    write('counter',(sample.remaining/1000).toFixed(3)+' s');
    if(complete){
      write('elapsed',Math.round(sample.elapsed)+' ms');
      write('late',Math.round(sample.late)+' ms');
      write('gap',Math.round(sample.maxGap)+' ms');
      write('hidden',hidden?lab.dataset.yes:lab.dataset.no);
      output('values').hidden=false;
    }
  }
  function tick(){
    const now=performance.now();
    largest=Math.max(largest,now-last);last=now;
    const sample=timingSample(began,now,largest);
    display(sample,sample.remaining===0);
    if(sample.remaining===0){reset();write('status',lab.dataset.complete)}
  }
  startButton.addEventListener('click',()=>{
    if(timer!==null)return;
    began=last=performance.now();largest=0;hidden=document.hidden;
    output('values').hidden=true;write('counter','5.000 s');
    write('status',lab.dataset.running);
    startButton.disabled=true;cancelButton.disabled=false;
    timer=setInterval(tick,100);
  });
  cancelButton.addEventListener('click',()=>{
    reset();write('counter','5.000 s');write('status',lab.dataset.cancelled);output('values').hidden=true;
  });
  document.addEventListener('visibilitychange',()=>{if(timer!==null&&document.hidden)hidden=true});
})();
