'use strict';

/* ===== EXPERIENCIA DE TRAYECTORIA Y RECOMPENSAS POR LOGRO ===== */
const ACH_XP_THRESHOLDS={common:0,special:3,epic:8,legendary:15};
const ACH_TIER_ORDER=['legendary','epic','special','common'];
const ACH_CHAINS={common:2,special:5,epic:12,legendary:25};

function playerExperience(pid,extraTournament=null){
 let xp=0;
 (S.tournaments||[]).forEach(t=>{
  if(t.status!=='done'||!t.finishedAt)return;
  const played=(t.teams||[]).some(team=>(team.pl||[]).some(p=>p.id===pid));
  if(played)xp+=achievementSportWeight(t.sport);
 });
 if(extraTournament&&extraTournament.status==='done'&&extraTournament.finishedAt&&!S.tournaments.some(t=>t.id===extraTournament.id)){
  const played=(extraTournament.teams||[]).some(team=>(team.pl||[]).some(p=>p.id===pid));
  if(played)xp+=achievementSportWeight(extraTournament.sport);
 }
 return Math.round(xp*10)/10;
}
function teamExperience(t,teamId,includeCurrent=false){
 const team=tm(t,teamId);
 if(!team||!team.pl||!team.pl.length)return 0;
 return Math.min(...team.pl.map(p=>playerExperience(p.id,includeCurrent?t:null)));
}
function achievementTierUnlocked(t,teamId,tier,includeCurrent=false){
 return teamExperience(t,teamId,includeCurrent)>=ACH_XP_THRESHOLDS[tier];
}

/* ===== CATÁLOGO DE LOGROS ===== */
const ACH_RARITIES=[
 {id:'common',name:'Común',count:30,color:'Gris / azul'},
 {id:'special',name:'Especial',count:30,color:'Naranja'},
 {id:'epic',name:'Épico',count:30,color:'Morado'},
 {id:'legendary',name:'Legendario',count:5,color:'Arcoíris'}
];
const ACH_TITLES={
 common:['El currante','La roca','El reloj suizo','El seguro de vida','El constante','El resistente','El especialista','El cumplidor','El competitivo','El veterano','El paciente','El luchador','El fiable','El incansable','El estratega','El trabajador','El superviviente','El aplicado','El regular','El todoterreno','El compañero ideal','El guerrero','El disciplinado','El oportunista','El de sangre fría','El muro','El optimista','El tapado','El serio candidato','El que nunca falla'],
 special:['El matagigantes','La revelación','El verdugo','El francotirador','El cazador','El cirujano','El domador','El especialista en finales','El rompepronósticos','El rey del desempate','El aspirante','El dueño de la pista','El salvapartidos','El as bajo la manga','El estratega maestro','El golpe de autoridad','El muro infranqueable','El conquistador','El depredador','El líder silencioso','El ejecutor','El que da la campanada','El rival incómodo','El especialista en presión','El dominador','El imparable','El martillo','El hombre del momento','El rival a batir','El efectivo'],
 epic:['La apisonadora','El intocable','El titán','El señor del torneo','El verdugo de favoritos','El superviviente definitivo','El muro de hormigón','El depredador de finales','El dueño del destino','El campeón imposible','El as de ases','El estratega supremo','El corazón de acero','El conquistador absoluto','El fenómeno','El huracán','El coloso','El maestro de maestros','El elegido','El gigante silencioso','El rey de reyes','El ciclón','El implacable','El auténtico campeón','El dominador absoluto','El jugador franquicia','La leyenda emergente','El maestro táctico','El implacable del grupo','El número uno'],
 legendary:['La leyenda del finde','La gesta imposible','El elegido','El invencible absoluto','El nombre que queda en la historia']
};
const ACH_PRIZES={
 common:['Premio a la constancia','Premio al esfuerzo','Premio al juego limpio','Premio al compañerismo','Premio a la regularidad','Premio al oficio','Premio a la resistencia','Premio a la paciencia','Premio a la concentración','Premio al compromiso','Premio al trabajo en equipo','Premio a la deportividad','Premio al pundonor','Premio a la fiabilidad','Premio al espíritu competitivo','Premio a la adaptación','Premio a la perseverancia','Premio a la sangre fría','Premio al equilibrio','Premio al talento silencioso','Premio al progreso','Premio a la veteranía','Premio a la inteligencia','Premio a la consistencia','Premio al sacrificio','Premio al mérito','Premio al buen rollo','Premio al competidor','Premio a la eficacia','Premio al juego sólido'],
 special:['Premio a la sorpresa del torneo','Premio al golpe de autoridad','Premio al mejor final','Premio al matagigantes','Premio a la mejor estrategia','Premio al momento decisivo','Premio al mayor progreso','Premio a la actuación revelación','Premio al mejor desempate','Premio al rival más duro','Premio a la regularidad premium','Premio a la mejor defensa','Premio al ataque más eficaz','Premio al mejor compañero','Premio al espíritu ganador','Premio a la sangre fría','Premio al factor sorpresa','Premio al esfuerzo extra','Premio al dominio inesperado','Premio al punto de inflexión','Premio al competidor total','Premio al mejor rendimiento','Premio al mejor duelo','Premio a la resiliencia','Premio al más decisivo','Premio al juego inteligente','Premio a la gran campanada','Premio al acierto','Premio al precisión','Premio al empuje'],
 epic:['Premio al torneo perfecto','Premio al dominio absoluto','Premio a la final legendaria','Premio a la gesta del torneo','Premio al campeón de campeones','Premio al matagigantes definitivo','Premio al rendimiento extraordinario','Premio a la hazaña imposible','Premio al muro impenetrable','Premio al desenlace histórico','Premio al golpe maestro','Premio a la resistencia titánica','Premio al duelo del año','Premio a la actuación monumental','Premio al espíritu indomable','Premio al triunfo heroico','Premio al dominio incontestable','Premio al superviviente','Premio al rey de la presión','Premio al talento excepcional','Premio a la final de infarto','Premio a la gesta colectiva','Premio al jugador total','Premio al equipo perfecto','Premio a la temporada de ensueño','Premio a la hazaña irrepetible','Premio al campeón indiscutible','Premio al momento eterno','Premio a la superioridad','Premio al maestro'],
 legendary:['Premio a la leyenda del finde','Premio a la hazaña irrepetible','Premio al dominio legendario','Premio al campeón inmortal','Premio a la gloria rural']
};

