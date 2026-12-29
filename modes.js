// Kefraya Cup, League, Survival, Daily challenge, 3 vs 3, party rules and the trophy room.
// Everything saved here lives in this browser only (store = localStorage, keys start with "kefraya.").
{
const $ = i => document.getElementById(i), { G, store, hooks } = GAME;
const name = i => LOOK[i].name, nick = i => LOOK[i].nick || LOOK[i].name, LEVELS = ['easy', 'normal', 'hard'];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const times = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const day = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const faces = {}, face = id => { if (!faces[id]) { const c = document.createElement('canvas'); GAME.portrait(c, id); faces[id] = c.toDataURL(); } return faces[id]; };
const pic = id => `<img src="${face(id)}" alt="">`;

// Results for global scores. Only the GitHub version listens (github/extra/scores.js); elsewhere nothing happens.
// id = one per cup, season or survival run, made when it starts, so the same win can never count twice.
const uid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; return [...b].map((v, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + v.toString(16).padStart(2, '0')).join(''); };
const tell = (k, id, l, n, f) => { if (hooks.result && id) hooks.result({ k, id, l, n, f }); };

/* ---------- trophies, drawn ---------- */
const CUP = `<svg viewBox="0 0 140 170" aria-hidden="true"><g stroke="#1a1016" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M34 30C6 24 2 66 42 78M106 30c28-6 32 36-8 48" fill="none" stroke-width="16"/><path d="M34 30C6 24 2 66 42 78M106 30c28-6 32 36-8 48" fill="none" stroke="#f2a516" stroke-width="7"/><path d="M62 98h16l5 30H57z" fill="#d98a10"/><path d="M30 14h80c0 48-12 88-40 88S30 62 30 14z" fill="#ffd640"/><path d="M42 24c1 34 8 58 20 66" fill="none" stroke="#fff3b8" stroke-width="7"/><path d="M26 8h88v13H26z" fill="#ffe98a"/><path d="M44 126h52v12H44z" fill="#f2a516"/><path d="M34 138h72v26H34z" fill="#7a4218"/><path d="M50 145h40v12H50z" fill="#ffe98a" stroke-width="3"/><g fill="#7b2a86" stroke-width="3"><circle cx="61" cy="46" r="8"/><circle cx="77" cy="46" r="8"/><circle cx="69" cy="59" r="8"/><circle cx="85" cy="58" r="7"/><circle cx="55" cy="59" r="7"/><circle cx="62" cy="71" r="7"/><circle cx="77" cy="71" r="7"/><circle cx="70" cy="82" r="6"/></g><path d="M69 38c2-8 12-12 20-9-2 9-12 13-20 9z" fill="#4e9b3a" stroke-width="3"/></g></svg>`;
const SHIELD = `<svg viewBox="0 0 140 170" aria-hidden="true"><g stroke="#1a1016" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M34 140h72v24H34z" fill="#7a4218"/><path d="M52 126h36v14H52z" fill="#9aa5b8"/><path d="M70 8c18 12 34 15 52 14 3 50-10 86-52 108C28 108 15 72 18 22c18 1 34-2 52-14z" fill="#dfe6f2"/><path d="M70 24c13 8 24 11 37 11 1 36-8 60-37 77-29-17-38-41-37-77 13 0 24-3 37-11z" fill="#2f6fe8"/><path d="M70 40l8.500 18 19.500 2.500-14.500 13.500 4 19.500L70 84l-17.500 9.500 4-19.500L42 60.500 61.500 58z" fill="#ffd640"/><path d="M31 32c-2 30 4 52 16 68" fill="none" stroke="#fff" stroke-width="5"/><path d="M50 147h40v10H50z" fill="#dfe6f2" stroke-width="3"/></g></svg>`;

/* ---------- the shared full page: cup, league, trophies, online lobby ---------- */
let backTo = null;
function hub(title, text, html, acts = [], back) {
  if (document.body.dataset.s !== 'hub') GAME.show('hub'); backTo = back || null;
  $('ht').textContent = title; $('hs').textContent = text; $('hbody').innerHTML = html; $('hf').innerHTML = ''; $('hf').hidden = !acts.length;
  acts.forEach(([label, fn], i) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { GAME.audio(); fn(); }; if (!i) b.className = 'pri'; $('hf').append(b); });
}
const menu = () => home(), setup = (m = mode) => { GAME.show('menu'); setMode(m); }; // menu = the first page, setup = choosing the fighter
$('hbk').onclick = () => backTo ? backTo() : menu();

/* ---------- saved numbers ---------- */
const blank = { f: 0, w: 0, kef: 0, by: {}, team: 0, online: 0, surv: 0, survBy: '', survs: {} }; // survs = best survival run for each difficulty { 1: { n, by }, 2: ... }; surv and survBy are from old versions, which did not save the difficulty
const stats = () => ({ ...blank, ...store.get('stats', {}) }), save = s => store.set('stats', s);
hooks.tally = won => { const s = stats(), id = GAME.me().id; s.f++; if (won) { s.w++; s.by[id] = (s.by[id] || 0) + 1; } s.kef += G.S.kef; G.S.kef0 = (G.S.kef0 || 0) + G.S.kef; G.S.kef = 0; save(s); };
const award = (k, f, l, n) => store.set('trophies', [...store.get('trophies', []), { k, f, l, n, d: day() }]);
const won = k => store.get('trophies', []).filter(t => t.k === k);

