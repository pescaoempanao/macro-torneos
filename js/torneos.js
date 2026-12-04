'use strict';

/* ===== Reparto de equipos ===== */
function epicName(used){const free=NAMES.filter(n=>!used.includes(n));return free.length?free[ri(free.length)]:'Equipo '+(used.length+1);}
function genTeams(){
 const d=S.draft,act=S.players.filter(p=>p.on),size=d.size,nT=Math.floor(act.length/size);
 if(nT<2){toast('Necesitas al menos '+(2*size)+' jugadores disponibles');return false;}
 if(d.mode==='mixed'&&nT<4){toast('El modo mixto necesita al menos 4 equipos');return false;}
 const sh=shuffle(act),subsN=act.length-nT*size,subs=sh.slice(0,subsN),pool=sh.slice(subsN);
 let groups;
 if(d.balance==='random'){
  groups=[];for(let i=0;i<nT;i++)groups.push(pool.slice(i*size,(i+1)*size));
 }else{
  const cost=tms=>{const s=tms.map(t=>t.m.reduce((a,p)=>a+p.rating,0));let c=(Math.max(...s)-Math.min(...s))*100;for(const t of tms)for(let i=0;i<t.m.length;i++)for(let j=i+1;j<t.m.length;j++)c+=(S.pairs[pk(t.m[i].id,t.m[j].id)]||0)*4;return c;};
  const cands=[];let minC=Infinity;
  for(let it=0;it<260;it++){
   const keyed=pool.map(p=>({p,k:p.rating+Math.random()*1.3})).sort((a,b)=>b.k-a.k).map(x=>x.p);
   const tms=Array.from({length:nT},()=>({m:[]}));
   const sum=t=>t.m.reduce((a,x)=>a+x.rating,0);
   for(const p of keyed){let c=tms.filter(t=>t.m.length<size);const mn=Math.min(...c.map(sum));c=c.filter(t=>sum(t)===mn);c[ri(c.length)].m.push(p);}
   let c=cost(tms);
   if(size>1)for(let k=0;k<70;k++){const a=ri(nT),b=ri(nT);if(a===b)continue;const i=ri(size),j=ri(size);const x=tms[a].m[i];tms[a].m[i]=tms[b].m[j];tms[b].m[j]=x;const c2=cost(tms);if(c2<=c)c=c2;else{const y=tms[a].m[i];tms[a].m[i]=tms[b].m[j];tms[b].m[j]=y;}}
   if(c<minC)minC=c;cands.push({c,m:tms.map(t=>t.m.slice())});
  }
  const best=cands.filter(x=>x.c===minC);groups=best[ri(best.length)].m;
 }
 const used=[];
 d.teams=groups.map(m=>{
  const nm=size===1?m[0].name:epicName(used);
  if(size>1)used.push(nm);
  const sum=m.reduce((a,p)=>a+p.rating,0);
  return {id:uid(),name:nm,pl:m.map(p=>({id:p.id,name:p.name,emoji:p.emoji,rating:p.rating})),sum,avg:sum/m.length};
 });
 d.subs=subs.map(p=>({id:p.id,name:p.name,emoji:p.emoji}));
 return true;
}

/* ===== Cuadros y liguilla ===== */
function chain(first,start){let prev=first,r=start+1;const all=[];while(prev.length>1){const nx=[];for(let i=0;i<prev.length;i+=2)nx.push(mk({stage:'k',round:r,srcA:prev[i].id,srcB:prev[i+1].id}));all.push(...nx);prev=nx;r++;}return all;}
function buildKO(ids){
 const N=ids.length,Pw=1<<Math.floor(Math.log2(N)),extra=N-Pw,ms=[];
 const direct=ids.slice(0,N-2*extra),pre=ids.slice(N-2*extra),prelim=[];
 for(let i=0;i<extra;i++){const m=mk({stage:'k',round:0,a:pre[2*i],b:pre[2*i+1]});prelim.push(m);ms.push(m);}
 const slots=new Array(Pw).fill(null),order=[];
 for(let i=0;i<Pw;i+=2)order.push(i);for(let i=1;i<Pw;i+=2)order.push(i);
 prelim.forEach((m,i)=>{slots[order[i]]={src:m.id};});
 let di=0;for(let i=0;i<Pw;i++)if(!slots[i])slots[i]={team:direct[di++]};
 const ro=extra>0?1:0,first=[];
 for(let i=0;i<Pw;i+=2){const A=slots[i],B=slots[i+1];first.push(mk({stage:'k',round:ro,a:A.team||null,srcA:A.src||null,b:B.team||null,srcB:B.src||null}));}
 ms.push(...first,...chain(first,ro));
 return {ms,prelim:extra>0};
}
function rr(ids,grp){const arr=ids.slice();if(arr.length%2)arr.push(null);const n=arr.length,res=[];for(let r=0;r<n-1;r++){for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i];if(a&&b)res.push(mk({stage:'g',grp,round:r,a,b}));}arr.splice(1,0,arr.pop());}return res;}
function standings(t,g){
 const ids=t.groups[g],rows={};ids.forEach(id=>{rows[id]={id,pj:0,pg:0,pe:0,pp:0,gf:0,gc:0,pts:0};});
 t.matches.filter(m=>m.stage==='g'&&m.grp===g&&m.done).forEach(m=>{const A=rows[m.a],B=rows[m.b];A.pj++;B.pj++;A.gf+=m.sa;A.gc+=m.sb;B.gf+=m.sb;B.gc+=m.sa;if(m.sa>m.sb){A.pg++;B.pp++;A.pts+=3;}else if(m.sb>m.sa){B.pg++;A.pp++;B.pts+=3;}else{A.pe++;B.pe++;A.pts++;B.pts++;}});
 return Object.values(rows).map(r=>Object.assign(r,{dif:r.gf-r.gc})).sort((x,y)=>y.pts-x.pts||y.dif-x.dif||y.gf-x.gf||tn(t,x.id).localeCompare(tn(t,y.id)));
}
function makePlayoff(t){
 const g=t.groups.length,st=t.groups.map((_,i)=>standings(t,i));let pairs;
 if(g===1){const s=st[0].map(r=>r.id);pairs=s.length>=5?[[s[0],s[3]],[s[1],s[2]]]:[[s[0],s[1]]];}
 else if(g===2)pairs=[[st[0][0].id,st[1][1].id],[st[1][0].id,st[0][1].id]];
 else pairs=[[st[0][0].id,st[1][1].id],[st[2][0].id,st[3][1].id],[st[1][0].id,st[0][1].id],[st[3][0].id,st[2][1].id]];
 const first=pairs.map(p=>mk({stage:'k',round:0,a:p[0],b:p[1]}));
 t.matches.push(...first,...chain(first,0));t.phase='playoff';
}
function koName(t,r){const ko=t.matches.filter(m=>m.stage==='k'),R=Math.max(...ko.map(m=>m.round))+1,back=R-1-r;if(t.prelim&&r===0)return 'Ronda previa';if(back===0)return 'Final';if(back===1)return 'Semifinales';if(back===2)return 'Cuartos';if(back===3)return 'Octavos';return 'Ronda '+(r+1);}
const mLabel=(t,m)=>m.stage==='k'?koName(t,m.round):('Jornada '+(m.round+1)+(t.groups.length>1?' · Grupo '+GL[m.grp]:''));

