'use strict';

/* ===== Config y Constantes ===== */
const KEY = 'coparural_v2';
const LS_ME = 'coparural_me_v2';
const LS_ADMIN = 'coparural_admin_v2';
const LS_GUEST = 'coparural_guest_v2';
const FB_ROOT = 'coparural_v2';

const EMOJIS = ['⚽','🏀','🎾','🏓','⛳','🏆','🥇','🔥','⚡','🦁','🐺','🦅','🦈','🐂','🐉','🎯','🚀','👑','💎','🍻','🍔','🎉','😎','🥷'];

const SPORTS = [
 {id:'futbol', name:'Fútbol / Sala'},
 {id:'padel', name:'Pádel'},
 {id:'tenis', name:'Tenis'},
 {id:'pingpong', name:'Ping-pong'},
 {id:'golf', name:'Golf'},
 {id:'baloncesto', name:'Baloncesto'},
 {id:'otro', name:'Otro deporte'}
];

const MODES = {
 league: {n:'Liga', d:'Todos contra todos'},
 mixed: {n:'Grupos + KO', d:'Fase de grupos y eliminatorias'},
 ko: {n:'Eliminatoria', d:'Quien pierde se va a casa'},
 strokes: {n:'Recorrido por golpes', d:'Quien haga menos golpes en los hoyos gana'}
};

const RACKET_FORMATS = {
 classic: {n:'Al mejor de 3 sets', d:'Sets a 6 juegos con tie-break a 7', setsToWin:2, superTb:false, shortMode:false, pingpong:false},
 superTb: {n:'2 sets + Super Tie-break', d:'3er set es tie-break a 10 puntos', setsToWin:2, superTb:true, shortMode:false, pingpong:false},
 short2: {n:'Juego corto (2 juegos)', d:'Gana la primera pareja en llegar a 2 juegos', setsToWin:1, superTb:false, shortMode:true, pingpong:false},
 ppBest5: {n:'Al mejor de 5 sets (11 pts)', d:'Sets a 11 puntos (diferencia de 2)', setsToWin:3, pointsToWin:11, pingpong:true},
 ppBest7: {n:'Al mejor de 7 sets (11 pts)', d:'Sets a 11 puntos (diferencia de 2)', setsToWin:4, pointsToWin:11, pingpong:true},
 pp21: {n:'Set único a 21 puntos', d:'Gana el primero en llegar a 21 (dif. 2)', setsToWin:1, pointsToWin:21, pingpong:true}
};

const LEVELS = [
 null,
 {n:1, name:'Principiante', pts:1, icon:'🐢', c:'#64748b', desc:'Viene a pasarlo bien y hacer bulto'},
 {n:2, name:'Amateur', pts:2, icon:'🚶', c:'#0284c7', desc:'Se defiende, aunque a veces falla lo fácil'},
 {n:3, name:'Competitivo', pts:3, icon:'💪', c:'#059669', desc:'Cumple siempre y da guerra'},
 {n:4, name:'Crack', pts:4, icon:'🔥', c:'#d97706', desc:'Marca diferencias en casi cualquier partido'},
 {n:5, name:'Leyenda', pts:5, icon:'👑', c:'#dc2626', desc:'Juega en otra liga, hay que repartirlo'}
];

const NAMES = [
 'Lobos Galácticos','Leones Titánicos','Rayos Legendarios','Dragones Invencibles',
 'Tigres Salvajes','Águilas Fiesteras','Tiburones Bravos','Toros Míticos',
 'Fénix Eléctricos','Vikingos Locos','Piratas Supremos','Cerveceros Imparables',
 'Jabalíes del Norte','Halcones Nocturnos','Panteras Negras','Gladiadores Rurales'
];

const GL = ['A','B','C','D','E','F','G','H'];
const NICKNAME_COST = 50;

const PERKS = [
 {id:'serve', name:'¡Saco YO!', cost:35, icon:'🎾', desc:'Eliges quién saca primero en cualquier partido o set.'},
 {id:'nickname', name:'Apodo', cost:NICKNAME_COST, icon:'👑', desc:'Ponte un apodo personalizado dorado debajo de tu nombre (ej: "El terror del ping-pong").'},
 {id:'extralife', name:'Vida extra', cost:85, icon:'❤️', desc:'Evita perder cadenitas o racha en tu próximo partido perdido.'},
 {id:'cancel', name:'Cancelado', cost:90, icon:'🚫', desc:'Anula el comodín que haya usado un rival en ese partido.'}
];

