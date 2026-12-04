'use strict';

function vPlayers(){
 const act=S.players.filter(p=>p.on),st=playerStats();
 const list=S.players.slice().sort((a,b)=>a.name.localeCompare(b.name,'es')).map(p=>{
  const L=LEVELS[p.rating],s=st[p.id]||{pj:0,w:0,tw:0};
  const clickAction=isAdmin?'editP':'viewP';
  const canEditLvl=isAdmin||(meId===p.id);
  const lvlBadge=canEditLvl
   ? `<button class="lvl" style="--c:${L.c}" data-a="cycleR" data-id="${p.id}" title="Cambiar nivel"><span>${L.icon}</span><b>${L.pts} pt${L.pts>1?'s':''} ▾</b></button>`
   : `<div class="lvl" style="--c:${L.c};opacity:.78;border-style:dashed;pointer-events:none"><span>${L.icon}</span><b>${L.pts} pt${L.pts>1?'s':''}</b></div>`;
  return `<div class="prow ${p.on?'':'off'}">
   <div class="av" data-a="${clickAction}" data-id="${p.id}">${esc(p.emoji)}</div>
   <div class="pi" data-a="${clickAction}" data-id="${p.id}">
    <b>${esc(p.name)} ${p.pin?'🔒':''}${nickBadge(p,true)}${streakBadge(p.id)} ${meId===p.id?'<span class="tag">Tú</span>':''}</b>
    <small>Torneos ganados ${s.tw} · PJ ${s.pj} · V ${s.w} · XP ${playerExperience(p.id).toFixed(1)}</small>
   </div>
   ${lvlBadge}
   <label class="sw"><input type="checkbox" data-c="avail" data-id="${p.id}" ${p.on?'checked':''}><i></i></label>
  </div>`;
 }).join('');
 return `<div class="card"><div class="row"><div class="sp"><h3 style="margin:0">Plantilla</h3><div class="mu sm">${act.length} disponibles de ${S.players.length}${isAdmin?' · 👑 Modo Admin':''}</div></div><button class="btn pri" data-a="newP">${ic('plus')} Jugador</button></div>
  ${S.players.length?`<div class="btns" style="margin-top:12px"><button class="btn" data-a="allOn">Todos disponibles</button><button class="btn" data-a="allOff">Ninguno</button></div>`:''}</div>
  ${S.players.length?list+`<div class="mu sm" style="text-align:center;margin-top:8px">${isAdmin?'👑 Admin: toca cualquier jugador para editar, recargar cadenitas o eliminar':'Toca un jugador para ver sus stats · Solo puedes cambiar tu propio nivel'}</div>`:`<div class="empty">${ic('users',44)}Aún no hay jugadores.<br>Añade a tu pandilla y ponles nivel.${isAdmin?`<br><br><button class="btn" data-a="demo">Cargar 8 jugadores de ejemplo</button>`:''}</div>`}`;
}

function viewPlayerModal(){
 const p=P(M.id);if(!p)return '';
 ensureBank();
 const st=playerStats()[p.id]||{pj:0,w:0,tw:0,vs:{}};
 const L=LEVELS[p.rating];
 const winRate=st.pj?Math.round((st.w/st.pj)*100):0;
 const isSelf=(meId===p.id);
 const curMe=me();
 let topVictim=null,topWins=0;
 Object.entries(st.vs||{}).forEach(([opid,cnt])=>{if(cnt>topWins&&P(opid)){topWins=cnt;topVictim=P(opid);}});
 return `<div class="sheetbar"></div>
  <div class="row">
   <div class="av" style="width:58px;height:58px;font-size:32px">${esc(p.emoji)}</div>
   <div class="sp">
    <h3 style="margin:0">${esc(p.name)}${nickBadge(p)}${streakBadge(p.id)} ${isSelf?'<span class="tag">Tú</span>':''}</h3>
    <div class="mu sm">${L.icon} ${L.name} · XP: <b>${playerExperience(p.id).toFixed(1)}</b> · Saldo: <b>${S.bank[p.id]} ⛓️</b></div>
   </div>
  </div>
  <div class="stat-grid">
   <div class="stat-box"><b>${st.tw}</b><span>Torneos ganados</span></div>
   <div class="stat-box"><b>${st.w}/${st.pj}</b><span>Victorias</span></div>
   <div class="stat-box"><b>${winRate}%</b><span>Efectividad</span></div>
  </div>
  <div class="bal nu" style="margin:8px 0">
   ${topVictim?`🎯 Víctima favorita: <b>${esc(topVictim.emoji+' '+topVictim.name)}</b> (${pl(topWins,'victoria','victorias')})`:'Aún no tiene victorias registradas frente a rivales'}
  </div>
  ${featuredAchievementsHTML(p,isSelf)}
  ${!isSelf && curMe?`<button class="btn gold blk" style="margin-top:8px" data-a="giftOpen" data-id="${p.id}">⛓️ Regalar cadenitas a ${esc(p.name)}</button>`:''}
  ${isSelf?`
   <div class="hr"></div>
   <div class="lbl" style="margin-top:4px">Tu perfil personal</div>
   <div class="btns">
    <button class="btn" data-a="editSelfAvatar">Avatar</button>
    <button class="btn" data-a="editSelfRating">Mi nivel</button>
    <button class="btn" data-a="editSelfPin">Mi PIN</button>
    <button class="btn gold" data-a="nickOpen">🏷️ Apodo</button>
   </div>
  `:''}
  <button class="btn blk" style="margin-top:12px" data-a="closeM">Cerrar</button>`;
}

