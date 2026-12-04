'use strict';

/* ===== Render Principal y Modales ===== */
const NAV=[['players','users','Jugadores'],['torneo','trophy','Torneos'],['historial','award','Historial'],['apuestas','dice','Apuestas'],['extras','sliders','Extras']];
const MAP={players:vPlayers,torneo:vTorneo,historial:vHist,apuestas:vApuestas,extras:vExtras};

function render(){
 if(S.ui.tab==='salseo')S.ui.tab='apuestas';
 renderWelcome();
 const app=$('#app'),sy=app.scrollTop,br=$('#bracket'),bx=br?br.scrollLeft:0;
 app.innerHTML=MAP[S.ui.tab]();
 app.scrollTop=sy;const nb=$('#bracket');if(nb){nb.style.scrollBehavior='auto';nb.scrollLeft=bx;nb.style.scrollBehavior='';}
 $('#nav').innerHTML=NAV.map(n=>`<button class="${S.ui.tab===n[0]?'on':''}" data-a="tab" data-id="${n[0]}">${ic(n[1],23)}${n[2]}</button>`).join('');
 const curMe=me(),ub=$('#user-btn');

 if(isAdmin && curMe){
  ensureBank();
  const nk=getPlayerNickname(curMe);
  ub.className='user-pill admin';
  ub.textContent=`👑 ${curMe.name}${nk?' · '+nk:''} · ${S.bank[curMe.id]} ⛓️`;
 }else if(isAdmin){
  ub.className='user-pill admin';
  ub.textContent='👑 Admin';
 }else if(curMe){
  ensureBank();
  const nk=getPlayerNickname(curMe);
  ub.className='user-pill';
  ub.textContent=`${curMe.emoji} ${curMe.name}${nk?' · '+nk:''} · ${S.bank[curMe.id]} ⛓️`;
 }else{
  ub.className='user-pill guest';
  ub.textContent='¿Quién eres?';
 }
 if(M)renderModal();
}

function renderModal(){
 const m=$('#modal');if(!M){m.className='';m.innerHTML='';return;}
 let h='';
 if(M.type==='player')h=playerModal();
 else if(M.type==='viewPlayer')h=viewPlayerModal();
 else if(M.type==='selfEdit')h=selfEditModal();
 else if(M.type==='nickname')h=nicknameModal();
 else if(M.type==='gift')h=giftModal();
 else if(M.type==='golfCard')h=golfCardModal();
 else if(M.type==='golfBet')h=golfBetModal();
 else if(M.type==='racketScore')h=racketScoreModal();
 else if(M.type==='score')h=scoreModal();
 else if(M.type==='bet')h=betModal();
 else if(M.type==='hist')h=histModal();
 else if(M.type==='champ')h=champHTML(tById(M.tid));
 const keep=m.querySelector('.sheet'),st=keep?keep.scrollTop:0;
 m.className='on'+(M.type==='champ'?' center':'');m.innerHTML=M.type==='champ'?`<div style="width:100%;max-height:100%;overflow-y:auto;padding:14px 0">${h}</div>`:`<div class="sheet">${h}</div>`;
 const sh=m.querySelector('.sheet');if(sh)sh.scrollTop=st;
}
function openModal(o){M=o;renderModal();}
function closeModal(){M=null;renderModal();}
function openChamp(id){M={type:'champ',tid:id};renderModal();}

