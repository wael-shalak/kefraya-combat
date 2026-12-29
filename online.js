// Online 1 vs 1 through a live room (room.js). Nothing is stored on a server.
// Both devices run the same fight ("lockstep"): each side only sends its own button presses, tick by tick,
// and a tick is played once both sides' presses for it are known. Presence carries everything, because every
// admitted player may set presence, whatever their role. The host also sends a small checksum of the fight.
{
const $ = i => document.getElementById(i), { G, store, name, face } = GAME;
const LINK = 'https://wael-shalak.github.io/kefraya-combat/', W = GAME.web || null; // W = the GitHub version, which brings its own rooms and player names
const HELD = ['l', 'r', 'u', 'd', 'b'], TAP = ['p', 'k', 's', 'u', 'c']; // bit order of one tick's presses
const enc = m => m.toString(36).padStart(2, '0'), wait = ms => new Promise(r => setTimeout(r, ms));
const dice = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const known = i => IDS.includes(i), num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;

let lobby = null, R = null, code = '', role = '', foe = null, mePeer = '', my = {}, view = '', started = 0, seen = null, gone = 0, visit = 0, score = [0, 0];

const send = p => { Object.assign(my, p); if (R) R.presence(p).catch(() => {}); };
const KIND = 'kc3', peersOf = k => R ? R.peers().filter(p => !p.sameTab && p.presence && p.presence.k === k) : [], others = () => peersOf(KIND), older = () => peersOf('kc').length + peersOf('kc2').length > 0; // a fight needs the same rules on both sides, so older versions (kc = before the combos, kc2 = before the hit limit and the Combo button) cannot join

/* ---------- screens ---------- */
const back = () => { leave(); GAME.menu(); };
function no(text) { view = 'no'; if (W) return GAME.hub('Play online', text || 'Could not connect. Check your internet and try again.', '', [['Try again', () => open()], ['Back to the menu', back]], back); GAME.hub('Play online', text || 'Online fights are not open for you here.', `<div class="two"><div class="box"><h2>What you need</h2><p>Open the game from its Claude link, signed in to a Claude account.</p><p>The owner of the game must have invited that account to it. The public link alone lets you play every other mode, but not this one.</p></div><div class="box"><h2>Meanwhile</h2><p>The cup, the league, survival, the daily challenge and 3 vs 3 all work without an account.</p></div></div>`, [['Back to the menu', back]], back); }
async function open(join) {
  const v = ++visit; view = 'load'; GAME.hub('Play online', 'Connecting…', '', [], back);
  const ok = await connect(); if (v !== visit) return; if (!ok) return no(); if (join) return enter(join, 'guest'); choose();
}
async function connect() {
  if (lobby && lobby.connected()) return true;
  try { const c = W || window.claude; if (!c || !c.use) return false; lobby = lobby || await Promise.race([c.use('room'), wait(25000)]); if (!lobby) return false; } catch (e) { return false; }
  return new Promise(done => { const t = setTimeout(() => done(lobby.connected()), 12000), end = v => { clearTimeout(t); done(v); }; lobby.onConnection(on => { if (on) end(true); }, () => { lobby = null; end(false); }); });
}
function choose(text = '') {
  view = 'choose'; GAME.hub('Play online', text || `You play as ${name(GAME.pick())}. One of you opens a room, the other types its code.`,
    `<div class="two"><div class="box"><h2>Open a room</h2><p>You get a 4 letter code and a link to send to your friend.</p><button id="oN">Open a room</button></div><form class="box" id="oF"><h2>Join a friend</h2><label for="oC">Code from your friend</label><input type="text" id="oC" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>Join</button></form></div>`, [], back);
  $('oN').onclick = () => { GAME.audio(); let c = ''; while (c.length < 4) c += 'abcdefghjkmnpqrstuvwxyz'[Math.random() * 23 | 0]; enter(c, 'host'); };
  $('oF').onsubmit = e => { e.preventDefault(); GAME.audio(); const c = $('oC').value.trim().toLowerCase(); if (/^[a-z0-9]{4}$/.test(c)) enter(c, 'guest'); else $('hs').textContent = 'The code has 4 letters.'; };
}
function draw() {
  if (!R || G.net && document.body.dataset.s === 'game') return; view = 'room'; const f = foe && foe.presence, id = f && known(f.f) ? f.f : null, r = role === 'host' ? GAME.rules() : f && f.r || {}, on = GAME.RULES.filter(([k]) => r[k]).map(q => q[1].toLowerCase());
  const pick = `<select id="oS" aria-label="Your fighter">${IDS.filter(i => !GAME.locked(i)).map(i => `<option value="${i}"${i === my.f ? ' selected' : ''}>${name(i)}</option>`).join('')}</select>`;
  GAME.hub('Room ' + code.toUpperCase(), id ? (my.ready ? 'Waiting for your friend to press Ready.' : f.ready ? 'Your friend is ready.' : 'Your friend is here. Pick your fighter and press Ready.') + (on.length ? ` Party rules: ${on.join(', ')}.` : '') : older() ? 'Your friend has an older version of the game. Ask them to close it and open it again.' : 'Send this code to your friend. The fight starts when you are both here and ready.',
    (id ? '' : `<div class="code">${code}</div>`) + `<div class="pl"><div><img src="${face(my.f)}" alt=""><b>You${score[0] + score[1] ? ': ' + score[0] : ''}</b>${pick}<span class="rd">${my.ready ? 'Ready' : ''}&nbsp;</span></div><div>${id ? `<img src="${face(id)}" alt=""><b>${W ? W.label(f) : 'Friend'}${score[0] + score[1] ? ': ' + score[1] : ''}</b><span>${name(id)}</span><span class="rd">${f.ready ? 'Ready' : ''}&nbsp;</span>` : '<b style="padding:56px 0">Not here yet</b>'}</div></div>`,
    id ? [[my.ready ? 'Not ready yet' : 'Ready', () => { send({ ready: my.ready ? 0 : 1 }); draw(); check(); }]] : [[W ? 'Copy the invite' : 'Copy the invite link', copy]], () => { leave(); choose(); });
  $('oS').onchange = e => { send({ f: e.target.value, ready: 0 }); GAME.choose(e.target.value); draw(); };
}
function copy() {
  if (W) { const t = `Kefraya Combat: my room code is ${code.toUpperCase()}. Open the game, press Online and type it. ${W.link}#room-${code}`; navigator.clipboard?.writeText(t).then(() => { $('hs').textContent = 'Invite copied. Paste it to your friend on WhatsApp.'; }, () => { $('hs').textContent = t; }); return; }
  const u = `${LINK}#room-${code}`; navigator.clipboard?.writeText(u).then(() => { $('hs').textContent = 'Link copied. Paste it to your friend on WhatsApp.'; }, () => { $('hs').textContent = u; }); }

/* ---------- the room ---------- */
async function enter(c, as) {
  const v = ++visit; code = c; role = as; score = [0, 0]; foe = null; started = 0; seen = null; view = 'load'; GAME.hub('Room ' + c.toUpperCase(), 'Opening the room…', '', [], () => { leave(); choose(); });
  let r; try { r = await lobby.join('kc-' + c); } catch (e) { if (v === visit) (e && e.code === 'login' ? GAME.players.expired() : e && (e.code === 'not_permitted' || e.code === 'net') ? no() : choose('That room did not open. Try again.')); return; }
  if (v !== visit) { r.leave(); return; }
  R = r; my = { k: KIND, f: GAME.pick(), ready: 0, role, vs: null, r: GAME.rules(), start: null, g: null, ...(W ? { u: W.me() } : {}) }; R.presence(my).catch(() => {});
  R.onPeers(sync, () => { if (v === visit) { stop(); R = null; no('The connection to the room ended.'); } });
  if (as === 'guest') setTimeout(() => { if (v === visit && R && !others().some(p => p.presence.role === 'host')) { role = 'host'; send({ role }); sync(); } }, 3500); // nobody opened it: you hold the room
  draw();
}
function leave() { visit++; stop(); if (R) { R.leave().catch(() => {}); R = null; } foe = null; if (location.hash.startsWith('#room-')) history.replaceState(null, '', location.pathname + location.search); }
function stop() { if (G.net) { G.net = null; GAME.size(); } }
function sync() {
  if (!R) return; const all = others(), m = R.peers().find(p => p.sameTab); if (m) mePeer = m.peer;
  if (role === 'host') { const h = all.find(p => p.presence.role === 'host' && p.peer < mePeer && p.presence.vs !== mePeer); if (h && !foe) { role = 'guest'; send({ role, vs: null }); } } // two people opened the same room
  let f = null;
  if (role === 'host') { f = all.find(p => p.peer === my.vs) || (G.net ? null : all.find(p => p.presence.role === 'guest')); if (f && my.vs !== f.peer) send({ vs: f.peer }); if (!f && my.vs && !G.net) send({ vs: null }); }
  else { const h = all.find(p => p.presence.role === 'host'); if (h && h.presence.vs && h.presence.vs !== mePeer && !G.net) { if (view === 'room') $('hs').textContent = 'Two people are already fighting in this room.'; } else f = h && h.presence.vs === mePeer ? h : null; }
  if (!f && G.net) { gone = gone || Date.now(); return; } gone = 0; if (!f && older() && view === 'room') draw();
  const was = foe; foe = f; if (!f) { if (was && view === 'room') { send({ ready: 0 }); draw(); } return; }
  const p = f.presence, sig = p.f + p.ready + JSON.stringify(p.r || 0), s = p.start; if (G.net) G.net.hear(p.g);
  if (role === 'guest' && s && num(s.n, 1, 1e6) && s.to === mePeer && s.n > started) { if (was) return begin(s); started = s.n; } // a start seen on arrival belongs to an earlier fight
  if (!was || was.peer !== f.peer || sig !== seen) { seen = sig; if (document.body.dataset.s === 'hub') draw(); else if (!$('res').hidden && p.ready) $('rs').textContent = my.ready ? 'Starting…' : 'Your friend wants a rematch.'; check(); }
}
// the host starts the fight once both are ready
function check() {
  if (role !== 'host' || !foe || !my.ready || !foe.presence.ready || !known(foe.presence.f)) return;
  const s = { n: started + 1, to: foe.peer, seed: Math.random() * 2 ** 31 | 0, a: my.f, b: foe.presence.f, ar: Math.random() * ARENAS.length | 0, r: GAME.rules() }; send({ start: s }); begin(s);
}

/* ---------- the shared fight ---------- */
function begin(s) {
  if (!known(s.a) || !known(s.b) || !num(s.seed, 0, 2 ** 31) || !num(s.ar, 0, ARENAS.length - 1)) return;
  started = s.n; const side = role === 'host' ? 0 : 1, rules = {}; for (const [k] of GAME.RULES) if (s.r && s.r[k]) rules[k] = 1;
  G.net = net(s.n, s.seed, side); G.tick = 0; send({ ready: 0, g: null });
  GAME.fight(s.b, { me: side, fair: 1, draw: 1, rules, arena: s.ar | 0, sub: () => G.round === 1 ? 'You are on the ' + (side ? 'right' : 'left') : '', quit: () => { leave(); GAME.menu(); }, end }, s.a);
}
function end(ok) { // ok = null: Haysam left, a draw
  if (ok !== null) score[ok ? 0 : 1]++; send({ start: null }); if (ok) { const s = GAME.stats(); s.online++; GAME.saveStats(s); }
  return { t: ok === null ? 'Draw' : ok ? 'You win' : 'Your friend wins', s: `${ok === null ? 'Haysam left and never came back. ' : ''}You ${score[0]}, friend ${score[1]}.`, id: (ok === null ? G.a.gone ? G.b : G.a : G.wins[0] > G.wins[1] ? G.a : G.b).id, ok: ['Rematch', () => { send({ ready: 1 }); $('rs').textContent = 'Waiting for your friend…'; check(); }], no: ['Back to the room', () => { stop(); GAME.show('hub'); draw(); }] };
}
function lost(text) { stop(); send({ ready: 0, start: null, g: null }); G.on = false; foe = null; GAME.result({ t: 'Connection lost', s: text, id: GAME.pick(), ok: ['Back to the room', () => { GAME.show('hub'); sync(); draw(); }], no: ['Back to the menu', back] }); }

function net(n, seed, side) {
  const S = {
    n, side, cam: { x: 640, w: 1200 }, rng: dice(seed), io: [GAME.io(), GAME.io()], T: 0, D: 7, mine: [], theirs: [], acked: 0, taps: 0, stall: 0, still: 0, low: 99, report: 0, m: 0, heard: 0, z: null, log: {}, was: null, at: Date.now(), fixes: 0, bad: 0, lag: 0,
    tap(k) { S.taps |= 1 << 5 + TAP.indexOf(k); },
    grab() { let m = S.taps; S.taps = 0; HELD.forEach((k, i) => { if (GAME.key[k]) m |= 1 << i; }); return m; },
    // what the friend sent: g = { n fight, f first tick, i presses, a ticks they have from us, m spare ticks they had, c report number, z checksum }
    hear(g) {
      if (g !== S.was) { S.was = g; S.at = Date.now(); }
      if (!g || g.n !== n || typeof g.i !== 'string' || g.i.length > 1200 || !num(g.f, 0, 1e6) || !num(g.a, 0, 1e6)) return;
      for (let i = Math.max(0, S.theirs.length - g.f); i * 2 < g.i.length; i++) { if (g.f + i !== S.theirs.length) break; S.theirs.push((parseInt(g.i.substr(i * 2, 2), 36) || 0) & 1023); }
      S.acked = Math.max(S.acked, Math.min(g.a, S.mine.length));
      if (g.c > S.heard) { S.heard = g.c; if (g.m < 1) S.D = Math.min(24, S.D + 2); else if (g.m > 3) S.D = Math.max(3, S.D - 1); } // our presses arrive late (or very early) over there: adapt
      if (side && g.z) S.z = g.z;
    },
    tell(force) { if (!force && ++S.still % 2) return; send({ g: { n, f: S.acked, i: S.mine.slice(S.acked).map(enc).join(''), a: S.theirs.length, m: S.m, c: S.report, q: force ? S.still++ % 1000 : 0, z: side ? null : S.z } }); },
    step() { // one tick; false = still waiting for the friend
      if (G.phase === 'over') return false;
      while (S.mine.length <= S.T + S.D && S.mine.length - S.acked < 400) S.mine.push(S.grab());
      const spare = S.theirs.length - S.T; S.low = Math.min(S.low, spare); S.tell(S.stall > 5 && S.stall % 5 === 0);
      if (spare <= 0 || S.mine.length <= S.T) { S.stall++; if (S.stall === 40) $('hint').textContent = 'Waiting for your friend…'; return false; }
      if (S.stall >= 40) $('hint').textContent = ''; S.stall = 0;
      [S.mine, S.theirs].forEach((q, i) => { const io = S.io[i ? 1 - side : side], m = q[S.T]; HELD.forEach((k, b) => { io.key[k] = m >> b & 1; }); TAP.forEach((k, b) => { if (m >> b + 5 & 1) io.buf[k] = GAME.HOLD[k] || 9; }); });
      for (let i = G.R.fast ? 2 : 1; i--;) if (G.phase !== 'over') GAME.update(); S.T++;
      if (S.T % 60 === 0) { S.m = S.low; S.low = 99; S.report++; } if (S.T % 20 === 0) S.compare(); return true;
    },
    // the guest follows the host if the two fights ever drift apart
    compare() {
      const r = v => Math.round(v * 100) / 100, me = { t: S.T, p: G.phase, r: G.round, w: G.wins.join(), a: [r(G.a.x), r(G.a.hp), r(G.a.m)], b: [r(G.b.x), r(G.b.hp), r(G.b.m)] }; if (!side) { S.z = me; return; }
      S.log[S.T] = me; delete S.log[S.T - 600]; const z = S.z, l = z && S.log[z.t]; if (!l) return; S.z = null; delete S.log[z.t];
      if (l.p !== z.p || l.r !== z.r || l.w !== z.w) { S.bad++; return; }
      for (const s of ['a', 'b']) ['x', 'hp', 'm'].forEach((k, i) => { const d = Array.isArray(z[s]) ? z[s][i] - l[s][i] : 0; if (Math.abs(d) > .05 && Math.abs(d) < 2000) { S.fixes++; G[s][k] += d; } });
    }
  };
  return S;
}
// keeps talking while a tick loop is not running, and notices a friend who left
let beat = 0;
setInterval(() => {
  if (R && ++beat % 4 === 0) send({ beat }); // messages can get lost, so say everything again once a second
  const N = G.net; if (!N) return; N.tell(1);
  if (G.phase === 'over') { if (gone && Date.now() - gone > 6000) { gone = 0; stop(); $('rs').textContent = 'Your friend left the room.'; foe = null; my.vs = null; } return; }
  const theirs = foe && foe.presence.g; if (gone || theirs && theirs.n === N.n) N.away = 0; else N.away = N.away || Date.now(); // here, but not in this fight
  if (gone && Date.now() - gone > 6000 || N.away && Date.now() - N.away > 8000) { gone = 0; lost('Your friend left the fight.'); } else if (Date.now() - N.at > 20000) lost('No answer from your friend for a while.');
}, 250);

const fromLink = () => { const m = /^#room-([a-z0-9]{4})$/.exec(location.hash); if (m) open(m[1]); };
addEventListener('hashchange', () => { if (!W || GAME.players.who()) fromLink(); }); GAME.online = { open, fromLink, state: () => ({ view, role, code, foe: !!foe, started, score }) }; if (!W) fromLink(); // the GitHub version waits until the player is logged in
}