/* ---------- fighters to unlock. have() = how far the player is; the GitHub version adds what the player did on other phones with hooks.cups, hooks.surv and hooks.leagues ---------- */
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.500C5 15.500 2 11.500 2 7.500A5.300 5.300 0 0 1 12 5a5.300 5.300 0 0 1 10 2.500c0 4-3 8-10 14Z" fill="#ff5a4a" stroke="#1a1016" stroke-width="2.600" stroke-linejoin="round"/></svg>';
const cupsWon = () => Math.max(won('cup').filter(t => t.l >= 1).length, hooks.cups ? hooks.cups() : 0);
const survBest = () => { const s = stats(); return Math.max(s.surv || 0, ...Object.values(s.survs).map(r => r.n), hooks.surv ? hooks.surv() : 0); }; // the best run counts, whatever the difficulty
const hardLeagues = () => Math.max(won('league').filter(t => t.l === 2).length, hooks.leagues ? hooks.leagues() : 0);
const LOCKS = {
  mike: { n: 8, have: cupsWon, how: 'Win 8 Kefraya Cups on Normal or Hard.', so: n => `You have ${n} of 8.`, unit: ['cup', 'cups'], mode: 'cup', go: 'Play the cup', hint: 'Win cups to unlock', icon: CUP },
  elec: { n: 8, have: survBest, how: 'Beat 8 friends in one Survival run, on Normal or Hard.', so: n => n ? `Your best run is ${n}.` : 'You have no run yet.', unit: ['friend', 'friends'], mode: 'surv', go: 'Play survival', hint: 'Survive to unlock', icon: HEART, who: 'the electrician' },
  gen: { n: 1, have: hardLeagues, how: 'Win a Kefraya League on Hard.', so: () => 'You have none yet.', unit: ['league', 'leagues'], mode: 'league', lv: 2, go: 'Play a Hard league', hint: 'Win a Hard league', icon: SHIELD }
};
const OPEN = CAST.filter(i => !LOCKS[i]); // the first 23. The daily challenge draws from them, so every phone keeps getting the same one
const toward = i => { const l = LOCKS[i].lv; if (l !== undefined) { GAME.set('level', l); store.set('level', l); } setup(LOCKS[i].mode); }; // to the mode that unlocks this fighter
const locked = i => !!LOCKS[i] && LOCKS[i].have() < LOCKS[i].n, sofar = i => Math.min(LOCKS[i].n, LOCKS[i].have());
hooks.locked = i => locked(i) && `${LOCKS[i].how} ${LOCKS[i].so(sofar(i))}`;
const fresh = () => Object.keys(LOCKS).find(i => !locked(i) && !store.get('met', []).includes(i)); // unlocked, but not shown to the player yet
const tidy = () => { if (locked(GAME.pick())) GAME.choose('wael'); if (team.some(locked)) { team = team.filter(i => !locked(i)); while (team.length < 3) team.push(shuffle(OPEN.filter(i => !team.includes(i)))[0]); store.set('team', team); } };
const LOCK = '<svg class="lock" viewBox="0 0 24 26" aria-hidden="true"><path d="M6.500 12V8a5.500 5.500 0 0 1 11 0v4" fill="none" stroke="#1a1016" stroke-width="6"/><path d="M6.500 12V8a5.500 5.500 0 0 1 11 0v4" fill="none" stroke="#fff" stroke-width="2.600"/><rect x="2.500" y="11" width="19" height="13.500" rx="3" fill="#ffd640" stroke="#1a1016" stroke-width="2.600"/><path d="M12 15.500v4.500" stroke="#1a1016" stroke-width="3" stroke-linecap="round"/></svg>';
const locks = { drawn: '' }; function drawLocks() { const k = Object.keys(LOCKS).map(locked).join(); if (k === locks.drawn) return; locks.drawn = k; for (const i in LOCKS) { const b = $('p-' + i), l = locked(i); GAME.portrait(b.querySelector('canvas'), i, 1, 'norm', '', l); b.classList.toggle('lk', l); b.querySelector('.lock')?.remove(); if (l) b.lastChild.insertAdjacentHTML('beforebegin', LOCK); b.setAttribute('aria-label', name(i) + (l ? ', locked' : '')); } }
function welcome(i) { // a new fighter joins
  store.set('met', [...new Set([...store.get('met', []), i])]); drawLocks(); const L = LOOK[i];
  hub('New fighter', '', `<div class="new"><canvas id="nw" role="img" aria-label="${name(i)}"></canvas><div><b class="t${name(i).length > 9 ? ' xl' : ''}">${name(i)}</b>${L.line || L.line2 ? `<q>${L.line || L.line2}</q>` : ''}<p><strong>${L.sup}.</strong> ${L.what}</p>${L.sup2 ? `<p><strong>${L.sup2}.</strong> ${L.what2}</p>` : ''}</div></div>`, [[`Fight as ${name(i)}`, () => { GAME.choose(i); setup('fight'); }], ['Back to the menu', menu]], menu);
  GAME.shot($('nw'), i, 'cheer', { w: 720, h: 720, tall: 470, dx: 0 }); GAME.sfx('cheer'); GAME.sfx('ting');
}
function roster() {
  hub('New fighters', '', `<div class="lks">${Object.keys(LOCKS).map(i => { const l = locked(i), n = sofar(i), k = LOCKS[i]; return `<div class="lkc${l ? '' : ' ok'}"><canvas data-c="${i}" role="img" aria-label="${name(i)}"></canvas><div><b class="t">${name(i)}</b><p>${l ? k.how : `<strong>${LOOK[i].sup}.</strong> ${LOOK[i].what}`}</p><div class="pg" role="img" aria-label="${n} of ${k.n} ${k.unit[1]}">${Array.from({ length: k.n }, (_, q) => `<i${q < n ? ' class="ok"' : ''}>${k.icon}</i>`).join('')}</div><p class="ct">${l ? k.n > 1 ? `${n} of ${k.n} ${k.unit[1]}` : 'Not won yet' : 'Unlocked'}</p><button data-g="${i}">${l ? k.go : `Fight as ${name(i)}`}</button></div></div>`; }).join('')}</div>`, [], menu);
  for (const c of $('hbody').querySelectorAll('canvas')) GAME.shot(c, c.dataset.c, 'cheer', { w: 560, h: 560, tall: 470, dx: 0, dark: locked(c.dataset.c) });
  $('hbody').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const i = b.dataset.g; GAME.audio(); GAME.sfx('ui'); if (locked(i)) toward(i); else { GAME.choose(i); setup('fight'); } };
}