/* ===== Acciones Globales ===== */
const A={
 tab(d){S.ui.tab=d.id;saveLocal();render();$('#app').scrollTop=0;},
 closeM(){closeModal();},
 achTier(d){S.ui.achTier=d.v;saveLocal();render();},
 closeWeekend(){closeWeekend();},

 openWelcome(){closeModal();W={mode:'list',pinTarget:null,pinVal:'',name:'',emoji:EMOJIS[ri(EMOJIS.length)],rating:3,pin:''};forceWelcome=true;renderWelcome();},
 openAdmin(){closeModal();W={mode:'adminPin',pinTarget:null,pinVal:'',name:'',emoji:'👑',rating:3,pin:''};forceWelcome=true;renderWelcome();},
 wOpenAdmin(){W.mode='adminPin';W.pinVal='';renderWelcome();},
 async wAdminConfirm(){
  const code=(W.pinVal||'').replace(/\D/g,'');
  if(code.length!==4){toast('La clave de Admin debe tener 4 números');return;}
  if(S.adminPin){
   const ok=await verifyPin(S.adminPin,code);
   if(!ok){toast('🔒 Clave de Administrador incorrecta');W.pinVal='';renderWelcome();return;}
   if(!S.adminPin.startsWith('h:')){
    S.adminPin=await hashPin(code);
    syncPaths([['adminPin',S.adminPin]]);
   }
  }else{
   S.adminPin=await hashPin(code);
   syncPaths([['adminPin',S.adminPin]]);
  }
  setAdmin(true);W.mode='list';render();toast('👑 Modo Administrador activado');
 },
 wAdminOff(){setAdmin(false);forceWelcome=false;render();toast('Has salido del Modo Admin');},
 exitAdmin(){setAdmin(false);forceWelcome=false;render();toast('Has salido del Modo Admin');},
 wSelect(d){W.mode='pin';W.pinTarget=d.id;W.pinVal='';renderWelcome();},
 wBack(){W.mode='list';W.pinTarget=null;W.pinVal='';renderWelcome();},
 async wPinConfirm(){
  const tp=P(W.pinTarget);if(!tp)return;
  const code=(W.pinVal||'').replace(/\D/g,'');
  if(code.length!==4){toast('El PIN debe tener 4 números');return;}
  if(tp.pin){
   const ok=await verifyPin(tp.pin,code);
   if(!ok){toast('🔒 PIN incorrecto');W.pinVal='';renderWelcome();return;}
   if(!tp.pin.startsWith('h:')){
    tp.pin=await hashPin(code);
    syncPlayer(tp);
   }
  }else{
   tp.pin=await hashPin(code);
   syncPlayer(tp);
  }
  setMe(tp.id);W.mode='list';render();toast('¡Hola, '+tp.name+'!');
 },
 wOpenReg(){W={mode:'register',pinTarget:null,pinVal:'',name:'',emoji:EMOJIS[ri(EMOJIS.length)],rating:3,pin:''};renderWelcome();},
 wRegEmoji(d){W.emoji=d.v;renderWelcome();},
 wRegRate(d){W.rating=+d.v;renderWelcome();},
 async wRegSave(){
  const name=(W.name||'').trim();
  const pinClean=(W.pin||'').replace(/\D/g,'');
  if(!name){toast('Escribe tu nombre o apodo');return;}
  if(pinClean.length!==4){toast('Crea un PIN de 4 números');return;}
  const id=uid();
  const hashed=await hashPin(pinClean);
  const newPlayer={id,name,emoji:W.emoji,rating:W.rating,pin:hashed,on:true};
  S.players.push(newPlayer);
  S.draft.teams=null;ensureBank();
  syncPaths([['players/'+(S.players.length-1),newPlayer],['bank/'+id,S.bank[id]]]);
  setMe(id);W.mode='list';render();toast('¡Bienvenido, '+name+'!');
 },
 wGuest(){setMe(null);setAdmin(false);guestMode=true;localStorage.setItem(LS_GUEST,'1');forceWelcome=false;render();},
 wCancel(){forceWelcome=false;render();},

 viewP(d){openModal({type:'viewPlayer',id:d.id});},
 editSelfAvatar(){openModal({type:'selfEdit',sub:'avatar'});},
 selfSetEmoji(d){const p=me();if(p){p.emoji=d.v;syncPlayer(p);render();}},
 editSelfRating(){openModal({type:'selfEdit',sub:'rating'});},
 selfSetRating(d){const p=me();if(p){p.rating=+d.v;S.draft.teams=null;syncPlayer(p);render();toast('Nivel actualizado: '+LEVELS[p.rating].name);}},
 editSelfPin(){openModal({type:'selfEdit',sub:'pin',val:''});},
 async selfSavePin(){
  const p=me();if(!p)return;
  const code=(M.val||'').replace(/\D/g,'');
  if(code.length!==4){toast('El PIN debe tener 4 números');return;}
  p.pin=await hashPin(code);syncPlayer(p);closeModal();render();toast('PIN actualizado');
 },
 nickOpen(){
  const p=me();if(!p){toast('Identifícate primero');return;}
  openModal({type:'nickname',val:getPlayerNickname(p)});
 },
 nickPickAch(d){
  const p=me();if(!p)return;
  const title=(d.v||'').trim();
  if(!title)return;
  p.nickname=title;
  syncPlayer(p);closeModal();render();
  toast(`🏷️ Apodo equipado: ${title}`);
 },
 nickBuySave(){
  const p=me();if(!p)return;
  ensureBank();
  const nick=(M.val||'').trim();
  if(!nick){toast('Escribe tu nuevo apodo');return;}
  if((S.bank[p.id]||0)<NICKNAME_COST){toast(`Necesitas ${NICKNAME_COST} ⛓️`);return;}
  syncBankDelta(p.id,-NICKNAME_COST);
  p.nickname=nick;
  const log={id:uid(),pid:p.id,perkId:'nickname',name:`Apodo Dorado: ${nick}`,cost:NICKNAME_COST,ts:Date.now()};
  S.perksLog.push(log);
  syncPaths([['players/'+S.players.findIndex(x=>x.id===p.id),p],['perksLog/'+(S.perksLog.length-1),log]]);
  play('moneda');closeModal();render();
  toast(`🏷️ ¡Nuevo apodo dorado: ${nick}!`);
 },
 pClearNick(){
  if(!isAdmin||!M.d.id)return;
  const p=P(M.d.id);
  if(p){p.nickname=null;M.d.nickname=null;syncPlayer(p);renderModal();toast('Apodo eliminado');}
 },

 newP(){openModal({type:'player',d:{id:null,name:'',pin:'',hasPin:false,emoji:EMOJIS[ri(EMOJIS.length)],rating:3}});},
 editP(d){if(!isAdmin){openModal({type:'viewPlayer',id:d.id});return;}const p=P(d.id);if(p)openModal({type:'player',d:{id:p.id,name:p.name,pin:'',hasPin:!!p.pin,emoji:p.emoji,rating:p.rating,nickname:getPlayerNickname(p)}});},
 pClearPin(){if(!isAdmin||!M.d.id)return;const p=P(M.d.id);if(p){p.pin=null;M.d.hasPin=false;syncPlayer(p);renderModal();toast('PIN eliminado');}},
 pAddChain(d){if(!isAdmin||!M.d.id)return;ensureBank();syncBankDelta(M.d.id,+d.v);renderModal();toast('+'+d.v+' ⛓️ añadidos');},
 pEmoji(d){M.d.emoji=d.v;renderModal();},
 pRate(d){M.d.rating=+d.v;renderModal();},
 async pSave(){
  const d=M.d,name=(d.name||'').trim();if(!name){toast('Ponle nombre al jugador');return;}
  const pinClean=(d.pin||'').replace(/\D/g,'');
  if(pinClean&&pinClean.length!==4){toast('El PIN debe tener 4 números o dejarse vacío');return;}
  const hashed=pinClean?await hashPin(pinClean):null;
  if(d.id){
   if(!isAdmin)return;
   const p=P(d.id);p.name=name;p.emoji=d.emoji;p.rating=d.rating;
   if(hashed)p.pin=hashed;
   syncPlayer(p);
  }else{
   const id=uid();
   const np={id,name,emoji:d.emoji,rating:d.rating,pin:hashed,on:true};
   S.players.push(np);
   ensureBank();
   syncPaths([['players/'+(S.players.length-1),np],['bank/'+id,S.bank[id]]]);
  }
  S.draft.teams=null;closeModal();render();
 },
 pDel(){
  if(!isAdmin)return;
  const p=P(M.d.id);
  if(!p||!confirm('¿Eliminar a '+p.name+'? Su historial se mantiene en los torneos pasados.'))return;
  if(meId===p.id)setMe(null);
  S.players=S.players.filter(x=>x.id!==p.id);
  S.draft.teams=null;
  syncPaths([['players',S.players]]);
  closeModal();render();
 },
 cycleR(d){
  if(!isAdmin && meId!==d.id){toast('🔒 Solo puedes cambiar tu propio nivel o en Modo Admin');return;}
  const p=P(d.id);if(!p)return;
  p.rating=p.rating%5+1;S.draft.teams=null;syncPlayer(p);render();toast(p.name+': '+LEVELS[p.rating].name);
 },
 allOn(){S.players.forEach(p=>p.on=true);S.draft.teams=null;syncPaths([['players',S.players]]);render();},
 allOff(){S.players.forEach(p=>p.on=false);S.draft.teams=null;syncPaths([['players',S.players]]);render();},
 demo(){
  if(!isAdmin)return;
  [['Álvaro','😎',5],['Marta','🔥',4],['Dani','💪',3],['Lucía','🦅',3],['Pablo','🚶',2],['Sara','🦊',2],['Nacho','🐢',1],['Carla','🦁',3]].forEach(a=>S.players.push({id:uid(),name:a[0],emoji:a[1],rating:a[2],pin:null,on:true}));
  ensureBank();syncPaths([['players',S.players],['bank',S.bank]]);render();
 },

 golfOpenCard(d){openModal({type:'golfCard',tid:d.id});},
 golfStroke(d){
  const t=cur();if(!t)return;
  if(t.status==='done'){toast('Recorrido cerrado. Pulsa «Reabrir» para corregir.');return;}
  const hIdx=+d.h,delta=+d.d;
  const arr=getHoleScores(t,d.tid);
  const curVal=arr[hIdx]||0;
  const nextVal=Math.max(0,Math.min(25,curVal+delta));
  setHoleScore(t,d.tid,hIdx,nextVal);
  const tIdx=S.tournaments.findIndex(x=>x.id===t.id);
  syncPaths([['tournaments/'+tIdx+'/scores/'+d.tid,t.scores[d.tid]]]);
  renderModal();render();
 },
 golfFinish(){
  const t=cur();if(!t||t.mode!=='strokes')return;
  const lb=golfLeaderboard(t);
  if(!lb.length||lb[0].played===0){toast('Apunta al menos un hoyo antes de finalizar');return;}
  const incomplete=lb.filter(r=>!r.complete);
  const warn=incomplete.length?`\n⚠️ Ojo: ${incomplete.length} tarjeta(s) aún no tienen los ${t.holes||9} hoyos completos.`:'';
  if(!confirm(`¿Cerrar recorrido?${warn}\nGanador actual: ${lb[0].name} (${lb[0].total} golpes)`))return;
  finish(t,lb[0].id);
 },
 golfBetOpen(d){
  if(!S.players.length){toast('Añade jugadores primero');return;}
  const curMe=me();
  if(curMe && S.bets.some(b=>b.isOutright && b.tid===d.tid && b.pid===curMe.id)){
   toast('Ya has apostado en este recorrido');return;
  }
  openModal({type:'golfBet',tid:d.tid,targetTeamId:null,amt:10});
 },
 golfBetTarget(d){M.targetTeamId=d.id;renderModal();},
 golfBetOk(){
  const curMe=me();if(!curMe)return;
  const t=tById(M.tid);if(!t||!M.targetTeamId)return;
  if(S.bets.some(b=>b.isOutright && b.tid===t.id && b.pid===curMe.id)){
   toast('Ya has apostado en este recorrido');closeModal();return;
  }
  const mult=golfOutrightOdds(t,M.targetTeamId);
  const amt=Math.floor(Number(M.amt)||0);
  if(amt<=0||(S.bank[curMe.id]||0)<amt)return;
  syncBankDelta(curMe.id,-amt);
  const bet={id:uid(),isOutright:true,tid:t.id,targetTeamId:M.targetTeamId,pid:curMe.id,amt,odds:mult,st:'open',win:0};
  S.bets.push(bet);
  syncPaths([['bets/'+(S.bets.length-1),bet]]);
  closeModal();render();toast('Apuesta hecha ('+amt+' ⛓️)');
 },

 buyPerk(d){
  const curMe=me();if(!curMe)return;
  if(d.id==='nickname'){A.nickOpen();return;}
  const pk=PERKS.find(x=>x.id===d.id);if(!pk)return;
  ensureBank();
  if((S.bank[curMe.id]||0)<pk.cost){toast('No tienes suficientes cadenitas');return;}
  if(!confirm(`¿Canjear «${pk.name}» por ${pk.cost} ⛓️?`))return;
  syncBankDelta(curMe.id,-pk.cost);
  const log={id:uid(),pid:curMe.id,perkId:pk.id,name:pk.name,cost:pk.cost,ts:Date.now()};
  S.perksLog.push(log);
  syncPaths([['perksLog/'+(S.perksLog.length-1),log]]);
  play('moneda');render();toast(`⚡ ¡Ventaja activada: ${pk.name}!`);
 },
 giftOpen(d){
  const curMe=me();if(!curMe){toast('Identifícate primero');return;}
  const others=S.players.filter(p=>p.id!==curMe.id);
  const defaultTo=(d&&d.id&&d.id!==curMe.id)?d.id:(others[0]?others[0].id:null);
  openModal({type:'gift',toId:defaultTo,amt:10});
 },
 giftTo(d){M.toId=d.id;renderModal();},
 giftAmt(d){M.amt=+d.v;renderModal();},
 giftOk(){
  const curMe=me();if(!curMe||!M.toId)return;
  const dest=P(M.toId);if(!dest)return;
  ensureBank();
  const amt=Math.floor(Number(M.amt)||0);
  if(amt<=0||(S.bank[curMe.id]||0)<amt)return;
  syncBankDelta(curMe.id,-amt);
  syncBankDelta(dest.id,amt);
  play('moneda');closeModal();render();
  toast(`⛓️ Enviadas ${amt} ⛓️ a ${dest.name}`);
 },

 dSport(d){
  S.draft.sport=d.id;
  if(d.id==='golf'){S.draft.mode='strokes';S.draft.size=1;S.draft.custom=false;}
  else if(S.draft.mode==='strokes'){S.draft.mode='ko';S.draft.size=2;}
  if(isRacket(d.id))S.draft.racketFormat=d.id==='pingpong'?'ppBest5':'classic';
  S.draft.teams=null;saveLocal();render();
 },
 dSize(d){if(d.v==='c'){S.draft.custom=true;S.draft.size=Math.max(2,S.draft.size);}else{S.draft.custom=false;S.draft.size=+d.v;}S.draft.teams=null;saveLocal();render();},
 dStep(d){S.draft.size=Math.max(1,Math.min(11,S.draft.size+ +d.v));S.draft.teams=null;saveLocal();render();},
 dMode(d){S.draft.mode=d.id;S.draft.teams=null;saveLocal();render();},
 dRacketFmt(d){if(racketFormatsForSport(S.draft.sport).includes(d.id)){S.draft.racketFormat=d.id;S.draft.teams=null;saveLocal();render();}},
 dHoles(d){
  if(d.v==='c'){S.draft.customHoles=true;S.draft.holes=Math.max(1,S.draft.holes||9);}
  else{S.draft.customHoles=false;S.draft.holes=+d.v;}
  saveLocal();render();
 },
 dHoleStep(d){S.draft.holes=Math.max(1,Math.min(36,(S.draft.holes||9)+ +d.v));saveLocal();render();},
 dBal(d){S.draft.balance=d.id;S.draft.teams=null;saveLocal();render();},
 togA(d){const p=P(d.id);p.on=!p.on;S.draft.teams=null;syncPlayer(p);render();},
 gen(){if(genTeams()){play('moneda');saveLocal();render();}},
 remix(){if(genTeams()){play('moneda');saveLocal();render();toast('Equipos re-mezclados');}},
 reroll(d){const x=S.draft.teams.find(t=>t.id===d.id);x.name=epicName(S.draft.teams.map(t=>t.name));saveLocal();render();},
 renameAll(){const used=[];S.draft.teams.forEach(x=>{x.name=epicName(used);used.push(x.name);});saveLocal();render();},
 start(){startTournament();},
 newT(){S.ui.tab='torneo';S.ui.newT=true;S.draft.teams=null;S.draft.subs=[];saveLocal();render();$('#app').scrollTop=0;},
 backT(){S.ui.newT=false;S.ui.curId=null;saveLocal();render();},
 toList(){S.ui.curId=null;S.ui.newT=false;saveLocal();render();},
 open(d){S.ui.curId=d.id;S.ui.newT=false;S.ui.tab='torneo';S.ui.tview=null;if(M)closeModal();saveLocal();render();$('#app').scrollTop=0;},
 delT(d){if(!isAdmin)return;const t=tById(d.id);if(!t||!confirm('¿Eliminar «'+t.name+'»? No se puede deshacer.'))return;dropBets(t.id);S.tournaments=S.tournaments.filter(x=>x.id!==t.id);S.ui.curId=null;syncPaths([['tournaments',S.tournaments],['bets',S.bets]]);render();toast('Torneo eliminado');},
 tv(d){S.ui.tview=d.id;saveLocal();render();},
 match(d){const t=cur(),m=t.matches.find(x=>x.id===d.id);if(!m||!m.a||!m.b){toast('Aún no se conocen los dos equipos');return;}if(isRacket(t.sport)){if(m.done){toast('Este partido ya está finalizado');return;}openModal({type:'racketScore',id:m.id,tab:'live',rs:m.live?cloneRS(m.live):newRacketLive(),hist:[],coin:null});}else openModal({type:'score',id:m.id,sa:m.done?m.sa:0,sb:m.done?m.sb:0,coin:null});},
 sc(d){M['s'+d.s]=Math.max(0,Math.min(99,M['s'+d.s]+ +d.d));renderModal();},
 coinDraw(){const t=cur(),m=t.matches.find(x=>x.id===M.id);M.coin=tn(t,Math.random()<.5?m.a:m.b);play('moneda');renderModal();},
 rkTab(d){M.tab=d.id;if(d.id==='manual'&&!M.manSets)M.manSets=initManualSets(cur(),M.rs.sets);renderModal();},
 rkMan(d){const s=M.manSets[+d.idx];s[d.f]=Math.max(0,Math.min(30,(s[d.f]||0)+ +d.d));renderModal();},
 rkPt(d){if(!M||M.type!=='racketScore')return;const t=cur();racketAddPoint(t,M.rs,d.s);renderModal();},
 rkGm(d){if(!M||M.type!=='racketScore')return;const t=cur();racketAddGameDirect(t,M.rs,d.s);renderModal();},
 rkUndo(){if(!M||!M.hist.length)return;M.rs=cloneRS(M.hist.pop());renderModal();},
 rkReset(){if(!M||confirm('¿Reiniciar el marcador de este partido?'))return;M.rs=newRacketLive();M.hist=[];renderModal();},
 saveRacketLive,saveRacketScore,
 saveScore,clearScore,reopen,
 champ(d){M={type:'champ',tid:d.id};renderModal();},
 shareImg,shareWA,
 shot(){const m=$('#modal');m.classList.add('shot');toast('Haz la captura y toca para volver');setTimeout(()=>{const f=()=>{m.classList.remove('shot');document.removeEventListener('click',f,true);};document.addEventListener('click',f,true);},400);},
 hDetail(d){openModal({type:'hist',id:d.id});},
 hDel(d){if(!isAdmin)return;const t=tById(d.id);if(!t||!confirm('¿Borrar «'+t.name+'» del historial?'))return;dropBets(t.id);S.tournaments=S.tournaments.filter(x=>x.id!==t.id);if(S.ui.curId===t.id)S.ui.curId=null;syncPaths([['tournaments',S.tournaments],['bets',S.bets]]);closeModal();render();},
 betOpen(d){
  if(!S.players.length){toast('Añade jugadores primero');return;}
  const curMe=me();
  if(curMe && S.bets.some(b=>!b.isOutright && b.mid===d.id && b.pid===curMe.id)){
   toast('Ya has apostado en este partido');return;
  }
  openModal({type:'bet',tid:d.tid,mid:d.id,pid:curMe?curMe.id:null,side:null,amt:10});
 },
 betSide(d){M.side=d.v;renderModal();},betAmt(d){M.amt=+d.v;renderModal();},
 betOk(){
  const t=tById(M.tid),m=t.matches.find(x=>x.id===M.mid),o=odds(t,m),amt=Math.floor(Number(M.amt)||0);
  if(S.bets.some(b=>!b.isOutright && b.mid===m.id && b.pid===M.pid)){
   toast('Ya has apostado en este partido');closeModal();return;
  }
  if(amt<=0||(S.bank[M.pid]||0)<amt)return;
  syncBankDelta(M.pid,-amt);
  const bet={id:uid(),mid:m.id,tid:t.id,pid:M.pid,side:M.side,amt,odds:o[M.side],st:'open',win:0};
  S.bets.push(bet);
  syncPaths([['bets/'+(S.bets.length-1),bet]]);
  closeModal();render();toast('Apuesta hecha ('+amt+' ⛓️)');
 },
 bankReset(){if(!isAdmin)return;if(!confirm('¿Reiniciar el banco a 100 ⛓️ para todos?'))return;S.bank={};S.bets=[];S.perksLog=[];ensureBank();syncPaths([['bank',S.bank],['bets',S.bets],['perksLog',S.perksLog]]);render();},
 coin(){X.coin='spin';play('moneda');render();setTimeout(()=>{X.coin=Math.random()<.5?(X.a||'Cara'):(X.b||'Cruz');render();},900);},
 dice(){X.dice=1+ri(6);render();},
 pick(){const act=S.players.filter(p=>p.on);const p=act[ri(act.length)];X.pick=p.emoji+' '+p.name;render();},
 tmSet(d){TM.min=+d.v;TM.left=TM.min*60;TM.run=false;clearInterval(TM.iv);render();},
 tmToggle(){if(TM.run){TM.run=false;clearInterval(TM.iv);}else{if(TM.left<=0)TM.left=TM.min*60;TM.run=true;TM.end=Date.now()+TM.left*1000;TM.iv=setInterval(tmTick,250);ac();}render();},
 tmReset(){TM.run=false;clearInterval(TM.iv);TM.left=TM.min*60;render();},
 async export(){X.exp=await encode();const ok=await copyText(X.exp);render();toast(ok?'Código copiado ('+X.exp.length+' caracteres)':'Copia el código manualmente');},
 waExp(){if(X.exp)window.open('https://wa.me/?text='+encodeURIComponent(X.exp),'_blank');},
 async import(){if(!isAdmin)return;try{const o=await decode(X.imp);if(!confirm('Esto reemplazará TODOS los datos de este móvil y la nube. ¿Continuar?'))return;const d=def();S=Object.assign(d,o,{ui:Object.assign(d.ui,{tab:S.ui.tab}),settings:Object.assign(d.settings,o.settings||{}),draft:Object.assign(newDraft(),o.draft||{})});ensureBank();X.imp='';syncAllShared();render();toast('Datos importados');}catch(e){toast('Código no válido');}},
 newTrip(){if(!isAdmin)return;if(!confirm('¿Empezar un viaje nuevo? Se reinician las cadenitas a 100 y se cierran torneos abiertos, pero se conservan tus amigos y el Salón de la Fama.'))return;S.tournaments=S.tournaments.filter(t=>t.status==='done');S.bank={};S.bets=[];S.perksLog=[];S.pairs={};S.ui.curId=null;S.ui.newT=false;ensureBank();syncAllShared();render();toast('¡Listo para el nuevo viaje!');},
 wipe(){if(!isAdmin)return;if(!confirm('¿Borrar TODOS los datos (jugadores, historial…)?'))return;if(!confirm('Última oportunidad: esto no se puede deshacer.'))return;S=def();setMe(null);setAdmin(false);localStorage.removeItem(LS_GUEST);syncAllShared();X.exp='';render();toast('Datos borrados');}
};