function playerModal(){
 const d=M.d;
 const isEdit=!!d.id;
 if(isEdit && !isAdmin)return '';
 ensureBank();
 return `<div class="sheetbar"></div><h3>${isEdit?'👑 Admin · Editar jugador':'Nuevo jugador'}</h3>
  <div class="row"><div class="av" style="width:56px;height:56px;font-size:32px">${esc(d.emoji)}</div><input data-i="pname" placeholder="Nombre" maxlength="20" value="${esc(d.name)}"></div>
  <div class="lbl">${isEdit?'Resetear PIN (dejar vacío para no cambiarlo)':'PIN secreto (4 números, opcional)'}</div>
  <input type="password" inputmode="numeric" maxlength="4" data-i="ppin" placeholder="${isEdit?(d.hasPin?'Tiene PIN activo · escribe 4 números para cambiarlo':'Sin PIN · escribe 4 números para ponerlo'):'Ej: 1234'}" value="${esc(d.pin||'')}">
  ${isEdit&&d.hasPin?`<button class="btn sm2" style="margin-top:6px" data-a="pClearPin">Quitar PIN actual</button>`:''}
  ${isEdit&&d.nickname?`<div class="row" style="margin-top:8px"><span class="mu sm sp">Apodo actual: ${nickBadge(d)}</span><button class="btn sm2" data-a="pClearNick">Quitar apodo</button></div>`:''}
  ${isEdit?`
   <div class="lbl">Saldo de cadenitas actual: ${S.bank[d.id]||0} ⛓️</div>
   <div class="btns">
    <button class="btn gold sm2" data-a="pAddChain" data-v="25">+25 ⛓️ al saldo</button>
    <button class="btn gold sm2" data-a="pAddChain" data-v="50">+50 ⛓️ al saldo</button>
   </div>
  `:''}
  <div class="lbl">Avatar</div><div class="emo">${EMOJIS.map(e=>`<button class="${e===d.emoji?'on':''}" data-a="pEmoji" data-v="${e}">${e}</button>`).join('')}</div>
  <div style="margin-top:8px"><input data-i="pemoji" placeholder="…o escribe tu propio emoji" maxlength="8"></div>
  <div class="lbl">Nivel de juego</div><div class="lv5">${LEVELS.slice(1).map(L=>`<button class="${d.rating===L.n?'on':''}" style="--c:${L.c}" data-a="pRate" data-v="${L.n}"><span>${L.icon}</span><div><b>Nivel ${L.n} · ${L.name} (${L.pts} pt${L.pts>1?'s':''})</b><small>${L.desc}</small></div></button>`).join('')}</div>
  <div class="btns" style="margin-top:14px">${isEdit?`<button class="btn red" data-a="pDel">${ic('trash')} Eliminar</button>`:`<button class="btn" data-a="closeM">Cancelar</button>`}<button class="btn pri" data-a="pSave">Guardar</button></div>`;
}

function selfEditModal(){
 const p=me();if(!p)return '';
 if(M.sub==='avatar'){
  return `<div class="sheetbar"></div><h3>Cambiar mi avatar</h3>
   <div class="emo">${EMOJIS.map(e=>`<button class="${e===p.emoji?'on':''}" data-a="selfSetEmoji" data-v="${e}">${e}</button>`).join('')}</div>
   <button class="btn blk" style="margin-top:14px" data-a="closeM">Listo</button>`;
 }
 if(M.sub==='rating'){
  return `<div class="sheetbar"></div><h3>Cambiar mi nivel de juego</h3>
   <div class="lv5">${LEVELS.slice(1).map(L=>`<button class="${p.rating===L.n?'on':''}" style="--c:${L.c}" data-a="selfSetRating" data-v="${L.n}"><span>${L.icon}</span><div><b>Nivel ${L.n} · ${L.name} (${L.pts} pt${L.pts>1?'s':''})</b><small>${L.desc}</small></div></button>`).join('')}</div>
   <button class="btn blk" style="margin-top:14px" data-a="closeM">Listo</button>`;
 }
 return `<div class="sheetbar"></div><h3>Cambiar mi PIN secreto</h3>
  <div class="mu sm" style="margin-bottom:10px">Escribe tu nuevo PIN de 4 números:</div>
  <input type="password" inputmode="numeric" maxlength="4" data-i="selfNewPin" placeholder="••••" value="${esc(M.val||'')}" style="text-align:center;font-size:24px;letter-spacing:0.35em;font-weight:900">
  <div class="btns" style="margin-top:14px"><button class="btn" data-a="closeM">Cancelar</button><button class="btn pri" data-a="selfSavePin">Guardar PIN</button></div>`;
}