/* ===== Ciclo de vida del torneo ===== */
function startTournament(){
 const d=S.draft;if(!d.teams)return;
 const sp=SPORTS.find(s=>s.id===d.sport)||SPORTS[6];
 const mode=sp.id==='golf'?'strokes':(d.mode==='strokes'?'ko':d.mode);
 const teams=d.teams.map(x=>JSON.parse(JSON.stringify(x)));
 const holesCount=Math.max(1,Math.min(36,Math.floor(Number(d.holes)||9)));
 const t={
  id:uid(),
  name:(d.name||'').trim()||sp.name,
  sport:sp.id,
  sportName:sp.name,
  mode,
  racketFormat:isRacket(sp.id)?(d.racketFormat||'classic'):null,
  goldenPoint:false,
  holes:holesCount,
  balance:d.balance,
  size:d.size,
  teams,matches:[],groups:[],scores:{},
  phase:'main',status:'live',createdAt:Date.now(),champion:null,prelim:false
 };
 const ids=shuffle(teams.map(x=>x.id));
 if(mode==='strokes'){
  teams.forEach(x=>{t.scores[x.id]={};});
  S.ui.tview='leaderboard';
 }else if(mode==='ko'){const r=buildKO(ids);t.matches=r.ms;t.prelim=r.prelim;S.ui.tview='bracket';}
 else if(mode==='league'){t.groups=[ids];t.matches=rr(ids,0);S.ui.tview='table';}
 else{const g=ids.length<6?1:ids.length<12?2:4;t.groups=Array.from({length:g},()=>[]);ids.forEach((id,i)=>t.groups[i%g].push(id));t.groups.forEach((gr,gi)=>t.matches.push(...rr(gr,gi)));t.phase='groups';S.ui.tview='table';}
 teams.forEach(x=>{for(let i=0;i<x.pl.length;i++)for(let j=i+1;j<x.pl.length;j++){const k=pk(x.pl[i].id,x.pl[j].id);S.pairs[k]=(S.pairs[k]||0)+1;}});
 S.tournaments.push(t);S.ui.curId=t.id;S.ui.newT=false;S.draft.teams=null;S.draft.subs=[];
 syncPaths([['tournaments/'+(S.tournaments.length-1),t],['pairs',S.pairs]]);
 render();toast(mode==='strokes'?'Recorrido de golf iniciado':'Torneo creado');
}
function propagate(t,m){const w=winnerOf(m),dep=t.matches.find(x=>x.srcA===m.id||x.srcB===m.id);if(dep){if(dep.srcA===m.id)dep.a=w;else dep.b=w;}}
function after(t){
 if(t.mode==='mixed'&&t.phase==='groups'&&t.matches.filter(m=>m.stage==='g').every(m=>m.done)){makePlayoff(t);S.ui.tview='bracket';toast('Empieza la fase final');}
 let champ=null;const ko=t.matches.filter(m=>m.stage==='k');
 if(ko.length){const f=ko.reduce((a,b)=>b.round>a.round?b:a);if(f.done)champ=winnerOf(f);}
 else if(t.mode==='league'&&t.matches.every(m=>m.done))champ=standings(t,0)[0].id;
 if(champ&&t.status!=='done')finish(t,champ);
}
function finish(t,cid){
 t.status='done';t.champion=cid;t.finishedAt=Date.now();t.podium=podium(t);t.awards=awards(t);
 if(!t.champRewardPaid&&cid){
  grantTeamChains(t,cid,20,'🏆 Campeón del torneo');
  t.champRewardPaid=true;
 }
 const tBadges=buildTournamentBadges(t);
 t.achievements=tBadges;
 tBadges.forEach(a=>{
  if(a.chains>0)grantTeamChains(t,a.unit,a.chains,`🏅 Logro: ${a.title}`);
 });
 if(t.mode==='strokes')settleOutrightBets(t);
 const tIdx=S.tournaments.findIndex(x=>x.id===t.id);
 syncPaths([['tournaments/'+tIdx,t],['bets',S.bets],['rewardsLog',S.rewardsLog]]);
 setTimeout(()=>openChamp(t.id),300);
}
function commitMatchResult(t,m,sa,sb,sets){
 if(t.status==='done'){toast('Torneo cerrado. Pulsa «Reabrir» para corregir.');return false;}
 if(m.stage==='g'&&t.phase==='playoff'){toast('La fase de grupos ya está cerrada');return false;}
 if(m.stage==='k'&&sa===sb){toast('En eliminatorias no vale empate');return false;}
 const dep=t.matches.find(x=>x.srcA===m.id||x.srcB===m.id),oldW=winnerOf(m);
 const newW=sa>sb?m.a:sb>sa?m.b:null;
 const newL=newW?(newW===m.a?m.b:m.a):null;
 if(dep&&dep.done&&oldW!==newW){toast('El siguiente partido ya se jugó: bórralo primero');return false;}
 if(m.winRewardPaidTo&&m.winRewardPaidTo!==newW){
  grantTeamChains(t,m.winRewardPaidTo,-10,'↩️ Ajuste resultado');
  m.winRewardPaidTo=null;
 }
 if(m.streakBountyPaidTo&&m.streakBountyAmt>0){
  grantTeamChains(t,m.streakBountyPaidTo,-m.streakBountyAmt,'↩️ Ajuste cazarrecompensas');
  m.streakBountyPaidTo=null;
  m.streakBountyAmt=0;
 }
 matchAchList(m).forEach(oldA=>{
  if(oldA.chains>0)grantTeamChains(t,oldA.unit,-oldA.chains,'↩️ Ajuste logro');
 });
 m.sa=sa;m.sb=sb;m.sets=sets||null;m.live=null;m.done=true;m.finishedAt=Date.now();
 const newAchs=buildMatchAchievements(t,m);
 m.achievements=newAchs;
 m.achievement=newAchs[0]||null;
 if(newW&&m.winRewardPaidTo!==newW){
  grantTeamChains(t,newW,10,'⚔️ Victoria en partido');
  m.winRewardPaidTo=newW;
 }
 let bountyTxt='';
 if(newW&&newL){
  const streaksBefore=playerStreaks(m.id);
  const loserPls=(tm(t,newL)?.pl)||[];
  const maxVictimStreak=loserPls.reduce((mx,pl)=>Math.max(mx,streaksBefore[pl.id]||0),0);
  const bounty=streakBountyReward(maxVictimStreak);
  if(bounty>0){
   grantTeamChains(t,newW,bounty,`🔥 Cortó racha de ${maxVictimStreak}`);
   m.streakBountyPaidTo=newW;
   m.streakBountyAmt=bounty;
   bountyTxt=` · 🔥 +${bounty} ⛓️ por cortar racha de ${maxVictimStreak}`;
  }
 }
 newAchs.forEach(a=>{
  if(a.chains>0)grantTeamChains(t,a.unit,a.chains,`🏅 Logro: ${a.title}`);
 });
 if(m.stage==='k')propagate(t,m);
 settleBets(m);closeModal();after(t);
 const tIdx=S.tournaments.findIndex(x=>x.id===t.id);
 syncPaths([['tournaments/'+tIdx,t],['bets',S.bets],['rewardsLog',S.rewardsLog]]);
 render();
 if(t.status!=='done'){
  const firstAch=newAchs[0];
  const bonusTxt=newW?` (+10 ⛓️ por ganar${bountyTxt})`:'';
  toast(firstAch?`🏅 ${firstAch.title} (+${firstAch.chains} ⛓️)${bonusTxt}`:'Resultado guardado'+bonusTxt);
 }
 return true;
}
function saveScore(){const t=cur(),m=t.matches.find(x=>x.id===M.id);commitMatchResult(t,m,M.sa,M.sb,null);}
function saveRacketScore(){
 const t=cur(),m=t.matches.find(x=>x.id===M.id);
 if(M.tab==='manual'){
  const v=validateManualSets(t,M.manSets);
  if(!v.ok){toast(v.msg);return;}
  commitMatchResult(t,m,v.sa,v.sb,v.sets);
  return;
 }
 const rs=M.rs;
 if(!rs.finished){
  toast('El partido aún no ha terminado. Usa «Guardar en curso» o la pestaña «Poner sets manual».');
  return;
 }
 const {sa,sb}=racketSetsWon(rs.sets);
 commitMatchResult(t,m,sa,sb,rs.sets.map(s=>Object.assign({},s)));
}
function saveRacketLive(){
 const t=cur(),m=t.matches.find(x=>x.id===M.id);
 if(t.status==='done'){toast('Torneo cerrado');return;}
 if(m.done){toast('Este partido ya está finalizado');return;}
 m.live=cloneRS(M.rs);
 const tIdx=S.tournaments.findIndex(x=>x.id===t.id);
 syncPaths([['tournaments/'+tIdx,t]]);
 closeModal();render();
 toast('Marcador en vivo guardado');
}
function clearScore(){
 const t=cur(),m=t.matches.find(x=>x.id===M.id);
 if(t.status==='done'){toast('Torneo cerrado. Pulsa «Reabrir» para corregir.');return;}
 if(m.stage==='g'&&t.phase==='playoff'){toast('La fase de grupos ya está cerrada');return;}
 const dep=t.matches.find(x=>x.srcA===m.id||x.srcB===m.id);
 if(dep&&dep.done){toast('El siguiente partido ya se jugó: bórralo primero');return;}
 if(m.winRewardPaidTo){
  grantTeamChains(t,m.winRewardPaidTo,-10,'↩️ Resultado borrado');
  m.winRewardPaidTo=null;
 }
 if(m.streakBountyPaidTo&&m.streakBountyAmt>0){
  grantTeamChains(t,m.streakBountyPaidTo,-m.streakBountyAmt,'↩️ Resultado borrado');
  m.streakBountyPaidTo=null;
  m.streakBountyAmt=0;
 }
 matchAchList(m).forEach(oldA=>{
  if(oldA.chains>0)grantTeamChains(t,oldA.unit,-oldA.chains,'↩️ Resultado borrado');
 });
 m.done=false;m.sa=null;m.sb=null;m.sets=null;m.live=null;m.achievement=null;m.achievements=null;if(m.stage==='k')propagate(t,m);settleBets(m);closeModal();
 const tIdx=S.tournaments.findIndex(x=>x.id===t.id);
 syncPaths([['tournaments/'+tIdx,t],['bets',S.bets],['rewardsLog',S.rewardsLog]]);
 render();toast('Resultado borrado');
}
function reopen(){
 const t=cur();if(!t||t.status!=='done')return;
 if(t.champRewardPaid&&t.champion){
  grantTeamChains(t,t.champion,-20,'↩️ Torneo reabierto');
  t.champRewardPaid=false;
 }
 (t.achievements||[]).forEach(oldA=>{
  if(oldA.chains>0)grantTeamChains(t,oldA.unit,-oldA.chains,'↩️ Torneo reabierto');
 });
 t.status='live';t.champion=null;t.podium=null;t.awards=null;t.achievements=[];
 if(t.mode==='strokes')settleOutrightBets(t);
 closeModal();
 const tIdx=S.tournaments.findIndex(x=>x.id===t.id);
 syncPaths([['tournaments/'+tIdx,t],['bets',S.bets],['rewardsLog',S.rewardsLog]]);
 render();toast('Reabierto');
}

