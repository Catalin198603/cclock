(()=>{'use strict';
const form=document.getElementById('email-form');if(!form)return;
const lang=document.documentElement.lang;
const email=document.getElementById('reply-email'), emailRow=document.getElementById('reply-row');
const subject=document.getElementById('subject'),message=document.getElementById('message');
const submit=document.getElementById('contact-submit'),fallback=document.getElementById('contact-fallback');
const status=document.getElementById('contact-status'),widget=document.getElementById('contact-challenge');
const help=document.getElementById('email-help'),directHelp=document.getElementById('direct-help');
const honeypot=document.getElementById('company-website');
let mode='mail',token='',widgetId=null,busy=false;
const copy=key=>form.dataset[key]||'';
function announce(key){status.textContent=copy(key);}
function compose(){
  const s=subject.value.trim(),m=message.value.trim();
  if(!s){subject.reportValidity();announce("invalid");return;}
  if(!m){message.reportValidity();announce("invalid");return;}
  const reply=mode==='direct'&&email.value.trim()?email.value.trim()+'\n\n':'';
  window.location.href='mailto:cclock.eu@gmail.com?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(reply+m);
}
fallback.onclick=compose;
function refresh(){
  token='';
  if(widgetId!==null&&window.turnstile)window.turnstile.reset(widgetId);
  submit.disabled=mode==='direct';
}
function useEmailMode(){
  mode='mail';token='';email.disabled=true;email.required=false;emailRow.hidden=true;
  widget.hidden=true;help.hidden=false;directHelp.hidden=true;fallback.hidden=true;
  submit.textContent=copy('mail');submit.disabled=false;
}
function enableDirect(siteKey){
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async=true;
  script.onerror=()=>{announce('unavailable');useEmailMode();};
  script.onload=()=>{
    try{
      widget.hidden=false;emailRow.hidden=false;email.disabled=false;email.required=true;
      mode='direct';help.hidden=true;directHelp.hidden=false;fallback.hidden=false;
      submit.textContent=copy('send');submit.disabled=true;
      widgetId=window.turnstile.render(widget,{
        sitekey:siteKey, action:'contact',theme:'dark',size:widget.clientWidth<300?'compact':'flexible',language:lang,
        callback:t=>{token=t;if(!busy){submit.disabled=false;if(status.textContent===copy('challenge'))status.textContent='';}},
        'expired-callback':()=>{token='';submit.disabled=true;announce('challenge');},
        'error-callback':()=>{announce('unavailable');useEmailMode();return true;}
      });
    }catch{announce('unavailable');useEmailMode();}
  };
  document.head.appendChild(script);
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  if(mode==='mail'){compose();return;}
  if(!token){announce('challenge');return;}
  if(!form.reportValidity())return;
  busy=true;submit.disabled=true;fallback.disabled=true;announce('sending');
  try{
    const response=await fetch('/api/contact',{method:'POST',credentials:'same-origin',cache:'no-store',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email:email.value.trim(),subject:subject.value.trim(),message:message.value.trim(),lang,token,website:honeypot.value})});
    const result=await response.json();
    if(response.ok&&result.ok===true){form.reset();announce('sent');}
    else announce(result.code==='challenge'?'challenge':result.code==='invalid'?'invalid':'failed');
  }catch{announce('failed');}
  finally{busy=false;fallback.disabled=false;refresh();}
});
useEmailMode();
fetch('/api/contact',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(config=>{
  if(config?.enabled===true&&typeof config.siteKey==='string'&&config.siteKey)enableDirect(config.siteKey);
}).catch(()=>{});
})();