/* ===== Eventos ===== */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const f=A[el.dataset.a];if(f){e.preventDefault();e.stopPropagation();f(el.dataset,e);}});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(!el)return;const c=el.dataset.c;
 if(c==='avail'){const p=P(el.dataset.id);p.on=el.checked;S.draft.teams=null;syncPlayer(p);render();}
 else if(c==='featuredAch'){
  const p=me();if(!p||!M||M.type!=='viewPlayer'||M.id!==p.id){el.checked=false;toast('Solo puedes editar tus propias insignias');return;}
  p.featuredAchievements=Array.isArray(p.featuredAchievements)?p.featuredAchievements:[];
  const key=el.dataset.id;
  if(el.checked){
   if(p.featuredAchievements.length>=3){el.checked=false;toast('Puedes destacar como máximo 3 logros');return;}
   if(!p.featuredAchievements.includes(key))p.featuredAchievements.push(key);
  }else p.featuredAchievements=p.featuredAchievements.filter(x=>x!==key);
  syncPlayer(p);renderModal();
 }
 else if(c==='setSound'){S.settings.sound=el.checked;saveLocal();if(el.checked)play('moneda');}
 else if(c==='setWake'){S.settings.wake=el.checked;saveLocal();wake(el.checked);}});
document.addEventListener('input',e=>{const el=e.target.closest('[data-i]');if(!el)return;const i=el.dataset.i,v=el.value;
 if(i==='wPinInput')W.pinVal=v;
 else if(i==='wRegName')W.name=v;
 else if(i==='wRegPin')W.pin=v;
 else if(i==='selfNewPin')M.val=v;
 else if(i==='nickCustomInput'){
  M.val=v;
  const sub=$('#nick-buy-btn');
  const curMe=me(),bal=curMe?(S.bank[curMe.id]||0):0;
  if(sub)sub.disabled=!v.trim()||bal<NICKNAME_COST;
 }
 else if(i==='pname')M.d.name=v;
 else if(i==='ppin')M.d.pin=v;
 else if(i==='dHolesInput'){
  const num=Math.max(1,Math.min(36,Math.floor(Number(v)||1)));
  S.draft.holes=num;saveLocal();
 }
 else if(i==='pemoji'&&v.trim()){let ch;try{ch=[...new Intl.Segmenter('es',{granularity:'grapheme'}).segment(v.trim())].map(s=>s.segment)[0];}catch(x){ch=Array.from(v.trim())[0];}M.d.emoji=ch;renderModal();const inp=$('[data-i=pemoji]');if(inp)inp.value='';}
 else if(i==='betCustomAmt'){
  M.amt=v;
  const t=tById(M.tid),m=t.matches.find(x=>x.id===M.mid),o=odds(t,m);
  const bal=S.bank[M.pid]||0,amtNum=Math.floor(Number(v)||0);
  const mult=M.side==='a'?o.a:M.side==='b'?o.b:0;
  const prev=$('#bet-preview'),err=$('#bet-err'),sub=$('#bet-submit');
  if(prev)prev.innerHTML=(mult&&amtNum>0&&amtNum<=bal)?`<div class="bal nu" style="margin:8px 0 0">Si aciertas ganas <strong>${Math.round(amtNum*mult)} ⛓️</strong></div>`:'';
  if(err)err.innerHTML=(amtNum>bal)?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">No tienes suficientes cadenitas (máximo ${bal})</div>`:'';
  if(sub)sub.disabled=!(M.pid&&M.side&&amtNum>0&&amtNum<=bal);
 }
 else if(i==='golfBetCustomAmt'){
  M.amt=v;
  const t=tById(M.tid),curMe=me(),bal=curMe?(S.bank[curMe.id]||0):0,amtNum=Math.floor(Number(v)||0);
  const mult=M.targetTeamId?golfOutrightOdds(t,M.targetTeamId):0;
  const prev=$('#bet-preview'),err=$('#bet-err'),sub=$('#bet-submit');
  if(prev)prev.innerHTML=(mult&&amtNum>0&&amtNum<=bal)?`<div class="bal nu" style="margin:8px 0 0">Si aciertas ganas <strong>${Math.round(amtNum*mult)} ⛓️</strong></div>`:'';
  if(err)err.innerHTML=(amtNum>bal)?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">No tienes suficientes cadenitas (máximo ${bal})</div>`:'';
  if(sub)sub.disabled=!(M.targetTeamId&&amtNum>0&&amtNum<=bal);
 }
 else if(i==='giftCustomAmt'){
  M.amt=v;
  const curMe=me(),bal=curMe?(S.bank[curMe.id]||0):0,amtNum=Math.floor(Number(v)||0);
  const err=$('#gift-err'),sub=$('#gift-submit');
  if(err)err.innerHTML=(amtNum>bal)?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">No tienes suficientes cadenitas (máximo ${bal})</div>`:'';
  if(sub)sub.disabled=!(M.toId&&amtNum>0&&amtNum<=bal);
 }
 else if(i==='dname'){S.draft.name=v;saveLocal();}
 else if(i==='tname'){const x=S.draft.teams.find(t=>t.id===el.dataset.id);if(x){x.name=v;saveLocal();}}
 else if(i==='coinA')X.a=v;else if(i==='coinB')X.b=v;else if(i==='imp')X.imp=v;});
