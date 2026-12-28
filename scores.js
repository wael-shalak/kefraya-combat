// The GitHub version: players (username + PIN), the three global tables and results that wait for internet.
// The rules live in the database (Supabase). This file only holds its public address and public key (config.js).
// Kept on the phone: kefraya.who = this player and their key, kefraya.queue = results not sent yet, kefraya.scores = last tables seen.
{
const $ = i => document.getElementById(i), { G, store, hooks, name: fighter, face } = GAME, LEVELS = ['Easy', 'Normal', 'Hard'];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), times = (n, a, b) => n + ' ' + (n === 1 ? a : b);
let who = store.get('who', null), tab = 'cup', visit = 0, open = '';
const atMenu = () => ['home', 'menu'].includes(document.body.dataset.s); // home = the first page, menu = choosing the fighter

/* ---------- talking to the database ---------- */
// answers the function's own reply, or { err: 'net' } when there is no internet or no server
async function call(fn, args) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(KC.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KC.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: stop.signal });
    const j = await r.json(); return r.ok && j && typeof j === 'object' ? j : { err: 'net' };
  } catch (e) { return { err: 'net' }; } finally { clearTimeout(t); }
}
const later = s => s < 90 ? 'a minute' : s < 5400 ? times(Math.ceil(s / 60), 'minute', 'minutes') : times(Math.ceil(s / 3600), 'hour', 'hours');
const SAY = {
  net: () => 'No connection. Check your internet and try again.', code: () => 'That group code is not right. Ask the friend who sent you the game.', taken: () => 'That username is taken. Pick another one, or press “I already have a name” if it is yours.',
  name: () => 'Use 2 to 14 letters or numbers for the username.', digits: () => 'The PIN is 4 numbers.', weak: () => 'That PIN is too easy to guess. Pick another one.', who: () => 'No player with that name. Check the spelling.',
  pin: r => `Wrong PIN. ${times(r.left, 'try', 'tries')} left.`, wait: r => `Too many wrong tries. Try again in ${later(r.secs)}.`, token: () => 'Log in again to go on.', owner: () => 'Only the owner of the game can do this.'
}, why = r => (SAY[r.err] || (() => 'Something went wrong. Try again.'))(r);

let hide = 0; const toast = document.createElement('div'); toast.id = 'toast'; toast.setAttribute('role', 'status'); document.body.append(toast);
function note(text) { clearTimeout(hide); toast.textContent = text; toast.className = 'on'; hide = setTimeout(() => { toast.className = ''; }, 3800); }

/* ---------- results: first on the phone, then to the database ---------- */
const queue = () => { const q = store.get('queue', []); return Array.isArray(q) ? q : []; }, mine = () => queue().filter(r => who && r.p === who.id);
hooks.result = r => {
  if (!who) return; const q = queue(), old = q.find(o => o.id === r.id), row = { p: who.id, ...r, t: Date.now() }; if (old) Object.assign(old, row); else q.push(row); store.set('queue', q.slice(-400));
  send(r.k === 'surv' ? '' : r.k === 'cup' ? 'Cup win' : 'League win');
};
let busy = false, again = false;
async function send(what = '') { // what = tell the player about it
  if (!who || who.out) return; if (busy) { again = true; return; } const rows = mine().slice(0, 50); if (!rows.length) return; busy = true;
  const r = await call('kc_save', { p_token: who.token, p_rows: rows.map(({ id, k, l, n, f, t }) => ({ id, k, l, n, f, ago: Math.max(0, Math.round((Date.now() - t) / 1000)) })) }); busy = false;
  if (r.ok) { const sent = new Map(rows.filter(o => !r.full || r.done.includes(o.id)).map(o => [o.id, o])); store.set('queue', queue().filter(o => { const s = sent.get(o.id); return !(s && s.n === o.n && s.p === o.p); })); if (what) note(what + ' saved in Scores.'); if (open === 'scores') scores(1); else refresh(); if (again || !r.full && mine().length) { again = false; send(); } }
  else if (r.err === 'token') { who.out = 1; store.set('who', who); if (atMenu()) login(); else if (what) note(what + ' kept on this phone. Log in again to send it.'); }
  else if (what) note(what + ' kept on this phone. It is sent when you are back online.');
  again = false;
}
addEventListener('online', () => send()); document.addEventListener('visibilitychange', () => { if (!document.hidden) send(); }); setInterval(() => { if (mine().length) send(); }, 45000);

