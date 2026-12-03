'use strict';

/* ===== Backup ===== */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function encode(){
 const o=Object.assign({},S);delete o.ui;const bytes=new TextEncoder().encode(JSON.stringify(o));
 if('CompressionStream' in window){try{const cs=new CompressionStream('deflate'),w=cs.writable.getWriter();w.write(bytes);w.close();return 'CR2:'+b64(new Uint8Array(await new Response(cs.readable).arrayBuffer()));}catch(e){}}
 return 'CR1:'+b64(bytes);
}
async function decode(code){
 code=(code||'').replace(/\s+/g,'');let bytes;
 if(code.startsWith('CR1:'))bytes=unb64(code.slice(4));
 else if(code.startsWith('CR2:')){const ds=new DecompressionStream('deflate'),w=ds.writable.getWriter();w.write(unb64(code.slice(4)));w.close();bytes=new Uint8Array(await new Response(ds.readable).arrayBuffer());}
 else throw new Error('Código no válido');
 const o=migrate(JSON.parse(new TextDecoder().decode(bytes)));if(!o||!Array.isArray(o.players)||!Array.isArray(o.tournaments))throw new Error('Código no válido');return o;
}
async function copyText(s){try{await navigator.clipboard.writeText(s);return true;}catch(e){}
 try{const ta=document.createElement('textarea');ta.value=s;ta.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,s.length);const ok=document.execCommand('copy');ta.remove();return ok;}catch(e){return false;}}

/* ===== Cronómetro y Vista Extras ===== */
let TM={min:10,left:600,run:false,end:0,iv:null};
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function tmTick(){if(!TM.run)return;TM.left=Math.max(0,Math.ceil((TM.end-Date.now())/1000));const e=$('#tmd');if(e)e.textContent=fmt(TM.left);if(TM.left<=0){TM.run=false;clearInterval(TM.iv);play('whistle');setTimeout(()=>play('bocina'),900);toast('¡Tiempo!');if(S.ui.tab==='extras')render();}}

function vExtras(){
 const act=S.players.filter(p=>p.on);
 return `<div class="card"><h4>Moneda · sorteo de saque o campo</h4><div class="row"><input data-i="coinA" value="${esc(X.a)}" maxlength="20"><input data-i="coinB" value="${esc(X.b)}" maxlength="20"></div><div class="coin ${X.coin==='spin'?'spin':''}">${X.coin&&X.coin!=='spin'?esc(X.coin):'Moneda'}</div><button class="btn pri blk" data-a="coin">Lanzar moneda</button></div>
  <div class="card"><h4>Dado y elegido al azar</h4><div class="btns"><button class="btn" data-a="dice">Tirar dado${X.dice?' · '+X.dice:''}</button><button class="btn" data-a="pick" ${act.length?'':'disabled'}>¿Quién saca?${X.pick?' · '+esc(X.pick):''}</button></div></div>
  <div class="card"><h4>Cronómetro de partido</h4><div class="tmd" id="tmd">${fmt(TM.left)}</div><div class="chips" style="justify-content:center;margin:8px 0">${[5,10,15,20].map(n=>`<button class="chip ${TM.min===n?'on':''}" data-a="tmSet" data-v="${n}">${n} min</button>`).join('')}</div><div class="btns"><button class="btn pri" data-a="tmToggle">${TM.run?'Pausar':'Iniciar'}</button><button class="btn" data-a="tmReset">Reiniciar</button></div></div>
  <div class="card"><h4>Ajustes</h4>
   <div class="row" style="padding:6px 0"><span class="sp">Avisos sonoros (cronómetro y moneda)</span><label class="sw"><input type="checkbox" data-c="setSound" ${S.settings.sound?'checked':''}><i></i></label></div>
   <div class="row" style="padding:6px 0"><span class="sp">Mantener pantalla encendida</span><label class="sw"><input type="checkbox" data-c="setWake" ${S.settings.wake?'checked':''}><i></i></label></div></div>
  <div class="card"><h4>Administración y Backup</h4>
   ${isAdmin
    ?`<div class="bal ok" style="margin:6px 0 10px">👑 Estás en <b>Modo Administrador</b></div>
      <button class="btn blk" style="margin-bottom:8px" data-a="wAdminOff">Salir de Modo Administrador</button>`
    :`<button class="btn gold blk" style="margin-bottom:10px" data-a="openAdmin">👑 Activar Modo Administrador</button>`}
   <div class="btns"><button class="btn pri" data-a="export">${ic('copy',16)} Exportar copia</button><button class="btn" data-a="waExp" ${X.exp?'':'disabled'}>WhatsApp</button></div>
   ${X.exp?`<textarea readonly onclick="this.select()" style="margin-top:8px">${esc(X.exp)}</textarea>`:''}
   ${isAdmin?`
    <div class="lbl">Importar copia de seguridad</div><textarea data-i="imp" placeholder="Pega aquí el código CR…">${esc(X.imp)}</textarea><button class="btn blk" style="margin-top:8px" data-a="import">${ic('down',16)} Importar (reemplaza todo)</button>
    <div class="hr"></div>
    <button class="btn blk" style="margin-bottom:8px" data-a="newTrip">${ic('undo',16)} Nuevo viaje (mantener jugadores e historial)</button>
    <button class="btn red blk" data-a="wipe">${ic('trash',16)} Borrar absolutamente todo</button>
   `:''}
  </div>
  <div class="mu sm" style="text-align:center">Consejo: en Safari pulsa Compartir y «Añadir a pantalla de inicio» para usarla como app.</div>`;
}