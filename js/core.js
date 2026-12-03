'use strict';

/* =========================================================================
   CONFIGURACIÓN FIREBASE · PROYECTO MACRO-TORNEOS
   ========================================================================= */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBrxjipF_TWGh1Zl6iVNMg6no5r0Uj0_B8",
  authDomain: "macro-torneos.firebaseapp.com",
  databaseURL: "https://macro-torneos-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "macro-torneos",
  storageBucket: "macro-torneos.firebasestorage.app",
  messagingSenderId: "869378762238",
  appId: "1:869378762238:web:98444246631ceaee090caf"
};
const ROOM_CODE = 'copa_rural_oficial';

/* ===== Constantes ===== */
const LS_KEY='copa_rural_v4';
const LS_ME='copa_rural_me_id';
const LS_GUEST='copa_rural_guest_mode';
const LS_ADMIN='copa_rural_admin_mode';
const LEVELS=[null,
 {n:1,icon:'🐢',name:'Paquete / Turista',pts:1,desc:'Viene a hacer bulto y pasarlo bien.',c:'#64748b'},
 {n:2,icon:'🚶',name:'Dominguero',pts:2,desc:'Conoce las reglas, pero sin mucha técnica.',c:'#0284c7'},
 {n:3,icon:'💪',name:'Cumplidor',pts:3,desc:'Jugador medio, aguanta el ritmo.',c:'#001489'},
 {n:4,icon:'🔥',name:'Competitivo',pts:4,desc:'Buen nivel, se toma el partido en serio.',c:'#ea580c'},
 {n:5,icon:'👑',name:'Leyenda / Pro',pts:5,desc:'El abusón del grupo.',c:'#ca8a04'}];
