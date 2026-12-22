(()=>{'use strict';const localeCopy={"de":{"♪ Sound On":"♪ Ton an","♪ Sound Off":"♪ Ton aus","Start":"Start","Continue":"Fortsetzen","Pause":"Pause","Exit fullscreen":"Vollbild beenden","⛶ Fullscreen":"⛶ Vollbild"},"es":{"♪ Sound On":"♪ Sonido activado","♪ Sound Off":"♪ Sonido desactivado","Start":"Iniciar","Continue":"Continuar","Pause":"Pausar","Exit fullscreen":"Salir de pantalla completa","⛶ Fullscreen":"⛶ Pantalla completa"},"fr":{"♪ Sound On":"♪ Son activé","♪ Sound Off":"♪ Son désactivé","Start":"Démarrer","Continue":"Reprendre","Pause":"Pause","Exit fullscreen":"Quitter le plein écran","⛶ Fullscreen":"⛶ Plein écran"},"pt":{"♪ Sound On": "♪ Som ativado", "♪ Sound Off": "♪ Som desativado", "Start": "Iniciar", "Continue": "Continuar", "Pause": "Pausar", "Exit fullscreen": "Sair da tela cheia", "⛶ Fullscreen": "⛶ Tela cheia"}};const tr=k=>localeCopy[document.documentElement.lang]?.[k]??k;const d=document.getElementById('d'),h=document.getElementById('h'),m=document.getElementById('m'),s=document.getElementById('s'),start=document.getElementById('start'),reset=document.getElementById('reset'),tool=document.querySelector('.seo-tool'),full=document.getElementById('preset-fullscreen');
const soundKey='cclock_preset_sound_v1';
let soundOn=true,audio=null,tones=[];
try{soundOn=localStorage.getItem(soundKey)!=='off'}catch(e){}
const soundButton=document.createElement('button');
soundButton.type='button';soundButton.className='secondary-btn';
soundButton.style.position='absolute';soundButton.style.top='12px';soundButton.style.left='12px';
function soundLabel(){soundButton.textContent=soundOn?tr("♪ Sound On"):tr("♪ Sound Off");soundButton.setAttribute('aria-pressed',String(soundOn))}
full.insertAdjacentElement('afterend',soundButton);soundLabel();
function unlock(){if(!soundOn)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!audio)audio=new Audio();if(audio.state!=='running')audio.resume().catch(()=>{})}catch(e){}}
function silence(){for(const tone of tones){try{tone.stop()}catch(e){}}tones=[]}
function ring(){silence();if(!soundOn||!audio||audio.state!=='running')return;try{const now=audio.currentTime;for(let i=0;i<6;i++){const t=now+i*.45,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=i%2?660:880;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(audio.destination);o.onended=()=>{o.disconnect();g.disconnect();tones=tones.filter(x=>x!==o)};tones.push(o);o.start(t);o.stop(t+.3)}}catch(e){silence()}}
soundButton.onclick=()=>{soundOn=!soundOn;try{localStorage.setItem(soundKey,soundOn?'on':'off')}catch(e){}soundLabel();if(soundOn)unlock();else silence()};

