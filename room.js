// Online rooms for the GitHub version: gives online.js what it needs from a room (join, presence, peers, leave).
// The two phones talk directly to each other (WebRTC). Supabase only introduces them, and carries the fight when no direct line is possible.
// The address of a room is signed by the database (kc_room) and only given to logged-in players. Nothing is stored.
{
const ADDR = (KC.rt || KC.url).replace(/^http/, 'ws') + '/realtime/v1/websocket?vsn=1.0.0&apikey=' + (KC.rtKey || KC.key);
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const VER = (document.currentScript.src.split('v=')[1] || 'x').slice(0, 20), LINK = location.origin + location.pathname;
const PACE = 90, CALM = 2500, DIRECT = 4000, SILENT = 9000; // ms: fight through Supabase, waiting in a room, next to a direct line, given up
const now = () => performance.now(), wait = ms => new Promise(r => setTimeout(r, ms)), id8 = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
const esc = s => String(s).slice(0, 14).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), off = k => { try { return KC.test && localStorage['kctest.' + k]; } catch (e) { return false; } };

/* ---------- one line to Supabase for all rooms ---------- */
let ws = null, ref = 0, tries = 0, heard = 0, idle = 0, warned = 0; const rooms = new Set(), subs = new Set();
const live = () => !!ws && ws.readyState === 1;
const push = (topic, event, payload, join) => { const r = String(++ref); if (live()) ws.send(JSON.stringify({ topic, event, payload, ref: r, join_ref: join || null })); return r; };
function dial() {
  if (ws && ws.readyState < 2) return; let s; try { s = ws = new WebSocket(ADDR); } catch (e) { return cut(); }
  const late = setTimeout(() => { if (s.readyState !== 1) cut(s); }, 9000);
  s.onopen = () => { clearTimeout(late); if (ws !== s) return; tries = 0; heard = now(); for (const f of [...subs]) f.on(true); for (const r of rooms) r.enter(); };
  s.onmessage = e => { heard = now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; } for (const r of rooms) if (r.topic === m.topic) r.hear(m); };
  s.onclose = s.onerror = () => { clearTimeout(late); cut(s); };
}
function cut(s = ws) { // the line broke: try again while somebody is in a room
  if (s !== ws) return; ws = null; if (s) { s.onopen = s.onmessage = s.onclose = s.onerror = null; try { s.close(); } catch (e) {} }
  for (const r of rooms) r.lost(); if (rooms.size) setTimeout(dial, Math.min(4000, 400 * 2 ** tries++)); else { for (const f of subs) f.end(); subs.clear(); }
}
setInterval(() => { if (!live()) return; if (!rooms.size) { if (idle++ > 2) { idle = 0; const s = ws; ws = null; s.onclose = s.onerror = null; s.close(); } return; } idle = 0; if (now() - heard > 34000) cut(); else push('phoenix', 'heartbeat', {}); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden || !rooms.size) return; for (const r of rooms) r.back(); if (!live()) return dial(); const t = now(); push('phoenix', 'heartbeat', {}); setTimeout(() => { if (rooms.size && heard < t) cut(); }, 3000); });
addEventListener('pagehide', () => { for (const r of rooms) r.bye(); });