/* ===== Vistas de Torneos ===== */
function vWizard(){
 const d=S.draft;
 if(d.sport==='golf'&&d.mode!=='strokes')d.mode='strokes';
 if(d.sport!=='golf'&&d.mode==='strokes')d.mode='ko';
 const act=S.players.filter(p=>p.on),size=d.size,nT=Math.floor(act.length/size),subs=act.length-nT*size;
 const needT=d.mode==='mixed'?4:2,fair=d.balance!=='random';
 const hVal=d.holes||9;
 const isGolfSport=d.sport==='golf';
 const isRacketSport=isRacket(d.sport);
 const allowedModes=isGolfSport?['strokes']:['ko','league','mixed'];
 const rkFmt=d.racketFormat||'classic';

 let h=`<div class="card">${S.tournaments.length?`<button class="back" data-a="backT">${ic('back')} Torneos</button>`:''}<h3>Nuevo torneo / recorrido</h3>
  <div class="lbl" style="margin-top:6px">Deporte</div><div class="chips">${SPORTS.map(s=>`<button class="chip ${d.sport===s.id?'on':''}" data-a="dSport" data-id="${s.id}">${s.name}</button>`).join('')}</div>
  <div class="lbl">Nombre (opcional)</div><input data-i="dname" placeholder="Ej: Vuelta al Campo / Copa del Domingo" maxlength="30" value="${esc(d.name)}">
  <div class="lbl">Formato</div><div class="chips">${[1,2,3,5].map(n=>`<button class="chip ${!d.custom&&d.size===n?'on':''}" data-a="dSize" data-v="${n}">${n===1?'Individual':n===2?'Parejas (2)':n+' por equipo'}</button>`).join('')}<button class="chip ${d.custom?'on':''}" data-a="dSize" data-v="c">Otro</button></div>
  ${d.custom?`<div class="stp" style="margin-top:10px"><button data-a="dStep" data-v="-1">−</button><b>${d.size}</b><button data-a="dStep" data-v="1">+</button><span class="mu sm">jugadores por equipo</span></div>`:''}
  <div class="lbl">Reparto</div>
  <button class="opt ${fair?'on':''}" data-a="dBal" data-id="fair"><b>Igualado por nivel</b><small>Equilibra los grupos/parejas con el nivel de cada jugador.</small></button>
  <button class="opt ${fair?'':'on'}" data-a="dBal" data-id="random"><b>Aleatorio total</b><small>Sorteo puro, sin mirar el nivel.</small></button>
  <div class="lbl">Modo de competición</div>
  ${allowedModes.map(k=>`<button class="opt ${d.mode===k?'on':''}" data-a="dMode" data-id="${k}"><b>${MODES[k].n}</b><small>${MODES[k].d}</small></button>`).join('')}
  ${isRacketSport?`
   <div class="lbl">Formato de sets (${d.sport==='padel'?'Pádel':d.sport==='pingpong'?'Ping-pong':'Tenis'})</div>
   ${racketFormatsForSport(d.sport).map(k=>`<button class="opt ${rkFmt===k?'on':''}" data-a="dRacketFmt" data-id="${k}"><b>${RACKET_FORMATS[k].n}</b><small>${RACKET_FORMATS[k].d}</small></button>`).join('')}
  `:''}
  ${isGolfSport?`
   <div class="lbl">Número de hoyos (elige o pon los que quieras)</div>
   <div class="chips">
    ${[6,9,12,18].map(n=>`<button class="chip ${!d.customHoles&&hVal===n?'on':''}" data-a="dHoles" data-v="${n}">${n} hoyos</button>`).join('')}
    <button class="chip ${d.customHoles?'on':''}" data-a="dHoles" data-v="c">Otro número</button>
   </div>
   ${d.customHoles?`<div class="stp" style="margin-top:10px">
    <button data-a="dHoleStep" data-v="-1">−</button>
    <input type="number" inputmode="numeric" min="1" max="36" data-i="dHolesInput" value="${hVal}" style="width:74px;text-align:center;font-weight:900;font-size:18px;padding:8px">
    <button data-a="dHoleStep" data-v="1">+</button>
    <span class="mu sm">hoyos (1 a 36)</span>
   </div>`:''}
  `:''}
  <div class="lbl">Quién juega (toca para cambiar)</div>
  ${S.players.length?`<div class="chips">${S.players.map(p=>`<button class="chip ${p.on?'on':''}" data-a="togA" data-id="${p.id}">${esc(p.emoji)} ${esc(p.name)}${fair?lvPill(p.rating):''}</button>`).join('')}</div>`:`<div class="mu">Primero añade jugadores en la pestaña Jugadores.</div>`}
  <div class="mu sm" style="margin-top:12px">${act.length} jugadores · <b style="color:var(--tx)">${pl(Math.max(nT,0),d.size===1?'jugador':'equipo',d.size===1?'jugadores':'equipos')}</b>${d.size>1?' de '+size:''}${subs?` · ${pl(subs,'suplente','suplentes')} (sorteados)`:''}</div>
  <button class="btn pri blk" style="margin-top:12px" data-a="gen" ${nT<needT?'disabled':''}>${ic('shuffle')} ${d.size===1?'Confirmar participantes':'Generar equipos / parejas'}</button>
  ${nT<needT&&act.length?`<div class="mu sm" style="margin-top:6px">${d.mode==='mixed'?'El modo mixto necesita':'Necesitas'} al menos ${needT} participantes (${needT*size} jugadores).</div>`:''}</div>`;
 if(d.teams){
  const sums=d.teams.map(x=>x.sum),diff=Math.max(...sums)-Math.min(...sums);
  h+=`<div class="card"><div class="row"><h3 class="sp" style="margin:0">${d.size===1?'Participantes':'Equipos / Parejas'}</h3><button class="btn sm2" data-a="remix">${ic('shuffle',16)} Re-mezclar</button></div>
   ${fair&&d.size>1?`<div class="bal ${diff<=1?'ok':'bad'}">${diff===0?'Equilibrio perfecto (0 pts)':'Diferencia máxima: '+diff+' pt'+(diff>1?'s':'')+(diff<=1?'':' (inevitable con estos niveles)')}</div>`:''}
   ${d.teams.map(x=>`<div class="team"><div class="row"><input data-i="tname" data-id="${x.id}" value="${esc(x.name)}" maxlength="34">${d.size>1?`<button class="btn sm2" data-a="reroll" data-id="${x.id}" aria-label="Otro nombre">${ic('shuffle',16)}</button>`:''}</div><div class="mem">${x.pl.map(p=>`<span>${esc(p.emoji)}&nbsp;${esc(p.name)}${fair?lvPill(p.rating):''}</span>`).join('')}</div>${fair&&d.size>1?`<div class="mu sm" style="margin-top:6px">Media ${x.avg.toFixed(1)} · Suma ${x.sum}</div>`:''}</div>`).join('')}
   ${d.subs.length?`<div class="mu sm">Suplentes: ${d.subs.map(p=>esc(p.emoji+' '+p.name)).join(', ')}</div>`:''}
   <div class="btns" style="margin-top:12px">${d.size>1?`<button class="btn" data-a="renameAll">Nombres épicos</button>`:'<div></div>'}<button class="btn pri" data-a="start">${ic('play',16)} ${d.mode==='strokes'?'Empezar recorrido':'A jugar'}</button></div></div>`;
 }
 return h;
}

