'use strict';

function vApuestas(){
 ensureBank();
 const curMe=me();
 const myBal=curMe?(S.bank[curMe.id]||0):0;
 const rk=S.players.slice().sort((a,b)=>(S.bank[b.id]||0)-(S.bank[a.id]||0));
 const open=[];
 const golfLive=live().filter(t=>t.mode==='strokes');
 live().forEach(t=>t.matches.filter(m=>!m.done&&m.a&&m.b).slice(0,8).forEach(m=>open.push({t,m})));
 const recentRewards=(S.rewardsLog||[]).filter(r=>r.amt>0).slice().reverse().slice(0,8);
 return `<div class="card mv">
   <div class="row">
    <div class="sp">
     <h3 style="margin:0 0 2px;color:#fff">Apuestas y Ventajas</h3>
     <div class="mu sm">${curMe?`Perfil: <b>${esc(curMe.emoji+' '+curMe.name)}</b> · Saldo: <b>${myBal} ⛓️</b>`:'Pulsa «Entrar» para apostar o canjear ventajas.'}</div>
    </div>
    <button class="btn sm2 cyan" data-a="openWelcome">${curMe?'Cambiar':'Entrar'}</button>
   </div>
  </div>
  ${golfLive.length?`
   <div class="lbl">⛳ Ganador del recorrido de Golf</div>
   ${golfLive.map(t=>`<div class="card">
    <div class="row" style="margin-bottom:6px">
     <span class="mu sm" style="font-weight:700">${esc(t.name)} · ${t.holes||9} hoyos</span>
     <span class="tag">${pl(S.bets.filter(b=>b.tid===t.id&&b.isOutright).length,'apuesta','apuestas')}</span>
    </div>
    <div class="chips" style="margin-bottom:8px">
     ${t.teams.map(x=>`<span class="chip">${esc(x.name)} <span class="odds">x${golfOutrightOdds(t,x.id)}</span></span>`).join('')}
    </div>
    <button class="btn pri blk" data-a="golfBetOpen" data-tid="${t.id}">Apostar al ganador del recorrido</button>
   </div>`).join('')}
  `:''}
  <div class="lbl">Partidos abiertos a apuestas</div>
  ${open.length?open.map(({t,m})=>{
   const o=odds(t,m),A=tm(t,m.a),B=tm(t,m.b);
   const amIPlaying=curMe&&[...(A.pl||[]),...(B.pl||[])].some(p=>p.id===curMe.id);
   return `<div class="card">
    <div class="row" style="margin-bottom:4px">
     <span class="mu sm" style="font-weight:700">${esc(t.name)} · ${esc(mLabel(t,m))}</span>
     <span class="tag">${pl(S.bets.filter(b=>b.mid===m.id).length,'apuesta','apuestas')}</span>
    </div>
    <div class="bet-match-box">
     <div class="bet-team-col">
      <div class="bet-team-title"><span>${esc(A.name)}</span><span class="odds">x${o.a}</span></div>
      <div class="bet-members">${esc(emojiNamesOf(A))}</div>
     </div>
     <div class="vs">VS</div>
     <div class="bet-team-col r">
      <div class="bet-team-title"><span>${esc(B.name)}</span><span class="odds">x${o.b}</span></div>
      <div class="bet-members">${esc(emojiNamesOf(B))}</div>
     </div>
    </div>
    ${amIPlaying
     ?`<div class="bal nu" style="margin:8px 0 0;font-size:12px">Juegas este partido (no puedes apostar)</div>`
     :`<button class="btn pri blk" style="margin-top:8px" data-a="betOpen" data-id="${m.id}" data-tid="${t.id}">Apostar en este partido</button>`}
   </div>`;}).join(''):(!golfLive.length?`<div class="empty">${ic('dice',44)}No hay partidos ni recorridos abiertos.<br>Arranca un torneo para apostar.</div>`:'<div class="mu sm">No hay partidos cara a cara abiertos.</div>')}
  <div class="lbl">Tienda de Ventajas (Canjea tus cadenitas)</div>
  <div class="card">
   <div class="mu sm" style="margin-bottom:10px">Usa tus ganancias para conseguir ventajas o un apodo dorado:</div>
   ${PERKS.map(pk=>`<div class="perk-card">
    <div class="perk-ic">${pk.icon}</div>
    <div class="sp">
     <b style="display:block;font-size:14px">${esc(pk.name)}</b>
     <div class="mu sm">${esc(pk.desc)}</div>
    </div>
    <button class="btn gold sm2" data-a="buyPerk" data-id="${pk.id}" ${!curMe||(pk.id!=='nickname'&&myBal<pk.cost)?'disabled':''}>${pk.cost} ⛓️</button>
   </div>`).join('')}
   ${S.perksLog.length?`<div class="lbl" style="margin-top:10px">Ventajas activadas recientemente</div>${S.perksLog.slice().reverse().slice(0,5).map(l=>{const p=P(l.pid);return `<div class="rk"><div style="font-size:20px">${p?esc(p.emoji):'⚡'}</div><div class="sp"><b>${p?esc(p.name):'-'}</b> activó <b>${esc(l.name)}</b><div class="mu sm">${fecha(l.ts)}</div></div><span class="tag">-${l.cost} ⛓️</span></div>`;}).join('')}`:''}
  </div>
  <div class="lbl">Apuestas en juego</div>
  ${S.bets.filter(b=>b.st==='open').map(b=>{
   const p=P(b.pid),tt=tById(b.tid);
   if(b.isOutright){
    return `<div class="rk"><div style="font-size:22px">${p?esc(p.emoji):'?'}</div><div class="sp"><b>${p?esc(p.name):'-'}</b> → ⛳ ${tt?esc(tn(tt,b.targetTeamId)):''}</div><span class="odds">${b.amt} ⛓️ · x${b.odds}</span></div>`;
   }
   const m=tt&&tt.matches.find(x=>x.id===b.mid);
   return `<div class="rk"><div style="font-size:22px">${p?esc(p.emoji):'?'}</div><div class="sp"><b>${p?esc(p.name):'-'}</b> → ${tt&&m?esc(tn(tt,b.side==='a'?m.a:m.b)):''}</div><span class="odds">${b.amt} ⛓️ · x${b.odds}</span></div>`;
  }).join('')||'<div class="mu sm">Ninguna todavía</div>'}
  ${recentRewards.length?`<div class="lbl">Últimas recompensas ganadas</div>
  <div class="card">${recentRewards.map(r=>{const p=P(r.pid);return `<div class="rk"><div style="font-size:20px">${p?esc(p.emoji):'⛓️'}</div><div class="sp"><b>${p?esc(p.name):'-'}</b> · ${esc(r.reason)}<div class="mu sm">${esc(r.tname||'')} · ${fecha(r.ts)}</div></div><span class="tag" style="background:#dcfce7;color:#166534">+${r.amt} ⛓️</span></div>`;}).join('')}</div>`:''}
  <div class="lbl">Banco de cadenitas y Ayudas</div>
  <div class="card">
   <div class="mu sm" style="margin-bottom:8px">Ganas <b>+10 ⛓️</b> por victoria, <b>+5 a +25 ⛓️</b> por cortar una racha 🔥, <b>+20 ⛓️</b> por torneo y <b>+2 a +25 ⛓️</b> por logros.</div>
   ${rk.map((p,i)=>`<div class="rk"><div class="n">${i+1}</div><div style="font-size:22px">${esc(p.emoji)}</div><b class="sp">${esc(p.name)}${nickBadge(p,true)}${streakBadge(p.id)} ${meId===p.id?'<span class="tag">Tú</span>':''}</b><b style="color:${(S.bank[p.id]||0)>=100?'var(--gn)':'var(--rd)'}">${S.bank[p.id]||0} ⛓️</b></div>`).join('')||'<div class="mu">Añade jugadores primero</div>'}
   ${curMe && S.players.length>1?`<button class="btn pri blk" style="margin-top:10px" data-a="giftOpen">⛓️ Regalar cadenitas a un compañero</button>`:''}
   ${isAdmin?`<button class="btn blk" style="margin-top:8px" data-a="bankReset">Reiniciar banco a 100 ⛓️</button>`:''}
  </div>`;
}