/* ---------- a room ---------- */
function make(name) {
  const id = id8(), topic = 'realtime:' + name, peers = new Map(), fns = [], ends = []; let me = {}, seq = 0, body = '', soon = false, toRelay = false, last = 0, ok = false, join = '', lostAt = now(), cache = null, timer = 0, shut = false, open, fail;
  const ready = new Promise((a, b) => { open = a; fail = b; }); ready.catch(() => {});
  const fire = () => { cache = null; for (const f of fns) f({}); }, relay = m => { if (ok && live()) { push(topic, 'broadcast', { type: 'broadcast', event: 'k', payload: { p: id, v: VER, ...m } }, join); return true; } return false; };
  const near = q => q.dc && q.dc.readyState === 'open' && now() - q.line < (me.g ? 1500 : 3500); // the direct line works right now
  // everybody always gets the whole state, so a lost message does no harm
  function flush() {
    if (!toRelay || shut) return; const t = now(), all = [...peers.values()]; if (t - last < (soon ? 60 : all.length && all.every(near) ? DIRECT : me.g ? PACE : CALM)) return;
    if (relay({ s: seq, d: me })) { last = t; toRelay = soon = false; }
  }
  function say() { body = JSON.stringify({ p: id, v: VER, s: seq, d: me }); toRelay = true; for (const q of peers.values()) if (q.dc && q.dc.readyState === 'open' && q.dc.bufferedAmount < 65536) try { q.dc.send(body); } catch (e) {} flush(); }
  function drop(p) { const q = peers.get(p); if (!q) return; hang(q); peers.delete(p); fire(); }
  function take(m) {
    if (!m || typeof m !== 'object' || typeof m.p !== 'string' || m.p.length !== 16 || m.p === id || m.to && m.to !== id) return; if (m.bye) return drop(m.p);
    if (m.v !== VER) { if (now() - warned > 9000 || !warned) { warned = now(); GAME.players.note('Your friend has another version of the game. Both of you, close it and open it again.'); navigator.serviceWorker?.getRegistration().then(r => r && r.update()).catch(() => {}); } return; }
    let q = peers.get(m.p); const fresh = !q; if (fresh) { if (peers.size > 7) return; peers.set(m.p, q = { p: m.p, s: -1, at: 0, line: 0, d: {}, pc: null, dc: null, n: 0, called: 0 }); } q.at = now();
    if (m.hi || fresh) { soon = toRelay = true; flush(); } if (m.rtc) return signal(q, m.rtc);
    if (Number.isInteger(m.s) && m.s > q.s && m.d && typeof m.d === 'object') { q.s = m.s; q.d = m.d; fire(); } else if (fresh) fire(); if (fresh) call(q);
  }

  /* the direct line: the smaller id calls, the other answers */
  function hang(q) { const { pc, dc } = q; q.pc = q.dc = null; if (dc) dc.onclose = dc.onmessage = null; if (pc) { pc.onconnectionstatechange = pc.ondatachannel = null; pc.close(); } }
  function line(q) { hang(q); const pc = q.pc = new RTCPeerConnection({ iceServers: ICE }); pc.onconnectionstatechange = () => { if (q.pc === pc && pc.connectionState === 'failed') hang(q); }; return pc; }
  function wire(q, dc) { const up = () => { q.dc = dc; q.line = now(); say(); }; dc.onmessage = e => { q.line = now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m && m.p === q.p) take(m); }; dc.onclose = () => { if (q.dc === dc) q.dc = null; }; if (dc.readyState === 'open') up(); else dc.onopen = up; }
  const gather = pc => new Promise(done => { if (pc.iceGatheringState === 'complete') return done(); setTimeout(done, 1300); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') done(); }; });
  async function call(q) {
    if (!window.RTCPeerConnection || off('nortc') || id > q.p || q.n > 3) return; const n = ++q.n; q.called = now();
    try { const pc = line(q); wire(q, pc.createDataChannel('kc', { ordered: false, maxRetransmits: 0 })); await pc.setLocalDescription(await pc.createOffer()); await gather(pc); if (q.pc === pc && !shut) relay({ to: q.p, rtc: { n, o: pc.localDescription.sdp } }); } catch (e) { hang(q); }
  }
  async function signal(q, x) {
    if (!window.RTCPeerConnection || off('nortc') || !x || !Number.isInteger(x.n)) return; const sdp = x.o || x.a; if (typeof sdp !== 'string' || sdp.length > 20000) return;
    try {
      if (x.a) { if (id < q.p && q.pc && x.n === q.n) await q.pc.setRemoteDescription({ type: 'answer', sdp }); return; }
      if (id < q.p) return; const pc = line(q); pc.ondatachannel = e => wire(q, e.channel); await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gather(pc); if (q.pc === pc && !shut) relay({ to: q.p, rtc: { n: x.n, a: pc.localDescription.sdp } });
    } catch (e) { hang(q); }
  }

  timer = setInterval(() => {
    flush(); const t = now(); for (const q of [...peers.values()]) { if (t - q.at > SILENT) drop(q.p); else if (!q.dc && q.called && t - q.called > 12000) call(q); }
    if (!ok && t - lostAt > 25000 && ![...peers.values()].some(near)) { room.leave(); for (const f of ends) f(); }
  }, 40);

  const room = {
    topic, ready, enter() { ok = false; join = push(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: true } }, String(ref + 1)); },
    hear(m) {
      // a refused address ends it; after a quiet week Supabase needs a moment to wake up, so try again
      if (m.event === 'phx_reply' && m.ref === join) { if (m.payload.status !== 'ok') { const why = JSON.stringify(m.payload.response || ''); console.warn('room', why); if (/Unauthorized/.test(why)) return fail(new Error('refused')); setTimeout(() => { if (!shut && !ok && live()) room.enter(); }, 900); return; } if (!ok) { ok = true; open(); relay({ hi: 1, s: seq, d: me }); last = now(); } }
      else if (m.event === 'broadcast' && m.payload && m.payload.event === 'k') take(m.payload.payload);
      else if ((m.event === 'phx_close' || m.event === 'phx_error') && ok && !shut) { room.lost(); setTimeout(() => { if (!shut && live()) room.enter(); }, 800); }
    },
    lost() { if (ok) { ok = false; lostAt = now(); } }, back() { for (const q of peers.values()) q.at = now(); if (ok) relay({ hi: 1, s: seq, d: me }); }, bye() { relay({ bye: 1 }); },
    // what online.js uses
    async presence(p) { me = { ...me }; let big = false; for (const k in p) { if (k !== 'g' && k !== 'beat' && JSON.stringify(me[k]) !== JSON.stringify(p[k])) big = true; if (p[k] == null) delete me[k]; else me[k] = p[k]; } if (big) soon = true; seq++; cache = null; say(); },
    peers: () => cache ||= [{ peer: id, sameTab: true, presence: me }, ...[...peers.values()].map(q => ({ peer: q.p, sameTab: false, presence: q.d }))],
    onPeers(f, end) { fns.push(f); if (end) ends.push(end); setTimeout(() => { if (!shut) f({}); }, 0); },
    async leave() { if (shut) return; relay({ bye: 1 }); push(topic, 'phx_leave', {}, join); shut = true; clearInterval(timer); rooms.delete(room); fns.length = 0; for (const q of peers.values()) hang(q); },
    how: () => [...peers.values()].map(q => near(q) ? 'direct' : 'supabase').join()
  };
  return room;
}

const lobby = {
  connected: live,
  onConnection(on, end = () => {}) { if (live()) return void setTimeout(() => on(true), 0); const s = { on: v => { subs.delete(s); on(v); }, end }; subs.add(s); dial(); },
  async join(name) {
    const a = await GAME.players.call('kc_room', { p_token: GAME.players.who().token, p_code: name.slice(3) }); if (a.err === 'token') throw Object.assign(new Error('login'), { code: 'login' }); if (!a.ok) throw Object.assign(new Error('room'), { code: a.err });
    const r = make(a.topic); rooms.add(r); if (live()) r.enter(); else dial(); if (await Promise.race([r.ready.then(() => 0, () => 1), wait(16000).then(() => 1)])) { r.leave(); throw new Error('closed'); } lobby.last = r; return r;
  }
};
GAME.web = { use: async () => lobby, me: () => GAME.players.who().name, link: LINK, label: p => p && p.u ? esc(p.u) : 'Friend' };
}