const achScope=t=>{
 if(t.mode==='strokes'||t.sport==='golf')return 'individual';
 const sizes=(t.teams||[]).map(x=>(x.pl||[]).length),mx=Math.max(1,...sizes);
 return mx===1?'individual':mx===2?'parejas':'equipos';
};
const achUnitName=(t,id)=>{
 const x=(t.teams||[]).find(z=>z.id===id);
 return x?(x.pl||[]).map(p=>(p.emoji||'')+' '+p.name).join(' & ')||x.name:'Participante';
};
function achMetrics(t,id){
 const ms=(t.matches||[]).filter(m=>m.done&&(m.a===id||m.b===id));
 let wins=0,losses=0,forPts=0,against=0,close=0,largest=0;
 ms.forEach(m=>{
  const side=m.a===id,own=Number(side?m.sa:m.sb)||0,opp=Number(side?m.sb:m.sa)||0;
  forPts+=own;against+=opp;largest=Math.max(largest,Math.abs(own-opp));
  if(own>opp){wins++;if(own-opp===1)close++;}else if(own<opp)losses++;
 });
 return {played:ms.length,wins,losses,forPts,against,close,largest,rate:ms.length?wins/ms.length:0};
}

/* Obtiene todos los logros de un partido (soporta formato nuevo array y antiguo objeto) */
function matchAchList(m){
 if(!m)return [];
 if(Array.isArray(m.achievements))return m.achievements;
 if(m.achievement)return [m.achievement];
 return [];
}

/* Títulos que ya posee un jugador en todo su historial */
function ownedTitlesByPlayer(pid){
 const owned=new Set();
 (S.tournaments||[]).forEach(t=>{
  const teamIds=new Set((t.teams||[]).filter(tm=>(tm.pl||[]).some(p=>p.id===pid)).map(tm=>tm.id));
  if(!teamIds.size)return;
  (t.matches||[]).forEach(m=>{
   if(!m.done)return;
   matchAchList(m).forEach(a=>{if(teamIds.has(a.unit)&&a.title)owned.add(a.title);});
  });
  (t.achievements||[]).forEach(a=>{if(teamIds.has(a.unit)&&a.title)owned.add(a.title);});
 });
 return owned;
}