const ICONS = {
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55-.47.98-.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
 award:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
 dice:'<rect width="12" height="12" x="2" y="10" rx="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
 sliders:'<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
 plus:'<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
 shuffle:'<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
 play:'<polygon points="6 3 20 12 6 21 6 3"/>',
 back:'<path d="m15 18-6-6 6-6"/>',
 undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 2.5-5 2.5-5 5a2.5 2.5 0 0 0 5 0"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
 cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
 copy:'<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
 down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'
};

/* ===== Utilidades ===== */
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ri = n => Math.floor(Math.random() * n);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = (n, sz = 20) => `<svg class="ic" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
const pl = (n, s, p) => n + ' ' + (n === 1 ? s : p);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fecha = ts => new Date(ts).toLocaleDateString('es-ES', {day:'numeric', month:'short'});
const pk = (a, b) => a < b ? a + '_' + b : b + '_' + a;
const isRacket = sp => ['padel', 'tenis', 'pingpong'].includes(sp);
const racketFormatsForSport = sp => sp === 'pingpong' ? ['ppBest5', 'ppBest7', 'pp21'] : ['classic', 'superTb', 'short2'];
const racketFmt = t => RACKET_FORMATS[t.racketFormat] || (t.sport === 'pingpong' ? RACKET_FORMATS.ppBest5 : RACKET_FORMATS.classic);
const achievementSportWeight = sp => sp === 'pingpong' ? 0.5 : (sp === 'golf' ? 1.5 : 1);

function lvPill(r) {
 const L = LEVELS[r] || LEVELS[3];
 return `<i class="lv" style="--c:${L.c}">${L.icon} ${L.pts}</i>`;
}

/* ===== Estado y Persistencia ===== */
function newDraft() {
 return {sport:'padel', name:'', size:2, custom:false, mode:'ko', racketFormat:'classic', holes:9, customHoles:false, balance:'fair', teams:null, subs:[]};
}
function def() {
 return {
  adminPin: null,
  players: [],
  tournaments: [],
  weekendReports: [],
  bank: {},
  bets: [],
  perksLog: [],
  rewardsLog: [],
  pairs: {},
  draft: newDraft(),
  settings: {sound:true, wake:false},
  ui: {tab:'torneo', curId:null, newT:false, tview:null, achTier:'all'}
 };
}
function migrate(o) {
 const d = def();
 if (!o || typeof o !== 'object') return d;
 return Object.assign(d, o, {
  players: Array.isArray(o.players) ? o.players : [],
  tournaments: Array.isArray(o.tournaments) ? o.tournaments : [],
  weekendReports: Array.isArray(o.weekendReports) ? o.weekendReports : [],
  bank: o.bank && typeof o.bank === 'object' ? o.bank : {},
  bets: Array.isArray(o.bets) ? o.bets : [],
  perksLog: Array.isArray(o.perksLog) ? o.perksLog : [],
  rewardsLog: Array.isArray(o.rewardsLog) ? o.rewardsLog : [],
  pairs: o.pairs && typeof o.pairs === 'object' ? o.pairs : {},
  draft: Object.assign(newDraft(), o.draft || {}),
  settings: Object.assign(d.settings, o.settings || {}),
  ui: Object.assign(d.ui, o.ui || {})
 });
}
function loadLocal() {
 try {
  const r = JSON.parse(localStorage.getItem(KEY));
  if (r) return migrate(r);
 } catch (e) {}
 return def();
}

let S = loadLocal();
let M = null;
let W = {mode:'list', pinTarget:null, pinVal:'', name:'', emoji:EMOJIS[ri(EMOJIS.length)], rating:3, pin:''};
let X = {a:'Cara', b:'Cruz', coin:null, dice:null, pick:null, exp:'', imp:''};
let meId = localStorage.getItem(LS_ME) || null;
let isAdmin = sessionStorage.getItem(LS_ADMIN) === '1';
let guestMode = localStorage.getItem(LS_GUEST) === '1';
let forceWelcome = false;
let fbDb = null, fbOnline = false, toastTimer = null;

function saveLocal() {
 try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
function setMe(id) {
 meId = id || null;
 if (meId) { localStorage.setItem(LS_ME, meId); guestMode = false; localStorage.removeItem(LS_GUEST); }
 else localStorage.removeItem(LS_ME);
 forceWelcome = false;
}
function setAdmin(v) {
 isAdmin = !!v;
 localStorage.removeItem(LS_ADMIN);
 if (isAdmin) {
  sessionStorage.setItem(LS_ADMIN, '1');
  guestMode = false;
  localStorage.removeItem(LS_GUEST);
 } else {
  sessionStorage.removeItem(LS_ADMIN);
 }
 forceWelcome = false;
}
function me() {
 if (!meId) return null;
 const p = P(meId);
 if (!p) { setMe(null); return null; }
 return p;
}
function toast(msg) {
 const el = $('#toast');
 if (!el) return;
 el.textContent = msg;
 el.className = 'on';
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => { el.className = ''; }, 2400);
}

/* ===== Hash y Verificación PIN ===== */
async function hashPin(pin) {
 const clean = String(pin || '').replace(/\D/g, '');
 if (window.crypto && crypto.subtle) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cr_salt_' + clean));
  return 'h:' + Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
 }
 return 'p:' + clean;
}
async function verifyPin(stored, input) {
 if (!stored) return true;
 const clean = String(input || '').replace(/\D/g, '');
 if (stored.startsWith('h:')) return (await hashPin(clean)) === stored;
 if (stored.startsWith('p:')) return stored.slice(2) === clean;
 return String(stored) === clean;
}

/* ===== Portada de Bienvenida ===== */
function renderWelcome() {
 const w = $('#welcome');
 if (!w) return;
 const needWelcome = forceWelcome || (!me() && !isAdmin && !guestMode && S.players.length > 0);
 if (!needWelcome) { w.className = ''; w.innerHTML = ''; return; }
 w.className = 'on';
 let body = '';
 if (W.mode === 'adminPin') {
  body = `<div class="w-card">
   <button class="back" data-a="wBack">${ic('back')} Volver</button>
   <h3>👑 Modo Administrador</h3>
   <div class="mu sm" style="margin-bottom:10px">${S.adminPin ? 'Introduce la clave de 4 dígitos de Administrador:' : 'Crea una clave de 4 dígitos para proteger el Modo Administrador:'}</div>
   <input type="password" inputmode="numeric" maxlength="4" data-i="wPinInput" placeholder="••••" value="${esc(W.pinVal || '')}" style="text-align:center;font-size:26px;letter-spacing:.35em;font-weight:900">
   <button class="btn gold blk" style="margin-top:12px" data-a="wAdminConfirm">Entrar como Admin</button>
  </div>`;
 } else if (W.mode === 'pin') {
  const tp = P(W.pinTarget);
  body = `<div class="w-card">
   <button class="back" data-a="wBack">${ic('back')} Volver</button>
   <div class="row" style="margin-bottom:10px">
    <div class="av">${tp ? esc(tp.emoji) : '👤'}</div>
    <div class="sp"><h3 style="margin:0">${tp ? esc(tp.name) : ''}</h3><div class="mu sm">${tp && tp.pin ? 'Introduce tu PIN de 4 dígitos' : 'Crea tu PIN de 4 dígitos para proteger tu perfil'}</div></div>
   </div>
   <input type="password" inputmode="numeric" maxlength="4" data-i="wPinInput" placeholder="••••" value="${esc(W.pinVal || '')}" style="text-align:center;font-size:26px;letter-spacing:.35em;font-weight:900">
   <button class="btn pri blk" style="margin-top:12px" data-a="wPinConfirm">Entrar</button>
  </div>`;
 } else if (W.mode === 'register') {
  body = `<div class="w-card">
   <button class="back" data-a="wBack">${ic('back')} Volver</button>
   <h3>Nuevo perfil</h3>
   <input data-i="wRegName" placeholder="Tu nombre o apodo" maxlength="20" value="${esc(W.name || '')}">
   <div class="lbl">Elige tu avatar</div>
   <div class="emo">${EMOJIS.slice(0, 16).map(e => `<button class="${e === W.emoji ? 'on' : ''}" data-a="wRegEmoji" data-v="${e}">${e}</button>`).join('')}</div>
   <div class="lbl">Tu nivel</div>
   <div class="chips">${LEVELS.slice(1).map(L => `<button class="chip ${W.rating === L.n ? 'on' : ''}" data-a="wRegRate" data-v="${L.n}">${L.icon} ${L.name}</button>`).join('')}</div>
   <div class="lbl">Crea un PIN de 4 números</div>
   <input type="password" inputmode="numeric" maxlength="4" data-i="wRegPin" placeholder="Ej: 1234" value="${esc(W.pin || '')}" style="text-align:center;font-size:22px;letter-spacing:.3em;font-weight:900">
   <button class="btn pri blk" style="margin-top:14px" data-a="wRegSave">Crear perfil y entrar</button>
  </div>`;
 } else {
  const sorted = S.players.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
  body = `<div class="w-card">
   <h3>¿Quién eres?</h3>
   <div class="mu sm" style="margin-bottom:10px">Selecciona tu perfil para apostar, ver tus logros y gestionar tus cadenitas:</div>
   ${sorted.length ? `<div class="user-grid">${sorted.map(p => `<button class="user-card ${meId === p.id ? 'on' : ''}" data-a="wSelect" data-id="${p.id}"><span style="font-size:24px">${esc(p.emoji)}</span><div style="min-width:0"><b style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</b><small class="mu" style="font-size:11px">${p.pin ? '🔒 PIN' : 'Sin PIN'}</small></div></button>`).join('')}</div>` : '<div class="mu sm" style="margin-bottom:10px">Todavía no hay jugadores registrados.</div>'}
   <div class="btns" style="margin-top:12px">
    <button class="btn pri" data-a="wOpenReg">${ic('plus', 16)} Soy nuevo</button>
    <button class="btn" data-a="wGuest">Mirar sin perfil</button>
   </div>
  <div class="btns" style="margin-top:8px">
    ${isAdmin
     ? `<button class="btn sm2" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5" data-a="wAdminOff">🚪 Salir Modo Admin</button>`
     : `<button class="btn gold sm2" data-a="wOpenAdmin">👑 Modo Admin</button>`}
    ${forceWelcome ? `<button class="btn sm2" data-a="wCancel">Cerrar</button>` : ''}
   </div>
  </div>`;
 }
 w.innerHTML = `<div class="w-wrap">
  <div class="w-hero">${ic('trophy', 54)}<h1>COPA RURAL</h1><p>Champions Edition · Multi-Deporte y Logros</p></div>
  ${body}
 </div>`;
}

/* ===== Firebase Realtime Database ===== */
function updateSyncBadge() {
 const el = $('#sync-badge');
 if (!el) return;
 if (fbOnline) {
  el.className = 'sync-pill live';
  el.innerHTML = '<span class="sync-dot"></span>ONLINE';
 } else {
  el.className = 'sync-pill';
  el.innerHTML = '<span class="sync-dot"></span>LOCAL';
 }
}
function syncPaths(pairs) {
 saveLocal();
 if (!fbOnline || !fbDb) return;
 const upd = {};
 pairs.forEach(([path, val]) => { upd[path] = val === undefined ? null : JSON.parse(JSON.stringify(val)); });
 fbDb.ref(FB_ROOT).update(upd).catch(() => {});
}
function syncPlayer(p) {
 if (!p) return;
 const idx = S.players.findIndex(x => x.id === p.id);
 if (idx >= 0) syncPaths([['players/' + idx, p]]);
 else saveLocal();
}
function syncBankDelta(pid, delta) {
 ensureBank();
 S.bank[pid] = Math.max(0, (S.bank[pid] || 0) + delta);
 syncPaths([['bank/' + pid, S.bank[pid]]]);
}
function syncAllShared() {
 saveLocal();
 if (!fbOnline || !fbDb) return;
 const payload = {
  adminPin: S.adminPin,
  players: S.players,
  tournaments: S.tournaments,
  weekendReports: S.weekendReports,
  bank: S.bank,
  bets: S.bets,
  perksLog: S.perksLog,
  rewardsLog: S.rewardsLog,
  pairs: S.pairs
 };
 fbDb.ref(FB_ROOT).set(JSON.parse(JSON.stringify(payload))).catch(() => {});
}
function initFirebase() {
 const cfg = window.FIREBASE_CONFIG;
 if (!cfg || !cfg.apiKey || typeof firebase === 'undefined' || !firebase.database) {
  fbOnline = false;
  updateSyncBadge();
  return;
 }
 try {
  if (!firebase.apps.length) firebase.initializeApp(cfg);
  fbDb = firebase.database();
  fbDb.ref('.info/connected').on('value', snap => {
   fbOnline = !!snap.val();
   updateSyncBadge();
  });
  fbDb.ref(FB_ROOT).on('value', snap => {
   const d = snap.val();
   if (!d) { if (S.players.length || S.tournaments.length) syncAllShared(); return; }
   const m = migrate(Object.assign({}, S, d, {ui: S.ui, settings: S.settings, draft: S.draft}));
   S = m;
   saveLocal();
   if (M && ['bet', 'gift', 'golfBet', 'nickname', 'racketScore', 'score', 'golfCard'].includes(M.type)) return;
   render();
  });
 } catch (e) {
  fbOnline = false;
  updateSyncBadge();
 }
}

/* ===== Helpers de Torneo, Jugadores, Apuestas y Golf ===== */
const P = id => S.players.find(p => p.id === id);
const tById = id => S.tournaments.find(t => t.id === id);
const cur = () => tById(S.ui.curId);
const live = () => S.tournaments.filter(t => t.status === 'live');
const done = () => S.tournaments.filter(t => t.status === 'done');
const tm = (t, id) => (t.teams || []).find(x => x.id === id);
const tn = (t, id) => id ? (tm(t, id)?.name || '?') : 'Por definir';
const showR = t => t.balance !== 'random';
const namesOf = x => (x && x.pl ? x.pl.map(p => p.name).join(' · ') : '');
const emojiNamesOf = x => (x && x.pl ? x.pl.map(p => p.emoji + ' ' + p.name).join(', ') : '');
const mk = o => Object.assign({id:uid(), stage:'g', grp:0, round:0, a:null, b:null, srcA:null, srcB:null, sa:null, sb:null, done:false}, o);
const winnerOf = m => !m || !m.done || m.sa === m.sb ? null : (m.sa > m.sb ? m.a : m.b);
const loserOf = m => !m || !m.done || m.sa === m.sb ? null : (m.sa > m.sb ? m.b : m.a);

function getPlayerNickname(pOrId) {
 const p = typeof pOrId === 'string' ? P(pOrId) : pOrId;
 if (!p) return '';
 return (p.nickname || p.title || '').trim();
}
function nickBadge(pOrId, compact) {
 const n = getPlayerNickname(pOrId);
 if (!n) return '';
 return `<span style="display:inline-block;margin-left:5px;padding:1px 6px;border-radius:99px;background:#fef3c7;color:#92400e;font-size:${compact ? '10px' : '11px'};font-weight:800">«${esc(n)}»</span>`;
}
function ensureBank() {
 S.players.forEach(p => { if (S.bank[p.id] == null) S.bank[p.id] = 100; });
}
function grantTeamChains(t, teamId, amt, reason) {
 if (!amt) return;
 ensureBank();
 const team = tm(t, teamId);
 if (!team || !team.pl) return;
 team.pl.forEach(p => {
  S.bank[p.id] = Math.max(0, (S.bank[p.id] || 0) + amt);
  S.rewardsLog = S.rewardsLog || [];
  S.rewardsLog.push({id:uid(), pid:p.id, amt, reason, tname:t.name || '', ts:Date.now()});
  if (S.rewardsLog.length > 80) S.rewardsLog = S.rewardsLog.slice(-80);
 });
}
function playerStats() {
 const s = {};
 S.players.forEach(p => { s[p.id] = {pj:0, w:0, l:0, d:0, tw:0, vs:{}}; });
 S.tournaments.forEach(t => {
  if (t.status === 'done' && t.champion) {
   const ch = tm(t, t.champion);
   if (ch && ch.pl) ch.pl.forEach(p => { if (s[p.id]) s[p.id].tw++; });
  }
  if (t.mode === 'strokes') return;
  t.matches.filter(m => m.done).forEach(m => {
   const A = tm(t, m.a), B = tm(t, m.b);
   if (!A || !B) return;
   const r = m.sa > m.sb ? 1 : m.sb > m.sa ? 2 : 0;
   [[A, B, r === 1, r === 2], [B, A, r === 2, r === 1]].forEach(([T, OPP, win, los]) => {
    (T.pl || []).forEach(p => {
     const x = s[p.id];
     if (!x) return;
     x.pj++;
     if (win) {
      x.w++;
      (OPP.pl || []).forEach(op => { x.vs[op.id] = (x.vs[op.id] || 0) + 1; });
     } else if (los) x.l++;
     else x.d++;
    });
   });
  });
 });
 return s;
}
function playerStreaks(excludeMatchId = null) {
 const all = [];
 S.tournaments.forEach(t => {
  if (t.mode === 'strokes') return;
  t.matches.filter(m => m.done && m.id !== excludeMatchId).forEach(m => {
   const A = tm(t, m.a), B = tm(t, m.b);
   if (!A || !B) return;
   all.push({ts: m.finishedAt || t.finishedAt || t.createdAt || 0, A, B, sa: m.sa, sb: m.sb});
  });
 });
 all.sort((a, b) => a.ts - b.ts);
 const st = {};
 S.players.forEach(p => { st[p.id] = 0; });
 all.forEach(m => {
  const r = m.sa > m.sb ? 1 : m.sb > m.sa ? 2 : 0;
  (m.A.pl || []).forEach(p => { st[p.id] = r === 1 ? (st[p.id] || 0) + 1 : 0; });
  (m.B.pl || []).forEach(p => { st[p.id] = r === 2 ? (st[p.id] || 0) + 1 : 0; });
 });
 return st;
}
function streakBadge(pid) {
 const n = playerStreaks()[pid] || 0;
 if (n < 2) return '';
 return `<span style="display:inline-block;margin-left:4px;padding:1px 6px;border-radius:99px;background:#fee2e2;color:#b91c1c;font-size:10px;font-weight:800">🔥${n}</span>`;
}
function streakBountyReward(maxStreak) {
 if (maxStreak < 2) return 0;
 return Math.min(25, maxStreak * 5);
}
function odds(t, m) {
 const A = tm(t, m.a), B = tm(t, m.b);
 if (!A || !B || !showR(t)) return {a:1.95, b:1.95};
 const d = (A.avg - B.avg) * 0.65, pa = 1 / (1 + Math.exp(-d));
 return {a:+Math.min(5, Math.max(1.2, 0.92 / pa)).toFixed(2), b:+Math.min(5, Math.max(1.2, 0.92 / (1 - pa))).toFixed(2)};
}
function golfOutrightOdds(t, teamId) {
 const n = Math.max(2, t.teams.length);
 if (!showR(t)) return +(Math.min(6, Math.max(1.4, n * 0.85))).toFixed(2);
 const weights = t.teams.map(x => ({id:x.id, w:Math.exp((x.avg || 3) * 0.55)}));
 const sum = weights.reduce((s, x) => s + x.w, 0) || 1;
 const meW = weights.find(x => x.id === teamId)?.w || 1;
 return +(Math.min(8, Math.max(1.25, 0.9 / (meW / sum)))).toFixed(2);
}
function settleBets(m) {
 ensureBank();
 const wSide = !m.done ? null : (m.sa > m.sb ? 'a' : m.sb > m.sa ? 'b' : null);
 S.bets.filter(b => !b.isOutright && b.mid === m.id).forEach(b => {
  if (b.st === 'won' && b.win > 0) S.bank[b.pid] = Math.max(0, (S.bank[b.pid] || 0) - b.win);
  if (b.st === 'void') S.bank[b.pid] = Math.max(0, (S.bank[b.pid] || 0) - b.amt);
  b.win = 0;
  if (!m.done) { b.st = 'open'; return; }
  if (!wSide) { S.bank[b.pid] += b.amt; b.st = 'void'; }
  else if (b.side === wSide) { const win = Math.round(b.amt * b.odds); S.bank[b.pid] += win; b.st = 'won'; b.win = win; }
  else b.st = 'lost';
 });
}
function settleOutrightBets(t) {
 ensureBank();
 S.bets.filter(b => b.isOutright && b.tid === t.id).forEach(b => {
  if (b.st === 'won' && b.win > 0) S.bank[b.pid] = Math.max(0, (S.bank[b.pid] || 0) - b.win);
  b.win = 0;
  if (t.status !== 'done' || !t.champion) { b.st = 'open'; return; }
  if (b.targetTeamId === t.champion) { const win = Math.round(b.amt * b.odds); S.bank[b.pid] += win; b.st = 'won'; b.win = win; }
  else b.st = 'lost';
 });
}
function dropBets(tid) {
 ensureBank();
 S.bets.filter(b => b.tid === tid && b.st === 'open').forEach(b => { S.bank[b.pid] = (S.bank[b.pid] || 0) + b.amt; });
 S.bets = S.bets.filter(b => b.tid !== tid);
}

/* ===== Golf Helpers ===== */
function getHoleScores(t, teamId) {
 const holes = Math.max(1, Number(t.holes) || 9);
 const raw = (t.scores && t.scores[teamId]) || {};
 const arr = [];
 for (let i = 0; i < holes; i++) arr.push(raw[i] != null ? Number(raw[i]) : 0);
 return arr;
}
function setHoleScore(t, teamId, hIdx, val) {
 if (!t.scores) t.scores = {};
 if (!t.scores[teamId]) t.scores[teamId] = {};
 t.scores[teamId][hIdx] = val;
}
function golfLeaderboard(t) {
 const holes = Math.max(1, Number(t.holes) || 9);
 return (t.teams || []).map(x => {
  const arr = getHoleScores(t, x.id);
  const played = arr.filter(v => v > 0).length;
  const total = arr.reduce((s, v) => s + v, 0);
  return Object.assign({}, x, {arr, played, total, complete: played >= holes});
 }).sort((a, b) => {
  if (a.played === 0 && b.played === 0) return a.name.localeCompare(b.name, 'es');
  if (a.played === 0) return 1;
  if (b.played === 0) return -1;
  return a.total - b.total || b.played - a.played;
 });
}

/* ===== Raqueta (Tenis, Pádel y Ping-Pong) ===== */
function newRacketLive() {
 return {sets:[], ga:0, gb:0, pa:0, pb:0, isTb:false, isSuperTb:false, finished:false};
}
function cloneRS(rs) {
 return JSON.parse(JSON.stringify(rs || newRacketLive()));
}
function racketSetsWon(sets) {
 let sa = 0, sb = 0;
 (sets || []).forEach(s => { if (s.a > s.b) sa++; else if (s.b > s.a) sb++; });
 return {sa, sb};
}
function ptLabels(pa, pb, isTb, isSuperTb, golden) {
 if (isTb || isSuperTb) return [String(pa), String(pb)];
 const map = ['0', '15', '30', '40'];
 if (pa < 3 && pb < 3) return [map[pa], map[pb]];
 if (pa === pb) return ['40', '40'];
 if (golden) return [pa > pb ? '40*' : '40', pb > pa ? '40*' : '40'];
 if (pa > pb) return pa === 3 ? ['40', map[pb]] : ['AD', '40'];
 return pb === 3 ? [map[pa], '40'] : ['40', 'AD'];
}
function isValidClassicSet(a, b) {
 const mx = Math.max(a, b), mn = Math.min(a, b);
 if (mx === 6 && mn <= 4) return true;
 if (mx === 7 && (mn === 5 || mn === 6)) return true;
 return false;
}
function initManualSets(t, existingSets) {
 const fmt = racketFmt(t);
 const count = fmt.setsToWin * 2 - 1;
 const out = [];
 for (let i = 0; i < count; i++) {
  const ex = existingSets && existingSets[i];
  out.push({a: ex ? ex.a : 0, b: ex ? ex.b : 0, tbA: ex && ex.tbA != null ? ex.tbA : 0, tbB: ex && ex.tbB != null ? ex.tbB : 0});
 }
 return out;
}
function validateManualSets(t, manSets) {
 const fmt = racketFmt(t);
 let sa = 0, sb = 0;
 const clean = [];
 for (let i = 0; i < manSets.length; i++) {
  if (sa >= fmt.setsToWin || sb >= fmt.setsToWin) break;
  const s = manSets[i];
  const isStb = fmt.superTb && i === 2;
  if (isStb) {
   if (Math.max(s.a, s.b) < 10 || Math.abs(s.a - s.b) < 2) return {ok:false, msg:'El Super Tie-break debe llegar a 10 con diferencia de 2'};
  } else if (!isValidClassicSet(s.a, s.b)) {
   return {ok:false, msg:`Set ${i + 1} no válido (${s.a}-${s.b}). Debe ser 6-0..6-4, 7-5 o 7-6`};
  }
  if (s.a > s.b) sa++; else sb++;
  const entry = {a: s.a, b: s.b};
  if (!isStb && ((s.a === 7 && s.b === 6) || (s.a === 6 && s.b === 7))) {
   entry.tbA = s.tbA || 0;
   entry.tbB = s.tbB || 0;
  }
  clean.push(entry);
 }
 if (sa < fmt.setsToWin && sb < fmt.setsToWin) return {ok:false, msg:`Faltan sets por completar (al mejor de ${fmt.setsToWin * 2 - 1})`};
 return {ok:true, sa, sb, sets:clean};
}
function racketAddPoint(t, rs, side) {
 if (rs.finished) return;
 M.hist.push(cloneRS(rs));
 const fmt = racketFmt(t);
 if (side === 'a') rs.pa++; else rs.pb++;

 if (fmt.pingpong) {
  const target = fmt.pointsToWin || 11;
  if (Math.max(rs.pa, rs.pb) >= target && Math.abs(rs.pa - rs.pb) >= 2) {
   rs.sets.push({a: rs.pa, b: rs.pb});
   rs.pa = 0; rs.pb = 0;
   const {sa, sb} = racketSetsWon(rs.sets);
   if (sa >= fmt.setsToWin || sb >= fmt.setsToWin) rs.finished = true;
  }
  return;
 }

 if (rs.isTb || rs.isSuperTb) {
  const target = rs.isSuperTb ? 10 : 7;
  if (Math.max(rs.pa, rs.pb) >= target && Math.abs(rs.pa - rs.pb) >= 2) {
   if (rs.isSuperTb) {
    rs.sets.push({a: rs.pa, b: rs.pb});
    rs.pa = 0; rs.pb = 0; rs.isSuperTb = false; rs.finished = true;
   } else {
    const winA = rs.pa > rs.pb;
    rs.sets.push({a: winA ? 7 : 6, b: winA ? 6 : 7, tbA: rs.pa, tbB: rs.pb});
    rs.ga = 0; rs.gb = 0; rs.pa = 0; rs.pb = 0; rs.isTb = false;
    checkRacketMatchEnd(fmt, rs);
   }
  }
  return;
 }

 if (Math.max(rs.pa, rs.pb) >= 4 && Math.abs(rs.pa - rs.pb) >= 2) {
  const winSide = rs.pa > rs.pb ? 'a' : 'b';
  rs.pa = 0; rs.pb = 0;
  racketWinGame(fmt, rs, winSide);
 }
}
function racketAddGameDirect(t, rs, side) {
 if (rs.finished || rs.isTb || rs.isSuperTb) return;
 M.hist.push(cloneRS(rs));
 rs.pa = 0; rs.pb = 0;
 racketWinGame(racketFmt(t), rs, side);
}
function racketWinGame(fmt, rs, side) {
 if (side === 'a') rs.ga++; else rs.gb++;
 if (fmt.shortMode) {
  if (rs.ga >= 2 || rs.gb >= 2) {
   rs.sets.push({a: rs.ga, b: rs.gb});
   rs.finished = true;
  }
  return;
 }
 if (rs.ga === 6 && rs.gb === 6) { rs.isTb = true; return; }
 if (Math.max(rs.ga, rs.gb) >= 6 && Math.abs(rs.ga - rs.gb) >= 2) {
  rs.sets.push({a: rs.ga, b: rs.gb});
  rs.ga = 0; rs.gb = 0;
  checkRacketMatchEnd(fmt, rs);
 }
}
function checkRacketMatchEnd(fmt, rs) {
 const {sa, sb} = racketSetsWon(rs.sets);
 if (sa >= fmt.setsToWin || sb >= fmt.setsToWin) { rs.finished = true; return; }
 if (fmt.superTb && sa === 1 && sb === 1) rs.isSuperTb = true;
}
function formatSetsStr(sets) {
 return (sets || []).map(s => `${s.a}-${s.b}${s.tbA != null ? `(${Math.min(s.tbA, s.tbB)})` : ''}`).join(' · ');
}
function formatLiveMini(t, rs) {
 const fmt = racketFmt(t);
 if (fmt.shortMode) return `${rs.ga}-${rs.gb} juegos`;
 const [la, lb] = ptLabels(rs.pa || 0, rs.pb || 0, rs.isTb, rs.isSuperTb, false);
 const prev = (rs.sets || []).map(s => `${s.a}-${s.b}`).join(' ');
 return `${prev ? prev + ' · ' : ''}${fmt.pingpong ? '' : `${rs.ga}-${rs.gb} `}(${la}-${lb})`;
}

/* ===== Sonidos y Pantalla Encendida ===== */
let audioCtx = null, wakeLock = null;
function ac() {
 if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
 }
 if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
 return audioCtx;
}
function play(kind) {
 if (!S.settings.sound) return;
 const ctx = ac();
 if (!ctx) return;
 try {
  const now = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.connect(g); g.connect(ctx.destination);
  if (kind === 'moneda') {
   o.type = 'sine';
   o.frequency.setValueAtTime(980, now);
   o.frequency.exponentialRampToValueAtTime(1480, now + 0.14);
   g.gain.setValueAtTime(0.14, now);
   g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
   o.start(now); o.stop(now + 0.23);
  } else {
   o.type = kind === 'bocina' ? 'sawtooth' : 'triangle';
   o.frequency.setValueAtTime(kind === 'bocina' ? 220 : 880, now);
   g.gain.setValueAtTime(0.18, now);
   g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
   o.start(now); o.stop(now + 0.52);
  }
 } catch (e) {}
}
async function wake(on) {
 try {
  if (on && 'wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen');
  else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
 } catch (e) {}
}