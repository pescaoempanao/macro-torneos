'use strict';

/* ===== Config y Constantes ===== */
const APP_VER='V56 · MULTI-DEPORTE Y LOGROS';
const KEY='coparural_v1',ME_KEY='coparural_me_id',FB_DOC='coparural/estado';
const EMOJIS=['⚽','🏀','🎾','🏓','⛳','🏆','🥇','🔥','⚡','🦁','🐺','🦅','🦈','🐂','🐉','🎯','🚀','👑','💎','🍻','🍔','🎉','😎','🥷'];
const SPORTS={
 futbol:{n:'Fútbol / Sala',min:1,max:11,def:5,racket:false,golf:false},
 padel:{n:'Pádel',min:2,max:2,def:2,racket:true,golf:false},
 tenis:{n:'Tenis',min:1,max:2,def:1,racket:true,golf:false},
 pingpong:{n:'Ping-Pong',min:1,max:2,def:1,racket:true,golf:false},
 golf:{n:'Golf',min:1,max:4,def:1,racket:false,golf:true},
 baloncesto:{n:'Baloncesto',min:1,max:5,def:3,racket:false,golf:false},
 otro:{n:'Otro deporte',min:1,max:11,def:2,racket:false,golf:false}
};
const MODES={
 league:{n:'Liga',d:'Todos contra todos'},
 groups:{n:'Grupos + KO',d:'Fase de grupos y eliminatorias'},
 ko:{n:'Eliminatoria',d:'Quien pierde se va a casa'},
 strokes:{n:'Recorrido por golpes',d:'Quien haga menos golpes en los hoyos gana'}
};
const RACKET_FORMATS={
 bo3:{n:'Al mejor de 3 sets',maxSets:3,toWin:2},
 bo5:{n:'Al mejor de 5 sets',maxSets:5,toWin:3},
 one:{n:'1 set único',maxSets:1,toWin:1}
};
const GOLF_HOLES_OPTS=[3,6,9,18];
const T_ADJ=['Galácticos','Titánicos','Legendarios','Invencibles','Salvajes','Fiesteros','Bravos','Míticos','Eléctricos','Locos','Supremos','Imparables'];
const T_NOUN=['Lobos','Leones','Rayos','Dragones','Tigres','Águilas','Tiburones','Toros','Fénix','Vikingos','Piratas','Cerveceros'];
const NICKNAME_COST=40;
const PERKS=[
 {id:'nickname',name:'Apodo Dorado',cost:NICKNAME_COST,icon:'🏷️',desc:'Personaliza tu mote épico (o ponte gratis el título de un logro desbloqueado).'},
 {id:'shield',name:'Escudo Anti-Derrota',cost:45,icon:'🛡️',desc:'Evita perder cadenitas o racha en tu próximo partido perdido.'},
 {id:'double',name:'Multiplicador x2',cost:60,icon:'⚡',desc:'Duplica las cadenitas que ganes en tu siguiente victoria.'},
 {id:'swap',name:'Cambio Táctico',cost:80,icon:'🔄',desc:'Permite intercambiar un jugador entre dos equipos antes de jugar.'},
 {id:'wildcard',name:'Comodín de Ronda',cost:100,icon:'👑',desc:'Invita a una ronda o elige el próximo deporte del finde.'}
];
const ICONS={
 home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 plus:'<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
 dice:'<rect width="12" height="12" x="2" y="10" rx="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
 award:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 unlock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
 cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'
};