/* ---------- combos: the list, and a place to practice them ---------- */
const COMBO = [
  ['hammer', 'Hammer', 'p p p p', 'Both fists come down and flatten them on the floor.'],
  ['tornado', 'Tornado', 'p p k k', 'Three spinning kicks. The last one sends them across the ring.'],
  ['butt', 'Headbutt', 'k k p p', 'Leaves them dizzy for a second, so you get two more hits.'],
  ['dragon', 'Dragon punch', 'p k p k', 'A flying uppercut. Hit them once more before they land.'],
  ['shoe', 'Slipper', 'd f p', 'Throws a slipper from far away. They can block, duck or jump it.', 'd+c'],
  ['knee', 'Flying knee', 'b f k', 'Crosses the ring knee first.', 'f+c'],
  ['flip', 'Flip kick', 'd u k', 'Knocks down anyone who jumps at you.', 'u+c'],
  ['grab', 'Throw', 'p+k', 'Up close. Goes through a block and throws them behind you.', 'b+c']
];
// the last text of the quick moves = the way to do them on a phone, with the Combo button
const WORD = { p: 'Punch', k: 'Kick', c: 'Combo', d: 'down', u: 'up', f: 'toward them', b: 'away from them' }, TURN = { f: 0, d: 90, b: 180, u: 270 };
const step = q => q in TURN ? `<i class="ar"><svg viewBox="0 0 24 24" role="img" aria-label="${WORD[q]}"><path d="M4 12h14M12 5l7 7-7 7" transform="rotate(${TURN[q]} 12 12)" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>` : `<i class="${q}">${WORD[q]}</i>`;
const keysOf = s => `<span class="kq">${s.includes('+') ? s.split('+').map(step).join('<u>+</u>') : s.split(' ').map(step).join('')}</span>`;
const ways = c => c[4] ? `<span class="kw pc">${keysOf(c[2])}</span><span class="kw mob">${keysOf(c[4])}</span>` : keysOf(c[2]);
const learned = () => store.get('learned', []);
function combos(from) {
  const me = GAME.pick(), n = learned().length, out = from === 1 ? () => setup() : menu; // opened from the fighter page: go back there
  hub('Combos', '', `<p class="lead"><span class="pc">Punch is <kbd>J</kbd>, kick is <kbd>K</kbd>, the arrows are <kbd>A</kbd> <kbd>D</kbd> <kbd>W</kbd> <kbd>S</kbd>. </span><span class="mob">Use the red Punch, blue Kick and green Combo buttons. The arrows are the joystick. </span>A right arrow means toward your opponent, a left arrow means away. ${n ? `You have landed ${n} of ${COMBO.length} in practice.` : 'They work for every fighter, in every mode.'}</p>
    <h2 class="s">Four hits in a row, each one while the last one lands</h2><p class="lead">The last hit sends them flying, and nobody can hit them again until they stand up. The computer has the same limit as you.</p><div class="cbs">${COMBO.slice(0, 4).map(card).join('')}</div><h2 class="s"><span class="pc">One quick move, from start to end in half a second</span><span class="mob">Quick moves: push the joystick one way and tap Combo</span></h2><p class="lead mob">Combo alone throws them when you are close and throws the slipper when you are far. The button needs a second to recharge after each move.</p><div class="cbs">${COMBO.slice(4).map(card).join('')}</div>`, [['Start practice', () => practice()]], out);
  for (const c of $('hbody').querySelectorAll('canvas')) GAME.shot(c, me, c.dataset.c);
  $('hbody').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { GAME.audio(); practice(+b.dataset.t); } };
}
const card = c => { const i = COMBO.indexOf(c); return `<button class="cbc${learned().includes(c[0]) ? ' ok' : ''}" data-t="${i}"><canvas data-c="${c[0]}" aria-hidden="true"></canvas><b>${c[1]}</b>${ways(c)}<span>${c[3]}</span></button>`; };
const DUMMY = [['still', 'stands still'], ['block', 'blocks'], ['jump', 'jumps at you'], ['fight', 'fights back']];
let goal = 0;
function practice(i) {
  const L = learned(); goal = i ?? Math.max(0, COMBO.findIndex(c => !L.includes(c[0]))); const me = GAME.pick(), M = { prac: 1, dummy: 'still', title: () => 'Practice', sub: () => 'Nothing counts in here', tag: () => '', quit: combos };
  GAME.fight(shuffle(OPEN.filter(i => i !== me))[0], M); $('coach').hidden = false; coach();
}
function coach(done) {
  const c = COMBO[goal]; if (G.M.prac && done === undefined && !G.M.own) G.M.dummy = c[0] === 'grab' ? 'block' : c[0] === 'flip' ? 'jump' : 'still'; // the dummy does what the move is made for
  $('coach').innerHTML = `<button data-s="-1" aria-label="Previous combo">‹</button><div class="${done ? 'ok' : ''}"><b>${c[1]}</b>${ways(c)}</div><button data-s="1" aria-label="Next combo">›</button><button data-s="0" class="dm">Dummy ${DUMMY.find(d => d[0] === G.M.dummy)[1]}</button>`;
}
$('coach').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = +b.dataset.s; GAME.sfx('ui'); if (s) { goal = (goal + s + COMBO.length) % COMBO.length; coach(); } else { const k = DUMMY.findIndex(d => d[0] === G.M.dummy); G.M.dummy = DUMMY[(k + 1) % 4][0]; G.M.own = 1; coach(0); } b.blur?.(); };
let after = 0; hooks.combo = k => { if (!G.M.prac) return; const L = learned(); if (!L.includes(k)) store.set('learned', [...L, k]); if (k !== COMBO[goal][0]) return; GAME.sfx('ting'); coach(1); clearTimeout(after); after = setTimeout(() => { if (!G.M.prac || !G.on) return; goal = (goal + 1) % COMBO.length; coach(); }, 1500); };
hooks.shown = s => { if (s !== 'game') { clearTimeout(after); $('coach').hidden = true; } };
$('pcb').onclick = () => { const u = $('pcl'); u.hidden = !u.hidden; if (!u.innerHTML) u.innerHTML = COMBO.map(c => `<li><b>${c[1]}</b>${ways(c)}</li>`).join(''); $('pcb').textContent = u.hidden ? 'Combos' : 'Hide the combos'; };

/* ---------- party rules ---------- */
const RULES = [['big', 'Big heads'], ['tiny', 'Tiny fighters'], ['moon', 'Moon gravity'], ['full', 'Super refills by itself'], ['fast', 'Double speed']];
const rules = () => store.get('rules', {}), onRules = () => RULES.filter(([k]) => rules()[k]);
hooks.rules = () => rules();
$('pty').querySelector('ul').innerHTML = RULES.map(([k, s]) => `<li><button data-r="${k}">${s}<span></span></button></li>`).join('');
function drawRules() { const r = rules(), n = onRules().length; for (const b of $('pty').querySelectorAll('[data-r]')) { b.setAttribute('aria-pressed', !!r[b.dataset.r]); b.lastChild.textContent = r[b.dataset.r] ? 'On' : 'Off'; } $('ptb').textContent = n ? `Party rules: ${n}` : 'Party rules'; $('ptb').className = n ? 'on' : ''; }
$('pty').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { const r = rules(); r[b.dataset.r] = r[b.dataset.r] ? 0 : 1; store.set('rules', r); GAME.audio(); GAME.sfx('ui'); drawRules(); } else if (e.target.id === 'ptx' || e.target.id === 'pty') { $('pty').hidden = true; $('ptb').focus(); } };
$('ptb').onclick = () => { drawRules(); $('pty').hidden = false; $('pty').querySelector('button').focus(); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('pty').hidden) $('pty').hidden = true; });