function vList(){
 const lv=live(),dn=done().length;
 return `<div class="card"><div class="row"><div class="sp"><h3 style="margin:0">Torneos y Recorridos</h3><div class="mu sm">${lv.length?pl(lv.length,'en curso','en curso'):'Ninguno en curso'}${dn?' · '+pl(dn,'terminado','terminados'):''}</div></div><button class="btn pri" data-a="newT">${ic('plus')} Nuevo</button></div></div>
  ${lv.length?lv.slice().reverse().map(t=>{
   if(t.mode==='strokes'){
    const lb=golfLeaderboard(t);
    const leader=lb[0];
    return `<div class="card" data-a="open" data-id="${t.id}"><div class="row"><div class="sp"><h3 style="margin:0">⛳ ${esc(t.name)}</h3><div class="mu sm">${esc(t.sportName||'Golf')} · ${t.holes||9} hoyos · ${t.teams.length} ${t.size===1?'jugadores':'parejas'}</div></div><span class="tag">${leader&&leader.played>0?'Líder: '+esc(leader.name)+' ('+leader.total+')':'En juego'}</span></div></div>`;
   }
   const d=t.matches.filter(m=>m.done).length,tot=t.matches.length;
   const rkTxt=isRacket(t.sport)?' · '+racketFmt(t).n:'';
   return `<div class="card" data-a="open" data-id="${t.id}"><div class="row"><div class="sp"><h3 style="margin:0">${isRacket(t.sport)?(t.sport==='pingpong'?'🏓 ':'🎾 '):''}${esc(t.name)}</h3><div class="mu sm">${esc(t.sportName||'')} · ${MODES[t.mode].n}${rkTxt} · ${t.teams.length} equipos de ${t.size}${showR(t)?'':' · Aleatorio'}</div></div><span class="tag">${d}/${tot}</span></div><div class="prog"><i style="width:${tot?d/tot*100:0}%"></i></div></div>`;
  }).join(''):`<div class="empty">${ic('trophy',44)}No hay torneos ni recorridos en curso.<br>Crea uno nuevo; puedes llevar varios a la vez.</div>`}
  ${dn?`<div class="mu sm" style="text-align:center">Los terminados están en Historial.</div>`:''}`;
}

function viewsFor(t){
 if(t.mode==='strokes') return [['leaderboard','Ranking'],['scorecard','Tarjeta hoyos'],['teams','Jugadores']];
 return t.mode==='ko'?[['bracket','Cuadro'],['teams','Equipos']]:t.mode==='league'?[['table','Clasif.'],['games','Partidos'],['teams','Equipos']]:[['table','Grupos'],['games','Partidos'],['bracket','Cuadro'],['teams','Equipos']];
}