document.addEventListener('gesturestart',e=>e.preventDefault());
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&M&&M.type!=='champ')closeModal();});

/* Icono para pantalla de inicio */
try{const c=document.createElement('canvas');c.width=c.height=180;const k=c.getContext('2d');if(k){const g=k.createLinearGradient(0,0,180,180);g.addColorStop(0,'#001ea8');g.addColorStop(1,'#00106b');k.fillStyle=g;k.fillRect(0,0,180,180);k.translate(36,30);k.scale(4.5,4.5);k.strokeStyle='#00e5ff';k.lineWidth=1.5;k.lineCap='round';k.lineJoin='round';['M6 9H4.5a2.5 2.5 0 0 1 0-5H6','M18 9h1.5a2.5 2.5 0 0 0 0-5H18','M4 22h16','M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22','M14 14.66V17c0 .55-.47.98-.97 1.21C16.15 18.75 17 20.24 17 22','M18 2H6v7a6 6 0 0 0 12 0V2Z'].forEach(p=>k.stroke(new Path2D(p)));const l=document.createElement('link');l.rel='apple-touch-icon';l.href=c.toDataURL('image/png');document.head.appendChild(l);}}catch(e){}

ensureBank();render();initFirebase();if(S.settings.wake)document.addEventListener('click',()=>wake(true),{once:true});
window._cr={S:()=>S,A,render,M:()=>M,setM:v=>{M=v;},genTeams,odds,standings,save:syncAllShared,cur,live,done};