/* ---------- fighters to unlock: what this player did on every phone counts (the last tables seen, plus results that still wait here) ---------- */
const mineIn = k => { const s = who && store.get('scores.' + who.id, null); return s && (s[k] || []).find(r => r.me) || { n: 0, h: 0 }; };
hooks.cups = () => who ? mineIn('cup').n + mineIn('cup').h + mine().filter(r => r.k === 'cup' && r.l > 0).length : 0;
hooks.surv = () => who ? Math.max(mineIn('surv1').n, mineIn('surv2').n, ...mine().filter(r => r.k === 'surv').map(r => r.n)) : 0;
hooks.leagues = () => who ? mineIn('league').h + mine().filter(r => r.k === 'league' && r.l === 2).length : 0;
const got = () => [hooks.cups(), hooks.surv(), hooks.leagues()].join('/');
async function refresh() {
  if (!who || who.out) return; const id = who.id, was = got(), r = await call('kc_scores', { p_token: who.token }); if (!r.ok || !who || who.id !== id) return;
  r.at = Date.now(); store.set('scores.' + id, r); if (document.body.dataset.s === 'home' && was !== got()) GAME.home();
}

/* ---------- one phone, more than one player: cups, records and trophies on the phone belong to the player ---------- */
const OWN = ['cup', 'league', 'stats', 'trophies', 'daily', 'squad', 'team', 'met', 'learned'], raw = 'kefraya.';
function swap(to) { const last = store.get('last', null); if (last === to) return; if (last) { store.set('bag.' + last, Object.fromEntries(OWN.map(k => [k, store.get(k, null)]))); } if (last) { const b = store.get('bag.' + to, {}); for (const k of OWN) if (b[k] == null) localStorage.removeItem(raw + k); else store.set(k, b[k]); } store.set('last', to); }
function enter(r) { who = { id: r.id, name: r.name, token: r.token, owner: r.owner }; store.set('who', who); swap(who.id); $('hbk').hidden = false; GAME.menu(); send(); refresh(); GAME.online.fromLink(); }

/* ---------- first visit and log in ---------- */
const home = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; const b = $('inst'); if (b) b.hidden = false; });
const digits = s => s.replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15).replace(/\D/g, '').slice(0, 4);
const hint = () => home ? '' : ios ? `<div class="box tip"><h2>On iPhone, do this first</h2><p>In Safari press Share <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4l4 4M7 10H5v11h14V10h-2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg> (or ••• and then Share), then “Add to Home Screen”. Open the game from its new icon and sign up there. It fills the whole screen and remembers you.</p></div>` : `<div class="box tip" id="inst"${ask ? '' : ' hidden'}><h2>Put it on your home screen</h2><p>The game opens full screen from its own icon.</p><button type="button" id="ib">Add to Home Screen</button></div>`;
function install() { const b = $('ib'); if (b) b.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice.catch(() => {}); ask = null; const i = $('inst'); if (i) i.hidden = true; }; }
function form(title, text, fields, go, other, run) {
  open = 'form'; const v = ++visit; GAME.hub(title, text, `${ios ? hint() : ''}<form id="kf" class="box kf" autocomplete="on">${fields}<p id="ke" role="alert" hidden></p><button class="pri">${go}</button>${other ? `<button type="button" id="ko">${other[0]}</button>` : ''}</form>${ios ? '' : hint()}`, []); $('hbk').hidden = true; install(); if (other) $('ko').onclick = other[1];
  for (const i of $('kf').querySelectorAll('.pin')) i.oninput = () => { const d = digits(i.value); if (d !== i.value) i.value = d; };
  const say = t => { $('ke').textContent = t; $('ke').hidden = !t; }; $('kf').onsubmit = async e => { e.preventDefault(); GAME.audio(); const b = $('kf').querySelector('.pri'); if (b.disabled) return; say(''); b.disabled = true; b.textContent = 'One moment…'; const r = await run(); if (v !== visit) return; b.disabled = false; b.textContent = go; if (r) { say(typeof r === 'string' ? r : why(r)); GAME.sfx('ui'); } };
}
const F = (id, label, attrs, small = '') => `<div><label for="${id}">${label}</label><input id="${id}" ${attrs} required>${small ? `<small>${small}</small>` : ''}</div>`;
function join() {
  form('Kefraya Combat', 'First time here? Make your player. Your cups, leagues and survival records go into the scores of the whole group.',
    F('kn', 'Username', 'type="text" name="username" maxlength="14" autocomplete="username" autocapitalize="words" spellcheck="false"', 'Everyone sees this name. You still pick any fighter you like.') + F('kp', '4-digit PIN', 'type="text" name="pin" class="pin" inputmode="numeric" maxlength="4" autocomplete="off"', 'Remember it. You need it to log in on another phone.') + F('kc', 'Group code', 'type="text" name="code" maxlength="60" autocomplete="off" autocapitalize="none" spellcheck="false"', 'The friend who sent you the game has it.'),
    'Start playing', ['I already have a name', login], async () => { const p = digits($('kp').value); if (p.length !== 4) return SAY.digits(); const r = await call('kc_join', { p_name: $('kn').value, p_pin: p, p_code: $('kc').value }); if (!r.ok) return r; enter(r); note(`Welcome, ${r.name}.`); });
}
function login() {
  const n = mine().length;
  form(who && who.out ? 'Log in again' : 'I already have a name', who && who.out ? `This phone was logged out, ${who.name}. If your PIN was reset, use the new one.${n ? ` ${times(n, 'result is', 'results are')} waiting on this phone.` : ''}` : 'Log in with the username and PIN you made on your other phone.',
    F('kn', 'Username', `type="text" name="username" maxlength="14" autocomplete="username" autocapitalize="words" spellcheck="false" value="${who && who.out ? esc(who.name) : ''}"`) + F('kp', 'PIN', 'type="password" name="pin" class="pin" inputmode="numeric" maxlength="4" autocomplete="current-password"', 'Forgot it? Ask the friend who sent you the game for a new one.'),
    'Log in', ['I am new here', join], async () => { const p = digits($('kp').value); if (p.length !== 4) return SAY.digits(); const r = await call('kc_login', { p_name: $('kn').value, p_pin: p }); if (!r.ok) return r; enter(r); note(`Welcome back, ${r.name}.`); });
}