/* Cuenta cuántos logros lleva ya un jugador en el torneo actual (filtro duro máx. 3) */
function countPlayerAchInTournament(t,pid){
 const teamIds=new Set((t.teams||[]).filter(tm=>(tm.pl||[]).some(p=>p.id===pid)).map(tm=>tm.id));
 if(!teamIds.size)return 0;
 let count=0;
 (t.matches||[]).forEach(m=>{
  if(!m.done)return;
  matchAchList(m).forEach(a=>{if(teamIds.has(a.unit))count++;});
 });
 (t.achievements||[]).forEach(a=>{if(teamIds.has(a.unit))count++;});
 return count;
}

/* Comprueba si todos los jugadores del equipo tienen hueco (<3 en el torneo) */
function teamCanReceiveAch(t,teamId){
 const team=tm(t,teamId);
 if(!team||!team.pl||!team.pl.length)return false;
 return team.pl.every(p=>countPlayerAchInTournament(t,p.id)<3);
}

/* Elige un título NO repetido dentro del tier exacto (sin saltar a tiers superiores) */
function pickUniqueFromTier(t,teamId,tier,seed,preferredTitle=null){
 const team=tm(t,teamId);
 if(!team||!team.pl||!team.pl.length)return null;
 const ownedAll=new Set();
 team.pl.forEach(p=>ownedTitlesByPlayer(p.id).forEach(title=>ownedAll.add(title)));
 if(preferredTitle&&!ownedAll.has(preferredTitle))return preferredTitle;
 const pool=(ACH_TITLES[tier]||[]).filter(title=>!ownedAll.has(title));
 if(!pool.length)return null;
 return pool[Math.abs(seed)%pool.length];
}

function didWinnerComeBack(m,wid){
 if(!wid||!Array.isArray(m.sets)||m.sets.length<2)return false;
 const isA=(wid===m.a);
 const first=m.sets[0];
 if(!first)return false;
 return isA?(first.a<first.b):(first.b<first.a);
}

/* Genera logros del partido:
   - Ganador: puede acceder hasta su tier máximo por XP si hizo mérito real.
   - Perdedor: tope en 'special' (nunca epic ni legendary) y solo si dio guerra de verdad. */
function buildMatchAchievements(t,m){
 if(!m||!m.done||m.sa===m.sb)return [];
 const wid=winnerOf(m),lid=loserOf(m);
 if(!wid||!lid||m.a===m.b)return [];
 const out=[];
 const margin=Math.abs((Number(m.sa)||0)-(Number(m.sb)||0));
 const isComeback=didWinnerComeBack(m,wid);
 const scope=achScope(t);

 /* 1. Evaluación del GANADOR */
 const hasWinnerMerit=isComeback||margin===1||margin>=4;
 if(hasWinnerMerit&&teamCanReceiveAch(t,wid)){
  const x=achMetrics(t,wid);
  const maxTier=ACH_TIER_ORDER.find(tier=>achievementTierUnlocked(t,wid,tier,false))||'common';
  const tier=isComeback&&maxTier==='common'?'special':maxTier;
  const seed=x.wins*7+margin*3+(Number(m.sa)||0)+(Number(m.sb)||0);
  const title=pickUniqueFromTier(t,wid,tier,seed,isComeback?'El ave fénix':null);
  if(title){
   const prize=isComeback?'Premio a la remontada épica':ACH_PRIZES[tier][Math.abs(seed*3+5)%ACH_PRIZES[tier].length];
   const desc=isComeback
    ?'Remontada real tras perder el primer set/juego.'
    :margin===1
     ?'Victoria por la mínima: nervios de acero.'
     :'Victoria contundente. Hoy no se aceptan preguntas.';
   out.push({
    tier,title,prize,kind:'Partido',
    unit:wid,unitName:achUnitName(t,wid),scope,desc,
    chains:ACH_CHAINS[tier]||2,at:Date.now(),score:`${m.sa}-${m.sb}`
   });
  }
 }

 /* 2. Evaluación del PERDEDOR (solo si dio guerra y topado a 'common' o 'special') */
 const gaveFight=(margin===1)||(Array.isArray(m.sets)&&m.sets.length>=3);
 if(gaveFight&&teamCanReceiveAch(t,lid)){
  const xl=achMetrics(t,lid);
  const rawMax=ACH_TIER_ORDER.find(tier=>achievementTierUnlocked(t,lid,tier,false))||'common';
  const loserTier=(rawMax==='legendary'||rawMax==='epic')?'special':rawMax;
  const seedL=xl.played*11+margin*5+(Number(m.sa)||0)+(Number(m.sb)||0);
  const titleL=pickUniqueFromTier(t,lid,loserTier,seedL,null);
  if(titleL){
   const prizeL=ACH_PRIZES[loserTier][Math.abs(seedL*3+7)%ACH_PRIZES[loserTier].length];
   out.push({
    tier:loserTier,title:titleL,prize:prizeL,kind:'Partido',
    unit:lid,unitName:achUnitName(t,lid),scope,
    desc:'Derrota luchada hasta el último suspiro.',
    chains:ACH_CHAINS[loserTier]||2,at:Date.now(),score:`${m.sa}-${m.sb}`
   });
  }
 }

 return out;
}