// The existing countdown is extended with a finite, optional series of rounds.
const roundsInput = document.getElementById('preset-rounds');
const planStatus = document.getElementById('preset-round-status');
const planTotal = document.getElementById('preset-round-total');
const progress = document.getElementById('preset-round-progress');
const planAction = document.getElementById('preset-load-plan');
const clampInt=(value,max)=>Math.min(max,Math.max(0,Math.floor(Number(value)||0)));
const read=()=>((clampInt(h.value,9999)*3600+clampInt(m.value,59)*60+clampInt(s.value,59))*1000);
const initial=read();
const selectedRounds=()=>Math.max(1,clampInt(roundsInput?.value||1,10));
let duration=initial,total=initial,end=0,int=null,paused=false,completed=0,rounds=selectedRounds(),finished=false;
const fmt=(ms,millis=true)=>{
  const n=Math.max(0,Math.floor(ms));
  const result=[Math.floor(n/3600000),Math.floor(n%3600000/60000),Math.floor(n%60000/1000)].map(v=>String(v).padStart(2,'0')).join(':');
  return result+(millis?'.'+String(n%1000).padStart(3,'0'):'');
};
function setText(el,text){if(el&&el.textContent!==text)el.textContent=text}
function show(){
  d.textContent=fmt(total);
  const overall=finished?0:Math.max(0,total+(rounds-completed-1)*duration);
  if(progress)progress.value=duration>0?Math.max(0,Math.min(100,100*(1-overall/(duration*rounds)))):0;
  if(planStatus)setText(planStatus,finished?planStatus.dataset.finished:planStatus.dataset.round.replace('{current}',String(Math.min(completed+1,rounds))).replace('{count}',String(rounds)));
  if(planTotal)setText(planTotal,planTotal.dataset.remaining.replace('{time}',fmt(Math.ceil(overall/1000)*1000,false)));
}
function stop(){clearInterval(int);int=null;paused=false;start.textContent=tr("Start");if(roundsInput)roundsInput.disabled=false;if(planAction)planAction.disabled=false;}
function prepare(ms){silence();stop();duration=total=ms;rounds=selectedRounds();completed=0;finished=false;show()}
function set(ms){h.value=Math.floor(ms/3600000);m.value=Math.floor(ms%3600000/60000);s.value=Math.floor(ms%60000/1000);prepare(ms)}
function tick(){
  const now=performance.now();
  if(now<end){total=end-now;show();return;}
  // If a background tab resumes late, count elapsed rounds against the original
  // deadline and play a single signal, not a burst of missed alerts.
  const passed=1+Math.floor((now-end)/duration);
  const crossed=Math.min(rounds-completed,passed);
  completed+=crossed;
  if(completed>=rounds){total=0;finished=true;stop();show();ring();return;}
  end+=crossed*duration;
  total=Math.max(0,end-now);
  show();ring();
}
start.onclick=()=>{
  silence();unlock();
  if(int!==null){
    tick();
    if(finished)return;
    clearInterval(int);int=null;paused=true;
    silence();start.textContent=tr("Continue");show();return;
  }
  if(!paused){duration=total=read();rounds=selectedRounds();completed=0;finished=false;}
  if(total>0){
    paused=false;end=performance.now()+total;
    if(roundsInput)roundsInput.disabled=true;if(planAction)planAction.disabled=true;
    int=setInterval(tick,16);start.textContent=tr("Pause");show();
  } else show();
};
reset.onclick=()=>{if(roundsInput)roundsInput.value='1';set(initial)};
[h,m,s].forEach(el=>el.addEventListener('input',()=>prepare(read())));
roundsInput?.addEventListener('change',()=>prepare(read()));
planAction?.addEventListener('click',()=>{
  if(int!==null||paused||!roundsInput)return;
  const seconds=Number(planAction.dataset.seconds),count=Number(planAction.dataset.rounds);
  if(!Number.isInteger(seconds)||seconds<=0||!Number.isInteger(count)||count<1||count>10)return;
  roundsInput.value=String(count);
  set(seconds*1000);
  tool.scrollIntoView({block:'start',behavior:'auto'});
  start.focus({preventScroll:true});
});
document.querySelectorAll('.seo-tool [data-min]').forEach(b=>b.onclick=()=>set(+b.dataset.min*60000));
function sync(){const active=document.fullscreenElement===tool||tool.classList.contains('preset-expanded');full.textContent=active?tr("Exit fullscreen"):tr("⛶ Fullscreen");full.setAttribute('aria-pressed',String(active))}full.onclick=async()=>{if(document.fullscreenElement===tool){await document.exitFullscreen();return}if(tool.classList.contains('preset-expanded')){tool.classList.remove('preset-expanded');sync();return}try{if(!tool.requestFullscreen)throw Error();await tool.requestFullscreen()}catch(e){tool.classList.add('preset-expanded')}sync()};document.addEventListener('fullscreenchange',sync);document.addEventListener('keydown',e=>{if(e.key==='Escape'){tool.classList.remove('preset-expanded');sync()}});set(initial);sync()})();
