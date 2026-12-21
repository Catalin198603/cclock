const DESTINATION = "cclock.eu@gmail.com";
const SENDER = "contact@cclock.eu";
const MAX_BODY_BYTES = 24000;
const langSet = new Set(["en", "de", "es", "fr", "pt"]);
function configured(env) {
  return env.CONTACT_ENABLED === "true" &&
    /^[a-f0-9]{32}$/i.test(env.CONTACT_CF_ACCOUNT_ID || "") &&
    !!env.CONTACT_CF_EMAIL_TOKEN &&
    !!env.CONTACT_TURNSTILE_SITE_KEY &&
    !!env.CONTACT_TURNSTILE_SECRET;
}
function json(value, status=200, headers={}) {
  return new Response(JSON.stringify(value), {status,headers:{
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
    "X-Robots-Tag":"noindex", ...headers
  }});
}
async function boundedJSON(request) {
  const announced=Number(request.headers.get("content-length")||0);
  if(announced>MAX_BODY_BYTES) throw new RangeError("too_large");
  const reader=request.body?.getReader();
  if(!reader) throw new SyntaxError("empty");
  const decoder=new TextDecoder("utf-8",{fatal:true});let text="", total=0;
  try {
    while(true) {
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>MAX_BODY_BYTES) {await reader.cancel();throw new RangeError("too_large");}
      text+=decoder.decode(value,{stream:true});
    }
    text+=decoder.decode();
    return JSON.parse(text);
  } finally {reader.releaseLock();}
}
function validEmail(value){
  return typeof value==="string"&&value.length<=254&&
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(value);
}
async function postJSON(url, payload, headers={}, timeout=10000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);
  try{
    const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(payload),signal:controller.signal});
    if(!r.ok) return null;
    return await r.json();
  } finally{clearTimeout(timer);}
}
export async function onRequest({request,env}) {
  const url=new URL(request.url);
  const productionHost=url.hostname==="cclock.eu"||url.hostname==="www.cclock.eu";
  const previewHost=url.hostname==="adsense-quality-v2.cclock-3g5.pages.dev";
  const active=(productionHost||previewHost)&&configured(env);
  if(request.method==="GET"){
    return json(active?{enabled:true,siteKey:env.CONTACT_TURNSTILE_SITE_KEY}:{enabled:false});
  }
  if(request.method!=="POST")return json({ok:false,code:"method"},405,{Allow:"GET, POST"});
  if(!active)return json({ok:false,code:"unavailable"},503);
  if(request.headers.get("Origin")!==url.origin ||
    !/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type")||"")){
    return json({ok:false,code:"invalid"},403);
  }
  let body;
  try{body=await boundedJSON(request);}catch(e){return json({ok:false,code:"invalid"},e instanceof RangeError?413:400);}
  if(!body||typeof body!=="object"||Array.isArray(body))return json({ok:false,code:"invalid"},400);
  const email=typeof body.email==="string"?body.email.trim():"";
  const subject=typeof body.subject==="string"?body.subject.trim():"";
  const message=typeof body.message==="string"?body.message.trim():"";
  const token=body.token;
  if(!validEmail(email)||!subject||subject.length>160||/[\r\n\x00-\x1f\x7f]/.test(subject)||
    !message||message.length>4000||message.includes("\x00")||
    typeof token!=="string"||!token||token.length>2048||body.website!==""||
    !langSet.has(body.lang)){
    return json({ok:false,code:"invalid"},400);
  }
  // Security validation is required; no messages are sent on any validation/network error.
  let verified;
  try{verified=await postJSON("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
    secret:env.CONTACT_TURNSTILE_SECRET,response:token
  });}catch{return json({ok:false,code:"challenge"},503);}
  if(!verified?.success||verified.hostname!==url.hostname||verified.action!=="contact"){
    return json({ok:false,code:"challenge"},400);
  }
  const payload={
    from:SENDER,to:[DESTINATION],reply_to:email,
    subject:"[cClock] "+subject,
    text:"cClock website contact ("+body.lang+")\nReply email: "+email+"\n\n"+message
  };
  let result;
  try{
    result=await postJSON("https://api.cloudflare.com/client/v4/accounts/"+env.CONTACT_CF_ACCOUNT_ID+"/email/sending/send",payload,
      {Authorization:"Bearer "+env.CONTACT_CF_EMAIL_TOKEN},15000);
  }catch{return json({ok:false,code:"delivery"},502);}
  const accepted=result?.result;
  if(!result?.success||!accepted?.message_id||
    ![...(Array.isArray(accepted.delivered)?accepted.delivered:[]),...(Array.isArray(accepted.queued)?accepted.queued:[])].includes(DESTINATION)){
    return json({ok:false,code:"delivery"},502);
  }
  // Accepted/queued does not mean mailbox delivery. Do not retain or log form data here.
  return json({ok:true});
}