/* Genera reconocimientos al cerrar el torneo:
   - Solo para el campeón (o invicto).
   - Respeta filtro duro de máximo 3 logros por jugador en el torneo.
   - Sin repetir títulos ya obtenidos. */
function buildTournamentBadges(t){
 const out=[],scope=achScope(t);
 if(!t.champion)return out;
 const cid=t.champion;
 if(!teamCanReceiveAch(t,cid))return out;

 let met=achMetrics(t,cid);
 if(t.mode==='strokes'){
  const lb=golfLeaderboard(t),pos=lb.findIndex(x=>x.id===cid),r=lb[pos];
  met={played:r&&r.played?r.played:0,wins:pos===0?1:0,losses:0,rate:pos===0?1:0,forPts:r?r.total:0,against:0,close:0,largest:0};
 }
 if(!met.played||met.wins<1)return out;

 const tier=ACH_TIER_ORDER.find(tr=>achievementTierUnlocked(t,cid,tr,true))||'common';
 const seed=met.wins*5+met.played*3+met.forPts;
 const isUndefeated=met.losses===0&&met.played>=2;
 const title=pickUniqueFromTier(t,cid,tier,seed,isUndefeated?'El invicto':null);
 if(!title)return out;

 const prize=isUndefeated?'Premio al campeón invicto':ACH_PRIZES[tier][Math.abs(seed*3+9)%ACH_PRIZES[tier].length];
 out.push({
  tier,title,prize,kind:'Campeón',
  unit:cid,unitName:achUnitName(t,cid),scope,
  desc:isUndefeated?`Campeón invicto en ${met.played} partido(s).`:`Campeón con ${met.wins} victoria(s) en ${met.played} partido(s).`,
  chains:ACH_CHAINS[tier]||2,at:Date.now()
 });
 return out;
}