function nicknameModal(){
 ensureBank();
 const curMe=me();
 if(!curMe){
  return `<div class="sheetbar"></div><h3>Identifícate primero</h3>
   <div class="mu sm" style="margin-bottom:14px">Entra con tu perfil para personalizar tu apodo.</div>
   <button class="btn pri blk" data-a="openWelcome">Elegir mi perfil</button>
   <button class="btn blk" style="margin-top:8px" data-a="closeM">Cancelar</button>`;
 }
 const bal=S.bank[curMe.id]||0;
 const curNick=getPlayerNickname(curMe);
 const unlockedTitles=[...new Set(playerAchievements(curMe.id).map(a=>a.title).filter(Boolean))];
 const val=(M.val!=null?M.val:'').trim();
 return `<div class="sheetbar"></div><h3>🏷️ Apodo Dorado</h3>
  <div class="bal ok" style="margin:6px 0 12px">Saldo disponible: <b>${bal} ⛓️</b>${curNick?` · Actual: <b>${esc(curNick)}</b>`:''}</div>
  ${unlockedTitles.length?`
   <div class="lbl">Títulos de tus logros (Gratis)</div>
   <div class="chips" style="margin-bottom:10px">
    ${unlockedTitles.map(t=>`<button class="chip ${curNick===t?'on':''}" data-a="nickPickAch" data-v="${esc(t)}">🏅 ${esc(t)}</button>`).join('')}
   </div>
  `:''}
  <div class="lbl">Apodo personalizado libre (${NICKNAME_COST} ⛓️)</div>
  <div class="mu sm" style="margin-bottom:8px">Escribe cualquier mote épico (máx. 22 caracteres). Se verá en dorado junto a tu nombre en toda la app.</div>
  <input data-i="nickCustomInput" maxlength="22" placeholder="Ej: El Azote del Pádel" value="${esc(M.val||'')}" style="font-weight:800;text-align:center">
  ${bal<NICKNAME_COST?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">Necesitas ${NICKNAME_COST} ⛓️ para comprar un apodo libre.</div>`:''}
  <div class="btns" style="margin-top:14px">
   <button class="btn" data-a="closeM">Cancelar</button>
   <button id="nick-buy-btn" class="btn gold" data-a="nickBuySave" ${val&&bal>=NICKNAME_COST?'':'disabled'}>Comprar (${NICKNAME_COST} ⛓️)</button>
  </div>`;
}

function golfBetModal(){
 const t=tById(M.tid);if(!t)return '';
 ensureBank();
 const curMe=me();
 if(!curMe){
  return `<div class="sheetbar"></div><h3>Identifícate primero</h3>
   <div class="mu sm" style="margin-bottom:14px">Entra con tu perfil para apostar en el recorrido.</div>
   <button class="btn pri blk" data-a="openWelcome">Ir a portada / Elegir perfil</button>
   <button class="btn blk" style="margin-top:8px" data-a="closeM">Cancelar</button>`;
 }
 const bal=S.bank[curMe.id]||0;
 const amtNum=Math.floor(Number(M.amt)||0);
 const mult=M.targetTeamId?golfOutrightOdds(t,M.targetTeamId):0;
 const premioPotencial=mult&&amtNum>0?Math.round(amtNum*mult):0;
 return `<div class="sheetbar"></div><h3>⛳ Apostar al ganador</h3>
  <div class="bal ok" style="margin:6px 0 12px">Apostando como <b>${esc(curMe.emoji+' '+curMe.name)}</b> (Saldo: <b>${bal} ⛓️</b>)</div>
  <div class="lbl">¿Quién hará menos golpes?</div>
  ${t.teams.map(x=>`<button class="opt ${M.targetTeamId===x.id?'on':''}" data-a="golfBetTarget" data-id="${x.id}">
   <div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(x.name)}</b><span class="odds">x${golfOutrightOdds(t,x.id)}</span></div>
   <small>${esc(emojiNamesOf(x))}</small>
  </button>`).join('')}
  <div class="lbl">Cantidad a apostar</div>
  <div class="chips" style="margin-bottom:8px">
   ${[5,10,25,50].map(n=>`<button class="chip ${amtNum===n?'on':''}" data-a="betAmt" data-v="${n}">${n} ⛓️</button>`).join('')}
   <button class="chip ${amtNum===bal&&bal>0?'on':''}" data-a="betAmt" data-v="${bal}">All-in (${bal} ⛓️)</button>
  </div>
  <input type="number" inputmode="numeric" min="1" max="${bal}" data-i="golfBetCustomAmt" placeholder="Cantidad exacta" value="${M.amt!==''&&M.amt!=null?esc(M.amt):''}" style="font-size:18px;font-weight:800;text-align:center">
  <div id="bet-preview">${premioPotencial&&amtNum<=bal?`<div class="bal nu" style="margin:8px 0 0">Si aciertas ganas <strong>${premioPotencial} ⛓️</strong></div>`:''}</div>
  <div id="bet-err">${amtNum>bal?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">No tienes suficientes cadenitas (máximo ${bal})</div>`:''}</div>
  <div class="btns" style="margin-top:14px">
   <button class="btn" data-a="closeM">Cancelar</button>
   <button id="bet-submit" class="btn pri" data-a="golfBetOk" ${M.targetTeamId&&amtNum>0&&amtNum<=bal?'':'disabled'}>Confirmar apuesta</button>
  </div>`;
}

function betModal(){
 const t=tById(M.tid),m=t.matches.find(x=>x.id===M.mid),o=odds(t,m),A=tm(t,m.a),B=tm(t,m.b);
 const inM=new Set([...(A.pl||[]),...(B.pl||[])].map(p=>p.id));ensureBank();
 const curMe=me();
 if(!curMe){
  return `<div class="sheetbar"></div><h3>Identifícate primero</h3>
   <div class="mu sm" style="margin-bottom:14px">Para apostar con tus cadenitas, entra con tu perfil o créate uno en la portada.</div>
   <button class="btn pri blk" data-a="openWelcome">Ir a portada / Elegir perfil</button>
   <button class="btn blk" style="margin-top:8px" data-a="closeM">Cancelar</button>`;
 }
 if(inM.has(curMe.id)){
  return `<div class="sheetbar"></div><h3>No disponible</h3>
   <div class="bal nu">Estás jugando este partido, no puedes apostar en él.</div>
   <button class="btn blk" data-a="closeM">Cerrar</button>`;
 }
 M.pid=curMe.id;
 const bal=S.bank[curMe.id];
 const amtNum=Math.floor(Number(M.amt)||0);
 const mult=M.side==='a'?o.a:M.side==='b'?o.b:0;
 const premioPotencial=mult&&amtNum>0?Math.round(amtNum*mult):0;
 return `<div class="sheetbar"></div><h3>Hacer Apuesta</h3>
  <div class="bal ok" style="margin:6px 0 12px;display:flex;justify-content:space-between;align-items:center">
   <span>Apostando como <b>${esc(curMe.emoji+' '+curMe.name)}</b> (Saldo: <b>${bal} ⛓️</b>)</span>
   <button class="btn sm2" style="background:#fff" data-a="openWelcome">Cambiar</button>
  </div>
  <div class="lbl">Elige ganador</div>
  <div class="btns">
   <button class="opt ${M.side==='a'?'on':''}" style="margin:0" data-a="betSide" data-v="a">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b>${esc(A.name)}</b><span class="odds">x${o.a}</span></div>
    <small style="display:block;margin-top:4px">${esc(emojiNamesOf(A))}</small>
   </button>
   <button class="opt ${M.side==='b'?'on':''}" style="margin:0" data-a="betSide" data-v="b">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b>${esc(B.name)}</b><span class="odds">x${o.b}</span></div>
    <small style="display:block;margin-top:4px">${esc(emojiNamesOf(B))}</small>
   </button>
  </div>
  <div class="lbl">Cantidad a apostar (libre o rápida)</div>
  <div class="chips" style="margin-bottom:8px">
   ${[5,10,25,50].map(n=>`<button class="chip ${amtNum===n?'on':''}" data-a="betAmt" data-v="${n}">${n} ⛓️</button>`).join('')}
   <button class="chip ${amtNum===bal&&bal>0?'on':''}" data-a="betAmt" data-v="${bal}">All-in (${bal} ⛓️)</button>
  </div>
  <input type="number" inputmode="numeric" min="1" max="${bal}" data-i="betCustomAmt" placeholder="Escribe la cantidad exacta (ej: 17)" value="${M.amt!==''&&M.amt!=null?esc(M.amt):''}" style="font-size:18px;font-weight:800;text-align:center">
  <div id="bet-preview">${premioPotencial&&amtNum<=bal?`<div class="bal nu" style="margin:8px 0 0">Si aciertas ganas <strong>${premioPotencial} ⛓️</strong></div>`:''}</div>
  <div id="bet-err">${amtNum>bal?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">No tienes suficientes cadenitas (máximo ${bal})</div>`:''}</div>
  <div class="btns" style="margin-top:14px"><button class="btn" data-a="closeM">Cancelar</button><button id="bet-submit" class="btn pri" data-a="betOk" ${M.pid&&M.side&&amtNum<=bal&&amtNum>0?'':'disabled'}>Confirmar apuesta</button></div>`;
}

function giftModal(){
 ensureBank();
 const curMe=me();
 if(!curMe){
  return `<div class="sheetbar"></div><h3>Identifícate primero</h3>
   <div class="mu sm" style="margin-bottom:14px">Entra con tu perfil para poder enviar cadenitas a un compañero.</div>
   <button class="btn pri blk" data-a="openWelcome">Elegir mi perfil</button>
   <button class="btn blk" style="margin-top:8px" data-a="closeM">Cancelar</button>`;
 }
 const bal=S.bank[curMe.id]||0;
 const others=S.players.filter(p=>p.id!==curMe.id).sort((a,b)=>a.name.localeCompare(b.name,'es'));
 const amtNum=Math.floor(Number(M.amt)||0);
 return `<div class="sheetbar"></div><h3>⛓️ Enviar cadenitas a un compañero</h3>
  <div class="bal ok" style="margin:6px 0 12px">Tu saldo disponible: <b>${bal} ⛓️</b></div>
  <div class="lbl">¿A quién quieres ayudar?</div>
  <div class="chips">${others.map(p=>`<button class="chip ${M.toId===p.id?'on':''}" data-a="giftTo" data-id="${p.id}">${esc(p.emoji)} ${esc(p.name)} (${S.bank[p.id]} ⛓️)</button>`).join('')}</div>
  <div class="lbl">Cantidad a enviar</div>
  <div class="chips" style="margin-bottom:8px">${[10,20,30,50].map(n=>`<button class="chip ${amtNum===n?'on':''}" data-a="giftAmt" data-v="${n}">${n} ⛓️</button>`).join('')}</div>
  <input type="number" inputmode="numeric" min="1" max="${bal}" data-i="giftCustomAmt" placeholder="Cantidad exacta (ej: 15)" value="${M.amt!==''&&M.amt!=null?esc(M.amt):''}" style="font-size:18px;font-weight:800;text-align:center">
  <div id="gift-err">${amtNum>bal?`<div class="sm" style="color:var(--rd);margin-top:8px;font-weight:700">No tienes suficientes cadenitas (máximo ${bal})</div>`:''}</div>
  <div class="btns" style="margin-top:14px">
   <button class="btn" data-a="closeM">Cancelar</button>
   <button id="gift-submit" class="btn pri" data-a="giftOk" ${M.toId&&amtNum>0&&amtNum<=bal?'':'disabled'}>Enviar cadenitas</button>
  </div>`;
}