/* ---------- Kefraya Cup: you and 15 others drawn from CAST (cups saved by old versions can hold a null = free pass) ---------- */
const ROUND = ['round of 16', 'quarter-final', 'semi-final', 'final'], HEAD = ['Last 16', 'Quarters', 'Semis', 'Final'];
const strengths = me => Object.fromEntries(CAST.filter(i => i !== me).map(i => [i, .3 + Math.random() * .4]));
const cup = () => store.get('cup', null), foeOf = c => { const r = c.R[c.r], i = r.indexOf(c.me); return r[i ^ 1]; };
function newCup(me) {
  const r = shuffle([me, ...shuffle(CAST.filter(i => i !== me)).slice(0, 15)]);
  const c = { id: uid(), me, lv: GAME.level(), r: 0, R: [r], P: [], str: strengths(me), end: '' }; store.set('cup', c); return c;
}
const simulate = (str, a, b) => [Math.random() < .5 + (str[a] - str[b]) ? 0 : 1, Math.random() < .45 ? 1 : 0]; // [who wins, rounds the loser took]
function cupRound(c, mine) { // mine = [my rounds, their rounds]; plays the whole round
  const r = c.R[c.r], next = [], pts = [];
  for (let i = 0; i < r.length; i += 2) {
    const a = r[i], b = r[i + 1]; let p;
    if (a === null || b === null) p = a === null ? [0, 2, 1] : [2, 0, 1]; else if (a === c.me) p = mine; else if (b === c.me) p = [mine[1], mine[0]]; else { const [w, l] = simulate(c.str, a, b); p = w ? [l, 2] : [2, l]; }
    pts.push(p); next.push(p[0] > p[1] ? a : b);
  }
  c.P[c.r] = pts; c.R[++c.r] = next;
}
function cupFight() {
  const c = cup(), foe = foeOf(c), R = c.r;
  GAME.fight(foe, {
    lv: Math.min(2.5, c.lv + [0, .12, .25, .45][R] + (c.str[foe] - .5) * .5), title: () => G.round > 1 ? 'Round ' + G.round : R === 3 ? 'The final' : ROUND[R][0].toUpperCase() + ROUND[R].slice(1), sub: () => G.round > 1 ? '' : 'Kefraya Cup', quit: cupView,
    end(ok) {
      cupRound(c, [...G.wins]); if (!ok) { c.str[c.me] = 0; while (c.R[c.r].length > 1) cupRound(c, null); c.end = ROUND[R]; } else if (R === 3) { c.end = 'won'; award('cup', c.me, c.lv); tell('cup', c.id, c.lv, 0, c.me); }
      store.set('cup', c);
      if (c.end === 'won') { const nw = fresh(), next = Object.keys(LOCKS).find(i => locked(i) && LOCKS[i].mode === 'cup'), left = next && LOCKS[next].n - sofar(next); return { t: 'Kefraya Cup winner', s: `${name(c.me)} beat everyone in the way. ${nw ? 'Someone new wants to fight.' : next && c.lv ? `${times(left, 'more cup', 'more cups')} and ${name(next)} joins.` : `${times(won('cup').length, 'cup', 'cups')} in your trophy room now.`}`, id: c.me, ok: nw ? ['See who it is', () => welcome(nw)] : ['Lift the cup', cupView], no: ['Trophy room', trophies] }; }
      if (!ok) return { t: 'Out of the cup', s: `${name(foe)} knocked you out in the ${ROUND[R]}. ${name(c.R[4][0])} won the cup.`, id: foe, ok: ['Start a new cup', () => { newCup(c.me); cupView(); }], no: ['See the bracket', cupView] };
      return { t: 'You are through', s: `Next is the ${ROUND[R + 1]} against ${name(foeOf(c))}.`, id: c.me, ok: [`Play the ${ROUND[R + 1]}`, cupFight], no: ['See the bracket', cupView] };
    }
  }, c.me);
}
function cupView() {
  const c = cup(), live = !c.end, cols = HEAD.map((h, r) => {
    const ids = c.R[r] || [], n = 16 >> r; let m = '';
    for (let i = 0; i < n; i += 2) { const p = (c.P[r] || [])[i / 2], row = k => { const id = ids[i + k]; if (id === undefined) return '<p class="e"><span>&nbsp;</span></p>'; if (id === null) return '<p class="e"><span>Free pass</span></p>'; const w = p && p[k] > p[1 - k]; return `<p class="${id === c.me ? 'me ' : ''}${p ? w ? 'w' : 'x' : ''}">${pic(id)}<span>${nick(id)}</span>${p && !p[2] ? `<i>${p[k]}</i>` : ''}</p>`; }; m += `<div class="mw"><div class="mt">${row(0)}${row(1)}</div></div>`; }
    return `<section><h2>${h}</h2><div class="ms">${m}</div></section>`;
  }).join(''), champ = c.end && c.R[4][0];
  hub('Kefraya Cup', c.end === 'won' ? `${name(c.me)} won the ${LEVELS[c.lv]} cup. It is in your trophy room.` : c.end ? `${name(c.me)} went out in the ${c.end}. ${name(champ)} won this cup.` : `${name(c.me)} is in the ${ROUND[c.r]} against ${name(foeOf(c))}. Lose and you are out.`,
    `<div class="brk">${cols}<section><h2>Winner</h2><div class="chp${champ ? '' : ' no'}">${CUP}${champ ? name(champ) : ''}</div></section></div>`,
    live ? [[`Play the ${ROUND[c.r]}`, cupFight], ['Give up this cup', () => { store.set('cup', null); menu(); }]] : [['Start a new cup', () => { newCup(GAME.pick()); cupView(); }], ['Trophy room', trophies]]);
}