function achCard(a,extra=''){
 const ch=a.chains?` · +${a.chains} ⛓️`:'';
 return `<div class="ach-card ${a.tier||'common'} unlocked ${extra}"><div class="ach-rarity">${a.tier==='legendary'?'✦ ':''}${esc(a.tier||'Común')}${ch}</div><div class="ach-name">${esc(a.title||'Reconocimiento')}</div>${a.prize?`<div class="ach-name" style="font-size:12px;margin-top:0">🎁 ${esc(a.prize)}</div>`:''}<div class="ach-desc">${esc(a.kind||'Logro')} · ${esc(a.unitName||'')} · ${esc(a.desc||'')}</div></div>`;
}
function achMatchReview(t,m){
 const list=matchAchList(m);if(!list.length)return '';
 const tone={common:'Buen trabajo: se ha competido y se ha sumado historia.',special:'Actuación destacada. El rival ya está buscando la revancha.',epic:'Nivelazo. De esos partidos que se recuerdan en la sobremesa.',legendary:'Se acaba de escribir una página de leyenda rural.'};
 return list.map(a=>`<div class="ach-review"><div class="row"><b class="sp">🏅 ${esc(a.unitName)} · ${esc(a.title)}</b><span class="tag">${esc(a.tier)}${a.chains?' · +'+a.chains+' ⛓️':''}</span></div><p>${esc(tone[a.tier]||'')} ${esc(a.prize||'')}</p></div>`).join('');
}
function achTournamentReview(t){
 const arr=t.achievements||[];if(!arr.length)return '';
 return `<div class="lbl">🎖️ Reconocimientos del torneo</div><div class="ach-grid">${arr.map(a=>achCard(a)).join('')}</div>`;
}
function tournamentAchievementsByPlayer(t){
 const records=[];
 (t.matches||[]).forEach((m,mi)=>{
  if(!m.done)return;
  matchAchList(m).forEach((a,idx)=>records.push({a,key:`${t.id}:m:${m.id||mi}:${idx}`,source:'Partido'}));
 });
 (t.achievements||[]).forEach((a,ai)=>records.push({a,key:`${t.id}:t:${ai}`,source:'Torneo'}));
 const grouped=new Map(),rank={legendary:0,epic:1,special:2,common:3};
 records.forEach(({a,key,source})=>{
  const team=(t.teams||[]).find(x=>x.id===a.unit);if(!team)return;
  (team.pl||[]).forEach(player=>{
   if(!player||!player.id)return;
   if(!grouped.has(player.id))grouped.set(player.id,{player,items:[]});
   const g=grouped.get(player.id);
   if(!g.items.some(x=>x.key===key)&&g.items.length<3)g.items.push(Object.assign({},a,{key,source,tname:t.name}));
  });
 });
 return [...grouped.values()].map(g=>{
  g.items.sort((a,b)=>(rank[a.tier]??4)-(rank[b.tier]??4)||(Number(b.at)||0)-(Number(a.at)||0));
  return g;
 }).filter(g=>g.items.length).sort((a,b)=>a.player.name.localeCompare(b.player.name,'es'));
}
function tournamentAchievementCards(t){
 const groups=tournamentAchievementsByPlayer(t);
 if(!groups.length)return '';
 return `<div class="card" style="margin-top:12px"><div class="lbl" style="margin-top:0">🏅 Logros desbloqueados en este torneo</div>${groups.map(g=>`<div style="margin-top:12px"><div class="row" style="margin-bottom:7px"><b class="sp">${esc(g.player.emoji||'')} ${esc(g.player.name)}</b><span class="tag">${g.items.length}/3 logro(s)</span></div><div class="ach-grid">${g.items.map(a=>achCard(Object.assign({},a,{kind:a.source+' · '+(a.kind||'Reconocimiento')}))).join('')}</div></div>`).join('<div class="hr"></div>')}</div>`;
}
function playerAchievements(pid){
 const out=[];
 (S.tournaments||[]).forEach(t=>{
  const group=tournamentAchievementsByPlayer(t).find(g=>g.player.id===pid);
  (group?.items||[]).forEach(a=>out.push({key:a.key,tier:a.tier,title:a.title,prize:a.prize,chains:a.chains,kind:a.source==='Partido'?'Partido':'Torneo',desc:a.desc,tname:t.name,when:a.at||t.finishedAt||0}));
 });
 const rank={legendary:0,epic:1,special:2,common:3};
 return out.sort((a,b)=>(rank[a.tier]??4)-(rank[b.tier]??4)||b.when-a.when);
}
function featuredAchievementsHTML(p,isSelf){
 const all=playerAchievements(p.id);
 const selected=(p.featuredAchievements||[]).filter(k=>all.some(a=>a.key===k)).slice(0,3);
 const featured=selected.map(k=>all.find(a=>a.key===k)).filter(Boolean);
 return `<div class="hr"></div>
  <div class="row"><div class="sp"><div class="lbl" style="margin:0">🏅 Escaparate de logros</div><div class="mu sm">${featured.length}/3 insignias destacadas</div></div></div>
  ${featured.length?`<div class="ach-grid" style="margin-top:10px">${featured.map(a=>achCard(a)).join('')}</div>`:`<div class="bal nu" style="margin:10px 0">${isSelf?'Elige hasta tres logros para presumir delante de tus rivales.':'Este jugador todavía no ha elegido sus insignias.'}</div>`}
  ${isSelf?`<div class="lbl">Tus tres insignias públicas</div>
   ${all.length?`<div class="ach-pick-list">${all.map(a=>`<label class="ach-pick"><input type="checkbox" data-c="featuredAch" data-id="${esc(a.key)}" ${selected.includes(a.key)?'checked':''} ${!selected.includes(a.key)&&selected.length>=3?'disabled':''}><span class="ach-card ${a.tier} unlocked"><span class="ach-rarity">${esc(a.tier||'Común')} · ${esc(a.kind)}</span><span class="ach-name">${esc(a.title)}</span>${a.prize?`<span class="ach-name" style="font-size:12px">🎁 ${esc(a.prize)}</span>`:''}<span class="ach-desc">${esc(a.desc||'')} · ${esc(a.tname)}</span></span></label>`).join('')}</div>`:`<div class="empty">Cuando consigas logros, podrás escoger aquí tus tres favoritos.</div>`}
  `:''}
  <div class="lbl" style="margin-top:14px">Todos los logros conseguidos · ${all.length}</div>
  ${all.length?`<div class="ach-grid">${all.map(a=>achCard(a)).join('')}</div>`:`<div class="empty">Todavía no ha desbloqueado ningún logro.</div>`}`;
}
function achWeekendReview(){
 const reports=S.weekendReports||[],last=reports[reports.length-1]||null;
 const since=last?(last.closedAt||0):Date.now()-7*86400000;
 const recent=S.tournaments.filter(t=>t.status==='done'&&(t.finishedAt||t.createdAt||0)>since);
 const chosen=last?S.tournaments.filter(t=>(last.tids||[]).includes(t.id)):recent;
 const badges=chosen.flatMap(t=>(t.matches||[]).filter(m=>m.done).flatMap(m=>matchAchList(m).map(a=>Object.assign({tname:t.name},a))).concat((t.achievements||[]).map(a=>Object.assign({tname:t.name},a))));
 const legendary=badges.filter(a=>a.tier==='legendary');
 const champions=chosen.map(t=>{const x=tm(t,t.champion);return x?`${x.name} (${t.name})`:null;}).filter(Boolean);
 const lines=badges.slice().sort((a,b)=>({legendary:0,epic:1,special:2,common:3}[a.tier]-({legendary:0,epic:1,special:2,common:3}[b.tier]))).slice(0,6);
 const title=last?'ÚLTIMO FINDE CERRADO':'VISTA PREVIA · ÚLTIMOS 7 DÍAS';
 return `<div class="card mv"><div class="row"><div class="sp"><div class="mu sm" style="font-weight:800">${title}</div><h3 style="color:#fff;margin:3px 0">${chosen.length} competición(es) cerrada(s)</h3><div class="mu sm">${badges.length} reconocimientos · ${legendary.length} legendarios</div>${last?`<div class="mu sm">Cerrado el ${fecha(last.closedAt)}</div>`:''}</div><div style="font-size:34px">🏆</div></div><div class="hr" style="background:rgba(255,255,255,.2)"></div><b>Campeones:</b><div class="mu sm">${champions.map(esc).join(' · ')||'Sin campeones registrados'}</div>${isAdmin?`<button class="btn cyan blk" style="margin-top:12px" data-a="closeWeekend">🔒 Cerrar finde y guardar crónica</button>`:''}</div>${lines.length?`<div class="lbl">Momentazos del finde</div><div class="ach-grid">${lines.map(a=>achCard(a)).join('')}</div>`:'<div class="empty">Todavía no hay reconocimientos para este finde.</div>'}`;
}
function closeWeekend(){
 if(!isAdmin){toast('Solo Admin puede cerrar el finde');return;}
 const since=(S.weekendReports||[]).slice(-1)[0]?.closedAt||0;
 const tids=S.tournaments.filter(t=>t.status==='done'&&(t.finishedAt||t.createdAt||0)>since).map(t=>t.id);
 if(!tids.length){toast('No hay torneos nuevos terminados desde el último cierre');return;}
 S.weekendReports=S.weekendReports||[];
 S.weekendReports.push({id:uid(),closedAt:Date.now(),tids});
 syncPaths([['weekendReports',S.weekendReports]]);
 render();toast('🏆 Crónica del finde guardada');
}