function vLive(){
 const t=cur(),views=viewsFor(t);if(!views.find(v=>v[0]===S.ui.tview))S.ui.tview=views[0][0];
 const isGolf=t.mode==='strokes';
 const isRk=isRacket(t.sport);
 const dn=isGolf?golfLeaderboard(t).filter(r=>r.complete).length:t.matches.filter(m=>m.done).length;
 const tot=isGolf?t.teams.length:t.matches.length;
 const rkMeta=isRk?` · ${racketFmt(t).n}`:'';
 let h=`<button class="back" data-a="toList">${ic('back')} Torneos</button><div class="card"><div class="row"><div class="sp"><h3 style="margin:0">${isGolf?'⛳ ':isRk?(t.sport==='pingpong'?'🏓 ':'🎾 '):''}${esc(t.name)}</h3><div class="mu sm">${esc(t.sportName||'')} · ${MODES[t.mode].n}${isGolf?' ('+(t.holes||9)+' hoyos)':rkMeta}</div></div><button class="btn sm2" data-a="newT">${ic('plus',16)} Nuevo</button></div><div class="prog"><i style="width:${tot?dn/tot*100:0}%"></i></div><div class="mu sm" style="margin-top:6px">${isGolf?`${dn}/${tot} tarjetas completadas · Gana quien menos golpes haga`:`${dn}/${tot} partidos${t.mode==='mixed'&&t.phase==='groups'?' · fase de grupos':''}${t.mode==='mixed'&&t.phase==='playoff'?' · fase final':''}`}</div></div>`;
 if(t.status==='done'){const x=tm(t,t.champion);h+=`<div class="card mv"><div class="row"><div style="color:#facc15">${ic('trophy',32)}</div><div class="sp"><b>${isGolf?'Ganador del recorrido':'Campeones'}: ${esc(x.name)}</b><div class="mu sm">${esc(namesOf(x))}</div></div></div><div class="btns" style="margin-top:12px"><button class="btn cyan" data-a="champ" data-id="${t.id}">Ver tarjeta</button>${isAdmin?`<button class="btn" style="background:rgba(255,255,255,.15);color:#fff;border:0" data-a="reopen">${ic('undo',16)} Reabrir</button>`:''}</div></div>`;}
 h+=`<div class="stab">${views.map(v=>`<button class="${S.ui.tview===v[0]?'on':''}" data-a="tv" data-id="${v[0]}">${v[1]}</button>`).join('')}</div>`;
 const v=S.ui.tview;
 if(v==='leaderboard')h+=golfLeaderboardHTML(t);
 else if(v==='scorecard')h+=golfScorecardHTML(t);
 else if(v==='bracket')h+=bracketHTML(t);
 else if(v==='table')h+=tableHTML(t);
 else if(v==='games')h+=gamesHTML(t);
 else h+=teamsHTML(t);
 if(isAdmin)h+=`<button class="btn red blk" style="margin-top:16px" data-a="delT" data-id="${t.id}">${ic('trash')} Eliminar (Admin)</button>`;
 return h;
}

function vTorneo(){
 if(S.ui.newT||!S.tournaments.length)return vWizard();
 if(cur())return vLive();
 return vList();
}

/* ===== Vistas de Golf ===== */
function golfLeaderboardHTML(t){
 const lb=golfLeaderboard(t),holes=Math.max(1,Number(t.holes)||9);
 const anyPlayed=lb.some(r=>r.played>0);
 return `<div class="card">
  <h4>Clasificación por golpes (Menor = Mejor)</h4>
  <div class="tw"><table class="tb">
   <thead><tr><th>#</th><th style="text-align:left">Jugador / Pareja</th><th>Hoyos</th><th>Media</th><th>Golpes</th></tr></thead>
   <tbody>${lb.map((r,i)=>`<tr class="${i===0&&r.played>0?'q':''}" data-a="golfOpenCard" data-id="${r.id}">
    <td>${i===0&&r.played>0?'🥇':i===1&&r.played>0?'🥈':i===2&&r.played>0?'🥉':i+1}</td>
    <td class="t">${esc(r.name)}<div class="mu" style="font-size:10px;font-weight:500">${esc(emojiNamesOf(r))}</div></td>
    <td>${r.played}/${holes}</td>
    <td>${r.played?(r.total/r.played).toFixed(1):'-'}</td>
    <td class="p" style="font-size:16px">${r.played?r.total:'-'}</td>
   </tr>`).join('')}</tbody>
  </table></div>
  <div class="mu sm" style="margin-top:8px">Toca cualquier fila para apuntar los golpes hoyo a hoyo.</div>
 </div>
 ${t.status!=='done'&&anyPlayed?`<button class="btn pri blk" data-a="golfFinish">🏆 Finalizar recorrido y proclamar ganador</button>`:''}`;
}
function golfScorecardHTML(t){
 const lb=golfLeaderboard(t),holes=Math.max(1,Number(t.holes)||9);
 return lb.map(r=>`<div class="card" data-a="golfOpenCard" data-id="${r.id}">
  <div class="row">
   <div class="sp">
    <h4 style="margin:0">${esc(r.name)}</h4>
    <div class="mu sm">${esc(emojiNamesOf(r))} · ${r.played}/${holes} hoyos apuntados</div>
   </div>
   <div style="text-align:right">
    <div style="font-size:22px;font-weight:900;color:var(--uefa-blue)">${r.played?r.total:'0'}</div>
    <div class="mu" style="font-size:10px;font-weight:800">GOLPES</div>
   </div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">
   ${r.arr.map((v,idx)=>`<span class="tag" style="${v?'':'background:#f1f5f9;color:#94a3b8'}">H${idx+1}: ${v||'·'}</span>`).join('')}
  </div>
 </div>`).join('');
}
function golfCardModal(){
 const t=cur();if(!t)return '';
 const x=tm(t,M.tid);if(!x)return '';
 const holes=Math.max(1,Number(t.holes)||9);
 const arr=getHoleScores(t,x.id);
 const total=arr.reduce((s,v)=>s+(v||0),0);
 const played=arr.filter(v=>v!=null&&v>0).length;
 let boxes='';
 for(let idx=0;idx<holes;idx++){
  const v=arr[idx];
  boxes+=`<div class="hole-box ${v?'done':''}">
   <div class="hole-num">Hoyo ${idx+1}</div>
   <div class="hole-val">${v||0}</div>
   <div class="hole-btns">
    <button data-a="golfStroke" data-tid="${x.id}" data-h="${idx}" data-d="-1">−</button>
    <button data-a="golfStroke" data-tid="${x.id}" data-h="${idx}" data-d="1">+</button>
   </div>
  </div>`;
 }
 return `<div class="sheetbar"></div>
  <div class="row">
   <div class="sp">
    <h3 style="margin:0">⛳ ${esc(x.name)}</h3>
    <div class="mu sm">${esc(emojiNamesOf(x))} · ${played}/${holes} hoyos</div>
   </div>
   <div style="text-align:right">
    <div style="font-size:26px;font-weight:900;color:var(--uefa-blue);line-height:1">${total}</div>
    <div class="mu" style="font-size:10px;font-weight:800">TOTAL</div>
   </div>
  </div>
  <div class="mu sm" style="margin-top:6px">Puedes apuntar hoyo a hoyo sobre la marcha; todo se guarda al instante.</div>
  <div class="hole-grid">${boxes}</div>
  <button class="btn pri blk" style="margin-top:14px" data-a="closeM">Listo</button>`;
}