/* ---------- Kefraya League ---------- */
const lg = () => store.get('league', null);
function newLeague(me, foes) {
  const T = shuffle([me, ...foes]), a = T.length % 2 ? [...T, null] : [...T], S = [];
  for (let d = 0; d < a.length - 1; d++) { const m = []; for (let i = 0; i < a.length / 2; i++) m.push([a[i], a[a.length - 1 - i]]); S.push(m); a.splice(1, 0, a.pop()); }
  const L = { id: uid(), me, lv: GAME.level(), T: Object.fromEntries(T.map(i => [i, { p: 0, w: 0, l: 0, d: 0 }])), S, day: 0, last: [], str: { ...strengths(me), [me]: .5 }, end: 0 }; rest(L); store.set('league', L); return L;
}
const mine = L => (L.S[L.day] || []).find(m => m.includes(L.me)), rival = L => { const m = mine(L); return m[0] === L.me ? m[1] : m[0]; };
const table = L => Object.keys(L.T).sort((a, b) => L.T[b].w - L.T[a].w || L.T[b].d - L.T[a].d || (b === L.me) - (a === L.me) || (a < b ? -1 : 1));
function playDay(L, my) {
  L.last = L.S[L.day].filter(m => !m.includes(null)).map(([a, b]) => { let p; if (a === L.me) p = my; else if (b === L.me) p = [my[1], my[0]]; else { const [w, l] = simulate(L.str, a, b); p = w ? [l, 2] : [2, l]; } [[a, 0], [b, 1]].forEach(([i, k]) => { const t = L.T[i], ok = p[k] > p[1 - k]; t.p++; t[ok ? 'w' : 'l']++; t.d += p[k] - p[1 - k]; }); return [a, p[0], p[1], b]; });
  L.day++;
}
function rest(L) { while (L.day < L.S.length && mine(L).includes(null)) playDay(L, null); } // days off are played without you
const matches = L => L.S.filter(d => !d.some(m => m.includes(null) && m.includes(L.me))).length;
function leagueFight() {
  const L = lg(), foe = rival(L), no = L.T[L.me].p + 1;
  GAME.fight(foe, {
    lv: Math.max(0, Math.min(2.4, L.lv + (L.str[foe] - .5) * 1.2)), title: () => G.round > 1 ? 'Round ' + G.round : 'Match ' + no, sub: () => G.round > 1 ? '' : 'Kefraya League', quit: leagueView,
    end(ok) {
      playDay(L, [...G.wins]); rest(L); const pos = table(L).indexOf(L.me) + 1; if (L.day >= L.S.length) { L.end = pos; if (pos === 1) { award('league', L.me, L.lv, matches(L)); tell('league', L.id, L.lv, matches(L), L.me); } } store.set('league', L);
      const nw = L.end === 1 && fresh(), nx = Object.keys(LOCKS).find(i => locked(i) && LOCKS[i].mode === 'league'); if (L.end === 1) return { t: 'League champion', s: `${name(L.me)} finished top with ${L.T[L.me].w * 3} points. ${nw ? 'Someone new wants to fight.' : nx ? `Win one on Hard and ${name(nx)} joins.` : 'The shield is in your trophy room.'}`, id: L.me, ok: nw ? ['See who it is', () => welcome(nw)] : ['See the table', leagueView], no: ['Trophy room', trophies] };
      if (L.end) return { t: 'Season over', s: `${name(L.me)} finished ${nth(L.end)}. ${name(table(L)[0])} won the league.`, id: ok ? L.me : foe, ok: ['See the table', leagueView] , no: ['Back to the menu', menu] };
      return { t: ok ? 'Three points' : 'No points', s: `${name(L.me)} is ${nth(pos)}. ${name(rival(L))} is next.`, id: ok ? L.me : foe, ok: ['See the table', leagueView], no: ['Play the next match', leagueFight] };
    }
  }, L.me);
}
const nth = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
function leagueView() {
  const L = lg(); if (!L) return leagueStart();
  const t = table(L), pos = t.indexOf(L.me) + 1, n = matches(L), left = n - L.T[L.me].p, today = !L.end && L.S[L.day].filter(m => !m.includes(null));
  const rows = t.map((i, k) => { const s = L.T[i]; return `<tr${i === L.me ? ' class="me"' : ''}><td>${k + 1}</td><td><div>${pic(i)}${name(i)}</div></td><td>${s.p}</td><td>${s.w}</td><td>${s.l}</td><td>${s.d > 0 ? '+' : s.d < 0 ? '−' : ''}${Math.abs(s.d)}</td><td><b>${s.w * 3}</b></td></tr>`; }).join('');
  const li = (a, mid, b) => `<li${a === L.me || b === L.me ? ' class="me"' : ''}><span>${name(a)}</span><b>${mid}</b><span>${name(b)}</span></li>`;
  hub('Kefraya League', L.end === 1 ? `${name(L.me)} is the champion. The shield is in your trophy room.` : L.end ? `${name(L.me)} finished ${nth(L.end)}. ${name(t[0])} won the league.` : `${name(L.me)} is ${nth(pos)} with ${times(left, 'match', 'matches')} left. Finish first to win the shield.`,
    `<div class="lg"><table><thead><tr><th>#</th><th>Fighter</th><th>Played</th><th>Won</th><th>Lost</th><th>+/−</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table><div class="lg" style="grid-template-columns:minmax(0,1fr)">${today ? `<div class="box"><h2>Next matches</h2><ul>${today.map(m => li(m[0], 'vs', m[1])).join('')}</ul></div>` : `<div class="box" style="justify-items:center">${L.end === 1 ? SHIELD.replace('<svg', '<svg width="150"') : pic(t[0])}<h2>${name(t[0])} wins the league</h2></div>`}${L.last.length ? `<div class="box"><h2>Last results</h2><ul>${L.last.map(m => li(m[0], m[1] + '–' + m[2], m[3])).join('')}</ul></div>` : ''}</div></div>`,
    L.end ? [['Start a new season', leagueStart], ['Trophy room', trophies]] : [[`Fight ${name(rival(L))}`, leagueFight], ['Give up this season', () => { store.set('league', null); menu(); }]]);
}
// Who plays: chosen one by one, or a random draw of any size. The last choice is remembered
const SIZES = [4, 6, 8, 12, 16, CAST.length];
function leagueStart() {
  const me = GAME.pick(), others = CAST.filter(i => i !== me), was = store.get('squad', {}), draw = n => shuffle(others).slice(0, n - 1), known = a => Array.isArray(a) ? a.filter(i => others.includes(i)) : [];
  let how = was.how === 'pick' ? 'pick' : 'rand', n = SIZES.includes(was.n) ? was.n : was.n > 16 ? CAST.length : 8, mineAre = known(was.ids), foes = how === 'pick' ? [...mineAre] : draw(n);
  const keep = () => store.set('squad', { how, n, ids: mineAre }), start = () => { if (foes.length < 2) return; newLeague(me, foes); leagueView(); };
  hub('Kefraya League', '', `<div class="seg" role="group" aria-label="Who plays"><button data-h="pick">Choose the players</button><button data-h="rand">Random players</button></div>
    <div class="row sz"><p id="lgt"></p><div id="lgn">${SIZES.map(k => `<button data-n="${k}">${k === CAST.length ? 'All ' + k : k}</button>`).join('')}</div><div id="lga"><button data-a="1">Everyone</button><button data-a="0">Nobody</button></div></div>
    <div class="sq">${[me, ...others].map(i => `<button data-i="${i}"${i === me ? ' class="you"' : ''}>${pic(i)}<span>${i === me ? 'You' : nick(i)}</span></button>`).join('')}</div>`, [['Start', start], ['Draw again', () => { foes = draw(n); GAME.sfx('ui'); show(); }]]);
  function show() {
    const all = foes.length + 1, B = $('hbody'), [go, again] = $('hf').children;
    $('hs').textContent = `You play as ${name(me)} on ${LEVELS[GAME.level()]}. Everyone meets once and a win is 3 points. You can stop after any match and continue later.`;
    $('lgt').textContent = how === 'pick' ? 'Tap the friends you want in your league.' : 'How many players? The draw is below.'; $('lgn').hidden = again.hidden = how === 'pick'; again.disabled = n === CAST.length; $('lga').hidden = how !== 'pick';
    for (const b of B.querySelectorAll('[data-h]')) b.setAttribute('aria-pressed', b.dataset.h === how); for (const b of B.querySelectorAll('[data-n]')) b.setAttribute('aria-pressed', +b.dataset.n === n); for (const b of B.querySelectorAll('[data-i]')) b.setAttribute('aria-pressed', b.dataset.i === me || foes.includes(b.dataset.i));
    go.textContent = foes.length < 2 ? `Pick ${times(2 - foes.length, 'more friend', 'more friends')}` : `Start: ${all} players, ${times(all - 1, 'match', 'matches')} for you`; go.style.opacity = foes.length < 2 ? .6 : ''; keep();
  }
  $('hbody').onclick = e => {
    const b = e.target.closest('button'); if (!b || !$('lgn')) return; const q = b.dataset; GAME.audio(); GAME.sfx('ui');
    if (q.h) { if (q.h !== how) { how = q.h; foes = how === 'pick' ? [...(mineAre.length ? mineAre : foes)] : draw(n); if (how === 'pick') mineAre = [...foes]; } }
    else if (q.n) { n = +q.n; foes = draw(n); }
    else if (q.a) mineAre = foes = +q.a ? [...others] : [];
    else if (q.i && q.i !== me) { how = 'pick'; mineAre = foes = foes.includes(q.i) ? foes.filter(i => i !== q.i) : [...foes, q.i]; } // touching a face in a random draw makes it your own list
    show();
  };
  show();
}