/* ===== Utilidades ===== */
const $=id=>document.getElementById(id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,sz=20)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||''}</svg>`;
const pl=(n,s,p)=>n+' '+(n===1?s:p);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=0|Math.random()*(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const fecha=ts=>new Date(ts).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const isRacket=sport=>!!(SPORTS[sport]&&SPORTS[sport].racket);
const isGolf=sport=>!!(SPORTS[sport]&&SPORTS[sport].golf);
const racketFmt=t=>RACKET_FORMATS[t.racketFormat]||RACKET_FORMATS.bo3;

function autoTeamName(used){
 for(let i=0;i<60;i++){
  const nm=T_NOUN[0|Math.random()*T_NOUN.length]+' '+T_ADJ[0|Math.random()*T_ADJ.length];
  if(!used.has(nm)){used.add(nm);return nm;}
 }
 return 'Equipo '+(used.size+1);
}

/* ===== Estado y Persistencia ===== */
const DEF={adminPin:'1234',players:[],tournaments:[],weekendReports:[],bank:{},bets:[],perksLog:[],rewardsLog:[],pairs:{}};
function load(){try{const r=JSON.parse(localStorage.getItem(KEY));if(r)return Object.assign({},DEF,r);}catch(e){}return JSON.parse(JSON.stringify(DEF));}
let S=load(),tab='home',tid=null,isAdmin=false,M={t:null},W=null,toastT;
let meId=localStorage.getItem(ME_KEY)||null;
let fbDb=null,fbReady=false,fbStatus='local';

function setMe(id){
 meId=id||null;
 if(meId)localStorage.setItem(ME_KEY,meId);
 else localStorage.removeItem(ME_KEY);
}
function me(){
 if(!meId)return null;
 const p=P(meId);
 if(!p){setMe(null);return null;}
 return p;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}syncAllShared();}
function toast(msg,err){const el=$('toast');el.textContent=msg;el.className='toast show'+(err?' err':'');clearTimeout(toastT);toastT=setTimeout(()=>el.className='toast',2400);}

const P=id=>S.players.find(p=>p.id===id);
const tById=id=>S.tournaments.find(t=>t.id===id);
const tm=(t,id)=>t.teams.find(x=>x.id===id);
const tn=(t,id)=>id?(tm(t,id)?.name||'?'):'Por definir';
const live=()=>S.tournaments.filter(t=>t.status==='live');
const done=()=>S.tournaments.filter(t=>t.status==='done');
const showR=t=>t.useRating!==false;
function teamNamesOf(team){
 if(!team||!team.pl||!team.pl.length)return '';
 return team.pl.map(p=>p.name).join(' · ');
}
function emojiNamesOf(team){
 if(!team||!team.pl||!team.pl.length)return '';
 return team.pl.map(p=>p.emoji+' '+p.name).join(', ');
}

function getPlayerNickname(pOrId){
 const p=typeof pOrId==='string'?P(pOrId):pOrId;
 if(!p)return '';
 const custom=(p.nickname||'').trim();
 if(custom)return custom;
 const title=(p.title||'').trim();
 return title;
}
function nickBadge(pOrId,compact){
 const n=getPlayerNickname(pOrId);
 if(!n)return '';
 return `<span class="nick-badge ${compact?'sm':''}" title="${esc(n)}">«${esc(n)}»</span>`;
}
function streakBadge(pid){
 const st=playerCurrentWinStreak(pid);
 if(st<2)return '';
 return `<span class="streak-badge" title="Racha de ${st} victorias seguidas">🔥${st}</span>`;
}

/* ===== Firebase Sincronización ===== */
function syncAllShared(){
 if(!fbReady||!fbDb)return;
 try{
  const shared={adminPin:S.adminPin,players:S.players,tournaments:S.tournaments,weekendReports:S.weekendReports,bank:S.bank,bets:S.bets,perksLog:S.perksLog,rewardsLog:S.rewardsLog,pairs:S.pairs,updatedAt:Date.now()};
  fbDb.doc(FB_DOC).set(JSON.parse(JSON.stringify(shared)),{merge:true}).catch(()=>{});
 }catch(e){}
}
function updateSyncBadge(){
 const el=$('sync-pill');if(!el)return;
 if(fbStatus==='online'){el.textContent='● Online';el.className='sync-pill on';}
 else if(fbStatus==='connecting'){el.textContent='● Conectando…';el.className='sync-pill';}
 else{el.textContent='● Local';el.className='sync-pill';}
}
function initFirebase(){
 const cfg=window.FIREBASE_CONFIG;
 if(!cfg||!cfg.apiKey||cfg.apiKey==='PEGA_AQUI_TU_API_KEY'||typeof firebase==='undefined'){fbStatus='local';updateSyncBadge();return;}
 fbStatus='connecting';updateSyncBadge();
 try{
  if(!firebase.apps.length)firebase.initializeApp(cfg);
  fbDb=firebase.firestore();
  fbDb.doc(FB_DOC).onSnapshot(snap=>{
   fbReady=true;fbStatus='online';updateSyncBadge();
   if(!snap.exists){syncAllShared();return;}
   const d=snap.data()||{};
   const m=Object.assign({},DEF,S,d);
   m.players=Array.isArray(d.players)?d.players:S.players;
   m.tournaments=Array.isArray(d.tournaments)?d.tournaments:S.tournaments;
   m.weekendReports=Array.isArray(d.weekendReports)?d.weekendReports:(S.weekendReports||[]);
   m.bank=d.bank&&typeof d.bank==='object'?d.bank:S.bank;
   m.bets=Array.isArray(d.bets)?d.bets:S.bets;
   m.perksLog=Array.isArray(d.perksLog)?d.perksLog:S.perksLog;
   m.rewardsLog=Array.isArray(d.rewardsLog)?d.rewardsLog:S.rewardsLog;
   m.pairs=d.pairs&&typeof d.pairs==='object'?d.pairs:S.pairs;
   S.adminPin=m.adminPin;S.players=m.players;S.tournaments=m.tournaments;S.weekendReports=m.weekendReports;S.bank=m.bank;S.bets=m.bets;S.perksLog=m.perksLog;S.rewardsLog=m.rewardsLog;S.pairs=m.pairs;
   try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
   if(M.t==='bet'||M.t==='gift'||M.t==='golfBet'||M.t==='nickname')return;
   render();
  },()=>{fbStatus='local';updateSyncBadge();});
 }catch(e){fbStatus='local';updateSyncBadge();}
}

/* ===== Estadísticas y Banco ===== */
function ensureBank(){S.players.forEach(p=>{if(S.bank[p.id]==null)S.bank[p.id]=100;});}
function addRewardLog(pid,amt,reason,tname){
 if(!S.rewardsLog)S.rewardsLog=[];
 S.rewardsLog.push({id:uid(),pid,amt,reason,tname:tname||'',ts:Date.now()});
 if(S.rewardsLog.length>80)S.rewardsLog=S.rewardsLog.slice(-80);
}
function playerStats(){
 const s={};S.players.forEach(p=>{s[p.id]={pj:0,w:0,l:0,d:0,t:0,by:{}};});
 S.tournaments.forEach(t=>{
  if(t.mode==='strokes')return;
  const seen=new Set();
  t.matches.filter(m=>m.done).forEach(m=>{
   const A=tm(t,m.a),B=tm(t,m.b);if(!A||!B)return;
   const r=m.sa>m.sb?1:m.sb>m.sa?2:0;
   [[A,r===1,r===2],[B,r===2,r===1]].forEach(([T,win,los])=>(T.pl||[]).forEach(p=>{
    const x=s[p.id];if(!x)return;x.pj++;seen.add(p.id);
    const sp=x.by[t.sport]||(x.by[t.sport]={pj:0,w:0,l:0,d:0});sp.pj++;
    if(win){x.w++;sp.w++;}else if(los){x.l++;sp.l++;}else{x.d++;sp.d++;}
   }));
  });
  seen.forEach(id=>{if(s[id])s[id].t++;});
 });
 return s;
}
function playerCurrentWinStreak(pid){
 const allMatches=[];
 S.tournaments.forEach(t=>{
  if(t.mode==='strokes')return;
  t.matches.filter(m=>m.done).forEach(m=>{
   const A=tm(t,m.a),B=tm(t,m.b);
   if(!A||!B)return;
   const inA=(A.pl||[]).some(p=>p.id===pid);
   const inB=(B.pl||[]).some(p=>p.id===pid);
   if(!inA&&!inB)return;
   allMatches.push({ts:m.ts||t.finishedAt||t.createdAt||0,win:(inA&&m.sa>m.sb)||(inB&&m.sb>m.sa),draw:m.sa===m.sb});
  });
 });
 allMatches.sort((a,b)=>a.ts-b.ts);
 let streak=0;
 for(let i=allMatches.length-1;i>=0;i--){
  if(allMatches[i].win)streak++;
  else break;
 }
 return streak;
}
function odds(t,m){
 const A=tm(t,m.a),B=tm(t,m.b);
 if(!A||!B)return{a:2,b:2};
 if(!showR(t))return{a:1.95,b:1.95};
 const d=(A.avg-B.avg)*0.65,pa=1/(1+Math.exp(-d));
 return {a:+Math.min(5,Math.max(1.2,0.92/pa)).toFixed(2),b:+Math.min(5,Math.max(1.2,0.92/(1-pa))).toFixed(2)};
}
function golfOutrightOdds(t,teamId){
 const n=Math.max(2,t.teams.length);
 if(!showR(t))return +(Math.min(6,Math.max(1.4,n*0.85))).toFixed(2);
 const weights=t.teams.map(x=>({id:x.id,w:Math.exp((x.avg||3)*0.55)}));
 const sum=weights.reduce((s,x)=>s+x.w,0)||1;
 const meW=weights.find(x=>x.id===teamId)?.w||1;
 const prob=meW/sum;
 return +(Math.min(8,Math.max(1.25,0.9/prob))).toFixed(2);
}
function settleBets(t,m){
 ensureBank();
 const wSide=m.sa>m.sb?'a':m.sb>m.sa?'b':null;
 S.bets.filter(b=>b.st==='open'&&!b.isOutright&&b.mid===m.id).forEach(b=>{
  if(!wSide){S.bank[b.pid]+=b.amt;b.st='void';}
  else if(b.side===wSide){const win=Math.round(b.amt*b.odds);S.bank[b.pid]+=win;b.st='won';b.won=win;addRewardLog(b.pid,win,'Apuesta acertada',t.name);}
  else b.st='lost';
 });
}
function settleGolfOutrightBets(t,champTeamId){
 ensureBank();
 S.bets.filter(b=>b.st==='open'&&b.isOutright&&b.tid===t.id).forEach(b=>{
  if(b.targetTeamId===champTeamId){
   const win=Math.round(b.amt*b.odds);
   S.bank[b.pid]+=win;
   b.st='won';b.won=win;
   addRewardLog(b.pid,win,'Acierto ganador Golf',t.name);
  }else{
   b.st='lost';
  }
 });
}
function rewardMatchParticipants(t,m){
 ensureBank();
 const A=tm(t,m.a),B=tm(t,m.b);
 if(!A||!B)return;
 const isDraw=m.sa===m.sb;
 const wTeam=m.sa>m.sb?A:(m.sb>m.sa?B:null);
 const lTeam=m.sa>m.sb?B:(m.sb>m.sa?A:null);

 if(isDraw){
  [...(A.pl||[]),...(B.pl||[])].forEach(p=>{
   S.bank[p.id]=(S.bank[p.id]||0)+4;
   addRewardLog(p.id,4,'Empate en partido',t.name);
  });
  return;
 }

 let bountyBonus=0;
 let brokenStreak=0;
 if(lTeam){
  (lTeam.pl||[]).forEach(p=>{
   const prev=playerCurrentWinStreak(p.id);
   if(prev>brokenStreak)brokenStreak=prev;
  });
  if(brokenStreak>=2){
   bountyBonus=Math.min(25,brokenStreak*5);
  }
 }

 if(wTeam){
  (wTeam.pl||[]).forEach(p=>{
   const mult=(p.activeDouble)?2:1;
   if(p.activeDouble){const rp=P(p.id);if(rp)delete rp.activeDouble;delete p.activeDouble;}
   const winPay=10*mult;
   S.bank[p.id]=(S.bank[p.id]||0)+winPay;
   addRewardLog(p.id,winPay,mult>1?'Victoria (Multiplicador x2)':'Victoria en partido',t.name);
   if(bountyBonus>0){
    S.bank[p.id]=(S.bank[p.id]||0)+bountyBonus;
    addRewardLog(p.id,bountyBonus,`Cazarrecompensas (cortó racha 🔥${brokenStreak})`,t.name);
   }
  });
 }
 if(lTeam){
  (lTeam.pl||[]).forEach(p=>{
   S.bank[p.id]=(S.bank[p.id]||0)+2;
   addRewardLog(p.id,2,'Participación en partido',t.name);
  });
 }
}
function rewardTournamentCompletion(t){
 ensureBank();
 const allP=new Set();
 t.teams.forEach(x=>(x.pl||[]).forEach(p=>allP.add(p.id)));
 allP.forEach(pid=>{
  S.bank[pid]=(S.bank[pid]||0)+10;
  addRewardLog(pid,10,'Torneo completado',t.name);
 });
 const ch=tm(t,t.champion);
 if(ch)(ch.pl||[]).forEach(p=>{
  S.bank[p.id]=(S.bank[p.id]||0)+20;
  addRewardLog(p.id,20,'¡Campeón del torneo!',t.name);
 });
}