function teamsHTML(t){return t.teams.map(x=>`<div class="team"><div class="row"><b class="sp">${esc(x.name)}</b>${showR(t)?`<span class="ar">${x.avg.toFixed(1)}</span>`:''}</div><div class="mem">${(x.pl||[]).map(p=>`<span>${esc(p.emoji)}&nbsp;${esc(p.name)}${streakBadge(p.id)}${showR(t)?lvPill(p.rating):''}</span>`).join('')}</div></div>`).join('');}
function tableHTML(t){
 const q=t.mode==='mixed'?(t.groups.length>1?2:(t.teams.length>=5?4:2)):0;
 const rk=isRacket(t.sport);
 return t.groups.map((g,gi)=>{const st=standings(t,gi);
  return `<div class="card"><h4>${t.groups.length>1?'Grupo '+GL[gi]:'Clasificación en vivo'}</h4><div class="tw"><table class="tb"><thead><tr><th>#</th><th style="text-align:left">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>${rk?'SF':'GF'}</th><th>${rk?'SC':'GC'}</th><th>${rk?'DS':'DG'}</th><th>Pts</th></tr></thead><tbody>${st.map((r,i)=>`<tr class="${i<q?'q':''}"><td>${i+1}</td><td class="t">${esc(tn(t,r.id))}</td><td>${r.pj}</td><td>${r.pg}</td><td>${r.pe}</td><td>${r.pp}</td><td>${r.gf}</td><td>${r.gc}</td><td>${r.dif>0?'+':''}${r.dif}</td><td class="p">${r.pts}</td></tr>`).join('')}</tbody></table></div>${q?`<div class="mu sm" style="margin-top:6px">Pasan a la fase final los ${q} primeros${t.groups.length>1?' de cada grupo':''}</div>`:''}</div>`;}).join('');
}
function gamesHTML(t){
 const gm=t.matches.filter(m=>m.stage==='g');if(!gm.length)return '<div class="empty">Sin partidos de liga</div>';
 const rounds=[...new Set(gm.map(m=>m.round))].sort((a,b)=>a-b);
 const rk=isRacket(t.sport);
 return rounds.map(r=>`<div class="lbl">Jornada ${r+1}</div>`+gm.filter(m=>m.round===r).map(m=>{
  let center='vs';
  if(m.done){
   const sStr=rk&&m.sets?`<span class="gs-sub">${esc(formatSetsStr(m.sets))}</span>`:'';
   center=`${m.sa} - ${m.sb}${sStr}`;
  }else if(rk&&m.live){
   center=`<span class="live-tag">EN VIVO</span><span class="gs-sub">${esc(formatLiveMini(t,m.live))}</span>`;
  }
  return `<div class="gm ${m.done?'':'pend'}" data-a="match" data-id="${m.id}"><div class="gt">${esc(tn(t,m.a))}</div><div class="gs ${m.done?'':'v'}">${center}</div><div class="gt r">${esc(tn(t,m.b))}</div></div>${m.done?achMatchReview(t,m):''}`;
 }).join('')).join('');
}
function bracketHTML(t){
 const ko=t.matches.filter(m=>m.stage==='k');
 if(!ko.length)return `<div class="empty">${ic('trophy',44)}El cuadro se genera al terminar la fase de grupos.</div>`;
 const byId={};ko.forEach(m=>{byId[m.id]=m;});
 const rk=isRacket(t.sport);
 const final=ko.reduce((a,b)=>b.round>a.round?b:a),W=rk?218:196,H=100,GX=44,GY=14,TOP=30,pos={};let leaf=0;
 (function lay(m){const kids=[m.srcA,m.srcB].filter(Boolean).map(id=>byId[id]);if(!kids.length){pos[m.id]=leaf++*(H+GY);}else{kids.forEach(lay);pos[m.id]=kids.reduce((s,k)=>s+pos[k.id],0)/kids.length;}})(final);
 const R=final.round+1,ht=TOP+Math.max(leaf*(H+GY),180),sr=showR(t);
 const row=(m,side,id,score,win,lose,src)=>{
  const x=id&&tm(t,id);
  if(!x)return `<div class="tr tbd"><span class="tn"><b>${src?'Ganador previo…':'¿?'}</b></span></div>`;
  let setMini='';
  if(rk&&m.done&&m.sets&&m.sets.length){
   setMini=`<span class="set-mini">${m.sets.map(s=>`<span>${side==='a'?s.a:s.b}</span>`).join('')}</span>`;
  }else if(rk&&!m.done&&m.live){
   const gVal=side==='a'?(m.live.ga||0):(m.live.gb||0);
   const [la,lb]=ptLabels(m.live.pa||0,m.live.pb||0,m.live.isTb,m.live.isSuperTb,t.goldenPoint);
   const pVal=side==='a'?la:lb;
   setMini=`<span class="set-mini">${(m.live.sets||[]).map(s=>`<span>${side==='a'?s.a:s.b}</span>`).join('')}<span>${gVal}</span><span style="background:#e0e7ff;color:#001489">${pVal}</span></span>`;
  }
  return `<div class="tr ${win?'w':''} ${lose?'l':''}"><span class="tn"><b>${esc(x.name)}</b><i>${esc(namesOf(x))}</i></span>${setMini}${sr&&!setMini?`<span class="ar">${x.avg.toFixed(1)}</span>`:''}<span class="sc">${score==null?'':score}</span></div>`;
 };
 let lines='',cards='',heads='';
 for(let r=0;r<R;r++)heads+=`<div class="rh" style="left:${r*(W+GX)}px;width:${W}px">${esc(koName(t,r))}</div>`;
 heads+=`<div class="rh" style="left:${R*(W+GX)}px;width:155px;color:#001489">CAMPEÓN</div>`;
 ko.forEach(m=>{
  const x=m.round*(W+GX),y=TOP+pos[m.id],w=winnerOf(m),ready=m.a&&m.b;
  [m.srcA,m.srcB].filter(Boolean).forEach(id=>{const k=byId[id],x1=k.round*(W+GX)+W,y1=TOP+pos[k.id]+H/2,y2=y+H/2,xm=x1+GX/2;lines+=`<path d="M${x1} ${y1}H${xm}V${y2}H${x}" fill="none" stroke="${k.done?'#001489':'#b8c4d9'}" stroke-width="2"/>`;});
  cards+=`<div class="mc ${ready&&!m.done?'play':''} ${m===final?'fin':''}" data-a="match" data-id="${m.id}" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px">${row(m,'a',m.a,m.sa,m.done&&w===m.a,m.done&&w===m.b,m.srcA)}${row(m,'b',m.b,m.sb,m.done&&w===m.b,m.done&&w===m.a,m.srcB)}</div>`;
 });
 const fx=(R-1)*(W+GX)+W,fy=TOP+pos[final.id]+H/2,tx=R*(W+GX);
 lines+=`<path d="M${fx} ${fy}H${tx}" fill="none" stroke="${final.done?'#001489':'#b8c4d9'}" stroke-width="2"/>`;
 const ch=t.champion?tm(t,t.champion):null;
 const trophyBox=`<div class="trophy-col" style="left:${tx}px;top:${Math.max(TOP,fy-68)}px;width:155px;height:136px"><div style="color:${ch?'#eab308':'#64748b'}">${ic('trophy',42)}</div><div style="font-size:10px;font-weight:800;color:#64748b;margin-top:6px;letter-spacing:.06em">${ch?'CAMPEÓN':'POR DECIDIR'}</div><div style="font-size:13px;font-weight:900;color:#001489;margin-top:2px;line-height:1.2">${ch?esc(ch.name):'¿?'}</div></div>`;
 return `<div class="bk" id="bracket"><div class="bki" style="width:${tx+160}px;height:${ht}px"><svg width="${tx+160}" height="${ht}">${lines}</svg>${heads}${cards}${trophyBox}</div></div><div class="mu sm" style="text-align:center;margin-top:8px">Desliza el cuadro · toca un partido para el marcador</div>`;
}

/* ===== Modales de Marcador ===== */
function scoreModal(){
 const t=cur(),m=t.matches.find(x=>x.id===M.id),A=tm(t,m.a),B=tm(t,m.b),o=odds(t,m),sr=showR(t);
 const side=(x,k,v)=>`<div class="side"><div class="n">${esc(x.name)}</div><div class="pl">${esc(namesOf(x))}</div><div class="big">${v}</div><div class="pm"><button data-a="sc" data-s="${k}" data-d="-1">−</button><button data-a="sc" data-s="${k}" data-d="1">+</button></div>${sr?`<div class="mu sm" style="margin-top:8px">Media ${x.avg.toFixed(1)} · <span class="odds">x${k==='a'?o.a:o.b}</span></div>`:''}</div>`;
 return `<div class="sheetbar"></div><div class="row"><h3 class="sp" style="margin:0">${esc(mLabel(t,m))}</h3><span class="tag">${m.stage==='k'?'Sin empates':'Empate permitido'}</span></div>
  <div class="sb">${side(A,'a',M.sa)}<div class="vs">VS</div>${side(B,'b',M.sb)}</div>
  ${M.coin?`<div class="bal ok">Saca / elige campo: ${esc(M.coin)}</div>`:''}
  <div class="btns"><button class="btn" data-a="coinDraw">${ic('coin')} Sorteo de saque</button><button class="btn pri" data-a="saveScore">Guardar</button></div>
  <button class="btn blk" style="margin-top:8px" data-a="closeM">Cancelar</button>
  ${m.done?`<button class="btn red blk" style="margin-top:8px" data-a="clearScore">Borrar resultado</button>`:''}`;
}