/* ---------- Survival: normal or hard only, with one record for each ---------- */
const survLv = () => Math.max(1, GAME.level()), survRec = l => stats().survs[l] || { n: 0, by: '' };
function survival() {
  const me = GAME.pick(), base = survLv(), best = survRec(base).n, run = uid(); let n = 0, hp = 100, m = 0, list = [];
  const foe = () => { if (!list.length) list = shuffle(CAST.filter(i => i !== me && i !== G.b?.id)); return list.pop(); }, lv = () => Math.min(2.5, base * .7 + n * .14);
  const keep = () => { if (n > survRec(base).n) { const s = stats(); s.survs = { ...s.survs, [base]: { n, by: me } }; save(s); } };
  GAME.fight(foe(), {
    need: 1, lv: lv(), fin: () => false, title: () => 'Fight ' + (n + 1), sub: () => n ? '' : 'One health bar. How far can you go?', tag: i => i ? '' : n + ' beaten', quit: () => { keep(); setup('surv'); },
    start(a) { a.hp = hp; a.m = m; },
    next(ok) { if (!ok) return false; n++; tell('surv', run, base, n, me); hp = Math.min(100, G.a.hp + 25); m = Math.min(100, G.a.m); keep(); GAME.lvl(lv()); G.arena = (G.arena + 1) % ARENAS.length; GAME.bout(me, foe()); return true; },
    end: () => { const nw = fresh(), nx = Object.keys(LOCKS).find(i => locked(i) && LOCKS[i].mode === 'surv'); return { t: times(n, 'friend beaten', 'friends beaten'), u: `(${LEVELS[base]} difficulty)`, s: (n > best ? `New ${LEVELS[base]} record with ${name(me)}.` : `${name(G.b.id)} stopped you.${best ? ` Your ${LEVELS[base]} record is ${best}.` : ''}`) + (nw ? ' Someone new wants to fight.' : nx ? ` Beat ${LOCKS[nx].n} in one run and ${LOCKS[nx].who || name(nx)} joins.` : ''), id: n > best ? me : G.b.id, ok: nw ? ['See who it is', () => welcome(nw)] : ['Try again', survival], no: ['Back to the menu', menu] }; }
  }, me);
}

/* ---------- Daily challenge: the same one for everybody on the same date ---------- */
const DARE = [
  { s: (a, b) => `Knock ${b} out before the 35 second clock ends`, time: 35, ok: S => S.ko },
  { s: (a, b) => `Beat ${b} without using your super`, ok: S => !S.sup },
  { s: (a, b) => `Beat ${b} starting with only 40 health`, hp: 40, ok: () => 1 },
  { s: (a, b) => `Land three 4-hit combos and beat ${b}`, ok: S => S.c4 >= 3, n: S => `You landed ${S.c4} of 3 combos.` },
  { s: (a, b) => `Beat ${b} without blocking once`, ok: S => !S.blk },
  { s: (a, b) => `Your super refills by itself. Use it 3 times and beat ${b}`, rules: { full: 1 }, ok: S => S.sup >= 3, n: S => `You used it ${times(S.sup, 'time', 'times')}.` },
  { s: (a, b) => `Beat ${b} with at least half of your health left`, ok: () => G.a.hp >= 50 },
  { s: (a, b) => `Moon gravity. Beat ${b} up in the air`, rules: { moon: 1 }, ok: () => 1 },
  { s: (a, b) => `Everything is twice as fast. Beat ${b}`, rules: { fast: 1 }, ok: () => 1 },
  { s: (a, b) => `Beat ${b} and end it with a Kefrayality`, ok: S => S.kef0 || S.kef, n: () => 'Press Super when you see Finish him.' }
];
function dare(d = day()) { const n = OPEN.length, a = OPEN[(d * 5 + 3) % n], b = OPEN[(d * 5 + 4 + d * 13 % (n - 1)) % n], q = DARE[(d * 7 + (d / 10 | 0) * 3) % 10]; return { d, a, b, q, s: q.s(name(a), name(b)) }; }
const daily = () => ({ days: [], best: 0, ...store.get('daily', {}) });
const streak = D => { let n = 0, d = day(); if (!D.days.includes(d)) d--; while (D.days.includes(d)) { n++; d--; } return n; };
function playDaily() {
  const c = dare(), q = c.q;
  GAME.fight(c.b, {
    need: 1, lv: 1, time: q.time, rules: q.rules, title: () => 'Daily challenge', sub: () => c.s, tag: () => '', start(a) { if (q.hp) a.hp = q.hp; }, quit: menu,
    end(ok) {
      const D = daily(), had = D.days.includes(c.d), done = ok && q.ok(G.S); if (done && !had) { D.days = [...D.days, c.d].slice(-400); D.best = Math.max(D.best, streak(D)); store.set('daily', D); }
      return done ? { t: 'Challenge done', s: `Streak: ${times(streak(D), 'day', 'days')}. ${had ? 'You had already done this one today.' : 'A new challenge opens tomorrow.'}`, id: c.a, ok: ['Back to the menu', menu], no: ['Play it again', playDaily] }
        : { t: ok ? 'You won, but not like that' : 'Not this time', s: `${c.s}. ${ok && q.n ? q.n(G.S) : 'You can try as often as you want today.'}`, id: ok ? c.a : c.b, ok: ['Try again', playDaily], no: ['Back to the menu', menu] };
    }
  }, c.a);
}
function dayCard() {
  const c = dare(), D = daily(), w = []; for (let i = 6; i >= 0; i--) { const d = c.d - i; w.push(`<li class="${D.days.includes(d) ? 'ok' : ''}${i ? '' : ' now'}">${new Date(d * 864e5).toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' })}</li>`); }
  $('day').innerHTML = `<div class="vs"><div>${pic(c.a)}${name(c.a)}</div>vs<div>${pic(c.b)}${name(c.b)}</div></div><p>${c.s}</p><ul class="wk" aria-label="Challenges done in the last 7 days">${w.join('')}</ul>`;
}