const SPORTS=[
 {id:'padel',name:'Pádel'},
 {id:'pingpong',name:'Ping-pong'},
 {id:'tenis',name:'Tenis'},
 {id:'golf',name:'Golf'},
 {id:'futbol',name:'Fútbol'},
 {id:'basket',name:'Baloncesto'},
 {id:'futbolin',name:'Futbolín'},
 {id:'otros',name:'Otros'}
];
const isRacket=sp=>sp==='padel'||sp==='pingpong'||sp==='tenis';
const achievementSportWeight=sp=>['padel','tenis','futbol','basket','golf'].includes(sp)?1:0.5;
const RACKET_FORMATS={
 bo3games:{n:'Juego corto · Al mejor de 3 juegos',setsToWin:2,shortMode:true,superTb:false,d:'Cada juego se cuenta 15/30/40/ventaja. Gana quien consiga 2 juegos (2-0 o 2-1).'},
 classic:{n:'Juego clásico · A ganar 2 sets',setsToWin:2,superTb:false,d:'Al mejor de 3 sets. Cada set se gana a 6 juegos con 2 de diferencia; 6-6 tie-break a 7 puntos (dif. 2).'},
 ppBest5:{n:'Ping-pong · Al mejor de 5 sets',setsToWin:3,pingpong:true,pointsToWin:11,d:'Sets a 11 puntos. Cada peloteo suma 1 punto. Con 10-10 hay que ganar por 2.'},
 ppBest7:{n:'Ping-pong · Al mejor de 7 sets',setsToWin:4,pingpong:true,pointsToWin:11,d:'Sets a 11 puntos. Cada peloteo suma 1 punto. Con 10-10 hay que ganar por 2.'},
 pp21:{n:'Ping-pong · A 21 puntos',setsToWin:1,pingpong:true,pointsToWin:21,d:'Un único juego a 21 puntos. Cada peloteo suma 1 punto y hay que ganar por 2.'}
};
const racketFormatsForSport=sp=>sp==='pingpong'?['ppBest5','ppBest7','pp21']:['bo3games','classic'];
const PERKS=[
 {id:'redraw',icon:'🔄',name:'¡Saco YO!',cost:30,desc:'Se usa antes de empezar. Anula el sorteo y te permite elegir directamente quién saca o el lado del campo.'},
 {id:'mulligan',icon:'❤️',name:'Vida extra',cost:50,desc:'Se usa justo tras fallar. Permite repetir tu último punto, hoyo o gol (futbolín)'},
 {id:'captain',icon:'🚫',name:'Cancelado',cost:50,desc:'Se usa en cualquier momento. Anula al instante el efecto de una ventaja que acabe de activar otro jugador.'}
];
const EMOJIS=['😎','🦁','🐺','🦊','🐻','🐯','🦅','🐲','🤖','👽','🧔','👩','🥷','🧙','🦸','🤠','🥶','😈','🐸','🐙','🦄','⛓️','⚡','🔥','🧠','🥵','🤡','👴','🐢','🦍','🐐','🍕'];
const MODES={
 ko:{n:'Eliminatoria',d:'Cuadro tipo Champions. Con ronda previa si no es potencia de 2.'},
 league:{n:'Liguilla',d:'Todos contra todos con tabla en vivo.'},
 mixed:{n:'Mixto',d:'Fase de grupos rápida + playoff final.'},
 strokes:{n:'Golf · Golpes por hoyo',d:'Todos contra todos sumando golpes hoyo a hoyo. Gana quien menos golpes haga.'}
};
const NAMES=['Los Pelotazos FC','Real Sociedad del Chorizo','Atlético de la Siesta','Los Galácticos del Embutido','Deportivo La Cadenita','Manchester Unido pero con Hambre','Paris Sin Germain','Bayern de Munición','Inter de Milhojas','Racing de la Tortilla','Los Cuñados Unidos','Sporting de la Resaca','Borussia Mortadela','Olympique de Lyon (con Limón)','Real Madriguera','Ajax Fregado','Los Del Pueblo CF','Club Deportivo Pa\' Qué','Valencia Naranjito','Los Manitas Rotas','Chelsea Sin Pelea','Atlético Barbacoa','Los Tiralíneas','FC Barbacoa Total','Juventud Dominguera','Los Lesionados de Ayer','Betis Bético y Medio','Dinamo de la Abuela','Los Intocables del Sofá','Benfica y Medio','Celtic de Cadenitas','Estrella Roja del Chiringuito','Los Rebotes Locos','Galácticos del Pueblo','Leones del Corral','Los Tigres del Gallinero','Furia Rural','Los Invencibles (Casi)','Real Vaguería','Sporting Cañas','Los Rayos del Ibérico','Tsunami del Porrón','Los Fichajes del Bar','Gladiadores del Huerto','Pumas del Pajar','Los Cracks de Barro'];
const GL='ABCD';
const IC={
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55-.47.98-.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
 award:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
 dice:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
 sliders:'<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 back:'<path d="m15 18-6-6 6-6"/>',
 shuffle:'<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
 share:'<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
 undo:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
 play:'<path d="m6 3 14 9-14 9z"/>',
 copy:'<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
 down:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
 cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'
};
const ic=(n,s)=>`<svg class="ic" width="${s||18}" height="${s||18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

/* ===== Utilidades & Seguridad PIN (SHA-256) ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const ri=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const pk=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const fecha=ts=>new Date(ts).toLocaleString('es-ES',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const pl=(n,s,p)=>n+' '+(n===1?s:p);

async function hashPin(pin){
 const clean=String(pin||'').replace(/\D/g,'');
 if(!clean)return null;
 if(window.crypto&&crypto.subtle){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cr_salt_'+clean));
  return 'h:'+Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
 }
 let h=5381;for(let i=0;i<clean.length;i++)h=((h<<5)+h)+clean.charCodeAt(i);
 return 'h:'+(h>>>0).toString(16);
}
async function verifyPin(stored,input){
 if(!stored)return false;
 const clean=String(input||'').replace(/\D/g,'');
 if(stored.startsWith('h:')){
  const hashed=await hashPin(clean);
  return stored===hashed;
 }
 return stored===clean;
}

/* ===== Estado, Perfil Personal y Admin ===== */
const newDraft=()=>({sport:'padel',name:'',size:2,custom:false,mode:'ko',racketFormat:'classic',goldenPoint:false,holes:9,customHoles:false,balance:'fair',teams:null,subs:[]});
const def=()=>({v:3,adminPin:null,players:[],tournaments:[],draft:newDraft(),bank:{},bets:[],perksLog:[],rewardsLog:[],pairs:{},settings:{sound:true,wake:false},ui:{tab:'torneo',tview:null,newT:false,curId:null},weekendReports:[]});
function migrate(o){
 if(!o)return def();
 if(o.history||o.current){const ts=(o.history||[]).slice();if(o.current&&!ts.find(t=>t.id===o.current.id))ts.push(o.current);o.tournaments=o.tournaments||ts;delete o.history;delete o.current;}
 o.adminPin=o.adminPin||null;
 o.players=o.players||[];o.tournaments=o.tournaments||[];o.tournaments.forEach(t=>{t.achievements=t.achievements||[];t.matches=t.matches||[];});o.weekendReports=o.weekendReports||[];o.bets=o.bets||[];o.perksLog=o.perksLog||[];o.rewardsLog=o.rewardsLog||[];o.bank=o.bank||{};o.pairs=o.pairs||{};
 o.tournaments.forEach(t=>{
  if(!t.balance)t.balance='fair';
  t.teams=t.teams||[];t.matches=t.matches||[];t.groups=t.groups||[];t.scores=t.scores||{};
  if(isRacket(t.sport)){
   if(t.sport==='pingpong'){
    if(!['ppBest5','ppBest7','pp21'].includes(t.racketFormat))t.racketFormat='ppBest5';
   }else if(!['bo3games','classic'].includes(t.racketFormat)||t.racketFormat==='onegame')t.racketFormat='bo3games';
  }
  if(isRacket(t.sport))t.goldenPoint=false;
  t.matches.forEach(m=>{
   if(m.sets&&!Array.isArray(m.sets))m.sets=Object.values(m.sets);
   if(m.achievements&&!Array.isArray(m.achievements))m.achievements=Object.values(m.achievements);
   if(m.live){
    m.live.sets=m.live.sets?(Array.isArray(m.live.sets)?m.live.sets:Object.values(m.live.sets)):[];
   }
  });
 });
 return o;
}
let S=load();
if(S.draft){
 if(S.draft.sport==='pingpong'&&!['ppBest5','ppBest7','pp21'].includes(S.draft.racketFormat))S.draft.racketFormat='ppBest5';
 if(S.draft.sport!=='pingpong'&&S.draft.racketFormat==='onegame')S.draft.racketFormat='bo3games';
}
let meId=localStorage.getItem(LS_ME)||null;
let guestMode=localStorage.getItem(LS_GUEST)==='1';
let isAdmin=localStorage.getItem(LS_ADMIN)==='1';
let forceWelcome=false;
let W={mode:'list',pinTarget:null,pinVal:'',name:'',emoji:EMOJIS[ri(EMOJIS.length)],rating:3,pin:''};
let db=null,isRemoteUpdate=false,firebaseReady=false,pendingRender=false;

function setAdmin(v){
 isAdmin=!!v;
 if(isAdmin){
  localStorage.setItem(LS_ADMIN,'1');
  guestMode=false;
  localStorage.removeItem(LS_GUEST);
  forceWelcome=false;
 }else{
  localStorage.removeItem(LS_ADMIN);
 }
}
function setMe(id){
 meId=id;
 if(id){
  localStorage.setItem(LS_ME,id);
  guestMode=false;
  localStorage.removeItem(LS_GUEST);
  forceWelcome=false;
 }else{
  localStorage.removeItem(LS_ME);
 }
}
const me=()=>meId?S.players.find(p=>p.id===meId)||null:null;

function load(){try{const r=localStorage.getItem(LS_KEY);if(r){const o=migrate(JSON.parse(r)),d=def();return Object.assign(d,o,{settings:Object.assign(d.settings,o.settings||{}),ui:Object.assign(d.ui,o.ui||{}),draft:Object.assign(d.draft,o.draft||{})});}}catch(e){}return def();}
function saveLocal(){try{localStorage.setItem(LS_KEY,JSON.stringify(S));}catch(e){}}

/* ===== Sincronización Granular en Firebase ===== */
const rRef=path=>db?db.ref(ROOM_CODE+(path?'/'+path:'')):null;
function syncPaths(patches){
 saveLocal();
 if(!db||isRemoteUpdate||!patches||!patches.length)return;
 const updates={updatedAt:Date.now()};
 patches.forEach(([path,val])=>{updates[path]=val===undefined?null:val;});
 rRef().update(updates).catch(()=>{});
}
function syncBankDelta(pid,delta){
 ensureBank();
 S.bank[pid]=Math.max(0,(S.bank[pid]||0)+delta);
 saveLocal();
 if(!db||isRemoteUpdate)return;
 rRef('bank/'+pid).transaction(curr=>{
  const base=(curr==null)?100:Number(curr);
  return Math.max(0,base+delta);
 }).catch(()=>{});
 rRef('updatedAt').set(Date.now()).catch(()=>{});
}
function syncPlayer(p){
 if(!p)return;
 const idx=S.players.findIndex(x=>x.id===p.id);
 if(idx>=0)syncPaths([['players/'+idx,p]]);
}
function syncTournament(t){
 if(!t)return;
 const idx=S.tournaments.findIndex(x=>x.id===t.id);
 if(idx>=0)syncPaths([['tournaments/'+idx,t]]);
}
function syncAllShared(){
 saveLocal();
 if(db&&!isRemoteUpdate){
  const shared={adminPin:S.adminPin,players:S.players,tournaments:S.tournaments,bank:S.bank,bets:S.bets,perksLog:S.perksLog,rewardsLog:S.rewardsLog,pairs:S.pairs,updatedAt:Date.now()};
  rRef().set(shared).catch(()=>{});
 }
}
function isUserTyping(){
 const ae=document.activeElement;
 if(!ae)return false;
 const tag=ae.tagName;
 if(tag==='TEXTAREA')return true;
 if(tag==='INPUT'){
  const tp=(ae.type||'text').toLowerCase();
  return !['checkbox','radio','button','submit'].includes(tp);
 }
 return false;
}
document.addEventListener('focusout',()=>{
 if(pendingRender){
  setTimeout(()=>{
   if(!isUserTyping()&&pendingRender){pendingRender=false;render();}
  },80);
 }
});
function initFirebase(){
 if(!FIREBASE_CONFIG||typeof firebase==='undefined')return;
 try{
  firebase.initializeApp(FIREBASE_CONFIG);
  db=firebase.database();
  const badge=$('#sync-badge');
  db.ref('.info/connected').on('value',s=>{
   if(s.val()===true){badge.className='sync-pill live';badge.innerHTML='<span class="sync-dot"></span>EN VIVO';}
   else{badge.className='sync-pill';badge.innerHTML='<span class="sync-dot"></span>SIN RED';}
  });
  rRef().on('value',snap=>{
   firebaseReady=true;
   const val=snap.val();
   if(!val){
    if(S.players.length||S.tournaments.length||S.adminPin)syncAllShared();
    else render();
    return;
   }
   isRemoteUpdate=true;
   const m=migrate(val);
   S.adminPin=m.adminPin;S.players=m.players;S.tournaments=m.tournaments;S.bank=m.bank;S.bets=m.bets;S.perksLog=m.perksLog;S.rewardsLog=m.rewardsLog;S.pairs=m.pairs;
   if(S.ui.curId&&!S.tournaments.find(t=>t.id===S.ui.curId))S.ui.curId=null;
   saveLocal();
   if(isUserTyping()){
    pendingRender=true;
   }else{
    pendingRender=false;
    render();
   }
   isRemoteUpdate=false;
  });
 }catch(e){console.error(e);}
}

let M=null;
const X={a:'Cara',b:'Cruz',coin:null,dice:null,pick:null,exp:'',imp:''};
const cur=()=>S.tournaments.find(t=>t.id===S.ui.curId)||null;
const live=()=>S.tournaments.filter(t=>t.status!=='done');
const done=()=>S.tournaments.filter(t=>t.status==='done');
const tById=id=>S.tournaments.find(t=>t.id===id);

let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600);}

/* ===== Audio ===== */
let AC=null;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();}if(AC.state==='suspended')AC.resume();return AC;}
function tone(f,d,type,v,t0,f2){const a=ac();if(!a)return;t0=t0||0;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v||.2,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05);}
const SND={
 whistle(){tone(2900,.3,'sine',.16);tone(3020,.3,'sine',.16);tone(2900,.8,'sine',.16,.4);tone(3020,.8,'sine',.16,.4);},
 bocina(){tone(233,1,'sawtooth',.16);tone(311,1,'sawtooth',.13);},
 moneda(){tone(2200,.08,'sine',.15);tone(3300,.5,'sine',.1,.06,2400);}
};
function play(n){if(!S.settings.sound)return;try{SND[n]();}catch(e){}}

/* ===== Wake lock ===== */
let wl=null;
async function wake(on){try{if(on&&'wakeLock' in navigator){wl=await navigator.wakeLock.request('screen');}else if(wl){await wl.release();wl=null;}}catch(e){toast('No se pudo mantener la pantalla activa');}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.settings.wake)wake(true);});

/* ===== Dominio Compartido ===== */
const P=id=>S.players.find(p=>p.id===id);
const tm=(t,id)=>t&&id?t.teams.find(x=>x.id===id):null;
const tn=(t,id)=>{const x=tm(t,id);return x?x.name:'-';};
const namesOf=x=>(x.pl||[]).map(p=>p.name).join(' · ');
const emojiNamesOf=x=>(x.pl||[]).map(p=>p.emoji+' '+p.name).join(' · ');
const showR=t=>t.balance!=='random';
const lvPill=r=>`<em class="lv" style="--c:${LEVELS[r].c}">${r}</em>`;
const winnerOf=m=>m.done?(m.sa>m.sb?m.a:m.sb>m.sa?m.b:null):null;
const loserOf=m=>{const w=winnerOf(m);return w?(w===m.a?m.b:m.a):null;};
const mk=o=>Object.assign({id:uid(),stage:'g',grp:0,round:0,a:null,b:null,srcA:null,srcB:null,sa:null,sb:null,sets:null,live:null,done:false},o);
function ensureBank(){S.players.forEach(p=>{if(S.bank[p.id]==null)S.bank[p.id]=100;});}

/* ===== Motor de Pádel, Ping-pong y Tenis ===== */
const racketFmt=t=>{
 const sp=t&&t.sport;
 const allowed=racketFormatsForSport(sp);
 const key=allowed.includes(t&&t.racketFormat)?t.racketFormat:allowed[0];
 return RACKET_FORMATS[key]||RACKET_FORMATS.classic;
};
const isPingPong=t=>!!t&&t.sport==='pingpong'&&!!racketFmt(t).pingpong;
function racketSetsWon(sets){
 let sa=0,sb=0;
 (sets||[]).forEach(s=>{if(s.a>s.b)sa++;else if(s.b>s.a)sb++;});
 return {sa,sb};
}
function formatSetsStr(sets){
 if(!sets||!sets.length)return '';
 if(sets.every(s=>s.shortGame)){
  const a=sets.filter(s=>s.a>s.b).length,b=sets.filter(s=>s.b>s.a).length;
  return `${a}-${b} juegos`;
 }
 return sets.map(s=>{
  if(s.superTb)return `[${s.a}-${s.b}]`;
  if(s.tbA!=null&&s.tbB!=null)return `${s.a}-${s.b}(${s.tbA}-${s.tbB})`;
  return `${s.a}-${s.b}`;
 }).join(' · ');
}
function ptLabels(pa,pb,isTb,isSuperTb,golden){
 if(isTb||isSuperTb)return [String(pa),String(pb)];
 const mp=['0','15','30','40'];
 if(pa<3||pb<3)return [mp[Math.min(pa,3)],mp[Math.min(pb,3)]];
 if(golden||pa===pb)return ['40','40'];
 return pa>pb?['AD','40']:['40','AD'];
}
function formatLiveMini(t,rs){
 if(!rs)return '';
 const prev=(rs.sets||[]).map(s=>s.superTb?`[${s.a}-${s.b}]`:`${s.a}-${s.b}`);
 const [la,lb]=ptLabels(rs.pa||0,rs.pb||0,rs.isTb,rs.isSuperTb,false);
 if(rs.finished)return prev.join(' · ');
 if(racketFmt(t).shortMode){return `${rs.ga||0}-${rs.gb||0} juegos (${la}-${lb})`;}
 if(rs.isSuperTb)return [...prev,`STB ${la}-${lb}`].join(' · ');
 return [...prev,`${rs.ga||0}-${rs.gb||0} (${la}-${lb})`].join(' · ');
}
function newRacketLive(){
 return {sets:[],ga:0,gb:0,pa:0,pb:0,isTb:false,isSuperTb:false,finished:false};
}
function cloneRS(rs){
 return {
  sets:(rs.sets||[]).map(s=>Object.assign({},s)),
  ga:rs.ga||0,gb:rs.gb||0,pa:rs.pa||0,pb:rs.pb||0,
  isTb:!!rs.isTb,isSuperTb:!!rs.isSuperTb,finished:!!rs.finished
 };
}
function racketCheckMatch(t,rs){
 const fmt=racketFmt(t);
 if(fmt.pingpong){
  const {sa,sb}=racketSetsWon(rs.sets);
  if(sa>=fmt.setsToWin||sb>=fmt.setsToWin){rs.finished=true;play('whistle');}
  return;
 }
 if(fmt.shortMode){
  if(rs.ga>=2||rs.gb>=2){rs.finished=true;play('whistle');}
  return;
 }
 const {sa,sb}=racketSetsWon(rs.sets);
 if(sa>=fmt.setsToWin||sb>=fmt.setsToWin){
  rs.finished=true;
  play('whistle');
 }else if(fmt.superTb&&sa===1&&sb===1){
  rs.isSuperTb=true;rs.ga=0;rs.gb=0;rs.pa=0;rs.pb=0;rs.isTb=false;
  toast('🔥 Empate a 1 set · ¡Super Tie-break a 10 pts (dif. 2)!');
 }
}
function racketCompleteGame(t,rs,side){
 rs.pa=0;rs.pb=0;
 if(side==='a')rs.ga++;else rs.gb++;
 if((rs.ga>=6&&rs.ga-rs.gb>=2)||(rs.gb>=6&&rs.gb-rs.ga>=2)){
  rs.sets.push({a:rs.ga,b:rs.gb});
  rs.ga=0;rs.gb=0;rs.isTb=false;
  racketCheckMatch(t,rs);
  if(!rs.finished)toast('🎾 ¡Set cerrado!');
 }else if(rs.ga===6&&rs.gb===6){
  rs.isTb=true;
  toast('🔥 Empate 6-6 · ¡Tie-break a 7 puntos (dif. 2)!');
 }
}
function racketAddPoint(t,rs,side){
 if(rs.finished)return;
 M.hist.push(cloneRS(rs));
 if(M.hist.length>150)M.hist.shift();
 if(side==='a')rs.pa++;else rs.pb++;
 const fmt=racketFmt(t);
 if(fmt.pingpong){
  const target=fmt.pointsToWin||11;
  const winA=rs.pa>=target&&rs.pa-rs.pb>=2;
  const winB=rs.pb>=target&&rs.pb-rs.pa>=2;
  if(winA||winB){
   rs.sets.push({a:rs.pa,b:rs.pb});
   if(winA)rs.ga++;else rs.gb++;
   rs.pa=0;rs.pb=0;
   if(fmt.setsToWin===1){
    rs.finished=true;
    play('whistle');
   }else{
    racketCheckMatch(t,rs);
    if(!rs.finished)toast('🏓 ¡Set ganado! '+rs.ga+'-'+rs.gb);
   }
  }
  return;
 }
 if(fmt.shortMode){
  const winA=rs.pa>=4&&rs.pa-rs.pb>=2;
  const winB=rs.pb>=4&&rs.pb-rs.pa>=2;
  if(winA||winB){
   if(winA)rs.ga++;else rs.gb++;
   rs.sets.push({a:winA?1:0,b:winB?1:0,shortGame:true});
   rs.pa=0;rs.pb=0;
   racketCheckMatch(t,rs);
   if(!rs.finished)toast('🎾 ¡Juego ganado! Marcador '+rs.ga+'-'+rs.gb);
  }
  return;
 }
 if(rs.isSuperTb){
  if((rs.pa>=10&&rs.pa-rs.pb>=2)||(rs.pb>=10&&rs.pb-rs.pa>=2)){
   rs.sets.push({a:rs.pa,b:rs.pb,superTb:true});
   rs.pa=0;rs.pb=0;rs.isSuperTb=false;rs.finished=true;
   play('whistle');
  }
  return;
 }
 if(rs.isTb){
  if(rs.pa>=7&&rs.pa-rs.pb>=2){
   rs.sets.push({a:7,b:6,tbA:rs.pa,tbB:rs.pb});
   rs.ga=0;rs.gb=0;rs.pa=0;rs.pb=0;rs.isTb=false;
   play('moneda');
   racketCheckMatch(t,rs);
  }else if(rs.pb>=7&&rs.pb-rs.pa>=2){
   rs.sets.push({a:6,b:7,tbA:rs.pa,tbB:rs.pb});
   rs.ga=0;rs.gb=0;rs.pa=0;rs.pb=0;rs.isTb=false;
   play('moneda');
   racketCheckMatch(t,rs);
  }
  return;
 }
 const winA=rs.pa>=4&&rs.pa-rs.pb>=2;
 const winB=rs.pb>=4&&rs.pb-rs.pa>=2;
 if(winA){play('moneda');racketCompleteGame(t,rs,'a');}
 else if(winB){play('moneda');racketCompleteGame(t,rs,'b');}
}
function racketAddGameDirect(t,rs,side){
 if(rs.finished||rs.isTb||rs.isSuperTb||isPingPong(t))return;
 M.hist.push(cloneRS(rs));
 if(M.hist.length>150)M.hist.shift();
 play('moneda');
 racketCompleteGame(t,rs,side);
}
function initManualSets(t,existingSets){
 const fmt=racketFmt(t),maxS=3;
 const out=[];
 for(let i=0;i<maxS;i++){
  const ex=(existingSets&&existingSets[i])||null;
  if(ex){
   out.push({a:ex.a||0,b:ex.b||0,tbA:ex.tbA!=null?ex.tbA:7,tbB:ex.tbB!=null?ex.tbB:5,superTb:!!ex.superTb});
  }else{
   out.push({a:0,b:0,tbA:7,tbB:5,superTb:(fmt.superTb&&i===2)});
  }
 }
 return out;
}
function isValidClassicSet(a,b){
 return (a===6&&b>=0&&b<=4)||(b===6&&a>=0&&a<=4)||(a===7&&b===5)||(b===7&&a===5)||(a===7&&b===6)||(b===7&&a===6);
}
function validateManualSets(t,manSets){
 const fmt=racketFmt(t);
 const played=[];
 let sa=0,sb=0;
 for(let i=0;i<manSets.length;i++){
  if(sa>=fmt.setsToWin||sb>=fmt.setsToWin)break;
  const s=manSets[i];
  const isStb=fmt.superTb&&i===2;
  if(s.a===0&&s.b===0)return {ok:false,msg:`Completa el marcador del ${isStb?'Super Tie-break':'Set '+(i+1)}`};
  if(isStb){
   const mx=Math.max(s.a,s.b),mn=Math.min(s.a,s.b);
   if(mx<10||mx-mn<2)return {ok:false,msg:'El Super Tie-break se gana llegando a 10 pts con diferencia mínima de 2'};
   played.push({a:s.a,b:s.b,superTb:true});
   if(s.a>s.b)sa++;else sb++;
  }else{
   if(!isValidClassicSet(s.a,s.b)){
    return {ok:false,msg:`Set ${i+1} no válido (${s.a}-${s.b}): se gana a 6 con dif. de 2 (ej. 6-4), 7-5 o 7-6 con tie-break`};
   }
   const obj={a:s.a,b:s.b};
   if((s.a===7&&s.b===6)||(s.a===6&&s.b===7)){
    const ta=Number(s.tbA)||0,tb=Number(s.tbB)||0;
    const winA=s.a>s.b;
    if(winA&&(ta<7||ta-tb<2))return {ok:false,msg:`Tie-break del Set ${i+1} no válido: el ganador (7-6) debe tener al menos 7 pts y dif. de 2`};
    if(!winA&&(tb<7||tb-ta<2))return {ok:false,msg:`Tie-break del Set ${i+1} no válido: el ganador (6-7) debe tener al menos 7 pts y dif. de 2`};
    obj.tbA=ta;obj.tbB=tb;
   }
   played.push(obj);
   if(s.a>s.b)sa++;else sb++;
  }
 }
 if(sa<fmt.setsToWin&&sb<fmt.setsToWin){
  return {ok:false,msg:`Falta completar sets (se gana con ${pl(fmt.setsToWin,'set','sets')})`};
 }
 return {ok:true,sets:played,sa,sb};
}

/* ===== Lógica específica de Golf ===== */
function getHoleScores(t,tid){
 const holes=Math.max(1,Number(t.holes)||9);
 const raw=(t.scores&&t.scores[tid])||{};
 const arr=[];
 for(let i=0;i<holes;i++){
  const v=Array.isArray(raw)?raw[i]:(raw[i]!=null?raw[i]:raw['h'+i]);
  const num=Number(v);
  arr.push(num>0?num:null);
 }
 return arr;
}
function setHoleScore(t,tid,hIdx,val){
 const holes=Math.max(1,Number(t.holes)||9);
 if(!t.scores)t.scores={};
 const current=getHoleScores(t,tid);
 current[hIdx]=(val&&val>0)?val:null;
 const cleanObj={};
 for(let i=0;i<holes;i++){
  if(current[i]!=null&&current[i]>0)cleanObj['h'+i]=current[i];
 }
 t.scores[tid]=cleanObj;
}
function golfLeaderboard(t){
 const holes=Math.max(1,Number(t.holes)||9);
 return t.teams.map(x=>{
  const arr=getHoleScores(t,x.id);
  let total=0,played=0;
  arr.forEach(v=>{if(v!=null&&v>0){total+=v;played++;}});
  return {id:x.id,name:x.name,pl:x.pl,avg:x.avg,arr,total,played,complete:played===holes};
 }).sort((a,b)=>{
  if(a.played===0&&b.played===0)return a.name.localeCompare(b.name,'es');
  if(a.played===0)return 1;
  if(b.played===0)return -1;
  if(a.complete!==b.complete)return a.complete?-1:1;
  if(a.played===b.played)return a.total-b.total;
  return (a.total/a.played)-(b.total/b.played);
 });
}
function golfOutrightOdds(t,tid){
 const ps=playerStats();
 const strengths=t.teams.map(x=>({id:x.id,str:teamStrength(x,ps)}));
 const sumStr=strengths.reduce((acc,s)=>acc+s.str,0);
 const curS=strengths.find(s=>s.id===tid);
 if(!curS||!sumStr)return 2.00;
 const prob=Math.max(0.20,Math.min(0.80,curS.str/sumStr));
 const raw=(1/prob)*0.94;
 return Math.round(Math.max(1.25,Math.min(4.50,raw))*100)/100;
}
function settleOutrightBets(t){
 S.bets.filter(b=>b.tid===t.id&&b.isOutright&&b.st!=='open').forEach(unsettle);
 if(t.status!=='done'||!t.champion)return;
 S.bets.filter(b=>b.tid===t.id&&b.isOutright&&b.st==='open').forEach(b=>{
  if(b.targetTeamId===t.champion){
   b.st='won';b.win=Math.round(b.amt*b.odds);syncBankDelta(b.pid,b.win);
  }else{
   b.st='lost';b.win=0;
  }
 });
}

/* ===== Pantalla de Inicio / Portada ===== */
function renderWelcome(){
 const el=$('#welcome');
 const curMe=me();
 const shouldShow = forceWelcome || (!curMe && !guestMode && !isAdmin);
 if(!shouldShow){el.className='';el.innerHTML='';return;}
 ensureBank();
 let body='';
 if(W.mode==='adminPin'){
  const hasAdmin=!!S.adminPin;
  body=`<div class="w-card">
   <button class="back" data-a="wBack">${ic('back')} Volver</button>
   <div style="text-align:center;margin:6px 0 12px">
    <div style="font-size:46px">👑</div>
    <h3 style="margin:4px 0 2px">Modo Administrador</h3>
    <div class="mu sm">${hasAdmin?'Introduce la clave de Administrador (4 números)':'Crea tu clave secreta de Administrador (4 números)'}</div>
   </div>
   <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" data-i="wPinInput" placeholder="••••" value="${esc(W.pinVal)}" style="text-align:center;font-size:26px;letter-spacing:0.4em;font-weight:900">
   <button class="btn gold blk" style="margin-top:14px" data-a="wAdminConfirm">${hasAdmin?'Activar Modo Admin':'Guardar clave y activar Admin'}</button>
  </div>`;
 } else if(W.mode==='pin' && W.pinTarget){
  const tp=P(W.pinTarget);
  if(!tp){W.mode='list';W.pinTarget=null;return renderWelcome();}
  const hasPin=!!tp.pin;
  body=`<div class="w-card">
   <button class="back" data-a="wBack">${ic('back')} Volver a jugadores</button>
   <div style="text-align:center;margin:6px 0 12px">
    <div style="font-size:48px">${esc(tp.emoji)}</div>
    <h3 style="margin:4px 0 2px">${esc(tp.name)}</h3>
    <div class="mu sm">${hasPin?'Introduce tu PIN de 4 números para entrar':'Crea un PIN secreto de 4 números para proteger tu cuenta'}</div>
   </div>
   <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" data-i="wPinInput" placeholder="••••" value="${esc(W.pinVal)}" style="text-align:center;font-size:26px;letter-spacing:0.4em;font-weight:900">
   <button class="btn pri blk" style="margin-top:14px" data-a="wPinConfirm">${hasPin?'Entrar en mi cuenta':'Guardar PIN y entrar'}</button>
  </div>`;
 } else if(W.mode==='register'){
  body=`<div class="w-card">
   <button class="back" data-a="wBack">${ic('back')} Volver</button>
   <h3>Crear mi ficha de jugador</h3>
   <div class="mu sm" style="margin-bottom:12px">Empiezas con <strong>100 ⛓️</strong> para apostar o canjear ventajas en los partidos.</div>
   <div class="row"><div class="av" style="width:52px;height:52px;font-size:30px">${esc(W.emoji)}</div><input data-i="wRegName" placeholder="Tu nombre o apodo" maxlength="20" value="${esc(W.name)}"></div>
   <div class="lbl">Elige tu avatar</div>
   <div class="emo">${EMOJIS.slice(0,16).map(e=>`<button class="${e===W.emoji?'on':''}" data-a="wRegEmoji" data-v="${e}">${e}</button>`).join('')}</div>
   <div class="lbl">Tu nivel aproximado</div>
   <div class="lv5">${LEVELS.slice(1).map(L=>`<button class="${W.rating===L.n?'on':''}" style="--c:${L.c}" data-a="wRegRate" data-v="${L.n}"><span>${L.icon}</span><div><b>Nivel ${L.n} · ${L.name}</b><small>${L.desc}</small></div></button>`).join('')}</div>
   <div class="lbl">Crea un PIN secreto (4 números)</div>
   <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" data-i="wRegPin" placeholder="Ej: 1234" value="${esc(W.pin)}" style="text-align:center;font-size:20px;letter-spacing:0.3em;font-weight:800">
   <button class="btn pri blk" style="margin-top:14px" data-a="wRegSave">Crear perfil y entrar</button>
  </div>`;
 } else {
  const sorted=S.players.slice().sort((a,b)=>a.name.localeCompare(b.name,'es'));
  body=`<div class="w-card">
   <h3 style="margin-bottom:4px">¿Quién eres?</h3>
   <div class="mu sm">Toca tu perfil para entrar (se quedará guardado en este móvil).</div>
   ${sorted.length?`<div class="user-grid" style="margin-top:12px">${sorted.map(p=>`<button class="user-card ${meId===p.id?'on':''}" data-a="wSelect" data-id="${p.id}">
    <span style="font-size:26px">${esc(p.emoji)}</span>
    <div style="min-width:0;flex:1"><b style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)} ${p.pin?'🔒':''}</b><span class="mu sm">${S.bank[p.id]||0} ⛓️</span></div>
   </button>`).join('')}</div>`:`<div class="bal nu" style="margin:14px 0">${firebaseReady?'Aún no hay jugadores registrados. ¡Sé el primero en crear tu perfil!':'Conectando con la nube...'}</div>`}
   <div class="hr"></div>
   <button class="btn pri blk" data-a="wOpenReg">${ic('plus')} Soy nuevo · Crear mi perfil</button>
   <button class="btn blk" style="margin-top:8px" data-a="wGuest">Entrar solo a mirar (Modo espectador)</button>
   ${isAdmin?`<button class="btn red blk" style="margin-top:8px" data-a="wAdminOff">Salir de Modo Admin</button>`:`<button class="btn gold blk" style="margin-top:8px" data-a="wOpenAdmin">👑 Acceso Administrador</button>`}
   ${(curMe||isAdmin)?`<button class="btn blk" style="margin-top:8px" data-a="wCancel">Seguir dentro</button>`:''}
  </div>`;
 }
 el.className='on';
 el.innerHTML=`<div class="w-wrap">
  <div class="w-hero">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55-.47.98-.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
   <h1>COPA RURAL</h1>
   <p>Torneos, golf y apuestas del grupo</p>
  </div>
  ${body}
 </div>`;
}

/* ===== Estadísticas, Cuotas Realistas y Recompensas ===== */
function playerStats(){
 const st={},g=id=>st[id]||(st[id]={pj:0,w:0,tw:0,vs:{}});
 S.tournaments.forEach(t=>{
  const mem={};t.teams.forEach(x=>{mem[x.id]=(x.pl||[]).map(p=>p.id);});
  if(t.mode==='strokes'){
   if(t.status==='done'){
    const lb=golfLeaderboard(t);
    lb.forEach((row,idx)=>{
     (mem[row.id]||[]).forEach(pid=>{
      g(pid).pj++;
      if(idx===0)g(pid).w++;
      lb.slice(idx+1).forEach(oppRow=>{
       (mem[oppRow.id]||[]).forEach(opid=>{if(opid!==pid)g(pid).vs[opid]=(g(pid).vs[opid]||0)+1;});
      });
     });
    });
   }
  }else{
   t.matches.filter(m=>m.done).forEach(m=>{
    const w=winnerOf(m);
    [m.a,m.b].forEach(id=>{
     const opp=id===m.a?m.b:m.a;
     (mem[id]||[]).forEach(pid=>{
      g(pid).pj++;
      if(w===id){
       g(pid).w++;
       (mem[opp]||[]).forEach(opid=>{if(opid!==pid)g(pid).vs[opid]=(g(pid).vs[opid]||0)+1;});
      }
     });
    });
   });
  }
  if(t.status==='done'&&t.champion)(mem[t.champion]||[]).forEach(pid=>g(pid).tw++);
 });
 return st;
}
function teamStrength(team,ps){
 const pls=(team&&team.pl)||[];
 if(!pls.length)return 2.5;
 const scores=pls.map(pl=>{
  const p=P(pl.id);
  const rating=p?p.rating:(pl.rating||3);
  const s=ps[pl.id]||{pj:0,w:0,tw:0};
  const winRate=s.pj>0?(s.w/s.pj):0.5;
  const histScore=1+winRate*3.2+Math.min(0.8,s.tw*0.2);
  return rating*0.7+histScore*0.3;
 });
 return scores.reduce((a,b)=>a+b,0)/scores.length;
}
function odds(t,m){
 const ps=playerStats();
 const sA=teamStrength(tm(t,m.a),ps);
 const sB=teamStrength(tm(t,m.b),ps);
 const pA=Math.pow(sA,1.8)/(Math.pow(sA,1.8)+Math.pow(sB,1.8));
 const pB=1-pA;
 const toOdd=p=>{
  const raw=(1/Math.max(0.21,Math.min(0.80,p)))*0.95;
  return Math.round(Math.max(1.20,Math.min(4.50,raw))*100)/100;
 };
 return {a:toOdd(pA),b:toOdd(pB)};
}
function grantTeamChains(t,teamId,amount,reason){
 const team=tm(t,teamId);
 if(!team||!amount)return;
 ensureBank();
 (team.pl||[]).forEach(p=>{
  syncBankDelta(p.id,amount);
  S.rewardsLog=S.rewardsLog||[];
  S.rewardsLog.push({id:uid(),pid:p.id,amt:amount,reason,tname:t.name,ts:Date.now()});
 });
 if(S.rewardsLog.length>40)S.rewardsLog=S.rewardsLog.slice(-40);
}
function unsettle(b){
 if(b.st==='won')syncBankDelta(b.pid,-(b.win||0));
 else if(b.st==='void')syncBankDelta(b.pid,-(b.amt||0));
 b.st='open';b.win=0;
}
function settleBets(m){
 S.bets.filter(b=>b.mid===m.id&&b.st!=='open').forEach(unsettle);
 if(!m.done)return;const w=m.sa>m.sb?'a':m.sb>m.sa?'b':null;
 S.bets.filter(b=>b.mid===m.id&&b.st==='open').forEach(b=>{
  if(!w){b.st='void';syncBankDelta(b.pid,b.amt);}
  else if(b.side===w){b.st='won';b.win=Math.round(b.amt*b.odds);syncBankDelta(b.pid,b.win);}
  else{b.st='lost';b.win=0;}
 });
}
function dropBets(tid){
 S.bets.filter(b=>b.tid===tid).forEach(b=>{if(b.st==='open')syncBankDelta(b.pid,b.amt);});
 S.bets=S.bets.filter(b=>b.tid!==tid);
}