function pingPongScoreModal(t,m,A,B,fmt,rs){
 const setWins=racketSetsWon(rs.sets), currentA=rs.pa,currentB=rs.pb;
 const totalCols=Math.max(1,fmt.setsToWin);
 const status=rs.finished
  ? `<div class="tb-badge fin">🏆 Partido completado · Gana <b>${esc(setWins.sa>=fmt.setsToWin?A.name:B.name)}</b></div>`
  : `<div class="tb-badge ${currentA>=10&&currentB>=10?'deuce':'tb'}">🏓 ${fmt.pointsToWin===21?'A 21 puntos':'Set a 11 puntos'} · ${currentA===10&&currentB===10?'10-10: ventaja de 2':'Cada peloteo = 1 punto'}</div>`;
 const setCells=(side)=>Array.from({length:totalCols},(_,i)=>{
  const set=rs.sets[i];
  if(set)return `<td class="r-set">${set[side]}</td>`;
  if(!rs.finished&&i===rs.sets.length)return `<td class="r-set cur">${side==='a'?currentA:currentB}</td>`;
  return `<td class="r-set" style="opacity:.35">-</td>`;
 }).join('');
 const bestLabel=fmt.pointsToWin===21?'A 21 puntos':`Al mejor de ${fmt.setsToWin===3?5:7} sets · sets a 11`;
 const body=`
  <div class="racket-board">
   <table class="rk-tb">
    <thead><tr><th class="tl">Jugador / Pareja</th><th>Sets</th>${Array.from({length:totalCols},(_,i)=>`<th>S${i+1}</th>`).join('')}<th>Pts</th></tr></thead>
    <tbody>
     <tr><td class="tnm">${esc(A.name)}<small>${esc(namesOf(A))}</small></td><td class="r-sets-tot">${setWins.sa}</td>${setCells('a')}<td class="r-pt">${rs.finished?'—':currentA}</td></tr>
     <tr><td class="tnm">${esc(B.name)}<small>${esc(namesOf(B))}</small></td><td class="r-sets-tot">${setWins.sb}</td>${setCells('b')}<td class="r-pt">${rs.finished?'—':currentB}</td></tr>
    </tbody>
   </table>
  </div>
  ${status}
  <div class="rk-pad">
   <div class="rk-side">
    <div class="rn">${esc(A.name)}</div>
    <div class="pt-big">${rs.finished?setWins.sa:currentA}</div>
    <button class="pt-btn" data-a="rkPt" data-s="a" ${rs.finished?'disabled':''}>+ Punto</button>
   </div>
   <div class="rk-side">
    <div class="rn">${esc(B.name)}</div>
    <div class="pt-big">${rs.finished?setWins.sb:currentB}</div>
    <button class="pt-btn" data-a="rkPt" data-s="b" ${rs.finished?'disabled':''}>+ Punto</button>
   </div>
  </div>
  <div class="btns" style="margin-bottom:8px">
   <button class="btn sm2" data-a="rkUndo" ${M.hist.length?'':'disabled'}>${ic('undo',15)} Deshacer punto</button>
   <button class="btn sm2" data-a="rkReset">Reiniciar marcador</button>
  </div>
  ${M.coin?`<div class="bal ok" style="margin:6px 0">Saca: ${esc(M.coin)}</div>`:''}
  <div class="btns" style="margin-top:8px">
   <button class="btn" data-a="coinDraw">${ic('coin')} Sorteo saque</button>
   ${rs.finished?`<button class="btn pri" data-a="saveRacketScore">Guardar resultado</button>`:`<button class="btn cyan" data-a="saveRacketLive">Guardar en curso</button>`}
  </div>`;
 return `<div class="sheetbar"></div>
  <div class="row" style="margin-bottom:10px">
   <div class="sp"><h3 style="margin:0">🏓 ${esc(mLabel(t,m))}</h3><div class="mu sm">${esc(fmt.n)} · ${bestLabel}</div></div>
   <span class="tag">${esc(t.sportName)}</span>
  </div>
  ${body}
  <button class="btn blk" style="margin-top:8px" data-a="closeM">Cerrar</button>
  ${m.done||m.live?`<button class="btn red blk" style="margin-top:8px" data-a="clearScore">Borrar resultado</button>`:''}`;
}