/* ---------- 3 vs 3 ---------- */
let team = store.get('team', null); if (!Array.isArray(team) || team.length !== 3 || team.some(i => !CAST.includes(i))) team = shuffle(OPEN).slice(0, 3);
function drawTeam() { for (const b of $('grid').children) { const k = mode === 'team' ? team.indexOf(b.dataset.i) : -1; if (mode === 'team') b.setAttribute('aria-pressed', k >= 0); const N = nick(b.dataset.i), long = N.length > 7; if (long && k < 0) b.lastChild.innerHTML = `<i class="ln${N.length > 9 ? ' xl' : ''}">${N}</i>`; else b.lastChild.textContent = (k >= 0 ? k + 1 + '. ' : '') + (long ? N.split(' ')[0] : N); b.lastChild.style.letterSpacing = k >= 0 && !long && N.length > 5 ? '-.07em' : ''; } }
hooks.pick = i => {
  if (locked(i)) { shut = i; GAME.choose(i, 1); $('go').textContent = LOCKS[i].mode === mode ? ACTS[mode].go : LOCKS[i].hint; return true; } // look, but not play
  if (shut) { shut = ''; if (mode !== 'team') { GAME.choose(i); setMode(mode, 1); return true; } }
  if (mode !== 'team') return false;
  team = team.includes(i) ? team.filter(q => q !== i) : [...team, i].slice(-3); GAME.choose(i, 1); if (team.length === 3) store.set('team', team); setMode('team', 1); return true;
};
function teamFight(foes) {
  const A = [...team], B = Array.isArray(foes) ? foes : shuffle(CAST.filter(i => !A.includes(i))).slice(0, 3); let i = 0, j = 0, keep = null;
  GAME.fight(B[0], {
    need: 1, rules: rules(), fin: w => w ? i === 2 : j === 2, tag: k => '●'.repeat(3 - (k ? j : i)), title: () => i + j ? name(keep.side ? A[i] : B[j]) + ' jumps in' : '3 vs 3', sub: () => i + j ? `${3 - i} against ${3 - j}` : `${name(A[0])} against ${name(B[0])}`, quit: setup,
    start(a, b) { if (keep) { const f = keep.side ? b : a; f.hp = keep.hp; f.m = keep.m; } },
    next(ok) { const W = ok ? G.a : G.b; keep = { side: ok ? 0 : 1, hp: Math.min(100, W.hp + 15), m: Math.min(60, W.m) }; if (ok) j++; else i++; if (i > 2 || j > 2) return false; GAME.bout(A[i], B[j]); return true; },
    end(ok) { if (ok) { const s = stats(); s.team++; save(s); } return ok ? { t: 'Your team wins', s: `${3 - i} of your 3 still standing.`, id: A[Math.min(i, 2)], ok: ['New opponents', teamFight], no: ['Change my team', () => setup('team')] } : { t: 'Your team lost', s: `${name(B[Math.min(j, 2)])} finished it. ${3 - j} of them still standing.`, id: B[Math.min(j, 2)], ok: ['Rematch', () => teamFight(B)], no: ['Change my team', () => setup('team')] }; }
  }, A[0]);
}

