'use strict';

function podium(t){
 if(t.mode==='strokes'){
  const lb=golfLeaderboard(t);
  return {gold:lb[0]?[lb[0].id]:[],silver:lb[1]?[lb[1].id]:[],bronze:lb[2]?[lb[2].id]:[]};
 }
 const ko=t.matches.filter(m=>m.stage==='k');
 if(ko.length){const R=Math.max(...ko.map(m=>m.round)),f=ko.find(m=>m.round===R);const bronze=ko.filter(m=>m.round===R-1&&m.done).map(loserOf).filter(Boolean);return {gold:[winnerOf(f)],silver:[loserOf(f)],bronze};}
 const st=standings(t,0);return {gold:[st[0].id],silver:st[1]?[st[1].id]:[],bronze:st[2]?[st[2].id]:[]};
}
function teamStats(t){
 const o={};t.teams.forEach(x=>{o[x.id]={id:x.id,pj:0,w:0,l:0,d:0,gf:0,gc:0};});
 t.matches.filter(m=>m.done).forEach(m=>{const A=o[m.a],B=o[m.b];A.pj++;B.pj++;A.gf+=m.sa;A.gc+=m.sb;B.gf+=m.sb;B.gc+=m.sa;if(m.sa>m.sb){A.w++;B.l++;}else if(m.sb>m.sa){B.w++;A.l++;}else{A.d++;B.d++;}});
 return Object.values(o).filter(x=>x.pj>0);
}
function awards(t){
 if(t.mode==='strokes'){
  const lb=golfLeaderboard(t),out=[];
  if(lb.length){
   out.push({t:'Tarjeta más baja',team:lb[0].id,x:lb[0].total+' golpes totales'});
   if(lb.length>1)out.push({t:'Cuchara de Madera',team:lb[lb.length-1].id,x:lb[lb.length-1].total+' golpes totales'});
  }
  return out;
 }
 const out=[],st=teamStats(t),ch=t.champion,avgs=t.teams.map(x=>x.avg),mn=Math.min(...avgs),mx=Math.max(...avgs),rk=isRacket(t.sport);
 if(st.length>1){
  const muro=st.slice().sort((a,b)=>a.gc/a.pj-b.gc/b.pj||a.gc-b.gc)[0];out.push({t:'El Muro',team:muro.id,x:rk?'Menos sets cedidos por partido':'Menos goles encajados por partido'});
  const pich=st.slice().sort((a,b)=>b.gf/b.pj-a.gf/a.pj||b.gf-a.gf)[0];out.push({t:rk?'Dominadores de la pista':'Máquina de puntos',team:pich.id,x:rk?'Más sets ganados por partido':'Más anotación por partido'});
  const cuch=st.filter(x=>x.w===0&&x.pj>=2).sort((a,b)=>b.l-a.l||a.gf-b.gf)[0];if(cuch&&cuch.id!==ch)out.push({t:'Cuchara de Madera',team:cuch.id,x:'Sin una sola victoria'});
 }
 const chs=st.find(x=>x.id===ch);
 if(showR(t)&&chs&&mx>mn&&tm(t,ch).avg===mn)out.unshift({t:'La Cenicienta',team:ch,x:'Ganó el equipo con menos rating'});
 if(chs&&chs.pj>=2&&chs.l===0)out.push({t:'Invictos',team:ch,x:'Campeones sin perder'});
 if(!rk){
  const big=t.matches.filter(m=>m.done).sort((a,b)=>Math.abs(b.sa-b.sb)-Math.abs(a.sa-a.sb))[0];
  if(big&&Math.abs(big.sa-big.sb)>=3)out.push({t:'Paliza del torneo',team:winnerOf(big),x:big.sa+'-'+big.sb+' a '+tn(t,loserOf(big))});
 }
 return out;
}
function ranking(){
 const r={};
 done().forEach(t=>{const pd=t.podium||podium(t);[['gold',3],['silver',2],['bronze',1]].forEach(([k,pts])=>(pd[k]||[]).forEach(tid=>{const x=tm(t,tid);if(!x)return;(x.pl||[]).forEach(p=>{const e=r[p.id]||(r[p.id]={id:p.id,name:p.name,emoji:p.emoji,gold:0,silver:0,bronze:0,pts:0});e[k]++;e.pts+=pts;});}));});
 const ps=playerStats();
 return Object.values(r).map(e=>{const p=P(e.id);if(p){e.name=p.name;e.emoji=p.emoji;}e.w=(ps[e.id]||{}).w||0;return e;}).sort((a,b)=>b.pts-a.pts||b.gold-a.gold||b.w-a.w);
}