/* ---------- the three tables ---------- */
const TABS = [['cup', 'Cups'], ['league', 'Leagues'], ['surv', 'Survival']];
const row = (r, i, cells) => `<tr${r.me ? ' class="me"' : ''}><td>${i + 1}</td><td><div>${esc(r.p)}</div></td>${cells}</tr>`, none = (n, t) => `<tr><td colspan="${n}" class="nil">${t}</td></tr>`;
const wins = (list, what) => `<table class="kt"><thead><tr><th>#</th><th>Player</th><th>Total</th><th>Easy</th><th>Normal</th><th>Hard</th></tr></thead><tbody>${list.map((r, i) => row(r, i, `<td><b>${r.t}</b></td><td>${r.e}</td><td>${r.n}</td><td>${r.h}</td>`)).join('') || none(6, `Nobody has won a ${what} yet. Be the first.`)}</tbody></table>`;
const runs = (list, l) => `<div><h2 class="s">${LEVELS[l]}</h2><table class="kt"><thead><tr><th>#</th><th>Player</th><th>With</th><th>Beaten</th></tr></thead><tbody>${list.map((r, i) => row(r, i, `<td>${IDS.includes(r.f) ? `<img src="${face(r.f)}" alt="${fighter(r.f)}">` : ''}</td><td><b>${r.n}</b></td>`)).join('') || none(4, 'No runs yet.')}</tbody></table></div>`;
async function scores(quiet) {
  const v = ++visit; open = 'scores'; if (!quiet) toast.className = ''; let s = store.get('scores.' + who.id, null); if (!quiet) { show(s, s ? 'Updating…' : 'Loading the scores…'); $('hbk').focus?.({ preventScroll: true }); await send(); }
  const r = await call('kc_scores', { p_token: who.token }); if (v !== visit || open !== 'scores') return;
  if (r.ok) { r.at = Date.now(); store.set('scores.' + who.id, r); if (r.owner !== who.owner) { who.owner = r.owner; store.set('who', who); } show(r, ''); } else if (r.err === 'token') { who.out = 1; store.set('who', who); login(); }
  else show(s, s ? `No connection. These are the scores from ${new Date(s.at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.` : 'No connection, so the scores cannot load right now.');
}
function show(s, text) {
  const n = mine().length, wait = n ? `${times(n, 'result of yours is', 'results of yours are')} waiting on this phone and will be sent when there is internet.` : '', T = s || {};
  GAME.hub('Scores', [text, wait].filter(Boolean).join(' '), `<div class="seg tri" role="group" aria-label="Table">${TABS.map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
    <div class="lg one">${!s ? '' : tab === 'surv' ? `<div class="duo">${runs(T.surv1 || [], 1)}${runs(T.surv2 || [], 2)}</div>` : wins(T[tab] || [], tab)}</div>
    <p class="how">${tab === 'surv' ? 'Friends beaten in one run. If two players are level, the one who got there first is on top.' : 'Total wins. If two players are level, more Hard wins count first, then who got there first.'}</p>
    <div class="acc"><p>You are <b>${esc(who.name)}</b></p><button id="kx">Change player</button>${who.owner ? '<button id="kr">Reset a friend’s PIN</button>' : ''}</div>${hint()}`, [], () => { open = ''; GAME.menu(); });
  install(); for (const b of $('hbody').querySelectorAll('[data-t]')) b.onclick = () => { tab = b.dataset.t; GAME.audio(); GAME.sfx('ui'); show(s, text); };
  $('kx').onclick = leave; if ($('kr')) $('kr').onclick = () => reset(s && s.names || []);
}
function leave() {
  const n = mine().length; open = 'leave'; ++visit; GAME.hub('Change player', `This phone forgets ${who.name}. Log in again with the username and PIN.${n ? ` ${times(n, 'result is', 'results are')} not sent yet. Log in as ${who.name} on this phone later to send ${n === 1 ? 'it' : 'them'}.` : ''}`, '', [['Change player', () => { call('kc_logout', { p_token: who.token }); swap(who.id); who = null; store.set('who', null); login(); }], ['Stay', () => scores()]], () => scores());
}
function reset(names) {
  form('Reset a PIN', 'Your friend gets a new PIN. The old one stops working on every phone.', `<div><label for="kw">Friend</label><select id="kw" required><option value="">Choose a friend</option>${names.map(n => `<option>${esc(n)}</option>`).join('')}</select></div>` + F('kp', 'Your own PIN', 'type="password" name="pin" class="pin" inputmode="numeric" maxlength="4" autocomplete="off"', 'So nobody else can do this with your phone.'),
    'Make a new PIN', ['Back to the scores', () => { $('hbk').hidden = false; scores(); }], async () => { const w = $('kw').value, p = digits($('kp').value); if (!w) return 'Choose a friend first.'; if (p.length !== 4) return SAY.digits(); const r = await call('kc_reset', { p_token: who.token, p_pin: p, p_name: w }); if (!r.ok) return r.err === 'pin' ? why(r).replace('Wrong PIN', 'That is not your PIN') : r; ++visit; open = 'pin'; $('hbk').hidden = false; GAME.hub('New PIN', `Send this to ${w}. It is shown only once.`, `<div class="code">${r.pin}</div><p style="text-align:center;font-size:22px">${esc(w)} opens the game, presses “I already have a name” and types it.</p>`, [['Back to the scores', () => scores()]], () => scores()); });
}

/* ---------- connect to the game ---------- */
GAME.PAGE.sco = () => scores();
new MutationObserver(() => { if (!atMenu()) return; open = ''; if (who && who.out) login(); else send(); }).observe(document.body, { attributes: true, attributeFilter: ['data-s'] });
if (home || !document.fullscreenEnabled) $('pf').hidden = true;
GAME.players = { who: () => who && { ...who }, send, scores, join, login, call, note, expired: () => { who.out = 1; store.set('who', who); GAME.menu(); } };
if (!who) join(); else if (who.out) login(); else { store.get('last', null) || store.set('last', who.id); if (document.body.dataset.s === 'home') GAME.home(); send(); refresh(); GAME.online.fromLink(); }

/* ---------- works without internet, updates itself between fights ---------- */
if ('serviceWorker' in navigator && !KC.test) {
  let had = !!navigator.serviceWorker.controller, fresh = false; const swapIn = () => { if (fresh && atMenu()) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; swapIn(); } had = true; }); setInterval(swapIn, 3000);
  navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
}