/* ---------- trophy room ---------- */
function trophies() {
  const s = stats(), all = store.get('trophies', []), c = won('cup'), l = won('league'), D = daily(), best = Object.keys(s.by).sort((a, b) => s.by[b] - s.by[a])[0], by = {}; for (const t of c) by[t.f] = (by[t.f] || 0) + 1;
  const num = (t, v, small = '') => `<div><dt>${t}</dt><dd>${v}${small ? `<small>${small}</small>` : ''}</dd></div>`, date = d => new Date(d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  hub('Trophy room', all.length ? '' : 'Your shelf is empty. Win a cup or a league to fill it.',
    `<div class="shelf"><figure class="${c.length ? '' : 'no'}">${CUP}<figcaption><b>${c.length}</b>Kefraya ${c.length === 1 ? 'Cup' : 'Cups'}</figcaption></figure><figure class="${l.length ? '' : 'no'}">${SHIELD}<figcaption><b>${l.length}</b>League ${l.length === 1 ? 'title' : 'titles'}</figcaption></figure></div><div class="plank"></div>
    <dl class="nums">${num('Fights won', s.w, `of ${s.f}`)}${num('Best fighter', best ? name(best) : 'None yet', best ? times(s.by[best], 'win', 'wins') : '')}<div><dt>Survival records</dt>${[1, 2].map(l => { const r = survRec(l); return `<dd>${r.n} <small style="display:inline">${LEVELS[l]}${r.by ? ', ' + name(r.by) : ''}</small></dd>`; }).join('')}${s.surv ? `<dd><small>Old record: ${s.surv}, ${name(s.survBy)}</small></dd>` : ''}</div>${num('Daily streak', streak(D), `best ${D.best}`)}${num('3 vs 3 wins', s.team)}${num('Online wins', s.online)}${num('Kefrayalities', s.kef)}${num('Daily challenges', D.days.length)}</dl>
    <h2 class="s">Win a cup with every friend: ${Object.keys(by).length} of ${CAST.length}</h2><div class="fs">${CAST.map(i => `<div class="${by[i] ? '' : 'no'}">${pic(i)}${by[i] ? times(by[i], 'cup', 'cups') : nick(i).length > 7 ? `<i class="ln">${nick(i)}</i>` : name(i)}</div>`).join('')}</div>
    ${all.length ? `<h2 class="s">Latest trophies</h2><ul class="hist">${all.slice(-6).reverse().map(t => `<li>${t.k === 'cup' ? 'Kefraya Cup' : 'League title'} with ${name(t.f)} on ${LEVELS[t.l]}, ${date(t.d)}</li>`).join('')}</ul>` : ''}<p style="margin:16px 0 0;color:#ffe2cf">Saved in this browser only, for whoever plays on this device.</p>`, [], menu);
}

/* ---------- the menu ---------- */
let mode = store.get('mode', 'fight'), shut = ''; const ACTS = { // shut = the locked fighter the player is looking at
  fight: { title: 'Fight', go: 'Fight', run: go => go() },
  cup: { title: 'Kefraya Cup', text() { const c = cup(); return c && !c.end ? `${name(c.me)} is in the ${ROUND[c.r]} against ${name(foeOf(c))}.` : 'Knockout with 16 friends. Lose once and you are out.'; }, busy: () => cup() && !cup().end, get go() { return this.busy() ? 'Continue the cup' : 'Start the cup'; }, run() { if (!this.busy()) newCup(GAME.pick()); cupView(); } },
  league: { title: 'Kefraya League', text() { const L = lg(); return L && !L.end ? `${name(L.me)} is ${nth(table(L).indexOf(L.me) + 1)}. ${name(rival(L))} is next.${L.lv < 2 && locked('gen') ? ` This season is on ${LEVELS[L.lv]}. Only a Hard one brings ${name('gen')}.` : ''}` : 'Choose the players or draw them at random. The top of the table wins the shield.'; }, busy: () => lg() && !lg().end, get go() { return this.busy() ? 'Continue the league' : 'Start a league'; }, run() { this.busy() ? leagueView() : leagueStart(); } },
  surv: { title: 'Survival', text() { const l = survLv(), r = survRec(l); return r.n ? `One health bar, endless friends. Your ${LEVELS[l]} record is ${r.n} with ${name(r.by)}.` : 'One health bar, endless friends. How many can you beat in a row?'; }, go: 'Start survival', run: survival },
  daily: { title: 'Daily challenge', text() { const D = daily(), n = streak(D); return D.days.includes(day()) ? `Done for today. Streak: ${times(n, 'day', 'days')}. Come back tomorrow.` : n ? `Win today to make it ${n + 1} days in a row.` : 'One new challenge every day. Win to start a streak.'; }, noLevel: 1, go: 'Take the challenge', run: playDaily },
  team: { title: '3 vs 3', text: () => team.length === 3 ? `Your team: ${team.map(name).join(', ')}. The loser is replaced, the winner stays in.` : `Tap ${times(3 - team.length, 'more fighter', 'more fighters')} for your team.`, party: 1, get go() { return team.length === 3 ? 'Fight' : 'Pick 3'; }, run() { if (team.length === 3) teamFight(); } },
  online: { title: 'Online', text: () => `Fight a friend on another phone or computer as ${name(GAME.pick())}. You both need internet.`, noLevel: 1, party: 1, go: 'Go online', run: () => GAME.online.open() }
}; ACTS.fight.party = 1; if (!ACTS[mode]) mode = 'fight';
// The first page: every mode is a tile that also tells how you are doing in it
const extra = i => shuffle(OPEN.filter(q => q !== i))[0], ART = {
  fight: () => { const a = GAME.pick(); return `${pic(a)}<em>VS</em>${pic(ART.foe = ART.foe && ART.foe !== a ? ART.foe : extra(a))}`; },
  online: () => `<span>${pic(GAME.pick())}</span><span>${pic(ART.foe)}</span>`, cup: () => CUP, league: () => SHIELD,
  surv: () => { const a = OPEN.indexOf(ART.foe); return [5, 3, 1].map(k => pic(OPEN[(a + k) % OPEN.length])).join(''); }, daily: () => { const d = new Date(), D = daily(); return `<time>${d.toLocaleDateString('en', { month: 'short' })}<b>${d.getDate()}</b></time>${D.days.includes(day()) ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="#1a1016" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 13l5 5L20 6" fill="none" stroke="#7ddc4a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}`; },
  team: () => [1, 0, 2].map(k => team[k] ? pic(team[k]) : '').join(''), story: () => { const a = OPEN.indexOf(ART.foe); return [2, 7, 12, 17].map(k => pic(OPEN[(a + k) % OPEN.length])).join(''); }
}, NOTE = {
  fight: () => 'Pick a fighter, a friend and a map', online: () => 'Invite a friend',
  cup: () => ACTS.cup.busy() ? `${name(cup().me)} is in the ${ROUND[cup().r]}` : 'Knockout with 16 fighters', league: () => { const L = lg(); return ACTS.league.busy() ? `${name(L.me)} is ${nth(table(L).indexOf(L.me) + 1)}, ${times(matches(L) - L.T[L.me].p, 'match', 'matches')} left` : 'A season with a table'; },
  surv: () => { const r = survRec(survLv()); return r.n ? `Your record is ${r.n}` : 'One health bar'; }, daily: () => { const D = daily(), n = streak(D); return D.days.includes(day()) ? `Done, ${times(n, 'day', 'days')} in a row` : n ? `Day ${n + 1} of your streak` : 'New every day'; }, team: () => 'Teams of three', story: () => 'Coming soon'
};
function home() {
  shut = ''; GAME.show('home'); tidy(); GAME.choose(GAME.pick()); drawLocks(); const nw = fresh(); if (nw) return welcome(nw);
  for (const m in NOTE) { const b = $('modes').querySelector(`[data-m=${m}]`); b.querySelector('.art').innerHTML = ART[m](); b.querySelector('small').textContent = NOTE[m](); b.classList.toggle('live', !!(ACTS[m] && ACTS[m].busy && ACTS[m].busy())); }
  const next = Object.keys(LOCKS).filter(locked).sort((p, q) => sofar(q) / LOCKS[q].n - sofar(p) / LOCKS[p].n)[0], b = $('modes').querySelector('[data-m=new]'); b.querySelector('small').textContent = next ? LOCKS[next].n > 1 ? `${name(next)}: ${sofar(next)} of ${LOCKS[next].n} ${LOCKS[next].unit[1]}` : LOCKS[next].hint : 'All unlocked'; b.style.setProperty('--p', next ? sofar(next) / LOCKS[next].n : 1);
  $('modes').querySelector('[data-m=combo] small').textContent = learned().length ? `${learned().length} of ${COMBO.length} landed` : `How to do all ${COMBO.length}`; const t = store.get('trophies', []).length; $('modes').querySelector('[data-m=tro] small').textContent = t ? times(t, 'trophy', 'trophies') : 'Still empty';
  if (hooks.home) hooks.home();
}
function setMode(m, stay) {
  const was = mode; mode = m; store.set('mode', m); tidy(); drawLocks(); const A = ACTS[m]; $('mt').textContent = A.title; if (!stay) shut = '';
  if (!stay) { if (m === 'daily') GAME.choose(dare().a, 1); else if (m === 'team') GAME.choose(team[0] || GAME.pick(), 1); else GAME.choose(GAME.pick()); }
  $('opf').hidden = $('opm').hidden = m !== 'fight'; $('mi').hidden = !A.text; if (A.text) $('mi').textContent = A.text(); $('opl').hidden = !!(A.noLevel || A.busy && A.busy()); $('grid').hidden = $('power').hidden = m === 'daily'; $('day').hidden = m !== 'daily'; if (m === 'daily') dayCard();
  for (const b of $('lev').children) { b.hidden = m === 'surv' && b.dataset.l === '0'; b.setAttribute('aria-pressed', +b.dataset.l === (m === 'surv' ? survLv() : GAME.level())); }
  $('ptb').hidden = !A.party; $('go').textContent = A.go; $('go').style.opacity = m === 'team' && team.length < 3 ? .6 : ''; drawTeam(); drawRules();
}
hooks.go = go => { if (shut && (LOCKS[shut].mode !== mode || LOCKS[shut].lv > GAME.level() && !ACTS[mode].busy())) return toward(shut); shut = ''; ACTS[mode].run(go); };
function story() { // not built yet: a page that says so
  const a = GAME.pick(), b = extra(a), c = shuffle(OPEN.filter(i => i !== a && i !== b))[0];
  hub('Story mode', '', '<div class="soon"><b>Coming soon</b><p>Story mode is not ready yet. It will come in a later update.</p><div aria-hidden="true"><canvas></canvas><canvas></canvas><canvas></canvas></div></div>', [], menu);
  [b, a, c].forEach((i, k) => GAME.shot($('hbody').querySelectorAll('canvas')[k], i, k === 1 ? 'cheer' : 'idle', { w: 460, h: 460, tall: 470, dx: 0, dark: true }));
}
const PAGE = { tro: trophies, combo: combos, new: roster, story };
$('modes').onclick = e => { const b = e.target.closest('button'); if (!b) return; GAME.audio(); GAME.sfx('ui'); const m = b.dataset.m; if (PAGE[m]) PAGE[m](); else if (ACTS[m]) setup(m); };
$('sbk').onclick = home; $('how').onclick = () => { GAME.audio(); GAME.sfx('ui'); combos(1); }; $('chg').onclick = () => { GAME.audio(); GAME.sfx('ui'); setup('fight'); };
$('grid').addEventListener('click', () => { if (mode === 'online') $('mi').textContent = ACTS.online.text(); });
$('lev').addEventListener('click', () => { if (mode === 'surv') $('mi').textContent = ACTS.surv.text(); });
Object.assign(GAME, { hub, menu, setup, face, name, stats, saveStats: save, rules, RULES, trophies, setMode, locked, LOCKS, PAGE, COMBO, home, practice });
home();
}