/* ===== Compartir tarjeta ===== */
function shareText(t){const x=tm(t,t.champion);return '🏆 ¡CAMPEONES DE '+t.name.toUpperCase()+'!\n'+x.name+'\n'+(x.pl||[]).map(p=>p.emoji+' '+p.name).join('\n')+(showR(t)?'\nNivel medio '+x.avg.toFixed(1):'')+'\n#CopaRural';}
function champCanvas(t){
 const x=tm(t,t.champion),c=document.createElement('canvas');c.width=1080;c.height=1440;const k=c.getContext('2d');
 const F="'Inter',-apple-system,sans-serif";
 const g=k.createLinearGradient(0,0,1080,1440);g.addColorStop(0,'#00106b');g.addColorStop(.5,'#0026bd');g.addColorStop(1,'#001489');k.fillStyle=g;k.fillRect(0,0,1080,1440);
 k.strokeStyle='#00e5ff';k.lineWidth=14;k.strokeRect(40,40,1000,1360);
 k.textAlign='center';k.fillStyle='#ffffff';
 try{k.save();k.translate(384,100);k.scale(13,13);k.strokeStyle='#facc15';k.lineWidth=1.4;k.lineCap='round';k.lineJoin='round';['M6 9H4.5a2.5 2.5 0 0 1 0-5H6','M18 9h1.5a2.5 2.5 0 0 0 0-5H18','M4 22h16','M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22','M14 14.66V17c0 .55-.47.98-.97 1.21C16.15 18.75 17 20.24 17 22','M18 2H6v7a6 6 0 0 0 12 0V2Z'].forEach(p=>k.stroke(new Path2D(p)));k.restore();}catch(e){}
 k.font='800 48px '+F;k.fillStyle='#00e5ff';k.fillText('CAMPEONES',540,470);
 k.fillStyle='#ffffff';
 let fs=94;k.font='900 '+fs+'px '+F;while(k.measureText(x.name).width>900&&fs>40){fs-=4;k.font='900 '+fs+'px '+F;}k.fillText(x.name,540,590);
 k.font='700 58px '+F;(x.pl||[]).slice(0,6).forEach((p,i)=>k.fillText(p.emoji+' '+p.name,540,705+i*82));
 if(showR(t)){k.font='800 50px '+F;k.fillStyle='#00e5ff';k.fillText('Nivel medio '+x.avg.toFixed(1),540,1235);}
 k.font='600 40px '+F;k.fillStyle='#cbd5e1';k.fillText(t.name+' · '+new Date(t.finishedAt||Date.now()).toLocaleDateString('es-ES',{day:'numeric',month:'long'}),540,1310);
 k.font='800 32px '+F;k.fillStyle='#ffffff';k.fillText('COPA RURAL',540,1372);
 return c;
}
async function shareImg(){
 const t=tById(M.tid);if(!t)return;
 try{const cv=champCanvas(t),blob=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([blob],'campeones.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Campeones',text:shareText(t)});return;}}catch(e){if(e&&e.name==='AbortError')return;}
 shareWA();
}
function shareWA(){const t=tById(M.tid);if(t)window.open('https://wa.me/?text='+encodeURIComponent(shareText(t)),'_blank');}