function racketScoreModal(){
 const t=cur(),m=t.matches.find(x=>x.id===M.id),A=tm(t,m.a),B=tm(t,m.b);
 const fmt=racketFmt(t),rs=M.rs;
 if(fmt.pingpong)return pingPongScoreModal(t,m,A,B,fmt,rs);
 const {sa,sb}=racketSetsWon(rs.sets);
 const [la,lb]=ptLabels(rs.pa,rs.pb,rs.isTb,rs.isSuperTb,false);
 const maxCols=fmt.shortMode?0:3;
 let statusBadge='';
 if(rs.finished){
  const wTeam=sa>sb?A:B;
  statusBadge=`<div class="tb-badge fin">🏆 Partido completado · Gana <b>${esc(wTeam.name)}</b> (${sa}-${sb})</div>`;
 }else if(fmt.shortMode){
  statusBadge=`<div class="tb-badge tb">🎾 JUEGO CORTO · Gana la primera pareja que consiga 2 juegos</div>`;
 }else if(rs.isSuperTb){
  statusBadge=`<div class="tb-badge tb">🔥 SUPER TIE-BREAK · A 10 puntos (diferencia de 2)</div>`;
 }else if(rs.isTb){
  statusBadge=`<div class="tb-badge tb">🔥 TIE-BREAK (6-6) · A 7 puntos (diferencia de 2)</div>`;
 }else if(rs.pa>=3&&rs.pb>=3&&rs.pa===rs.pb){
  statusBadge=`<div class="tb-badge deuce">⚖️ IGUALES (40 - 40) · Hace falta ventaja (AD) + punto</div>`;
 }
 let setColsHead='',setColsA='',setColsB='';
 for(let i=0;i<maxCols;i++){
  const doneSet=rs.sets[i];
  const isCur=!rs.finished&&i===rs.sets.length;
  const colLbl=(fmt.superTb&&i===2)?'STB':'S'+(i+1);
  setColsHead+=`<th>${colLbl}</th>`;
  if(doneSet){
   const subA=doneSet.tbA!=null?`<sup style="font-size:9px;opacity:.8">${doneSet.tbA}</sup>`:'';
   const subB=doneSet.tbB!=null?`<sup style="font-size:9px;opacity:.8">${doneSet.tbB}</sup>`:'';
   setColsA+=`<td class="r-set">${doneSet.a}${subA}</td>`;
   setColsB+=`<td class="r-set">${doneSet.b}${subB}</td>`;
  }else if(isCur){
   setColsA+=`<td class="r-set cur">${rs.isSuperTb?'-':rs.ga}</td>`;
   setColsB+=`<td class="r-set cur">${rs.isSuperTb?'-':rs.gb}</td>`;
  }else{
   setColsA+=`<td class="r-set" style="opacity:.35">-</td>`;
   setColsB+=`<td class="r-set" style="opacity:.35">-</td>`;
  }
 }
 let body='';
 if(M.tab==='live'||fmt.shortMode){
  body=`
   <div class="racket-board">
    <table class="rk-tb">
     <thead><tr><th class="tl">Pareja / Jugador</th><th>${fmt.shortMode?'Juegos':'Sets'}</th>${setColsHead}<th>${rs.isTb||rs.isSuperTb?'TB':'Pts'}</th></tr></thead>
     <tbody>
      <tr><td class="tnm">${esc(A.name)}<small>${esc(namesOf(A))}</small></td><td class="r-sets-tot">${fmt.shortMode?rs.ga:sa}</td>${setColsA}<td class="r-pt">${rs.finished?'—':la}</td></tr>
      <tr><td class="tnm">${esc(B.name)}<small>${esc(namesOf(B))}</small></td><td class="r-sets-tot">${fmt.shortMode?rs.gb:sb}</td>${setColsB}<td class="r-pt">${rs.finished?'—':lb}</td></tr>
     </tbody>
    </table>
   </div>
   ${statusBadge}
   <div class="rk-pad">
    <div class="rk-side">
     <div class="rn">${esc(A.name)}</div>
     <div class="pt-big">${rs.finished?sa:la}</div>
     <button class="pt-btn" data-a="rkPt" data-s="a" ${rs.finished?'disabled':''}>+ Punto</button>
     ${!rs.finished&&!rs.isTb&&!rs.isSuperTb&&!fmt.shortMode?`<button class="gm-btn" data-a="rkGm" data-s="a">+1 Juego directo</button>`:''}
    </div>
    <div class="rk-side">
     <div class="rn">${esc(B.name)}</div>
     <div class="pt-big">${rs.finished?sb:lb}</div>
     <button class="pt-btn" data-a="rkPt" data-s="b" ${rs.finished?'disabled':''}>+ Punto</button>
     ${!rs.finished&&!rs.isTb&&!rs.isSuperTb&&!fmt.shortMode?`<button class="gm-btn" data-a="rkGm" data-s="b">+1 Juego directo</button>`:''}
    </div>
   </div>
   <div class="btns" style="margin-bottom:8px">
    <button class="btn sm2" data-a="rkUndo" ${M.hist.length?'':'disabled'}>${ic('undo',15)} Deshacer punto</button>
    <button class="btn sm2" data-a="rkReset">Reiniciar marcador</button>
   </div>
   ${M.coin?`<div class="bal ok" style="margin:6px 0">Saca / elige campo: ${esc(M.coin)}</div>`:''}
   <div class="btns" style="margin-top:8px">
    <button class="btn" data-a="coinDraw">${ic('coin')} Sorteo saque</button>
    ${rs.finished?`<button class="btn pri" data-a="saveRacketScore">Guardar resultado</button>`:`<button class="btn cyan" data-a="saveRacketLive">Guardar en curso</button>`}
   </div>`;
 }else{
  let curSa=0,curSb=0,cards='';
  for(let i=0;i<M.manSets.length;i++){
   const s=M.manSets[i];
   const isStb=fmt.superTb&&i===2;
   const disabledByPrev=(curSa>=fmt.setsToWin||curSb>=fmt.setsToWin);
   const showTb=!isStb&&((s.a===7&&s.b===6)||(s.a===6&&s.b===7));
   if(!disabledByPrev){
    if(isStb){if(Math.max(s.a,s.b)>=10&&Math.abs(s.a-s.b)>=2){if(s.a>s.b)curSa++;else curSb++;}}
    else if(isValidClassicSet(s.a,s.b)){if(s.a>s.b)curSa++;else curSb++;}
   }
   cards+=`<div class="mset-card" style="${disabledByPrev?'opacity:.42':''}">
    <div class="mset-head"><b style="font-size:13px">${isStb?'🔥 Super Tie-break (a 10 pts)':'Set '+(i+1)}</b><span class="mu sm">${isStb?'Diferencia de 2':'6 juegos (dif. 2) · 7-5 · 7-6 TB'}</span></div>
    <div class="mset-row">
     <div style="text-align:center"><div class="mu sm" style="font-weight:700;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(A.name)}</div>
      <div class="mset-ctl"><button data-a="rkMan" data-idx="${i}" data-f="a" data-d="-1" ${disabledByPrev?'disabled':''}>−</button><b>${s.a}</b><button data-a="rkMan" data-idx="${i}" data-f="a" data-d="1" ${disabledByPrev?'disabled':''}>+</button></div>
     </div>
     <div class="vs">–</div>
     <div style="text-align:center"><div class="mu sm" style="font-weight:700;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(B.name)}</div>
      <div class="mset-ctl"><button data-a="rkMan" data-idx="${i}" data-f="b" data-d="-1" ${disabledByPrev?'disabled':''}>−</button><b>${s.b}</b><button data-a="rkMan" data-idx="${i}" data-f="b" data-d="1" ${disabledByPrev?'disabled':''}>+</button></div>
     </div>
    </div>
    ${showTb?`<div class="mset-tb"><span>🔥 Tie-break:</span>
     <div class="mset-ctl"><button data-a="rkMan" data-idx="${i}" data-f="tbA" data-d="-1">−</button><b>${s.tbA}</b><button data-a="rkMan" data-idx="${i}" data-f="tbA" data-d="1">+</button></div>
     <span>–</span>
     <div class="mset-ctl"><button data-a="rkMan" data-idx="${i}" data-f="tbB" data-d="-1">−</button><b>${s.tbB}</b><button data-a="rkMan" data-idx="${i}" data-f="tbB" data-d="1">+</button></div>
    </div>`:''}
   </div>`;
  }
  body=`<div class="mu sm" style="margin-bottom:8px">Introduce directamente los juegos de cada set. Si acaba 7-6 o 6-7 podrás ajustar los puntos del tie-break.</div>
   ${cards}
   <div class="bal nu" style="margin:8px 0">Sets totales: <b>${esc(A.name)} ${curSa} – ${curSb} ${esc(B.name)}</b></div>
   ${M.coin?`<div class="bal ok" style="margin:6px 0">Saca / elige campo: ${esc(M.coin)}</div>`:''}
   <div class="btns" style="margin-top:8px"><button class="btn" data-a="coinDraw">${ic('coin')} Sorteo saque</button><button class="btn pri" data-a="saveRacketScore">Guardar resultado</button></div>`;
 }
 return `<div class="sheetbar"></div>
  <div class="row" style="margin-bottom:10px">
   <div class="sp"><h3 style="margin:0">🎾 ${esc(mLabel(t,m))}</h3><div class="mu sm">${esc(fmt.n)} · Puntuación 15/30/40/AD</div></div>
   <span class="tag">${esc(t.sportName)}</span>
  </div>
  <div class="stab">
   <button class="${M.tab==='live'?'on':''}" data-a="rkTab" data-id="live">Marcador en vivo</button>
   ${!fmt.shortMode?`<button class="${M.tab==='manual'?'on':''}" data-a="rkTab" data-id="manual">Poner sets manual</button>`:''}
  </div>
  ${body}
  <button class="btn blk" style="margin-top:8px" data-a="closeM">Cerrar</button>
  ${m.done||m.live?`<button class="btn red blk" style="margin-top:8px" data-a="clearScore">Borrar resultado</button>`:''}`;
}