function champHTML(t){
 const x=tm(t,t.champion);if(!x)return '';
 return `<div class="champ"><div class="trophy">${ic('trophy',84)}</div><div class="ct">CAMPEONES</div><div class="cn">${esc(x.name)}</div><div class="cp">${(x.pl||[]).map(p=>`<div>${esc(p.emoji)} ${esc(p.name)}${nickBadge(p.id,true)}</div>`).join('')}</div>${showR(t)?`<div class="cl">Nivel medio ${x.avg.toFixed(1)}</div>`:'<div style="height:10px"></div>'}${(t.awards||[]).filter(a=>a.team===t.champion).map(a=>`<span class="aw">${esc(a.t)}</span>`).join('')}<div class="cs" style="margin-top:12px">${esc(t.name)} · ${fecha(t.finishedAt||Date.now())}</div></div>
  ${tournamentAchievementCards(t)}
  <div class="cb"><button class="btn cyan" data-a="shareImg">${ic('share',16)} Compartir</button><button class="btn" style="background:#16a34a;border:0;color:#fff" data-a="shareWA">WhatsApp</button><button class="btn" data-a="shot">${ic('cam',16)} Modo captura</button><button class="btn" data-a="closeM">Cerrar</button></div>`;
}
function vHist(){
 const rk=ranking(),hs=done().sort((a,b)=>(b.finishedAt||0)-(a.finishedAt||0));
 if(!hs.length)return `<div class="empty">${ic('award',44)}El Salón de la Fama está vacío.<br>Termina un torneo o recorrido para entrar en la historia.</div>`;
 return `${rk[0]?`<div class="card mv"><div class="row"><div style="color:#facc15">${ic('trophy',34)}</div><div class="sp"><div class="mu sm" style="letter-spacing:.1em;font-weight:800">MVP</div><b style="font-size:20px">${esc(rk[0].emoji+' '+rk[0].name)}${nickBadge(rk[0].id)}</b><div class="mu sm">${rk[0].pts} puntos</div></div></div></div>`:''}
  <div class="card"><h4>Medallero general</h4>${rk.map((r,i)=>`<div class="rk"><div class="n">${i<3?`<span class="md m${i+1}">${i+1}</span>`:i+1}</div><div style="font-size:22px">${esc(r.emoji)}</div><b class="sp">${esc(r.name)}${nickBadge(r.id,true)}</b><span><span class="dt g">${r.gold}</span><span class="dt s">${r.silver}</span><span class="dt b">${r.bronze}</span></span><b style="color:var(--uefa-blue);min-width:30px;text-align:right">${r.pts}</b></div>`).join('')||'<div class="mu">Sin datos</div>'}<div class="mu sm" style="margin-top:6px">Oro 3 pts · Plata 2 · Bronce 1</div></div>
  ${achWeekendReview()}
  <div class="lbl">Torneos y recorridos terminados</div>${hs.map(t=>{const x=tm(t,t.champion);return `<div class="prow" data-a="hDetail" data-id="${t.id}"><div class="pi"><b>${esc(t.name)}</b><small>Ganador: ${esc(x?x.name:'')} · ${fecha(t.finishedAt||t.createdAt)}</small></div><span class="tag">${MODES[t.mode].n}</span></div>`;}).join('')}`;
}
function histModal(){
 const t=tById(M.id);if(!t)return '';
 const pd=t.podium||podium(t),names=ids=>(ids||[]).map(i=>esc(tn(t,i))).join(', ');
 const ms=t.matches.filter(m=>m.done).sort((a,b)=>(a.stage===b.stage?0:a.stage==='g'?-1:1)||a.round-b.round);
 const rk=isRacket(t.sport);
 return `<div class="sheetbar"></div><h3>${esc(t.name)}</h3><div class="mu sm">${esc(t.sportName||'')} · ${MODES[t.mode].n}${rk?' · '+racketFmt(t).n:''} · ${fecha(t.finishedAt||t.createdAt)}</div>
  <div class="card" style="margin-top:10px"><div class="row"><span class="md m1">1</span><b>${names(pd.gold)}</b></div><div class="row" style="margin-top:8px"><span class="md m2">2</span><span>${names(pd.silver)||'-'}</span></div><div class="row" style="margin-top:8px"><span class="md m3">3</span><span>${names(pd.bronze)||'-'}</span></div></div>
  ${(t.awards||[]).length?`<div class="lbl">Medallas</div>${t.awards.map(a=>`<div class="rk"><div class="sp"><b>${esc(a.t)}</b> · ${esc(tn(t,a.team))}<div class="mu sm">${esc(a.x)}</div></div></div>`).join('')}`:''}
  ${t.mode==='strokes'
   ?`<div class="lbl">Clasificación final</div>${golfLeaderboard(t).map((r,i)=>`<div class="rk"><div class="n">${i+1}</div><b class="sp">${esc(r.name)}</b><span class="tag">${r.total} golpes</span></div>`).join('')}`
   :`<div class="lbl">Resultados</div>${ms.map(m=>`<div class="gm"><div class="gt">${esc(tn(t,m.a))}</div><div class="gs">${m.sa} - ${m.sb}${rk&&m.sets?`<span class="gs-sub">${esc(formatSetsStr(m.sets))}</span>`:''}</div><div class="gt r">${esc(tn(t,m.b))}</div></div>${achMatchReview(t,m)}`).join('')}`
  }
  <div class="btns" style="margin-top:12px"><button class="btn gold" data-a="champ" data-id="${t.id}">Tarjeta</button><button class="btn" data-a="open" data-id="${t.id}">Abrir</button></div>
  <div class="btns" style="margin-top:8px">${isAdmin?`<button class="btn red" data-a="hDel" data-id="${t.id}">${ic('trash',16)} Borrar</button>`:'<div></div>'}<button class="btn" data-a="closeM">Cerrar</button></div>`;
}