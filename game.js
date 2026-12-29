{
const $ = i => document.getElementById(i);
const cv = $('cv'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let RNG = Math.random; // online fights swap in a seeded one that both players share
const rnd = (a, b) => a + RNG() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

/* ---------- sound ---------- */
let ac, out, muted = false, beat = 0, nextBeat = 0;
function audio() { if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = muted ? 0 : .5; // a soft ceiling, so the motorcycle and the bangs stay loud without crackling
    const pre = ac.createGain(), top = ac.createWaveShaper(), k = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const v = (i / 2048 - 1) * 4, m = Math.abs(v); k[i] = m < .7 ? v : Math.sign(v) * (.7 + .28 * Math.tanh((m - .7) / .28)); } pre.gain.value = .25; top.curve = k; out.connect(pre); pre.connect(top); top.connect(ac.destination); nextBeat = ac.currentTime + .1; } catch (e) { ac = null; } }
let nbuf;
function noise(t, d, f, q, v, type = 'bandpass', f2) { if (!ac) return; if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t + d + .02); }
function tone(t, d, f, f2, v, type = 'sine') { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
// a human whistle: one gliding pure tone with a little flutter. pts = [seconds, pitch]
function blow(cx, dst, t, pts, v) {
  const o = cx.createOscillator(), h = cx.createOscillator(), l = cx.createOscillator(), lg = cx.createGain(), hg = cx.createGain(), g = cx.createGain(), end = pts[pts.length - 1][0];
  for (const [q, m] of [[o, 1], [h, 2]]) { q.frequency.setValueAtTime(pts[0][1] * m, t); for (const [d, f] of pts.slice(1)) q.frequency.exponentialRampToValueAtTime(f * m, t + d); }
  l.frequency.value = 23; lg.gain.value = 34; l.connect(lg); lg.connect(o.frequency); hg.gain.value = .1; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + end - .1); g.gain.exponentialRampToValueAtTime(.0001, t + end);
  o.connect(g); h.connect(hg); hg.connect(g); g.connect(dst); for (const q of [o, h, l]) { q.start(t); q.stop(t + end + .02); }
}
const SFX = {
  fwee1: t => { blow(ac, out, t, [[0, 1300], [.15, 2700], [.4, 2600], [.54, 1500]], .42); noise(t, .5, 3000, 1.3, .13, 'bandpass', 2400); }, fwee2: t => { blow(ac, out, t, [[0, 2500], [.13, 1500], [.3, 2850], [.54, 2700]], .42); noise(t, .5, 2600, 1.3, .13, 'bandpass', 3200); },
  fwee3: t => { blow(ac, out, t, [[0, 1150], [.28, 2950], [.72, 2800], [.95, 3150], [1.12, 1350]], .55); noise(t, 1.1, 2800, 1, .2, 'bandpass', 3400); }, beep: t => tone(t, .07, 1450, 1450, .2, 'square'), zap: t => { tone(t, .12, 1900, 420, .24, 'sawtooth'); noise(t, .06, 4200, 2, .2); }, rotor: t => { tone(t, .42, 176, 190, .09, 'sawtooth'); tone(t, .42, 268, 280, .06, 'square'); }, jet: t => noise(t, 1.5, 380, .8, .5, 'bandpass', 1500), missile: t => noise(t, .4, 900, .9, .7, 'bandpass', 3400), boom: t => { noise(t, .9, 900, .4, 1.5, 'lowpass', 70); tone(t, .7, 120, 26, 1.1); },
  gun: t => { noise(t, .24, 2600, .4, 1.3, 'bandpass', 300); tone(t, .12, 300, 60, .8); }, cheer: t => { noise(t, 1.6, 900, .6, .5, 'bandpass', 1500); noise(t + .1, 1.3, 2200, .8, .25, 'bandpass', 1400); [523, 659, 784, 1046].forEach((f, i) => tone(t + i * .1, .26, f, f, .15, 'square')); },
  tip: t => tone(t, .13, 208, 196, .3, 'triangle'), tick: t => { tone(t, .03, 1900, 1900, .25, 'square'); tone(t + .05, .03, 1300, 1300, .12, 'square'); },
  ting: t => { tone(t, .4, 2637, 2630, .16, 'triangle'); tone(t + .05, .5, 3520, 3510, .1); },
  whoosh: t => noise(t, .13, 900, 1.2, .25, 'bandpass', 300), hit: t => { noise(t, .1, 1500, .7, .8); tone(t, .13, 190, 60, .8); }, heavy: t => { noise(t, .2, 800, .5, 1); tone(t, .3, 150, 38, 1); },
  block: t => { tone(t, .08, 520, 300, .3, 'square'); noise(t, .06, 2600, 2, .3); }, jump: t => tone(t, .14, 220, 480, .2, 'triangle'), land: t => tone(t, .1, 110, 50, .4),
  ready: t => [523, 659, 784, 1046].forEach((f, i) => tone(t + i * .06, .2, f, f, .2, 'square')), sup: t => { tone(t, .9, 70, 420, .5, 'sawtooth'); noise(t, .9, 300, 1, .4, 'bandpass', 5000); },
  laser: t => tone(t, .16, 1500, 280, .22, 'sawtooth'), slap: t => { noise(t, .35, 2300, .4, 1.4); tone(t, .4, 260, 40, 1); }, splash: t => noise(t, .3, 1200, .8, .7, 'bandpass', 350), oil: t => noise(t, .16, 500, 3, .4, 'bandpass', 1400),
  ring: t => { for (let i = 0; i < 6; i++) tone(t + i * .055, .05, i % 2 ? 1180 : 940, i % 2 ? 1180 : 940, .25, 'square'); }, clank: t => { tone(t, .16, 900, 700, .3, 'square'); noise(t, .09, 3800, 3, .5); }, whip: t => { noise(t, .1, 3200, 1, .8, 'bandpass', 900); }, btn: t => tone(t, .07, 760, 980, .25, 'square'),
  whistle: t => { for (const [o, d] of [[0, .12], [.16, .42]]) { tone(t + o, d, 2350, 2300, .16, 'square'); tone(t + o, d, 2480, 2440, .12, 'square'); noise(t + o, d, 4200, 3, .12); } }, boing: t => { tone(t, .16, 130, 420, .6, 'triangle'); tone(t + .14, .22, 400, 170, .4, 'triangle'); }, stomp: t => { tone(t, .16, 95, 34, 1); noise(t, .12, 260, .8, .7, 'lowpass'); },
  cricket: t => { for (let i = 0; i < 7; i++) if (i !== 3) tone(t + i * .055, .035, 4300, 4250, .05); }, off: t => { tone(t, .05, 900, 300, .4, 'square'); tone(t + .05, .7, 130, 30, .5, 'sawtooth'); },
  kiss: t => { tone(t, .13, 420, 1300, .3, 'triangle'); noise(t + .11, .05, 2400, 2, .7); tone(t + .12, .07, 1500, 480, .3); }, touch: t => { tone(t, .08, 175, 85, .7, 'triangle'); noise(t, .04, 900, 1, .35); },
  munch: t => { noise(t, .06, 1500, 1.4, .7); noise(t + .09, .07, 1100, 1.4, .6); tone(t, .08, 190, 120, .3, 'triangle'); }, burp: t => { tone(t, .42, 118, 74, .5, 'sawtooth'); tone(t + .04, .36, 176, 98, .25, 'square'); noise(t, .4, 320, 2, .5); }, naf: t => { for (const o of [0, .15]) { tone(t + o, .12, 250, 170, .38, 'sawtooth'); noise(t + o + .08, .06, 3400, 1.2, .3); } }, snort: t => noise(t, .22, 900, 1.1, .6, 'bandpass', 350),
  keys: t => { for (const [o, f] of [[0, 3300], [.06, 4100], [.11, 3600], [.2, 4300], [.25, 3400]]) tone(t + o, .07, f, f * .98, .12, 'triangle'); }, putt: t => { tone(t, .08, 88, 46, .6, 'sawtooth'); noise(t, .06, 420, 1, .5); }, starter: t => { for (let i = 0; i < 6; i++) { tone(t + i * .06, .05, 105, 74, .4, 'sawtooth'); noise(t + i * .06, .04, 700, 1.4, .3); } noise(t + .38, .16, 900, .5, 1.1, 'bandpass', 160); tone(t + .38, .16, 120, 45, .7, 'square'); },
  rev: t => { tone(t, .55, 62, 215, .42, 'sawtooth'); tone(t, .55, 94, 322, .16, 'square'); noise(t, .5, 260, .8, .4, 'lowpass', 900); }, motor: t => { tone(t, .27, 112, 104, .26, 'sawtooth'); tone(t, .27, 168, 156, .11, 'square'); noise(t, .22, 340, 1, .22); }, honk: t => { for (const [o, d] of [[0, .1], [.15, .34]]) for (const f of [392, 494]) tone(t + o, d, f, f * .99, .17, 'square'); },
  skid: t => { noise(t, .55, 2700, 7, .8, 'bandpass', 1500); tone(t, .5, 1750, 1100, .07, 'sawtooth'); }, crash: t => { noise(t, .7, 1100, .4, 1.4, 'lowpass', 80); tone(t, .5, 130, 30, 1); noise(t + .05, .4, 5200, 1.2, .55); tone(t + .08, .25, 820, 560, .2, 'square'); },
  clap: t => { for (const [o, d, f, v] of [[0, .012, 1900, 1.5], [.011, .012, 1500, 1.3], [.021, .13, 1250, 1.9]]) noise(t + o, d, f, .8, v, 'bandpass', f * .7); noise(t + .02, .32, 1700, .6, .3); tone(t, .05, 420, 160, .35, 'triangle'); },
  squeak: t => { for (const [o, a, b] of [[0, 2300, 3500], [.08, 2700, 3900], [.15, 2500, 3300]]) tone(t + o, .06, a, b, .15, 'triangle'); }, squeal: t => { for (let i = 0; i < 7; i++) tone(t + i * .05, .06, 2100 + i * 190, 2700 + i * 190, .15, i % 2 ? 'square' : 'triangle'); }, chomp: t => { noise(t, .05, 2200, 1.2, 1); tone(t, .07, 330, 120, .5, 'square'); noise(t + .05, .05, 900, 1, .7); }, scratch: t => { for (let i = 0; i < 4; i++) noise(t + i * .05, .045, 3000 + i * 500, 1.6, .8, 'bandpass', 5200); },
  tabring: t => { for (const [o, f] of [[0, 784], [.09, 1175], [.18, 988], [.27, 1568]]) { tone(t + o, .2, f, f * .998, .42, 'triangle'); tone(t + o, .05, f * 3.9, f * 3.9, .14); } tone(t, .34, 62, 60, .16, 'square'); }, gab: t => { for (let i = 0; i < 4; i++) { const f = 380 + Math.random() * 320; tone(t + i * .068, .06, f, f * (.75 + Math.random() * .5), .22, 'square'); } }, drop: t => tone(t, .46, 1500, 210, .24, 'triangle'),
  glass: t => { noise(t, .04, 5200, .6, 1.5); noise(t + .02, .34, 7600, 1.2, .7, 'highpass'); for (let i = 0; i < 9; i++) { const f = 2300 + Math.random() * 3200; tone(t + .02 + i * .032, .11, f, f * .97, .13, 'triangle'); } },
  kick: t => { for (let i = 0; i < 5; i++) { noise(t + i * .032, .03, 1900 + i * 160, 2, .8); tone(t + i * .032, .03, 240 + i * 30, 150, .4, 'square'); } for (const [o, v] of [[.2, .9], [.29, .7], [.4, .45]]) { noise(t + o, .07, 620, .8, v * 1.4, 'bandpass', 220); tone(t + o, .06, 105, 60, v, 'sawtooth'); } }, bang: t => { noise(t, .02, 3200, .5, 2.4); noise(t, .22, 1500, .5, 1.9, 'lowpass', 120); tone(t, .16, 210, 40, 1.2); noise(t + .1, .03, 2300, .8, .9); noise(t + .17, .03, 1900, .8, .6); }, meep: t => { for (const o of [0, .17]) for (const f of [610, 770]) tone(t + o, .12, f, f, .24, 'square'); },
  tank: t => { tone(t, .24, 56, 50, .5, 'sawtooth'); tone(t, .24, 84, 77, .2, 'square'); noise(t, .22, 230, .8, .7, 'lowpass'); for (const [o, v] of [[.02, .2], [.12, .14]]) { noise(t + o, .035, 3100, 5, v * 2.4); tone(t + o, .05, 1480 + Math.random() * 300, 1300, v * .3, 'triangle'); } }, turret: t => { tone(t, .4, 290, 410, .13, 'sawtooth'); tone(t, .4, 583, 826, .06, 'square'); noise(t, .38, 1500, 3, .12); },
  snare: t => { for (let i = 0; i < 9; i++) noise(t + i * .042, .045, 2300, .7, .3 + i * .05); noise(t + .42, .14, 1900, .6, 1.2); tone(t + .42, .1, 210, 120, .5, 'triangle'); },
  cannon: t => { noise(t, .03, 3800, .4, 2.6); noise(t, .5, 2200, .4, 2, 'lowpass', 160); noise(t, 1.3, 700, .4, 1.5, 'lowpass', 50); tone(t, .8, 128, 24, 1.5); noise(t + .22, .9, 420, .5, .6, 'lowpass', 70); },
  flick: t => { tone(t, .05, 1500, 700, .25, 'triangle'); noise(t, .03, 4000, 2, .3); }, creak: t => tone(t, .16, 240, 380, .16, 'sawtooth'), twang: t => { tone(t, .5, 520, 85, .55, 'sawtooth'); noise(t, .16, 2600, .6, 1.1); }, rope: t => noise(t, .1, 1700, 1.4, .5, 'bandpass', 500),
  slash: t => { noise(t, .16, 5600, 1.6, .9, 'bandpass', 1500); tone(t, .12, 2300, 800, .1, 'sawtooth'); }, poof: t => noise(t, .3, 700, .7, .6, 'bandpass', 160), spook: t => { tone(t, 1, 620, 300, .2); tone(t + .05, 1, 655, 318, .16, 'triangle'); },
  dribble: t => { tone(t, .1, 150, 62, .95, 'triangle'); noise(t, .035, 700, .9, .7); tone(t, .05, 420, 300, .12); }, chalk: t => { noise(t, .42, 3400, 1.6, .5, 'bandpass', 5200); noise(t + .05, .3, 1500, 3, .25, 'bandpass', 2400); }, swish: t => { noise(t, .3, 5200, .8, 1.9, 'bandpass', 1900); noise(t + .06, .24, 2600, 1.2, .9, 'bandpass', 900); }, buzzer: t => { for (const f of [233, 236, 349]) tone(t, .75, f, f * .995, .26, 'sawtooth'); },
  western: t => { blow(ac, out, t, [[0, 880], [.05, 988], [.3, 988], [.36, 1175], [.62, 1175], [.7, 988], [.95, 880], [1.02, 659], [1.55, 659]], .4); for (const [o, f] of [[0, 82.4], [.62, 73.4], [1.02, 82.4]]) { tone(t + o, .8, f, f * .995, .55, 'triangle'); tone(t + o, .5, f * 3, f * 2.98, .12, 'sawtooth'); } }, toll: t => { for (const [f, v, d] of [[196, .5, 1.5], [392, .3, 1.2], [470, .18, .9], [1046, .1, .5]]) tone(t, d, f, f * .997, v); noise(t, .04, 1800, 2, .3); },
  spur: t => { tone(t, .06, 130, 62, .5, 'triangle'); for (const [o, f, v] of [[.01, 5200, .1], [.06, 5900, .08], [.1, 5400, .05]]) tone(t + o, .09, f, f * .99, v, 'triangle'); }, cock: t => { for (const [o, f] of [[0, 2600], [.075, 1700]]) { noise(t + o, .025, f, 2.5, 1.3); tone(t + o, .03, f * .4, f * .3, .2, 'square'); } },
  shot: t => { noise(t, .015, 4200, .4, 2.2); noise(t, .2, 1900, .5, 1.6, 'lowpass', 180); tone(t, .13, 240, 46, 1.1); noise(t + .09, .3, 700, .5, .35, 'lowpass', 90); }, ric: t => { tone(t, .3, 3400, 1100, .15, 'triangle'); tone(t + .012, .26, 3700, 1250, .06, 'sawtooth'); }, twirl: t => { for (let i = 0; i < 9; i++) { noise(t + i * .052, .035, 1300 + i % 2 * 700, 1.8, .5); tone(t + i * .052, .02, 2100, 1900, .06, 'square'); } }, blowout: t => noise(t, .42, 1500, .8, .5, 'bandpass', 500),
  elec: t => { for (let i = 0; i < 7; i++) noise(t + i * .045, .036, 2600 + Math.random() * 3600, 2, .8); tone(t, .34, 104, 98, .42, 'sawtooth'); tone(t, .34, 209, 201, .2, 'square'); }, haha: t => { for (let i = 0; i < 6; i++) { const f = 640 - i * 46; tone(t + i * .125, .085, f, f * .62, .34, 'sawtooth'); tone(t + i * .125, .085, f * 1.5, f * .95, .14, 'square'); noise(t + i * .125, .05, 1500, 1.4, .25); } }, bip: t => { for (const o of [0, .13]) tone(t + o, .07, 1980, 1960, .16, 'square'); }, rip: t => { for (let i = 0; i < 6; i++) noise(t + i * .03, .05, 2200 + i * 500, 1, 1.1); tone(t, .2, 700, 120, .3, 'sawtooth'); },
  bonk: t => { tone(t, .2, 520, 150, .85, 'triangle'); tone(t, .13, 170, 60, .9); noise(t, .05, 1100, 1, .8); }, squeal2: t => tone(t, .11, 1900, 2700, .2, 'triangle'),
  diesel: t => { for (let i = 0; i < 5; i++) { const o = i * .054; tone(t + o, .05, 86, 52, .46, 'sawtooth'); noise(t + o, .035, 520, 1, .34, 'bandpass', 260); } tone(t, .27, 47, 46, .24, 'square'); }, lever: t => { noise(t, .03, 2100, 1.4, 1.5); tone(t, .07, 300, 90, .7, 'square'); noise(t + .05, .04, 900, 1, .8); },
  die: t => { for (let i = 0, o = 0; i < 9; i++) { tone(t + o, .07, 84 - i * 6, 44 - i * 2, .5 - i * .035, 'sawtooth'); noise(t + o, .05, 420 - i * 25, 1, .35 - i * .025); o += .055 + i * .016; } tone(t, 1.1, 92, 18, .3, 'sawtooth'); },
  ko: t => { tone(t, 1.1, 210, 32, 1, 'sawtooth'); noise(t, .8, 500, .5, 1); }, bell: t => { tone(t, .9, 880, 870, .4, 'triangle'); tone(t, .6, 1320, 1310, .2, 'triangle'); }, ui: t => tone(t, .06, 500, 700, .15, 'square')
};
// Khal Khal's motorcycle: a small two-stroke with a hole in the exhaust. One looped buffer of exhaust pulses, pitched by the revs and pushed into overdrive
function motorChain(cx, dst) {
  const sr = cx.sampleRate, f0 = 60, N = 40, n = Math.round(sr * N / f0), b = cx.createBuffer(1, n, sr), a = b.getChannelData(0), R = seeded(77);
  for (let k = 0; k < N; k++) { const s0 = Math.round((k + (R() - .5) * .05) * sr / f0) + n, amp = .72 + R() * .5, ring = 400 + R() * 60, len = sr * .034; let hiss = 0; for (let i = 0; i < len; i++) { const t = i / sr; hiss = hiss * .55 + (R() * 2 - 1) * .45; a[(s0 + i) % n] += amp * (Math.exp(-t * 150) * Math.sin(TAU * 92 * t) * 1.1 + Math.exp(-t * 130) * Math.sin(TAU * ring * t) * .8 + Math.exp(-t * 210) * Math.sin(TAU * 1130 * t) * .55 + Math.exp(-t * 95) * hiss * .8); } }
  const src = cx.createBufferSource(), pre = cx.createGain(), sh = cx.createWaveShaper(), p1 = cx.createBiquadFilter(), p2 = cx.createBiquadFilter(), hp = cx.createBiquadFilter(), lp = cx.createBiquadFilter(), cap = cx.createWaveShaper(), g = cx.createGain(), pan = cx.createStereoPanner ? cx.createStereoPanner() : cx.createGain(), curve = new Float32Array(1025), roof = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; curve[i] = (Math.tanh(x * 3.4 + .25) - Math.tanh(.25)) * .3; roof[i] = Math.tanh(x * 5); } sh.curve = curve; cap.curve = roof; sh.oversample = cap.oversample = '2x'; src.buffer = b; src.loop = true; pre.gain.value = .8; g.gain.value = 0;
  for (const [q, type, f, Q, d] of [[p1, 'peaking', 880, 1.1, 7], [p2, 'peaking', 2500, 1.3, 9], [hp, 'highpass', 75, .7, 0], [lp, 'lowpass', 7200, .6, 0]]) { q.type = type; q.frequency.value = f; q.Q.value = Q; q.gain.value = d; }
  [src, pre, sh, p1, p2, hp, lp, cap, g, pan, dst].reduce((x, y) => (x.connect(y), y)); return { src, pre, g, pan, till: 0 };
}
let mot; // call every tick with rev 0..1. It fades out by itself when the calls stop (pause, end of the fight, hidden tab)
function motor(rev, vol, pan = 0, dop = 1) {
  if (!ac || muted || ac.state !== 'running') return; const t = ac.currentTime; if (!mot) { mot = motorChain(ac, out); mot.src.start(); }
  for (const [p, v, k] of [[mot.src.playbackRate, (.42 + rev * 2.1) * dop, .03], [mot.pre.gain, .7 + rev * 1.5, .04], [mot.g.gain, vol, .025]]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, k); } mot.g.gain.setTargetAtTime(0, t + .3, .05); if (mot.pan.pan) mot.pan.pan.value = clamp(pan, -.85, .85); mot.till = t + .45;
}
const sfx = n => ac && !muted && SFX[n](ac.currentTime);
// maqsum darbuka loop: dum tek - tek dum - tek -
const BASS = [73.4, 73.4, 87.3, 77.8];
function music() {
  if (mot && ac.currentTime > mot.till + 2) { mot.src.stop(); mot = null; } // and the band stays quiet while the engine runs
  if (!ac || muted || ac.state !== 'running') return; if (G.on && (G.dark > .3 || G.sup && G.sup.d.hush) || mot && ac.currentTime < mot.till) { nextBeat = ac.currentTime + .1; return; } if (nextBeat < ac.currentTime - .3) nextBeat = ac.currentTime + .05;
  while (nextBeat < ac.currentTime + .15) { const s = beat % 8, bar = (beat / 8 | 0) % 4, t = nextBeat; if (s === 0 || s === 4) tone(t, .22, 130, 55, .5); if (s === 1 || s === 3 || s === 6) noise(t, .07, 2400, 1.6, .3); if (s & 1) noise(t, .03, 7000, 1, .06); if (G.on && (s === 0 || s === 3 || s === 5)) tone(t, .2, BASS[bar], BASS[bar], .2, 'sawtooth'); if (G.on && beat % 32 > 15 && s % 2 === 0) { const f = [293.7, 311.1, 370, 392, 370, 311.1, 293.7, 293.7][(beat / 2 | 0) % 8]; tone(t, .16, f, f, .07, 'square'); } nextBeat += .148; beat++; }
}

/* ---------- state ---------- */
const KEY = 'kefraya.', store = { get(k, d) { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} } };
let pick = store.get('pick', 'wael'), level = store.get('level', 1), foeSel = store.get('foe', 'all'), mapSel = store.get('map', ''); if (!LOOK[pick]) pick = 'wael'; if (!ARENAS[mapSel]) mapSel = '';
let bag = []; const nextMap = () => { if (!bag.length) { bag = ARENAS.map((a, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === G.arena) bag.unshift(bag.pop()); } return bag.pop(); }; // every map once before one comes back
muted = store.get('muted', false);
const G = { on: false, paused: false, phase: 'menu', t: 0, tick: 0, time: 60, round: 1, wins: [0, 0], a: null, b: null, sup: null, parts: [], props: [], shots: [], bub: [], shake: 0, slow: 0, stop: 0, flash: 0, cam: { x: 640, w: 1200 }, arena: 0, ladder: [], step: 0, puddle: null, M: { need: 2 }, R: {}, S: {}, me: 0, net: null, lv: 1, L: null, dark: 0, lamp: null };
// M = this match's settings (modes.js), R = party rules, S = what the player did, me = which side is yours (1 only online)
const me = () => G.me ? G.b : G.a, hooks = {};
const LV = [{ think: 34, block: .12, chain: .5, atk: .5, dmg: .75, sp: .08 }, { think: 20, block: .36, chain: .74, atk: .7, dmg: 1, sp: .34 }, { think: 11, block: .62, chain: .92, atk: .85, dmg: 1.12, sp: .6 }]; // sp = how often the computer uses combos
const lvOf = x => { const i = clamp(Math.floor(x), 0, 1), o = {}; for (const k in LV[0]) o[k] = lerp(LV[i][k], LV[i + 1][k], x - i); o.think = Math.max(6, o.think); return o; };
const io = () => ({ key: { l: 0, r: 0, u: 0, d: 0, b: 0 }, buf: { p: 0, k: 0, s: 0, u: 0, c: 0 } }), IO = [io()], { key, buf } = IO[0];

/* ---------- poses ---------- */
const PO = {
  idle: { l: .07, h: 0, r: 0, aN: [.45, 2.15], aF: [.75, 2.0], lN: [-.3, -.55], lF: [.42, -.06] },
  crouch: { l: .34, h: -.1, r: 0, aN: [.6, 2.4], aF: [.9, 2.3], lN: [.35, -1.2], lF: [1.3, -.35] },
  block: { l: -.12, h: .12, r: 0, aN: [1.05, 2.95], aF: [1.2, 2.8], lN: [-.35, -.6], lF: [.38, -.1] },
  jump: { l: .15, h: 0, r: 0, aN: [-.5, .9], aF: [1.5, 2.6], lN: [.3, -1.2], lF: [1.1, -.5] },
  hurt: { l: -.38, h: -.3, r: 0, aN: [.2, 1.1], aF: [.9, 1.3], lN: [-.35, -.7], lF: [.5, .1] },
  fly: { l: -.3, h: -.3, r: -.95, aN: [1.6, 2.2], aF: [2.0, 2.5], lN: [.5, .1], lF: [.9, .5] },
  down: { l: 0, h: .1, r: -1.55, aN: [-1.5, -1.7], aF: [1.9, 2.4], lN: [.15, -.1], lF: [.5, -.3] },
  win: { l: -.05, h: -.1, r: 0, aN: [2.7, 3.2], aF: [2.6, 2.9], lN: [-.25, -.3], lF: [.28, .1] },
  cheer: { l: -.06, h: -.08, r: 0, aN: [-2.5, -2.85], aF: [2.35, 2.75], lN: [-.25, -.3], lF: [.28, .1] },
  dizzy: { l: .1, h: .2, r: 0, aN: [.1, .2], aF: [.2, .3], lN: [-.25, -.4], lF: [.3, 0] },
  cast: { l: .1, h: 0, r: 0, aN: [1.35, 1.6], aF: [1.5, 1.6], lN: [-.45, -.6], lF: [.55, .05] },
  power: { l: -.12, h: -.2, r: 0, aN: [-.6, .5], aF: [.8, 1.7], lN: [-.5, -.4], lF: [.5, .2] },
  kneel: { l: .75, h: .2, r: 0, aN: [.35, .15], aF: [.5, .3], lN: [.2, -1.5], lF: [1.4, -.1] },
  pad: { l: .05, h: .15, r: 0, aN: [.35, 1.65], aF: [.15, 1.45], lN: [-.25, -.4], lF: [.3, .05] },
  drink: { l: -.15, h: -.25, r: 0, aN: [.9, 2.75], aF: [.2, 1.2], lN: [-.25, -.4], lF: [.3, .05] },
  self: { l: -.15, h: -.2, r: 0, aN: [.8, 3.3], aF: [.2, .6], lN: [-.3, -.5], lF: [.4, .1] },
  slip: { l: -.5, h: -.2, r: -.45, aN: [2.2, 2.6], aF: [-1.8, -2.2], lN: [1.2, .7], lF: [.7, .9] }
};
const MOVE = {
  jab: { n: 17, on: 4, off: 8, reach: 150, dmg: 3, stun: 20, kb: 3, hi: 1, wind: { ...PO.idle, l: -.02, aF: [-.2, 1.8] }, hit: { ...PO.idle, l: .24, aF: [1.5, 1.62], aN: [.3, 2.3], lF: [.62, .08] } },
  cross: { n: 19, on: 5, off: 9, reach: 158, dmg: 3, stun: 21, kb: 3, hi: 1, wind: { ...PO.idle, l: -.12, aN: [-.8, 1.2] }, hit: { ...PO.idle, l: .36, aN: [1.5, 1.6], aF: [.3, 2.3], lF: [.68, .06], lN: [-.5, -.7] } },
  upper: { n: 25, on: 6, off: 11, reach: 145, dmg: 5, stun: 24, kb: 4, wind: { ...PO.crouch, aN: [-.2, .8] }, hit: { ...PO.idle, l: -.14, h: -.2, aN: [2.2, 2.95], aF: [.2, 1.5], lN: [-.4, -.3], lF: [.2, .1] } },
  kick: { n: 27, on: 8, off: 13, reach: 172, dmg: 5, stun: 22, kb: 6, wind: { ...PO.idle, l: -.05, lN: [1.3, -.5] }, hit: { ...PO.idle, l: -.36, lN: [1.62, 1.6], lF: [-.05, -.12], aN: [-.4, .8] } },
  finish: { n: 33, on: 9, off: 15, reach: 180, dmg: 7, stun: 0, kb: 10, launch: 11, wind: { ...PO.idle, l: .1, lN: [1.5, -.6] }, hit: { ...PO.idle, l: -.5, lN: [1.95, 1.95], lF: [-.1, -.1], aN: [-.8, .3], aF: [.3, 1.2] } },
  sweep: { n: 31, on: 8, off: 13, reach: 182, dmg: 6, stun: 0, kb: 4, launch: 6, wind: PO.crouch, hit: { ...PO.crouch, l: -.1, lN: [1.38, 1.5], lF: [.9, -1.3] } },
  air: { n: 40, on: 5, off: 26, reach: 150, dmg: 6, stun: 22, kb: 6, wind: PO.jump, hit: { ...PO.jump, l: -.1, lN: [1.15, 1.1], lF: [.5, -1.4] } }
};
/* ---------- combos: four ways to end a chain, four moves with a direction. go(f, foe, t) runs every tick and gives [pose, speed] ---------- */
const CHAIN = { pppp: 'hammer', ppkk: 'tornado', kkpp: 'butt', pkpk: 'dragon' };
const inReach = (f, foe, r, dy = 190) => { const dx = (foe.x - f.x) * f.dir; return dx > -20 && dx < r + 26 && Math.abs(f.y - foe.y) < dy; };
function land(f, foe, r, o, dy) { if (!inReach(f, foe, r, dy)) return 0; const h = strike(f, foe, o); if (h === 2 && !o.quiet) named(f); return h; }
function named(f) { f.m = Math.min(100, f.m + 8); word(clamp(f.x, 60, 1220), GY - 484, MOVE[f.name].say, '#ffe14d', 58, 54); if (f === me() && hooks.combo) hooks.combo(f.name); }
Object.assign(MOVE, {
  hammer: { n: 38, say: 'HAMMER', tip: 'hN', col: '#ffd23a', go(f, foe, t) {
    f.vx = t === 2 ? f.dir * 6 : f.vx * .84; if (t === 12) { const h = land(f, foe, 165, { dmg: 8, launch: 7, kb: 2, stop: 10 }); if (h) { shake(18); G.parts.push({ kind: 'crack', x: foe.x, y: GY + 20, t: 0, n: 80, col: '' }); } }
    return t < 11 ? [{ ...PO.idle, l: -.26, h: -.12, aN: [2.75, 3], aF: [2.9, 3.15], lN: [-.35, -.6], lF: [.3, -.2] }, .42] : t < 27 ? [{ ...PO.crouch, l: .62, h: .12, aN: [.72, .5], aF: [.95, .7] }, .72] : [PO.idle, .25]; } },
  tornado: { n: 46, say: 'TORNADO', tip: 'fN', col: '#8fe3ff', go(f, foe, t) {
    if (t === 1) f.D = f.dir; const D = f.D, i = [9, 19, 29].indexOf(t); f.dir = D; if (t < 32) { f.vx = D * 5.4; if (t % 10 === 5) sfx('whoosh'); } else f.vx *= .8;
    if (i >= 0) { land(f, foe, 175, i === 2 ? { dmg: 5, launch: 9, kb: 17 } : { dmg: 2.6, stun: 17, kb: 5.4, stop: 3, quiet: 1 }); G.parts.push({ kind: 'ring', x: f.x, y: GY - 150, t: 0, n: 16, col: '#8fe3ff' }); }
    if (t < 34 && (t / 5 | 0) % 2) f.dir = -D; return t < 34 ? [{ ...PO.idle, l: -.3, lN: [1.62, 1.6], lF: [-.03, -.08], aN: [-1.2, -.6], aF: [1.5, 1.9] }, .62] : [PO.idle, .25]; } },
  butt: { n: 36, say: 'HEADBUTT', tip: 'head', col: '#ffffff', go(f, foe, t) {
    f.vx = t === 7 ? f.dir * 9 : f.vx * .82; if (t === 11) { const again = foe.dz > 0, h = land(f, foe, 140, { dmg: 6, stun: again ? 22 : 64, kb: again ? 9 : 1.5, stop: 12, lim: again ? 0 : 6 }); if (h) { sfx('bonk'); shake(12); } if (h === 2 && foe.st === 'hurt' && !again) { foe.daze = 64; foe.dz = 320; } } // dizzy only once in a while
    return t < 8 ? [{ ...PO.idle, l: -.34, h: -.4, aN: [1.3, 1.7], aF: [1.45, 1.8] }, .42] : t < 20 ? [{ ...PO.idle, l: .62, h: .46, aN: [.7, 1.5], aF: [.9, 1.6], lF: [.66, .08] }, .74] : [PO.idle, .25]; } },
  dragon: { n: 48, say: 'DRAGON PUNCH', tip: 'hN', col: '#ff8a3a', go(f, foe, t) {
    if (t === 5) { f.vy = -14.5; f.y = -1; f.vx = f.dir * 4; sfx('jump'); } if (f.y === 0) f.vx *= .8; if (t > 5 && t < 14 && !f.conn) f.conn = land(f, foe, 145, { dmg: 8, launch: 17, kb: 3, up: 270, lim: 5 }, 280);
    return t < 5 ? [{ ...PO.crouch, aN: [-.3, .7] }, .5] : f.vy < 5 ? [{ ...PO.idle, l: -.12, h: -.26, aN: [2.9, 3.12], aF: [.1, 1.2], lN: [1.15, -.7], lF: [-.15, -.4] }, .6] : [PO.jump, .3]; } },
  shoe: { n: 37, say: 'SLIPPER', tip: '', go(f, foe, t) {
    f.vx *= .78; if (t === 1) f.cool = 75; if (t === 16) { G.shots.push({ f, x: f.x + f.dir * 78, y: GY + f.y - 232, vx: f.dir * 16, vy: 0, a: 0, n: 100 }); sfx('whoosh'); }
    return t < 9 ? [{ ...PO.crouch, l: .72, h: .2, aN: [.3, .1], aF: [.5, 1.4] }, .42] : t < 16 ? [{ ...PO.idle, l: -.3, aN: [-2.2, -2.75] }, .5] : t < 27 ? [{ ...PO.idle, l: .42, aN: [1.5, 1.6], lF: [.66, .08] }, .7] : [PO.idle, .25]; } },
  knee: { n: 34, say: 'FLYING KNEE', tip: 'kN', col: '#b6ff6a', go(f, foe, t) {
    if (t === 4) { f.vy = -7.4; f.y = -1; f.vx = f.dir * 15; sfx('jump'); } if (f.y === 0) f.vx *= .8; if (t > 5 && t < 24 && !f.conn) { f.conn = land(f, foe, 100, { dmg: 7, launch: 8, kb: 13 }, 200); if (f.conn) f.vx *= .3; }
    return t < 4 ? [PO.crouch, .5] : f.y < 0 ? [{ ...PO.idle, l: .3, h: .1, aN: [-.9, .4], aF: [1.2, 2.4], lN: [1.95, -.25], lF: [-.75, -1.2] }, .6] : [PO.idle, .25]; } },
  flip: { n: 40, say: 'FLIP KICK', tip: 'fN', col: '#ff7ac8', go(f, foe, t) {
    if (t === 1) { f.vy = -12.8; f.y = Math.min(f.y, -1); f.vx = -f.dir * 2.2; sfx('jump'); } const a = clamp((t - 2) / 25, 0, 1); f.pose.r = a < 1 ? -a * TAU : 0; if (t > 4 && t < 15 && !f.conn) f.conn = land(f, foe, 150, { dmg: 7, launch: 15, kb: 6, up: 280 }, 260);
    return [{ ...PO.jump, l: -.2, r: f.pose.r, lN: [.9, .8], lF: [.2, -.2], aN: [-1.2, -.8], aF: [2.4, 2.8] }, .5]; } },
  grab: { n: 32, say: 'THROW', tip: '', go(f, foe, t) { // goes through a block
    if (t === 1) { f.held2 = 0; f.D = f.dir; f.vx = f.dir * 5; } const D = f.D;
    if (t === 7 && inReach(f, foe, 122, 50) && foe.y === 0 && !(foe.inv > 0) && ['idle', 'block', 'crouch', 'atk', 'dizzy'].includes(foe.st)) { f.held2 = 1; f.gx = foe.x; set(foe, 'puppet'); foe.mood = 'hurt'; foe.vx = 0; sfx('touch'); }
    f.vx *= .8; if (!f.held2) return t < 16 ? [{ ...PO.idle, l: .34, aN: [1.35, 1.6], aF: [1.5, 1.7], lF: [.62, .08] }, .55] : [PO.idle, .25];
    if (t < 29) { const k = clamp((t - 7) / 13, 0, 1), e = k * k * (3 - 2 * k); foe.x = lerp(f.gx, f.x - D * 6, e); foe.y = -318 * e; foe.vy = 0; foe.vx = 0; foe.ptgt = { ...PO.fly, r: -1.5 * e, l: -.1 }; if (t === 28) { foe.x = f.x - D * 60; f.dir = -D; land(f, foe, 400, { dmg: 9, launch: 3, kb: 11, raw: 1 }, 900); foe.pose.r = -1.2; } return t < 22 ? [{ ...PO.idle, l: -.05, h: -.2, aN: [2.8, 3.1], aF: [2.9, 3.2] }, .3] : [{ ...PO.idle, l: -.34, h: -.2, aN: [2.95, 3.4], aF: [3.1, 3.5] }, .4]; }
    return [t < 38 ? { ...PO.idle, l: .4, aN: [1.3, 1.2], aF: [1.5, 1.4] } : PO.idle, .4]; } }
});
// what the stick did lately, seen from the fighter: f forward, b back, d down, u up
function dirs(f, I) { const n = { f: f.dir > 0 ? I.r : I.l, b: f.dir > 0 ? I.l : I.r, d: I.d, u: I.u }; for (const k of 'bdfu') if (n[k] && !f.held[k]) { f.hist.push([k, G.tick]); if (f.hist.length > 4) f.hist.shift(); } f.held = n; }
const rolled = (f, q) => { const h = f.hist, m = h.length - 1; return m > 0 && h[m][0] === q[1] && G.tick - h[m][1] < 22 && h.slice(Math.max(0, m - 2), m).some(e => e[0] === q[0] && G.tick - e[1] < 34); };
// the Combo button on phones: push the joystick one way and tap once. Up = flip kick, toward = flying knee, down = slipper, away = throw; alone it picks throw or slipper by the distance
const quick = (f, foe, I) => I.u ? 'flip' : I.d ? f.cool ? '' : 'shoe' : (f.dir > 0 ? I.r : I.l) ? 'knee' : (f.dir > 0 ? I.l : I.r) || Math.abs(foe.x - f.x) < 165 ? 'grab' : f.cool ? '' : 'shoe';
function special(f, I, foe) { if (f.cpu) return I.sp || ''; if (I.c) return f.cc ? '' : quick(f, foe, I); return I.two ? 'grab' : I.k && rolled(f, 'du') ? 'flip' : I.k && rolled(f, 'bf') ? 'knee' : I.p && rolled(f, 'df') && !f.cool ? 'shoe' : ''; }
// a slipper in the air: duck under it, jump over it or block it
function shots() {
  for (const s of G.shots) {
    s.x += s.vx; s.y += s.vy; s.a += .4 * Math.sign(s.vx); s.n--; if (s.dead) { s.vy += .7; continue; } const t = other(s.f);
    if (Math.abs(t.x - s.x) < 52 && t.y > -120 && t.st !== 'crouch' && t.st !== 'down' && t.st !== 'rise' && !(t.inv > 0) && !G.sup) { const f = s.f, d = f.dir, nm = f.name; f.dir = Math.sign(s.vx); f.name = 'shoe'; const h = strike(f, t, { dmg: 5, stun: 22, kb: 5 }); if (h === 2) { named(f); sfx('slap'); } f.dir = d; f.name = nm; s.dead = 1; s.vx *= -.3; s.vy = -9; s.n = 50; }
    else if (s.x < -200 || s.x > 1480) s.n = 0;
  }
  G.shots = G.shots.filter(s => s.n > 0);
}
function shoeShape(c, a, dir) { c.save(); c.rotate(a); c.scale(dir, 1); fs(c, P2('M-40,2 C-44,-6 -34,-10 -20,-8 L20,-9 C36,-11 46,-5 44,3 C42,11 30,12 14,10 L-22,10 C-34,11 -39,8 -40,2Z'), '#2f6fe8', 4); fs(c, P2('M-34,4 C-20,7 20,7 40,2 C40,10 30,12 14,10 L-22,10 C-32,11 -36,8 -34,4Z'), '#1b3f8f', 0); fs(c, P2('M0,-8 C2,-28 26,-30 36,-7 L28,-6 C22,-19 10,-18 8,-7Z'), '#ffd640', 3.5); c.restore(); }
const copy = p => ({ l: p.l, h: p.h, r: p.r, aN: [...p.aN], aF: [...p.aF], lN: [...p.lN], lF: [...p.lF] });
function ease(a, b, k) { for (const q of ['l', 'h', 'r']) a[q] = lerp(a[q], b[q], k); for (const q of ['aN', 'aF', 'lN', 'lF']) { a[q][0] = lerp(a[q][0], b[q][0], k); a[q][1] = lerp(a[q][1], b[q][1], k); } }
const fighter = (id, x, dir, cpu) => ({ id, x, y: 0, vx: 0, vy: 0, dir, cpu, hp: 100, lag: 100, m: 0, st: 'idle', t: 0, mv: null, conn: 0, chain: 0, combo: 0, comboT: 0, pose: copy(PO.idle), mood: 'norm', v: '', sc: 1, inv: 0, slip: 0, fast: 0, blind: 0, stain: '', daze: 0, dz: 0, got: 0, lim: 4, safe: 0, cool: 0, cc: 0, seq: '', hist: [], held: {}, ai: { t: 0, plan: 'wait', n: 0, rec: '' }, in: {} });

/* ---------- effects ---------- */
function spark(x, y, col, n = 12, sp = 9) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(2, sp); G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: rnd(3, 8), col, t: 0, n: rnd(14, 28), g: .35 }); } }
function burst(x, y, big, col = '#ffe14d') { G.parts.push({ kind: 'burst', x, y, r: big ? 74 : 44, col, t: 0, n: 11, a: rnd(0, 1) }); spark(x, y, col, big ? 18 : 8, big ? 13 : 8); }
function word(x, y, s, col = '#fff', size = 40, n = 46) { G.parts.push({ kind: 'word', x, y, s, col, size, t: 0, n, vy: -1.1, vx: 0 }); }
const lineOf = f => { const L = LOOK[f.id], o = other(f); return L.vs && o && L.vs[o.id] || L.line; }; // Raafat has one line only for Oubayda
function say(f, n = 120, s = lineOf(f)) { if (s) { G.bub = G.bub.filter(b => b.f !== f); G.bub.push({ f, s, t: 0, n }); } }
const other = f => f === G.a ? G.b : G.a;
const shake = n => { if (!calm) G.shake = Math.max(G.shake, n); };

/* ---------- hits ---------- */
function set(f, st) { f.st = st; f.t = 0; f.conn = 0; if (st !== 'atk') f.mv = null; }
// The same limit for players and the computer: the 4th hit in a row always sends you flying, and then nobody can touch you until you stand up again.
// got = hits taken since you were last free, lim = the hit that ends it (a headbutt gives 2 more, a dragon punch 1 more), safe = already sent away
function strike(f, foe, o) {
  if ((foe.inv > 0 || foe.safe) && !o.sup) return 0; if (foe.st === 'down' && !o.sup) return 0; foe.daze = 0; if (foe.pose.r < -3) foe.pose.r += TAU;
  const x = foe.x - f.dir * 20, y = GY + foe.y - (o.up || (o.low ? 90 : 215)), blk = foe.st === 'block' && !o.raw;
  let d = o.dmg * (f.cpu ? G.L.dmg : 1);
  if (blk) { d *= o.sup ? .4 : .15; foe.vx = f.dir * (o.kb || 3) * .8; f.m = Math.min(100, f.m + 3); burst(x, y, 0, '#8fd3ff'); sfx('block'); }
  else {
    foe.vx = f.dir * (o.kb || 3); foe.mood = 'hurt';
    if (!o.sup) { const on = foe.got && (foe.st === 'hurt' || foe.st === 'fly'); foe.got = on ? foe.got + 1 : 1; if (!on) foe.lim = 4; if (o.lim) foe.lim = Math.max(foe.lim, o.lim); if (foe.got >= foe.lim && !o.quiet) { foe.safe = 1; o = { ...o, launch: Math.max(o.launch || 0, 9), kb: Math.max(o.kb || 0, 11) }; foe.vx = f.dir * o.kb; }
      f.combo = foe.got; f.comboT = 70; if (f.combo === 4 && f === me()) G.S.c4++; const full = f.m >= 100; f.m = f.combo >= 4 ? 100 : Math.min(100, f.m + 7); foe.m = Math.min(100, foe.m + d * .5); if (f.combo >= 2) hudCombo(f); if (!full && f.m >= 100) { sfx('ready'); word(f.x, GY - 418, 'SUPER READY', '#ffe14d', 44, 70); } }
    if (o.launch || foe.y < 0 && foe.st !== 'puppet') { set(foe, 'fly'); foe.vy = -(o.launch || 7); foe.pose.r = Math.min(foe.pose.r, -.2); } else if (!o.keep) { set(foe, 'hurt'); foe.stun = o.stun || 20; }
    burst(x, y, d > 5); sfx(d > 5 ? 'heavy' : 'hit'); shake(d > 5 ? 12 : 5); G.stop = Math.max(G.stop, o.stop ?? (d > 5 ? 7 : 4));
  }
  const floor = G.phase === 'finish' || G.sup && G.sup.fin || G.M.prac ? 1 : 0;
  foe.hp = Math.max(floor, foe.hp - d); if (G.phase === 'finish' && !G.sup) foe.hp = 0;
  return blk ? 1 : 2;
}
function start(f, name) { set(f, 'atk'); f.mv = MOVE[name]; f.name = name; sfx('whoosh'); f.vx = f.y < 0 ? f.vx : f.dir * (name === 'finish' ? 7 : 4.5); }

/* ---------- one fighter, one tick ---------- */
function step(f, foe) {
  const I = f.in; f.t++; for (const k of ['inv', 'slip', 'fast', 'blind', 'comboT', 'daze', 'dz', 'cool', 'cc']) if (f[k] > 0) f[k]--; if (!f.comboT) f.combo = 0; if (f.safe && f.st !== 'fly' && f.st !== 'down') f.safe = 0; dirs(f, I);
  if (f.fast && G.tick % 5 === 0) G.parts.push({ kind: 'steam', x: f.x + rnd(-30, 30), y: GY + f.y - 330, vx: 0, vy: -1.6, r: 12, col: '#fff', t: 0, n: 34, g: 0 });
  const canAct = f.st === 'idle' || f.st === 'block' || f.st === 'crouch', sp = f.fast ? 1.6 : 1; let tgt = PO.idle, k = .28;
  if (canAct && f.y === 0) f.dir = foe.x >= f.x ? 1 : -1;
  let mx = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (f.slip) mx = -mx;
  if (canAct && f.y === 0) {
    f.mood = 'norm'; f.chain = 0;
    if (I.s && f.m >= 100 && !G.sup && (G.phase === 'fight' || G.phase === 'finish')) { castSuper(f, foe, I.d); return; }
    const q = special(f, I, foe);
    if (I.b) { if (f.st !== 'block') { set(f, 'block'); if (f === me()) G.S.blk++; } } else if (I.d) { if (f.st !== 'crouch') set(f, 'crouch'); } else if (f.st !== 'idle') set(f, 'idle');
    f.seq = I.d ? 'd' : I.p ? 'p' : 'k';
    if (q) { f.hist = []; if (I.c && !f.cpu) f.cc = q === 'shoe' ? 75 : 55; start(f, q); } else if (I.p) start(f, I.d ? 'upper' : 'jab'); else if (I.k) start(f, I.d ? 'sweep' : 'kick');
    else if (I.u && !I.b) { f.vy = G.R.moon ? -14.5 : -17.5; f.vx = mx * 6.5 * sp; f.y = -1; set(f, 'air'); sfx('jump'); }
    else if (f.st === 'idle') { f.vx = lerp(f.vx, mx * (mx === f.dir ? 5.6 : 4.4) * sp * (f.slip ? 1.25 : 1), f.slip ? .06 : .4); } else f.vx *= f.slip ? .97 : .7;
  }
  switch (f.st) {
    case 'idle': { const w = Math.min(1, Math.abs(f.vx) / 4), a = G.tick * .24 * sp * Math.sign(f.vx * f.dir || 1), s = Math.sin(a), q = Math.cos(a), br = Math.sin(G.tick * .09) * .05; const I0 = PO.idle; tgt = { ...I0, l: I0.l + w * .08 * Math.sign(f.vx * f.dir), aN: [I0.aN[0] + br, I0.aN[1] - br], aF: [I0.aF[0] - br, I0.aF[1] + br], lN: [lerp(-.3 - br * .6, s * .62, w), lerp(-.55, s * .62 - .15 - Math.max(0, q) * .85, w)], lF: [lerp(.42 + br * .6, -s * .62, w), lerp(-.06, -s * .62 - .15 - Math.max(0, -q) * .85, w)] }; k = .35; break; }
    case 'crouch': tgt = PO.crouch; break;
    case 'block': tgt = PO.block; k = .45; break;
    case 'air': tgt = PO.jump; if (I.k && f.t < 18 && !f.cpu && rolled(f, 'du') || f.cpu && I.sp === 'flip') { f.hist = []; start(f, 'flip'); } else if (I.c && !f.cc && f.t < 22) { f.hist = []; f.cc = 55; start(f, 'flip'); } else if (I.p || I.k || I.c) { set(f, 'atk'); f.mv = MOVE.air; f.name = 'air'; sfx('whoosh'); } break;
    case 'atk': {
      const m = f.mv, t = f.t * (f.fast ? 1.35 : 1); f.mood = 'yell';
      if (m.go) { [tgt, k] = m.go(f, foe, f.t); if (f.t >= (f.name === 'grab' && f.held2 ? 46 : m.n) && f.y === 0) { set(f, 'idle'); f.pose.r = 0; } break; }
      if (!f.cpu && f.t < 5 && f.y === 0 && !f.chain && (f.name === 'jab' && I.k || f.name === 'kick' && I.p)) { start(f, 'grab'); break; } // both buttons almost together
      tgt = t < m.on ? m.wind : t < m.off + 5 ? m.hit : PO.idle; k = t < m.on ? .45 : t < m.off + 5 ? .62 : .25;
      if (f.y === 0) f.vx *= .84;
      if (!f.conn && t >= m.on && t <= m.off) { const dx = (foe.x - f.x) * f.dir, dy = Math.abs(f.y - foe.y), duck = m.hi && foe.st === 'crouch'; if (dx > -20 && dx < m.reach + 26 && dy < (f.name === 'air' ? 230 : 190) && !duck) f.conn = strike(f, foe, { ...m, low: f.name === 'sweep' || f.name === 'air' }); }
      if (f.conn && f.y === 0 && t > m.on + 3 && f.chain < 3 && (I.p || I.k)) { f.chain++; f.seq += I.k ? 'k' : 'p'; start(f, f.chain === 3 ? CHAIN[f.seq] || 'finish' : I.k ? 'kick' : f.chain === 1 ? 'cross' : 'upper'); }
      else if (t >= m.n && f.y === 0) set(f, 'idle'); break; }
    case 'hurt': tgt = f.daze ? { ...PO.dizzy, l: Math.sin(G.tick * .11) * .2, h: Math.sin(G.tick * .11 + 1) * .3 } : PO.hurt; k = f.daze ? .2 : .5; f.mood = 'hurt'; f.vx *= .86; if (f.t > f.stun) set(f, 'idle'); break;
    case 'fly': tgt = PO.fly; k = .2; f.mood = 'hurt'; break;
    case 'down': tgt = PO.down; k = .35; f.mood = 'hurt'; f.vx *= .85; if (f.t > 34 && f.hp > 0) { set(f, 'rise'); f.inv = 42; } break;
    case 'rise': tgt = PO.crouch; k = .2; if (f.t > 16) set(f, 'idle'); break;
    case 'dizzy': tgt = { ...PO.dizzy, l: Math.sin(G.tick * .06) * .22, h: Math.sin(G.tick * .06 + 1) * .3 }; k = .15; f.mood = 'hurt'; f.vx *= .8; break;
    case 'win': tgt = { ...PO.win, aN: [2.7 + Math.sin(G.tick * .2) * .2, 3.1], aF: [2.6 - Math.sin(G.tick * .2) * .2, 2.9] }; k = .15; f.mood = 'win'; f.vx *= .7; break;
    case 'slipfall': tgt = PO.slip; k = .3; f.mood = 'hurt'; if (f.t > 26) { set(f, 'fly'); f.vy = -4; } break;
    case 'puppet': tgt = f.ptgt || PO.dizzy; k = .4; break;
    case 'super': tgt = f.ptgt || PO.power; k = f.pk || .2; break;
  }
  if (f.y < 0 || f.vy < 0) { f.y += f.vy; f.vy += G.R.moon ? .4 : .86; if (f.y >= 0) { f.y = 0; f.vy = 0; if (f.st === 'fly') { set(f, 'down'); sfx('heavy'); shake(8); for (let i = 0; i < 8; i++) G.parts.push({ kind: 'steam', x: f.x + rnd(-70, 70), y: GY + 6, vx: rnd(-3, 3), vy: rnd(-1.5, 0), r: rnd(9, 18), col: '#e8d6c6', t: 0, n: 26, g: 0 }); } else if (f.st === 'air' || f.st === 'atk') { set(f, 'idle'); f.pose.r = 0; f.vx *= .3; sfx('land'); } } }
  f.x += f.vx; const lim = G.maxDist || 760; f.x = clamp(f.x, Math.max(-60, foe.x - lim), Math.min(1340, foe.x + lim));
  ease(f.pose, tgt, k); f.lag = f.lag > f.hp ? Math.max(f.hp, f.lag - .7) : f.hp;
}
function separate(a, b) { if (Math.abs(a.y - b.y) > 210 || a.st === 'down' || b.st === 'down' || G.sup) return; const d = b.x - a.x, m = 104; if (Math.abs(d) < m) { const p = (m - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); a.x = clamp(a.x - p, -60, 1340); b.x = clamp(b.x + p, -60, 1340); } }

/* ---------- computer opponent ---------- */
function think(f, foe) {
  const L = G.L, A = f.ai, I = f.in = {}, dx = foe.x - f.x, d = Math.abs(dx), to = dx > 0 ? 'r' : 'l', aw = dx > 0 ? 'l' : 'r'; if (G.M.prac) { const D = G.M.dummy; if (D === 'block') I.b = 1; else if (D === 'jump' && f.st === 'idle' && f.t > 50) I.u = I[to] = 1; if (D !== 'fight') return; } A.t--;
  if (G.phase === 'finish') { if (foe.st === 'dizzy') { if (G.t > 50) { f.m = 100; I.s = 1; I.d = RNG() < .5; } } return; }
  if (G.phase !== 'fight') return;
  if (G.sup && G.sup.f === foe) { if (A.seen !== G.sup) { A.seen = G.sup; A.hold = RNG() < L.block; } if (A.hold) I.b = 1; return; }
  if (foe.st === 'atk' && foe.t === 2 && d < 210 && RNG() < L.block) { A.plan = 'block'; A.t = 24; }
  if (f.m >= 100 && f.st === 'idle' && d < 520 && foe.st !== 'down' && foe.st !== 'rise' && RNG() < .03 + G.lv * .03) { I.s = 1; I.d = RNG() < .5 && !(LOOK[f.id].sup2 && SUP2[f.id].leave && (G.ladder.length > 1 || f.hp > 24 || f.hp > foe.hp)); return; } // Haysam only slips away when he is losing
  if (f.st === 'atk') { if (!f.mv.go && f.conn && f.t > f.mv.on + 4 && A.n > 0) { A.n--; I[A.rec ? A.rec[f.chain + 1] || 'p' : RNG() < .75 ? 'p' : 'k'] = 1; } return; }
  if (foe.y < -70 && foe.st === 'air' && d < 200 && f.st === 'idle' && RNG() < L.sp * .07) { I.sp = 'flip'; return; }
  if (A.t <= 0) {
    A.t = rnd(.6, 1.4) * L.think; A.rec = ''; const r = RNG(), z = RNG() < L.sp;
    if (foe.st === 'down' || foe.st === 'rise') A.plan = r < .5 ? 'back' : 'wait';
    else if (d > 230 && z && r < .3 && !f.cool && foe.st !== 'crouch') { A.plan = 'sp'; A.sp = d > 390 || r < .12 ? 'shoe' : 'knee'; }
    else if (d < 140 && z && foe.st === 'block') { A.plan = 'sp'; A.sp = 'grab'; }
    else if (d > 185) A.plan = r < .72 ? 'go' : r < .8 ? 'jump' : r < .9 ? 'wait' : 'back';
    else if (r < L.atk) { A.plan = 'hit'; A.n = 0; while (A.n < 3 && RNG() < L.chain) A.n++; A.t = 10; if (A.n === 3 && RNG() < L.sp + .15) A.rec = Object.keys(CHAIN)[RNG() * 4 | 0]; } else A.plan = r < L.atk + .12 ? 'back' : r < .94 ? 'block' : 'jump';
  }
  if (A.plan === 'go') { if (d > 150) I[to] = 1; else A.t = 0; } if (A.plan === 'back') I[aw] = 1; if (A.plan === 'block') I.b = 1;
  if (A.plan === 'jump') { I[to] = 1; I.u = 1; if (f.y < -60 && f.vy > 0 && d < 200) I.k = 1; }
  if (A.plan === 'sp') { I.sp = A.sp; A.plan = 'wait'; }
  if (A.plan === 'hit') { const r = RNG(); if (A.rec) I[A.rec[0]] = 1; else if (foe.st === 'block' && r < .3) { I.d = I.k = 1; } else if (r < .68) I.p = 1; else if (r < .9) I.k = 1; else { I.d = 1; I.p = 1; } A.plan = 'wait'; }
}

/* ---------- super powers ---------- */
const INTRO = 78;
const second = f => SUP2[f.id] && (G.M.draw || !SUP2[f.id].leave); // slipping away ends a match in a draw, so cups, leagues, survival, daily and 3 vs 3 do not have it
function castSuper(f, foe, alt) {
  alt = alt && second(f) ? 1 : 0; if (f === me()) G.S.sup++;
  G.shots = []; foe.got = foe.safe = 0; f.m = 0; set(f, 'super'); f.vx = 0; f.ptgt = PO.power; f.pk = .2; f.mood = 'yell'; G.sup = { f, foe, t: -INTRO, fin: G.phase === 'finish', S: alt ? SUP2[f.id] : SUP[f.id], d: {} };
  if (foe.st === 'atk' || foe.st === 'crouch') set(foe, 'idle'); sfx('sup'); say(f, 150, alt && LOOK[f.id].line2 || lineOf(f)); cutIn(f, alt); if (G.sup.S.pre) G.sup.S.pre(f, foe, G.sup.d);
}
function endSuper() {
  const { f, foe, fin, S } = G.sup; f.hide = ''; f.gone = 0; f.bel = f.bw = 0; foe.sq = 0; f.sc = 1; f.ptgt = null; for (const q of [f, foe]) q.dir = q.dir < 0 ? -1 : 1; if (f.st === 'super') set(f, 'idle'); if (foe.st === 'puppet') set(foe, 'idle'); f.hand = 0; if (f.v) G.unv = { f, t: 80 };
  G.sup = null; $('hint').textContent = '';
  if (fin) { foe.stain = LOOK[f.id].tint; foe.hp = 0; if (foe.st !== 'fly' && foe.st !== 'down') { set(foe, 'fly'); foe.vy = -8; foe.vx = f.dir * 5; } G.shrink = foe; G.funny = 1; }
  if (S.leave) { f.gone = 1; f.inv = 1e9; if (!fin) { G.phase = 'left'; G.t = 0; set(foe, 'puppet'); banner('Draw', LOOK[f.id].name + ' never came back'); } }
}
const near = (f, foe, x, r = 80) => Math.abs(foe.x - x) < r;
const hitS = (f, foe, dmg, o = {}) => strike(f, foe, { dmg, sup: 1, stun: 26, kb: 2, stop: 2, ...o });
const muzzle = (f, dx, dy) => [f.x + f.dir * dx, GY + f.y + dy];
const facing = (f, foe) => { f.dir = foe.x >= f.x ? 1 : -1; };
function beam(c, x, y, x2, y2, w, a, b, t) { c.save(); c.lineCap = 'round'; for (const [k, col, al] of [[2.6, a, .28], [1.5, a, .7], [.7, b, 1]]) { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w * k * (1 + Math.sin(t * .9) * .12); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } c.restore(); }
const phoneShape = (c, s = 1) => { c.save(); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 4; const g = c.createLinearGradient(-26, -50, 26, 50); g.addColorStop(0, '#ff9b45'); g.addColorStop(1, '#ea5a0c'); c.fillStyle = g; c.beginPath(); c.roundRect(-28, -54, 56, 108, 12); c.fill(); c.stroke(); c.fillStyle = 'rgba(120,40,0,.25)'; c.beginPath(); c.roundRect(-23, -49, 46, 32, 9); c.fill(); for (const [x, y] of [[-12, -40], [-12, -26], [3, -33]]) { c.fillStyle = '#23232b'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.fillStyle = '#6f8fd8'; c.beginPath(); c.arc(x - 1.5, y - 1.5, 2.6, 0, TAU); c.fill(); } c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(16, -40, 3, 0, TAU); c.fill(); c.restore(); };
function cup(c, x, y, r, s = 1) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fs(c, P2('M-17,-20 L17,-20 L12,22 L-12,22Z'), '#fff7ea', 4); fs(c, P2('M-15,-6 L15,-6 L13,12 L-13,12Z'), '#b3202a', 0); fs(c, P2('M-20,-26 h40 v8 h-40Z'), '#4a2413', 3); c.restore(); }
function padShape(c, s = 1) { c.save(); c.scale(s, s); fs(c, P2('M-34,-16 C-20,-24 20,-24 34,-16 C46,-4 52,26 42,30 C32,33 24,14 14,12 L-14,12 C-24,14 -32,33 -42,30 C-52,26 -46,-4 -34,-16Z'), '#f4f2fb', 4); c.fillStyle = INK; c.fillRect(-29, -7, 16, 5); c.fillRect(-23.5, -12.5, 5, 16); for (const [x, y, q] of [[22, -11, '#ffd23a'], [29, -4, '#e8323c'], [15, -4, '#3b7bff'], [22, 3, '#2fb866']]) { c.fillStyle = q; c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill(); } c.fillStyle = '#7b5cf0'; c.beginPath(); c.arc(0, -8, 4, 0, TAU); c.fill(); c.restore(); }

// a long curved knife pointing right, grip at 0,0
function knifeShape(c, s = 1) { c.save(); c.scale(s, s); const g = c.createLinearGradient(0, -14, 0, 16); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#cfd6e4'); g.addColorStop(1, '#8792a8'); fs(c, P2('M14,-11 C48,-15 84,-22 112,-36 C106,-6 74,17 14,12Z'), g, 4); c.strokeStyle = 'rgba(40,45,70,.4)'; c.lineWidth = 2; c.stroke(P2('M20,-2 C52,-4 80,-12 100,-25')); fs(c, P2('M-26,-8 h36 v16 h-36Z'), '#4a2478', 3.5); fs(c, P2('M8,-17 h8 v34 h-8Z'), '#d9a531', 3.5); c.fillStyle = '#d9a531'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(-28, 0, 8, 0, TAU); c.fill(); c.stroke(); c.restore(); }
function puff(x, n = 14, col = '#8d7bb5') { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: x + rnd(-55, 55), y: GY - rnd(0, 320), vx: rnd(-2.5, 2.5), vy: rnd(-2, .6), r: rnd(16, 32), col, t: 0, n: 32, g: 0 }); }

const SUP = {
  oubayda: { dur: 165,
    pre(f) { f.v = ''; },
    tick(f, foe, t, d) {
      if (t < 0) { if (t > -56 && t % 9 === 0) { sfx('clank'); spark(f.x + rnd(-50, 50), GY + f.y - rnd(60, 330), '#ffcf4a', 7, 7); } if (t === -22) { f.v = 'armor'; G.flash = .7; shake(8); } return; }
      f.y = lerp(f.y, t < 135 ? -70 : 0, .09); f.ptgt = t < 20 ? PO.power : { ...PO.power, l: .04, aN: [-.9, -.3], aF: [-.5, -.2], lN: [-.3, -.6], lF: [.05, -.35] }; f.vy = 0; if (t > 150 && f.y > -8) f.y = 0;
      d.on = t > 28 && t < 128; if (d.on) { if (t % 7 === 0) sfx('laser'); shake(4); if (t % 11 === 0 && (foe.x - f.x) * f.dir > 0) hitS(f, foe, 2.6, { kb: 4 }); if (t === 126) hitS(f, foe, 4, { launch: 12, kb: 9 }); }
    },
    draw(c, f, foe, t, d) {
      if (t < 0 && t > -58 && t < -22) { const k = (t + 58) / 36; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 1, r = (1 - k) * 330 + 20, x = f.x + Math.cos(a) * r, y = GY - 190 + Math.sin(a) * r * .8; c.save(); c.translate(x, y); c.rotate(a + k * 5); fs(c, P2('M-20,-16 L16,-22 L24,8 L-8,22Z'), i % 2 ? '#d0252b' : '#e6ab36', 4); c.restore(); } }
      if (t >= 0 && f.y < -5) for (const s of [-24, 26]) { const g = c.createLinearGradient(0, GY + f.y, 0, GY + f.y + 74); g.addColorStop(0, '#dffcff'); g.addColorStop(1, 'rgba(90,190,255,0)'); c.fillStyle = g; const x = f.x + s * f.dir; c.beginPath(); c.moveTo(x - 13, GY + f.y + 8); c.lineTo(x + 13, GY + f.y + 8); c.lineTo(x + rnd(-6, 6), GY + f.y + 62 + rnd(0, 22)); c.fill(); }
      if (d.on) { const [x, y] = muzzle(f, 14, -212); const e = (foe.x - f.x) * f.dir > 0 && foe.y > -200 ? foe.x : f.x + f.dir * 1100; beam(c, x, y, e, GY + foe.y - 200, 24, '#4fd4ff', '#fff', t); c.fillStyle = '#fff'; c.beginPath(); c.arc(e, GY + foe.y - 200, 26 + RNG() * 16, 0, TAU); c.fill(); }
    } },
  josh: { dur: 170,
    tick(f, foe, t, d) {
      f.ptgt = t < 0 || t > 94 ? { ...PO.power, l: .02, aN: [1.1, 1.3] } : { ...PO.cast, aN: [1.2 + Math.sin(t * .4) * .13, 1.7] }; if (t === -52) sfx('whoosh'); if (t === 0) sfx('jump'); if (t < 0) return;
      d.dr ||= [];
      if (t < 92) { if (t % 9 === 0) sfx('oil'); const h = world(f, joints(f).hN); const far = Math.abs(foe.x - f.x), out = Math.min((h[0] - f.x) * f.dir + 165, Math.max(70, far - 10)); for (let i = 0; i < 3; i++) d.dr.push({ x: f.x + f.dir * out, y: h[1] - 20, vx: f.dir * rnd(.75, 1.15) * Math.max(5, (far - 90) / 26), vy: rnd(-10, -6.5), r: rnd(6, 13) }); }
      for (const p of d.dr) { p.x += p.vx; p.y += p.vy; p.vy += .5; if (p.y > GY + 14) { p.dead = 1; } if (near(f, foe, p.x, 46) && p.y > GY + foe.y - 300 && !p.dead) { p.dead = 1; d.got = (d.got || 0) + 1; if (RNG() < .3) spark(p.x, p.y, '#c9cf3c', 3, 5); } } d.dr = d.dr.filter(p => !p.dead);
      if (t > 18 && t < 92 && t % 16 === 0) hitS(f, foe, 2.8, { kb: 1 });
      if (t === 60) G.puddle = { x: foe.x, n: 420, w: 0 }; if (G.puddle) G.puddle.x = lerp(G.puddle.x, clamp(foe.x, 60, 1220), .02);
      if (t === 104 && foe.st !== 'block') { set(foe, 'slipfall'); foe.vx = f.dir * 4; sfx('jump'); word(foe.x, GY - 330, 'SLIP!', '#e6ee5a', 60); } if (t === 131) { hitS(f, foe, 10.5, { launch: 8, kb: 6 }); foe.slip = 260; }
    },
    draw(c, f, foe, t, d) {
      // he shows the bottle, tips it over to spray, then holds it up again
      const h = world(f, joints(f).hN), k = t < 94 ? clamp((t + 9) / 10, 0, 1) : 1 - clamp((t - 94) / 12, 0, 1), p = clamp((t + 58) / 12, 0, 1), z = lerp(1.35, 1.1, k) * p * (1.6 - .6 * p), r = lerp(-.05, 1.45, k) * f.dir;
      c.save(); c.translate(h[0] + 36 * (1 - k) * f.dir, h[1] + 24 * (1 - k)); c.rotate(r); c.scale(z, z); oilBottle(c, f.dir, { open: t >= 0, skin: LOOK.josh.skin }); if (t > -38 && t < -14) { const q = Math.sin((t + 38) / 24 * Math.PI); c.translate(17 * f.dir, -88); c.rotate(t * .08); c.scale(q * 1.5, q * 1.5); c.fillStyle = '#fff'; c.fill(P2('M0,-20 L3.500,-3.500 L20,0 L3.500,3.500 L0,20 L-3.500,3.500 L-20,0 L-3.500,-3.500Z')); } c.restore();
      if (t >= 0 && t < 40) { c.save(); c.translate(h[0] + f.dir * (170 + t * 6), h[1] - 20 - t * 10 + t * t * .42); c.rotate(t * .3 * f.dir); fs(c, P2('M-15,-10 h30 v20 h-30Z'), '#1b1a1d', 3.5); c.restore(); } // the cap flies off
      for (const p of d.dr || []) { c.fillStyle = '#c3ca35'; c.beginPath(); c.ellipse(p.x, p.y, p.r * 1.5, p.r, Math.atan2(p.vy, p.vx), 0, TAU); c.fill(); c.fillStyle = '#f5f8b0'; c.beginPath(); c.arc(p.x - 2, p.y - 3, p.r * .35, 0, TAU); c.fill(); }
    } },
  raed: { dur: 165,
    tick(f, foe, t, d) {
      f.ptgt = t < 0 ? PO.drink : null; if (t < 0) { if (t % 14 === 0) G.parts.push({ kind: 'steam', x: f.x + f.dir * 20, y: GY - 330, vx: 0, vy: -2, r: 14, col: '#fff', t: 0, n: 36, g: 0 }); return; }
      d.c ||= []; const s = t % 34; f.ptgt = t > 126 ? PO.win : s < 10 ? { ...PO.power, aN: [-2.4, -2.7] } : { ...PO.cast, l: .35, aN: [1.6, 1.7] }; f.pk = .45;
      if (s === 10 && t < 125) { const [x, y] = muzzle(f, 70, -240), n = 22; d.c.push({ x, y, vx: (foe.x - x) / n, vy: -8, g: (2 * (8 * n - 20)) / (n * n), a: 0 }); sfx('whoosh'); }
      for (const p of d.c) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.a += .35 * f.dir; if (near(f, foe, p.x, 44) && p.y > GY + foe.y - 330 || p.y > GY) { p.dead = 1; spark(p.x, p.y, '#6b3b1b', 26, 12); for (let i = 0; i < 6; i++) G.parts.push({ kind: 'steam', x: p.x + rnd(-30, 30), y: p.y, vx: 0, vy: -2, r: 16, col: '#fff', t: 0, n: 40, g: 0 }); sfx('splash'); d.n = (d.n || 0) + 1; if (near(f, foe, p.x, 110)) hitS(f, foe, 4.9, { kb: 4, launch: d.n > 3 ? 11 : 0 }); foe.stainT = 200; } } d.c = d.c.filter(p => !p.dead);
      if (t === 140) { f.fast = 250; word(f.x, GY - 420, 'CAFFEINE x2', '#ffd27a', 44, 70); sfx('ready'); }
    },
    draw(c, f, foe, t, d) { const h = world(f, joints(f).hN); if (t < 0 || (t % 34 < 10 && t < 125)) cup(c, h[0], h[1] - 8, t < 0 ? -.7 * f.dir : 0, 1.15); for (const p of d.c || []) { cup(c, p.x, p.y, p.a, 1.5); c.fillStyle = '#6b3b1b'; for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(p.x - p.vx * i * .8, p.y - p.vy * i * .5 + 4, 10 - i * 1.7, 0, TAU); c.fill(); } } } },
  khaled: { dur: 150,
    tick(f, foe, t, d) {
      f.ptgt = t < 0 ? { ...PO.power, h: -.1 } : { ...PO.cast, l: .42, h: .35, aN: [-.6, -.2], aF: [-.4, -.1] };
      if (t === -14) { G.flash = 1; foe.blind = 260; } if (t < 0) return; d.on = t > 12 && t < 118;
      if (d.on) { if (t % 6 === 0) sfx('laser'); shake(4); if (t % 11 === 0) hitS(f, foe, 2.25, { kb: 3 }); if (t === 116) hitS(f, foe, 4, { launch: 11, kb: 9 }); }
    },
    draw(c, f, foe, t, d) {
      const h = world(f, joints(f).head), hx = h[0] + f.dir * 20, hy = h[1] - 52, k = t < 0 ? (t + INTRO) / INTRO : 1; const g = c.createRadialGradient(hx, hy, 4, hx, hy, 40 + 130 * k); g.addColorStop(0, 'rgba(255,255,240,.98)'); g.addColorStop(.25, 'rgba(255,240,150,.65)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(hx - 180, hy - 180, 360, 360);
      c.save(); c.translate(hx, hy); c.rotate(G.tick * .02); c.fillStyle = 'rgba(255,248,200,.85)'; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(-5, 0); c.lineTo(0, -(60 + 90 * k * (i % 2 ? 1 : .6))); c.lineTo(5, 0); c.fill(); } c.restore();
      if (d.on) { const y = GY + foe.y - 215 + Math.sin(t * .13) * 60; beam(c, hx, hy, foe.x, y, 19, '#ff3b1f', '#fff6b0', t); c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(foe.x, y, 20 + RNG() * 16, 0, TAU); c.fill(); }
    } },
  omar: { dur: 120,
    tick(f, foe, t, d) {
      f.hide = 'N'; d.s ??= .5; if (t < 0) { d.s = lerp(d.s, 5.2, .06); d.a = lerp(d.a ?? 0, -1.1, .08); f.ptgt = { ...PO.power, l: -.25 }; if (t % 16 === 0) shake(5); return; }
      facing(f, foe); if (t < 24) { const gap = Math.abs(foe.x - f.x) - 230; if (gap > 0) f.x += f.dir * gap * .16; d.a = lerp(d.a, -1.9, .12); f.ptgt = { ...PO.power, l: -.35 }; }
      else if (t < 34) { d.a += .36; f.ptgt = { ...PO.cast, l: .5 }; f.pk = .5; if (t === 29) { sfx('slap'); G.flash = .6; hitS(f, foe, 24, { launch: 14, kb: 17, stop: 16 }); shake(28); word(foe.x, GY - 380, 'TARAKH!', '#fff', 92, 60); d.hit = 1; } }
      else if (t > 60) d.s = lerp(d.s, .8, .1);
    },
    draw(c, f, foe, t, d) { const L = LOOK.omar, s = world(f, joints(f).sN), a = (d.a ?? 0) * f.dir, r = 95 + (d.s || 1) * 26, hx = s[0] + Math.sin(a) * r, hy = s[1] - Math.cos(a) * r; seg(c, s, [hx, hy], 26 + (d.s || 1) * 3, L.skin); seg(c, s, [lerp(s[0], hx, .22), lerp(s[1], hy, .22)], 40, L.c1); c.save(); c.translate(hx, hy); c.rotate(a); c.scale(f.dir * d.s, d.s); c.translate(0, -10); openHand(c, L.skin, L.shade); c.restore(); if (t > 24 && t < 36) { c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 16; c.beginPath(); c.arc(s[0], s[1], r + 70, f.dir > 0 ? -2.6 : -Math.PI + 2.6, f.dir > 0 ? -.3 : -Math.PI + .3, f.dir < 0); c.stroke(); } } },
  anas: { dur: 175,
    tick(f, foe, t, d) {
      f.ptgt = t < 0 ? PO.kneel : { ...PO.power, aN: [1.9, 2.6], aF: [2.1, 2.7] }; if (t < 0) { if (t % 13 === 0) sfx('btn'); d.g = 0; return; } d.g = lerp(d.g, t < 150 ? 1 : 0, .1); facing(f, foe);
      if (t > 20 && t < 108) { if (t % 14 === 0) { sfx('whip'); d.w = ((d.w ?? -1) + 1) % 4; d.wt = 8; hitS(f, foe, 2.2, { kb: 1 }); } } if (d.wt) d.wt--;
      if (t >= 108 && t < 136 && foe.st !== 'block') { if (t === 108) { set(foe, 'puppet'); foe.ptgt = PO.fly; foe.mood = 'hurt'; } foe.vy = 0; foe.y = lerp(foe.y, -270, .15); foe.vx = 0; d.hold = 1; }
      if (t === 136) { d.hold = 0; if (foe.st === 'puppet') { set(foe, 'fly'); foe.vy = 26; } hitS(f, foe, 9, { launch: foe.y < -20 ? -24 : 8, kb: 5, raw: d.hold }); }
    },
    draw(c, f, foe, t, d) { if (t < 0) { const x = f.x + f.dir * 70, k = (t + INTRO) / INTRO; c.strokeStyle = '#e8447a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, l = 40 + k * 60 + i * 6; c.moveTo(x - f.dir * 20, GY - 6); c.bezierCurveTo(x + s * l * .6, GY - l * 1.6, x + s * l * 1.2, GY - l * .5, x + s * 12 * (i % 2 + 1), GY - 6); } c.stroke(); return; }
      const j = joints(f), g = d.g || 0; for (let i = 0; i < 4; i++) { const o = world(f, i < 2 ? j.fF : j.fN), hit = d.hold || (d.w === i && d.wt), up = [f.x + f.dir * (60 + i * 46) * g, GY - (330 - i * 44) * g + Math.sin(G.tick * .12 + i) * 24], e = hit ? [foe.x, GY + foe.y - 120 - i * 32] : [lerp(o[0], up[0] + f.dir * 70, g), lerp(o[1], up[1], g)], m = [lerp(o[0], up[0], .9), lerp(o[1], up[1] - 60, .9)]; for (const [w, q] of [[19, INK], [12, i % 2 ? '#fff' : '#e8447a']]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...o); c.bezierCurveTo(o[0] - f.dir * 70, lerp(o[1], m[1], .6), m[0], m[1], e[0], e[1]); c.stroke(); } c.save(); c.translate(...e); c.fillStyle = '#e9e4f2'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(-10, -10, 20, 20, 6); c.fill(); c.stroke(); c.restore(); } } },
  wael: { dur: 330,
    tick(f, foe, t, d) {
      f.ptgt = { ...PO.pad, h: .15 + Math.sin(t * .3) * .05 }; f.mood = t > 0 ? 'win' : 'norm'; if (t < 0) return;
      if (t === 0) { d.dmg = 0; d.act = ''; d.at = 0; d.idle = 0; set(foe, 'puppet'); foe.y = 0; foe.ptgt = PO.dizzy; foe.mood = 'hurt'; sfx('btn'); $('hint').textContent = f !== me() ? 'Wael has the controller. You are the puppet.' : 'You control ' + LOOK[foe.id].name + ' now. Try Punch, Kick and Jump.'; }
      if (d.over) { if (t - d.over > 40) G.sup.t = SUP.wael.dur; return; }
      const I = f.cpu ? {} : f.in, auto = f.cpu || d.idle > 55; let mx = (I.r ? 1 : 0) - (I.l ? 1 : 0); d.idle++; if (I.p || I.k || I.u || mx) d.idle = 0;
      if (!d.act) {
        foe.y = 0; foe.vx = mx * 6; foe.ptgt = mx ? { ...PO.dizzy, lN: [Math.sin(t * .4) * .7, Math.sin(t * .4) * .7 - .3], lF: [-Math.sin(t * .4) * .7, -Math.sin(t * .4) * .7 - .3], aN: [2.9, 3.1], aF: [2.8, 3] } : { ...PO.dizzy, aN: [.9, 2.8], aF: [1, 2.7] };
        const a = I.p ? 'p' : I.k ? 'k' : I.u ? 'u' : auto && t % 18 === 0 ? 'pku'[RNG() * 3 | 0] : ''; if (a) { d.act = a; d.at = 0; d.btn = a; d.bt = 34; sfx('btn'); }
      } else {
        d.at++; foe.vx *= .8; const q = d.at;
        if (d.act === 'p') { foe.ptgt = q < 8 ? { ...PO.idle, aN: [1.7, 1.4] } : PO.self; if (q === 11) d.dmg += self(f, foe, 5, 'OW'); if (q > 24) d.act = ''; }
        if (d.act === 'k') { foe.ptgt = q < 26 ? PO.slip : PO.crouch; if (q === 12) d.dmg += self(f, foe, 5.5, 'BONK'); if (q > 34) d.act = ''; }
        if (d.act === 'u') { foe.vy = 0; foe.y = -Math.sin(Math.min(1, q / 30) * Math.PI) * 250; foe.ptgt = q < 16 ? PO.jump : { ...PO.down, r: 1.45 }; if (q === 30) { foe.y = 0; d.dmg += self(f, foe, 7, 'SPLAT'); } if (q > 46) d.act = ''; }
      }
      if (d.bt) d.bt--;
      if (!d.act && (d.dmg >= 19 || t > 270)) { d.over = t; foe.y = 0; foe.ptgt = null; word(foe.x, GY - 390, 'DISCONNECTED', '#c9b8ff', 48, 60); hitS(f, foe, 7, { launch: 12, kb: 8, raw: 1 }); $('hint').textContent = ''; }
    },
    draw(c, f, foe, t, d) {
      const j = joints(f), h = world(f, j.hN), h2 = world(f, j.hF), x = (h[0] + h2[0]) / 2, y = (h[1] + h2[1]) / 2; c.save(); c.translate(x, y - 6); padShape(c, 1.05); c.restore(); if (t < 0 || d.over) return;
      const hx = foe.x, hy = GY + foe.y - 385; c.strokeStyle = '#b9a4ff'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = ((G.tick * .025 + i / 3) % 1); c.globalAlpha = 1 - k * .7; const px = lerp(x, hx, k), py = lerp(y, hy, k) - Math.sin(k * Math.PI) * 90; c.beginPath(); c.arc(px, py, 16, f.dir > 0 ? -.9 : Math.PI - .9, f.dir > 0 ? .9 : Math.PI + .9); c.stroke(); } c.globalAlpha = 1;
      c.save(); c.translate(hx, hy - 30); fs(c, P2('M-42,-14 h84 v28 h-84Z'), '#7b5cf0', 4); c.fillStyle = '#fff'; c.font = '800 22px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PLAYER 2', 0, 1); fs(c, P2('M-12,16 h24 l-12,16Z'), '#7b5cf0', 3); c.restore();
      if (d.bt) { const q = { p: ['#e8323c', 'PUNCH'], k: ['#3b7bff', 'KICK'], u: ['#ffd23a', 'JUMP'] }[d.btn], s = 1 + d.bt / 34 * .5; c.save(); c.translate(x, y - 140); c.scale(s, s); c.fillStyle = q[0]; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-44, -20, 88, 40, 20); c.fill(); c.stroke(); c.fillStyle = d.btn === 'u' ? INK : '#fff'; c.font = '800 24px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q[1], 0, 1); c.restore(); }
    } },
  baraa: { dur: 190,
    tick(f, foe, t, d) {
      if (t < 0) { f.ptgt = t < -26 ? { ...PO.win } : { ...PO.power, aN: [2.2, 2.9] }; if (t === -34) { f.v = 'ghutra'; G.flash = .5; for (let i = 0; i < 16; i++) G.parts.push({ kind: 'steam', x: f.x + rnd(-60, 60), y: GY - rnd(0, 330), vx: rnd(-3, 3), vy: rnd(-2, 1), r: rnd(16, 30), col: '#fff', t: 0, n: 34, g: 0 }); } return; }
      const L = 58, n = t / L | 0, q = t % L; f.pk = .4; f.ptgt = q < 10 ? { ...PO.power, l: -.3, aN: [-2.2, -2.7] } : q < 48 ? { ...PO.cast, l: .25 } : PO.power;
      if (n > 2) { d.ph = 0; return; }
      if (q === 10) { const [x, y] = muzzle(f, 60, -230); d.ph = { x0: x, y0: y, h: 0 }; sfx('ring'); } if (q < 10) d.ph = 0;
      if (d.ph && q >= 10) { const u = (q - 10) / 42, w = u < .5 ? u * 2 : 2 - u * 2, e = Math.sin(w * Math.PI / 2); d.ph.x = lerp(d.ph.x0, foe.x + f.dir * 60, e); d.ph.y = lerp(d.ph.y0, GY + foe.y - 215, e) + (u < .5 ? -50 : 40) * Math.sin(w * Math.PI); d.ph.a = q * .55 * f.dir; if (q === 27 || q === 37) { hitS(f, foe, q === 27 ? 4.9 : 4.1, { kb: 1, launch: n === 2 && q === 37 ? 12 : 0 }); word(foe.x + rnd(-60, 60), GY - 390, 'TRIN TRIN', '#ffb066', 40, 34); sfx('ring'); } if (u > 1) d.ph = 0; }
    },
    draw(c, f, foe, t, d) { if (d.ph && d.ph.x) { for (let i = 3; i >= 0; i--) { c.save(); c.globalAlpha = i ? .16 : 1; c.translate(d.ph.x - i * f.dir * 20, d.ph.y); c.rotate((d.ph.a || 0) - i * .5); phoneShape(c, 1.15); c.restore(); } } else if (t > -26 && t < 175) { const h = world(f, joints(f).hN); c.save(); c.translate(h[0], h[1] - 26); c.rotate(.15); phoneShape(c, .72); c.restore(); } } }
};
// three strikes from alternating sides, then he appears face to face for the last one
SUP.ribal = { dur: 178,
  tick(f, foe, t, d) {
    if (t < 0) { if (t === -70) sfx('spook'); f.ptgt = t < -34 ? { ...PO.power, h: .25 } : { ...PO.idle, h: Math.sin(t * .15) * .16, aN: [2.0, 2.6] }; if (t === -34) { f.v = 'slasher'; G.flash = .5; puff(f.x, 20); sfx('poof'); } return; }
    if (t % 5 === 0) G.parts.push({ kind: 'steam', x: rnd(Math.min(f.x, foe.x) - 160, Math.max(f.x, foe.x) + 160), y: GY + 8, vx: rnd(-1, 1), vy: -.4, r: rnd(20, 38), col: '#7a68a8', t: 0, n: 50, g: 0 });
    const last = t >= 114, q = last ? t - 114 : t % 38, at = last ? 36 : 24; f.pk = .5; if (d.sl) d.sl.t++;
    if (q === 2 && t < 160) { f.gone = 1; puff(f.x); sfx('poof'); }
    if (q === 12) { d.side = last ? foe.dir : d.side ? -d.side : f.x < foe.x ? 1 : -1; let x = foe.x + d.side * 128; if (x < -50 || x > 1330) { d.side *= -1; x = foe.x + d.side * 128; } f.x = x; f.vx = 0; f.gone = 0; facing(f, foe); puff(f.x, 9); if (last) { word(foe.x, GY - 400, 'BOO!', '#ffd257', 84, 44); sfx('spook'); if (foe.st !== 'block' && foe.y === 0) { set(foe, 'hurt'); foe.stun = 40; foe.mood = 'hurt'; } } }
    f.ptgt = q < at ? { ...PO.power, l: -.22, aN: [2.05, 2.6] } : q < at + 9 ? { ...PO.cast, l: .5, aN: [1.05, .75], aF: [-.4, .3] } : { ...PO.cast, l: .2, aN: [.9, 1.2] };
    if (q === at) { sfx('slash'); d.sl = { x: foe.x, y: GY + foe.y - 200, a: f.dir * (last ? .95 : .6 - (t / 38 | 0) * .55), s: last ? 1.7 : 1.15, t: 0 }; hitS(f, foe, last ? 9.2 : 5.6, last ? { launch: 12, kb: 9, stop: 9 } : { kb: 1.5, stop: 4 }); if (last) { shake(16); G.flash = .4; } }
  },
  draw(c, f, foe, t, d) {
    if (f.gone) { const k = .5 + Math.sin(G.tick * .5) * .2; c.save(); c.translate(f.x, GY - 250); c.globalAlpha = k; c.fillStyle = '#ffd257'; c.fill(P2('M-28,-10 C-22,4 -10,6 -4,0 C-13,0 -22,-4 -28,-10Z M28,-10 C22,4 10,6 4,0 C13,0 22,-4 28,-10Z')); c.restore(); }
    else if (f.v === 'slasher') { const j = joints(f), e = world(f, j.eN), h = world(f, j.hN); c.save(); c.translate(h[0], h[1]); c.rotate(Math.atan2(h[1] - e[1], h[0] - e[0]) + f.dir * .45); c.scale(1, f.dir); knifeShape(c, 1.1); c.restore(); }
    if (d.sl && d.sl.t < 13) { const k = 1 - d.sl.t / 13; c.save(); c.translate(d.sl.x, d.sl.y); c.rotate(d.sl.a); c.scale(d.sl.s * (1.25 - k * .25), d.sl.s * k); for (const [z, col] of [[1, '#a02238'], [.62, '#fff']]) { c.fillStyle = col; c.fill(P2(`M${-170 * z},0 Q0,${-54 * z} ${170 * z},0 Q0,${20 * z} ${-170 * z},0Z`)); } c.restore(); }
  } };
const runPose = (a, l = .3) => { const s = Math.sin(a), q = Math.cos(a); return { l, h: 0, r: 0, aN: [-s * 1.1, 1.5 - s * 1.1], aF: [s * 1.1, 1.5 + s * 1.1], lN: [s * .95, s * .95 - .2 - Math.max(0, q) * 1.4], lF: [-s * .95, -s * .95 - .2 - Math.max(0, -q) * 1.4] }; };
// loose, flailing giant sprint: arms thrown about, head rolling, huge strides
const giantPose = a => { const s = Math.sin(a), q = Math.cos(a); return { l: .24 + Math.sin(a * 2) * .12, h: -.25 + s * .3, r: 0, aN: [-1.25 + s * .95, -1.5 + s * 1.4], aF: [2 - s * 1.1, 2.7 - s * .9], lN: [s * 1.15, s * 1.15 - .1 - Math.max(0, q) * 1.5], lF: [-s * 1.15, -s * 1.15 - .1 - Math.max(0, -q) * 1.5] }; };
function ballShape(c, r, a) { c.save(); c.rotate(a); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; for (let k = 0; k < 6; k++) { const R = k ? r * .24 : r * .34, b = k / 5 * TAU, x = k ? Math.cos(b) * r * .74 : 0, y = k ? Math.sin(b) * r * .74 : 0; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(x + Math.cos(b + i / 5 * TAU) * R, y + Math.sin(b + i / 5 * TAU) * R); c.fill(); } c.restore(); }
function boardShape(c, k) { // tactics board, k = how much of the plan is drawn
  fs(c, P2('M-134,-84 h268 v168 h-268Z'), '#8a5a34', 5); fs(c, P2('M-122,-72 h244 v144 h-244Z'), '#1f5f43', 3); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.stroke(P2('M0,-70 V70 M-120,-34 h34 v68 h-34 M120,-34 h-34 v68 h34')); c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke();
  c.lineWidth = 5; c.strokeStyle = '#fff'; for (const [x, y] of [[-96, -52], [-62, 0], [-96, 50], [-30, -46], [-30, 46]]) { c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fillStyle = '#d3202e'; c.fill(); c.lineWidth = 2.5; c.stroke(); }
  c.lineWidth = 5; c.stroke(P2('M66,-8 l16,16 m0,-16 l-16,16')); c.strokeStyle = '#ffe14d'; c.setLineDash([150 * k, 400]); c.stroke(P2('M-18,-46 C20,-60 50,-40 62,-14')); c.stroke(P2('M-50,0 L56,0')); c.stroke(P2('M-18,46 C20,60 50,42 62,14')); c.setLineDash([]);
}
SUP.chihab = { dur: 172,
  pre() { for (const i of [0, 1, 2]) headSprite('p' + i, 'yell', ''); },
  tick(f, foe, t, d) {
    if (t < 0) { f.ptgt = t < -36 ? PO.power : { ...PO.idle, h: -.1, aN: [-1.5 + Math.sin(t * .3) * .15, -1.8], aF: [.5, 2] }; if (t === -36) { f.v = 'coat'; G.flash = .5; puff(f.x, 16, '#fff'); sfx('poof'); } return; }
    if (t === 0) { facing(f, foe); d.dir = f.dir; d.p = []; } if (t === 20) sfx('whistle'); f.pk = .3; f.ptgt = t < 22 ? { ...PO.idle, aN: [-1.5 + Math.sin(t * .3) * .15, -1.8], aF: [1.5, 1.6] } : t < 128 ? { ...PO.cast, aN: [1.6 + Math.sin(t * .35) * .3, 1.7], aF: [.4, 1.9] } : PO.win;
    if (t >= 22 && t < 90 && (t - 22) % 13 === 0) { const x = G.cam.x - d.dir * (G.cam.w / 2 + 130); d.p.push({ i: (t - 22) / 13, x, y: 0, a: t, v: d.dir * Math.max(15, Math.abs(foe.x - x) / 30) }); }
    if (d.flat) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; }
    for (const p of d.p) {
      p.x += p.v; p.a += .48; const gap = (p.x - foe.x) * d.dir; p.y = d.flat && Math.abs(gap) < 130 ? -Math.cos(gap / 130 * Math.PI / 2) * 52 : p.y * .6;
      if (p.done || gap < -46) continue; p.done = 1;
      if (p.i === 5) { d.flat = 0; if (foe.st === 'puppet') { set(foe, 'hurt'); foe.stun = 20; } hitS(f, foe, 7.8, { launch: 13, kb: 10, stop: 8 }); word(foe.x, GY - 390, 'GOAL!', '#fff', 84, 54); shake(16); d.b = { x: foe.x, y: GY - 150, vx: -d.dir * 5, vy: -13 }; }
      else { const r = hitS(f, foe, 2.7, { kb: .1, keep: d.flat }); shake(6); if (r === 2 && !d.flat) { d.flat = 1; set(foe, 'puppet'); foe.ptgt = PO.down; } }
    }
    d.p = d.p.filter(p => !p.done || Math.abs(p.x - G.cam.x) < G.cam.w / 2 + 180); if (d.b) { d.b.x += d.b.vx; d.b.y += d.b.vy; d.b.vy += .7; if (d.b.y > GY - 12) { d.b.y = GY - 12; d.b.vy *= -.6; } }
  },
  draw(c, f, foe, t, d) {
    if (t > -34 && t < 44) { const k = Math.min(1, (t + 34) / 10, (44 - t) / 10), x = clamp(f.x - f.dir * 215, G.cam.x - G.cam.w / 2 + 145, G.cam.x + G.cam.w / 2 - 145); c.save(); c.translate(x, GY); c.scale(k, k); seg(c, [-60, -150], [-92, 0], 10, '#8a5a34'); seg(c, [60, -150], [92, 0], 10, '#8a5a34'); c.translate(0, -238); boardShape(c, clamp((t + 20) / 38, 0, 1)); c.restore(); }
    for (const p of d.p || []) { drawFighter(c, { id: 'p' + p.i % 3, x: p.x, y: p.y, dir: d.dir, pose: runPose(p.a), mood: 'yell', v: '', sc: .93 }, t); if (p.i === 5 && !p.done) { c.save(); c.translate(p.x + d.dir * 62, GY - 16 - Math.abs(Math.sin(p.a)) * 14); ballShape(c, 23, p.a * d.dir); c.restore(); } }
    if (d.b) { c.save(); c.translate(d.b.x, d.b.y); ballShape(c, 23, t * .3); c.restore(); }
  } };
SUP.shado = { dur: 240,
  tick(f, foe, t, d) {
    d.a ??= 0; f.bw = Math.sin(G.tick * .55) * (d.j = (d.j ?? .02) * .93 + .0015);
    if (t < 0) { const n = (t + INTRO) / 15 | 0; if (t % 15 === 0) { sfx('boing'); shake(5); d.j = .1; } f.bel = lerp(f.bel || 0, Math.min(5, n + 1) * 25, .16); f.ptgt = { ...PO.power, l: -.2, aN: [.35 + Math.sin(t * .4) * .25, 1.55], aF: [.9 - Math.sin(t * .4) * .2, 1.75] }; return; }
    if (t === 0) { facing(f, foe); d.dir = f.dir; d.run = Math.min(640, G.maxDist - 30); } f.pk = .55;
    if (!d.c) { f.bel = lerp(f.bel, 125, .1); f.sc = lerp(f.sc, 1.16, .06); }
    if (t < 30) { // make room: he backs up, and the belly pushes you away if there is a wall behind him
      const x = clamp(foe.x - d.dir * d.run, -20, 1300); f.x = lerp(f.x, x, .13); if (foe.st !== 'block' || Math.abs(foe.x - f.x) < 260) foe.x = lerp(foe.x, clamp(x + d.dir * d.run, -20, 1300), .12); d.a -= .4; f.ptgt = runPose(d.a, -.15); f.mood = 'yell';
    } else if (!d.c) {
      const o = d.a / Math.PI | 0; d.a += .36; f.x += d.dir * Math.min(12.5, 4 + (t - 30) * .35); f.ptgt = giantPose(d.a); f.mood = d.a % 6 < 3 ? 'yell' : 'win';
      if ((d.a / Math.PI | 0) !== o) { sfx('stomp'); shake(9); d.j = .07; for (let i = 0; i < 5; i++) G.parts.push({ kind: 'steam', x: f.x - d.dir * rnd(0, 60), y: GY + 6, vx: -d.dir * rnd(1, 4), vy: rnd(-2, 0), r: rnd(12, 22), col: '#e8d6c6', t: 0, n: 26, g: 0 }); }
      if ((foe.x - f.x) * d.dir < 168) { d.c = t; d.j = .2; sfx('boing'); shake(20); hitS(f, foe, 13.5, { launch: 16, kb: 3.5, stop: 10 }); word(foe.x, GY - 390, 'BOING!', '#ffe14d', 84, 46); }
    } else if (!d.k) {
      f.x = lerp(f.x, foe.x - d.dir * 70, .09); d.a += .3; f.ptgt = { ...PO.power, l: -.32, aN: [-1.4, -1.2], aF: [2.4, 2.8] };
      if (foe.vy > 3 && foe.y > -250 || t - d.c > 44) { d.k = t; d.j = .24; sfx('boing'); shake(26); G.flash = .35; hitS(f, foe, 10.5, { launch: 13, kb: 17, stop: 12 }); word(foe.x, GY - 400, 'NFO5O!', '#fff', 92, 56); }
    } else { f.ptgt = PO.win; f.mood = 'win'; if (t - d.k > 12) { f.bel = lerp(f.bel, 0, .1); f.sc = lerp(f.sc, 1, .1); } if (t - d.k > 48) G.sup.t = SUP.shado.dur; }
  },
  draw() {} };

SUP.jihad = { dur: 168,
  tick(f, foe, t, d) {
    f.mood = 'norm'; f.pk = .3; const cover = { l: -.12 + Math.sin(t * .5) * .06, h: .12, r: 0, aN: [-2.7, -3.55], aF: [2.7, 3.55], lN: [-.3, -.75], lF: [.35, -.2] };
    if (t < 0) { f.ptgt = t < -30 ? PO.power : { ...PO.power, l: -.24, h: -.2, aN: [-.9, .2], aF: [1.9, 2.7] }; if (t === -44) { sfx('ting'); d.gl = 26; } if (d.gl) d.gl--; return; }
    d.w ||= []; if (!d.hit) facing(f, foe); const m = d.m = world(f, joints(f).head); m[0] += f.dir * 26; m[1] += 38;
    const s = t < 34 ? t : t < 68 ? t - 34 : 99; // two quick whistles, then a long one
    f.ptgt = t > 134 ? PO.win : s < 8 || t >= 68 && t < 80 ? { ...PO.power, l: -.22, aN: [-.8, .3], aF: [1.9, 2.7] } : { ...PO.cast, l: .26, h: .08, aN: [-.5, .4], aF: [2.05, 2.75] };
    if (s === 8) { sfx(t < 34 ? 'fwee1' : 'fwee2'); word(f.x + f.dir * 50, GY - 440, t < 34 ? 'FWEEE!' : 'FWEE-FWEE!', '#a8f1ff', 50, 40); d.w.push({ x: m[0], y: m[1], x0: m[0], v: f.dir * Math.max(15, Math.abs(foe.x - m[0]) / 20), big: 0 }); }
    if (t === 80) { sfx('fwee3'); word(f.x + f.dir * 60, GY - 440, 'FWEEEEEEE!', '#a8f1ff', 74, 62); }
    if (t >= 80 && t < 124) { shake(6); if (t % 5 === 0) d.w.push({ x: m[0], y: m[1], x0: m[0], v: f.dir * Math.max(20, Math.abs(foe.x - m[0]) / 14), big: 1 }); }
    if (d.hit && t < 128) { foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; foe.vx = t > 90 ? f.dir * 1.6 : 0; foe.ptgt = cover; foe.mood = 'hurt'; }
    for (const w of d.w) { w.x += w.v; w.y += (GY + foe.y - 205 - w.y) * .06; if (!w.done && (w.x - foe.x) * f.dir > -20) { w.done = 1; const r = hitS(f, foe, w.big ? .95 : 5.2, { kb: w.big ? 1.5 : 3, keep: d.hit, stop: w.big ? 0 : 4 }); if (r === 2 && !d.hit) { d.hit = 1; set(foe, 'puppet'); foe.ptgt = cover; } } }
    d.w = d.w.filter(w => (w.x - foe.x) * f.dir < (w.big ? 40 : 260));
    if (t === 128) { if (foe.st === 'puppet') { set(foe, 'hurt'); foe.stun = 20; } d.hit = 0; hitS(f, foe, 6, { launch: 12, kb: 13, stop: 8 }); shake(16); }
  },
  draw(c, f, foe, t, d) {
    if (d.gl) { const h = world(f, joints(f).head), k = Math.sin(d.gl / 26 * Math.PI); c.save(); c.translate(h[0] + f.dir * 8, h[1] + 37); c.rotate(d.gl * .06); c.scale(k * 1.7, k * 1.7); fs(c, P2('M0,-26 L5,-5 L26,0 L5,5 L0,26 L-5,5 L-26,0 L-5,-5Z'), '#fff', 2.5); c.restore(); }
    c.lineCap = 'round'; for (const w of d.w || []) { const far = Math.abs(w.x - w.x0), r = (w.big ? 60 : 44) + far * (w.big ? .34 : .24); for (let i = 0; i < (w.big ? 1 : 4); i++) { const x = w.x - f.dir * i * 24, q = r * (1 - i * .16), a = f.dir > 0 ? 0 : Math.PI; if ((x - w.x0) * f.dir < 0) continue; c.globalAlpha = 1 - i * .2; for (const [z, col] of [[15, INK], [9, i % 2 ? '#fff' : '#5fe0f5']]) { c.strokeStyle = col; c.lineWidth = z; c.beginPath(); c.arc(x - f.dir * q, w.y, q, a - .72, a + .72); c.stroke(); } } c.globalAlpha = 1; }
    if (t > 8 && t < 128 && d.m) for (let i = 0; i < 3; i++) { const k = (G.tick * .017 + i / 3) % 1, x = lerp(d.m[0] + f.dir * 40, foe.x, k), y = d.m[1] - 70 - Math.sin(k * 9 + i) * 26 - i * 12; c.save(); c.translate(x, y); c.rotate(Math.sin(k * 8) * .25); c.globalAlpha = Math.min(1, k * 6, (1 - k) * 6); fs(c, P2('M4,-34 L24,-40 L24,-28 L9,-24 L9,6 C9,15 -10,17 -10,7 C-10,-1 0,-3 4,0Z'), '#fff', 3.5); c.restore(); }
  } };
function dashLines(c, px, dir, t) { c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = GY - 40 - i * 46 + Math.sin(t * 1.7 + i * 2) * 12, x = px - dir * (70 + (i * 37 + t * 23) % 70), l = 90 + (i * 53) % 110; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(255,225,77,.85)'; c.lineWidth = 7 - i % 3 * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - dir * l, y); c.stroke(); } }
// a free kick: keffiyeh on, run-up, and a ball that carries you across the ground
SUP.bashar = { dur: 142,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, 'kufiya'); },
  tick(f, foe, t, d) {
    d.dir ??= f.dir; const b = d.b ||= { x: f.x + d.dir * 76, y: GY - 440, vx: 0, vy: 0, a: 0, on: 0 }, K = 40; f.pk = .35; f.mood = 'norm';
    if (b.on && !d.shot || d.out) { b.vy += d.out ? .8 : 1.5; b.x += b.vx; b.y += b.vy; b.a += b.vx * .05; if (b.y > GY - 21) { b.y = GY - 21; if (b.vy > 4) sfx('land'); b.vy *= -.42; b.vx *= .8; } }
    if (t < 0) {
      if (t === -54) { f.v = 'kufiya'; G.flash = .5; puff(f.x, 16, '#fff'); sfx('poof'); } if (t === -48) b.on = 1;
      f.ptgt = t < -54 ? PO.power : t < -28 ? { ...PO.idle, l: -.04, h: -.08, aN: [1.9, 3.1], aF: [2.1, 3.2] } : { ...PO.idle, l: .04, h: .24, aN: [-.75, .8], aF: [.8, -.7], lN: [-.24, -.26], lF: [.3, .06] }; return;
    }
    if (t < K) {
      if (t === 2) sfx('whistle'); f.vx = 0; const D = d.dir; d.a = d.a || 0;
      if (t < 17) { f.x = lerp(f.x, b.x - D * 225, .16); d.a -= .45; f.ptgt = runPose(d.a, -.06); }
      else if (t < 33) { const o = d.a / Math.PI | 0; f.x = lerp(f.x, b.x - D * 66, .19); d.a += .62; f.ptgt = runPose(d.a, .36); f.mood = 'yell'; if ((d.a / Math.PI | 0) !== o) sfx('stomp'); }
      else { f.pk = .6; f.mood = 'yell'; f.x = lerp(f.x, b.x - D * 60, .3); f.ptgt = { l: .2, h: .1, r: 0, aN: [1.3, 2.1], aF: [-.9, -.2], lN: [-1.05, -2.0], lF: [.32, .02] }; }
      if (t > 12 && t % 2 === 0) { const a = rnd(0, TAU); G.parts.push({ x: b.x + Math.cos(a) * 80, y: b.y + Math.sin(a) * 80, vx: -Math.cos(a) * 5, vy: -Math.sin(a) * 5, r: 6, col: '#ffd257', t: 0, n: 15, g: 0 }); }
      return;
    }
    if (t === K) { facing(f, foe); d.dir = f.dir; d.shot = 1; d.x0 = b.x; d.v = Math.max(44, Math.abs(foe.x - b.x) / 6); sfx('gun'); sfx('missile'); G.flash = .55; shake(22); G.stop = 5; f.pose.lN = [.6, .2]; for (let i = 0; i < 9; i++) G.parts.push({ kind: 'steam', x: b.x, y: GY + 4, vx: -d.dir * rnd(1, 7), vy: rnd(-3, 0), r: rnd(12, 24), col: '#e8d6c6', t: 0, n: 28, g: 0 }); }
    const D = d.dir, p = d.hit ? t - d.hit : 0, E = 34;
    f.pk = .6; f.ptgt = t < K + 20 ? { l: -.36, h: .16, r: 0, aN: [-1.1, -.2], aF: [1.9, 2.3], lN: [1.62, 1.6], lF: [-.06, -.14] } : { ...PO.idle, l: -.06, h: -.06, aN: [-.75, .75], aF: [2.15, 2.75 + Math.sin(t * .3) * .1] }; f.mood = t < K + 20 ? 'yell' : 'win';
    if (!d.hit) {
      b.x += D * d.v; b.y = lerp(b.y, GY + foe.y - 188, .4); b.a += D * 1.1; if ((foe.x - b.x) * D > 52) return;
      d.hit = t; b.x = foe.x - D * 50; const r = hitS(f, foe, 9.5, { kb: 8, stop: 13 }); G.flash = .5; shake(26); burst(b.x, b.y, 1, '#ffb52e'); if (r === 2) { d.held = 1; set(foe, 'puppet'); } return;
    }
    if (p < E) { // the ball keeps pushing
      if (d.held) { foe.dir = -D; foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .8; foe.x += D * lerp(13, 3, p / E); foe.mood = 'hurt'; const s = Math.sin(t * .9) * .06; foe.ptgt = { l: .52 + s, h: .35, r: 0, aN: [1.5 + s, 1.65], aF: [1.75 - s, 1.8], lN: [.62, .5], lF: [1.0, .72] }; if (p % 3 === 0) G.parts.push({ kind: 'steam', x: foe.x, y: GY + 6, vx: -D * rnd(1, 4), vy: rnd(-2, 0), r: rnd(9, 17), col: '#e8d6c6', t: 0, n: 22, g: 0 }); }
      b.x = foe.x - D * (d.held ? 44 : 60); b.y = GY + foe.y - 182; b.a += D * 1.3; shake(5); if (p % 6 === 0) { hitS(f, foe, 1.15, { kb: 6, keep: d.held, stop: 0 }); spark(b.x, b.y, '#ffb52e', 6, 10); }
    } else if (p === E) {
      if (d.held) { d.held = 0; set(foe, 'hurt'); foe.stun = 20; } hitS(f, foe, 9, { launch: 13, kb: 17, stop: 11 }); sfx('boom'); G.flash = .5; shake(28); G.parts.push({ kind: 'burst', x: b.x, y: b.y, r: 125, col: '#ff8a1f', t: 0, n: 16, a: 0 }); word(foe.x, GY - 400, 'RAMAYT!', '#ffe14d', 88, 60); d.out = 1; b.vx = -D * 7; b.vy = -13;
    }
  },
  draw(c, f, foe, t, d) {
    const b = d.b, D = d.dir; if (!b || !b.on) return; const hot = d.out ? 0 : d.shot ? 1 : clamp((t - 8) / 32, 0, 1);
    if (hot) { const r = 40 + hot * 70 + Math.sin(G.tick * .9) * 6, g = c.createRadialGradient(b.x, b.y, 8, b.x, b.y, r); g.addColorStop(0, `rgba(255,244,190,${.95 * hot})`); g.addColorStop(.4, `rgba(255,176,46,${.65 * hot})`); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(b.x - r, b.y - r, r * 2, r * 2); }
    if (d.shot && !d.out) { const l = d.hit ? 150 + Math.sin(G.tick * 1.3) * 26 : Math.min(460, Math.abs(b.x - d.x0) + 60), dy = d.hit ? 0 : 34; for (const [w, q, col] of [[44, 1, '#ff4d1a'], [32, .8, '#ffa726'], [18, .58, '#fff3c0']]) { const z = Math.sin(G.tick * 1.7 + w) * 10; c.fillStyle = col; c.fill(P2(`M${b.x + D * 8},${b.y - w} Q${b.x - D * l * q * .5},${b.y - w * .7 + z + dy * .4} ${b.x - D * l * q},${b.y + dy + z} Q${b.x - D * l * q * .5},${b.y + w * .7 + z + dy * .4} ${b.x + D * 8},${b.y + w}Z`)); } dashLines(c, b.x, D, t); }
    c.save(); c.translate(b.x, b.y); if (d.shot && !d.hit) c.scale(1.25, .86); ballShape(c, 24, b.a); c.restore();
    if (t > 66) { const h = world(f, joints(f).hF); for (const s of [-1, 1]) seg(c, [h[0] + s * 4, h[1] - 8], [h[0] + s * 13, h[1] - 38], 9, LOOK[f.id].skin); } // V for victory
  } };
const CHARGE = { dur: 260,
  tick(f, foe, t, d) {
    f.pk = .5;
    if (t < 0) { const q = Math.sin(t * .3); f.ptgt = t < -40 ? PO.power : { ...PO.idle, l: .34 + q * .05, h: -.15, aN: [.5 + q * .3, 1.9], aF: [-.3, .9], lN: [-.55 + Math.max(0, q) * .5, -.9 - Math.max(0, q) * .4], lF: [.6, .05] }; if (t > -40 && t % 21 === 0) { sfx('stomp'); for (let i = 0; i < 4; i++) G.parts.push({ kind: 'steam', x: f.x - f.dir * 40, y: GY + 4, vx: -f.dir * rnd(2, 5), vy: rnd(-2, 0), r: rnd(10, 18), col: '#e8d6c6', t: 0, n: 24, g: 0 }); } return; }
    if (t === 0) { facing(f, foe); d.n = 0; d.a = 0; d.ph = 'back'; d.pt = 0; const s = f.dir, far = Math.min(430, G.maxDist - 40); d.to = foe.x - s * far; if (d.to < -40 || d.to > 1320) d.to = foe.x + s * far; }
    d.pt++; if (d.held) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; foe.mood = 'hurt'; const s = Math.sin(t * .4); foe.ptgt = { ...PO.dizzy, l: -.22 + s * .14, h: -.2 + s * .2, aN: [.9 + s, 1.6 + s], aF: [1.2 - s, 1.8 - s] }; }
    const gap = (foe.x - f.x) * f.dir;
    if (d.ph === 'back') { f.x = lerp(f.x, d.to, .17); d.a -= .5; f.ptgt = runPose(d.a, -.1); if (d.pt > 20) { d.ph = 'run'; d.pt = 0; facing(f, foe); } }
    else if (d.ph === 'run') {
      const o = d.a / Math.PI | 0; d.a += .62; f.x += f.dir * Math.min(20, 9 + d.pt * 1.1); const r = runPose(d.a, .42); f.ptgt = gap < 250 ? { ...r, l: .72, h: -.42, aN: [.25, 2.1], aF: [-.5, .7] } : r; if ((d.a / Math.PI | 0) !== o) sfx('stomp'); G.parts.push({ kind: 'steam', x: f.x - f.dir * 40, y: GY + 4, vx: -f.dir * rnd(1, 4), vy: rnd(-1.5, 0), r: rnd(9, 17), col: '#e8d6c6', t: 0, n: 20, g: 0 });
      if ((foe.x - f.x) * f.dir < 96) {
        d.n++; d.pt = 0; const end = d.n === 3; if (end && foe.st === 'puppet') { set(foe, 'hurt'); foe.stun = 20; d.held = 0; } const q = hitS(f, foe, end ? 10.5 : 6.4, end ? { launch: 13, kb: 18, stop: 13 } : { kb: 1, keep: d.held, stop: 7 }); shake(end ? 24 : 14); word(foe.x, GY - 400, end ? 'SHAR3IYE!' : 'KETEF!', end ? '#ffe14d' : '#fff', end ? 86 : 72, end ? 60 : 34); if (end) G.flash = .4;
        if (!end && q === 2) { d.held = 1; if (foe.st !== 'puppet') set(foe, 'puppet'); foe.dir = f.dir; } d.ph = end ? 'done' : 'past';
      }
    } else if (d.ph === 'past') { // carry on through, skid, turn round
      d.a += .5; if (d.pt < 17) { f.x += f.dir * 18; f.ptgt = runPose(d.a, .4); } else { f.x += f.dir * Math.max(0, 25 - d.pt); f.ptgt = { ...PO.idle, l: -.35, lN: [.5, .1], lF: [.95, .5], aN: [-.8, .3], aF: [1.6, 2] }; } if (d.pt === 17) sfx('rope'); if (d.pt > 26) { d.ph = 'run'; d.pt = 0; facing(f, foe); }
    } else { f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.06, h: .12, aF: [1.1, -2.1 + Math.sin(t * .6) * .3], aN: [.3, .5] }; if (d.pt > 50) G.sup.t = CHARGE.dur; }
  },
  draw(c, f, foe, t, d) { if (d.ph === 'run' || d.ph === 'past' && d.pt < 17) dashLines(c, f.x, f.dir, t); }
};
function kaboom(wx, x, y) { sfx('boom'); G.flash = .55; shake(28); word(wx, GY - 400, 'BOOM!', '#ffb35a', 96, 56); G.parts.push({ kind: 'burst', x, y, r: 130, col: '#ff7f2a', t: 0, n: 17, a: 0 }); for (let i = 0; i < 16; i++) G.parts.push({ kind: 'steam', x: x + rnd(-60, 60), y: y + rnd(-50, 90), vx: rnd(-4, 4), vy: rnd(-4, 0), r: rnd(20, 40), col: i % 3 ? '#6a5f66' : '#ffb35a', t: 0, n: 42, g: 0 }); }
function quadShape(c, spin, hot) { // small four-rotor drone, side view
  c.lineCap = 'round'; for (const [w, col] of [[13, INK], [7, '#59627a']]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(P2('M-46,-12 L-14,-2 M46,-12 L14,-2')); }
  for (const s of [-1, 1]) { fs(c, P2(`M${s * 46 - 6},-24 h12 v14 h-12Z`), '#2b3142', 3); c.fillStyle = 'rgba(235,245,255,.55)'; c.beginPath(); c.ellipse(s * 46, -27, 34, 5, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(s * 46 - 33 * Math.cos(spin), -27); c.lineTo(s * 46 + 33 * Math.cos(spin), -27); c.stroke(); }
  fs(c, P2('M-26,-8 C-24,-20 24,-20 26,-8 C28,8 14,16 0,16 C-14,16 -28,8 -26,-8Z'), '#e8ecf4', 4); fs(c, P2('M-25,-9 C-22,-20 22,-20 25,-9Z'), '#ff7f2a', 3); c.fillStyle = INK; c.beginPath(); c.arc(0, 3, 9, 0, TAU); c.fill(); c.fillStyle = hot ? '#fff' : '#ff4a3a'; c.beginPath(); c.arc(0, 3, 5.5, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = 5; c.stroke(P2('M-16,14 L-22,26 M16,14 L22,26')); if (hot) { c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(0, 20, 13, 0, TAU); c.fill(); }
}
function uavShape(c, spin) { // slim glider with a pusher propeller, nose to the right
  fs(c, P2('M-30,-6 L-64,-44 L-46,-44 L6,-8Z'), '#7f8ba3', 4); fs(c, P2('M-86,-4 L-112,-42 L-96,-42 L-66,-6Z'), '#97a3bb', 4);
  fs(c, P2('M-108,-2 C-60,-14 20,-20 78,-18 C108,-17 122,-4 116,6 C108,16 60,14 0,10 C-50,8 -90,8 -108,-2Z'), '#dfe5ef', 4.5); fs(c, P2('M70,-18 C102,-18 118,-6 116,2 C98,0 78,-6 70,-18Z'), '#2f3a55', 3); fs(c, P2('M-20,-15 L-6,-16 L-14,10 L-28,9Z'), '#ff7f2a', 2.5);
  fs(c, P2('M-14,2 L-74,36 L-52,38 L38,6Z'), '#b9c4d8', 4); c.fillStyle = '#23293a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(74, 16, 10, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#5fe0f5'; c.beginPath(); c.arc(76, 17, 4.5, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(235,245,255,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-112, -2 - 26 * Math.cos(spin)); c.lineTo(-112, -2 + 26 * Math.cos(spin)); c.stroke();
}
SUP.majd = { dur: 178,
  tick(f, foe, t, d) {
    const hw = G.cam.w / 2, D = d.dir ??= f.dir; d.q ||= []; d.s ||= []; f.pk = .3; f.mood = t > 140 ? 'win' : 'norm'; f.ptgt = t > 140 ? PO.win : t < -58 ? PO.power : { ...PO.pad, h: .12 + Math.sin(t * .25) * .06 };
    if (t === -58 || t === 98) sfx('jet'); const pass = t < 60 ? (t + 58) / 84 : (t - 98) / 52; d.u = pass >= 0 && pass <= 1 ? { x: G.cam.x + D * lerp(-hw - 170, hw + 170, pass), y: GY - 462 + Math.sin(t * .1) * 7, scan: t < 60 } : 0;
    if (t < 0) { if (t > -40 && t % 13 === 0) sfx('beep'); return; }
    if (t === 0) { d.lock = 1; word(foe.x, GY - 440, 'LOCKED ON', '#ff6a57', 50, 46); } if (t === 0 || t === 6 || t === 12) sfx('beep'); if (t % 24 === 0 && t > 0 && t < 120) sfx('rotor');
    if (t < 20 && t % 5 === 2) { const i = d.q.length; d.q.push({ i, x: G.cam.x - D * (hw + 90 + i * 20), y: GY - 420 + i * 30, r: 0, hot: 0 }); }
    for (const q of d.q) { const x0 = q.x, out = t > 112; q.x = lerp(q.x, out ? G.cam.x + D * (hw + 260) : clamp(foe.x + [-205, -112, 112, 205][q.i], G.cam.x - hw + 56 + (q.i % 2) * 70, G.cam.x + hw - 56 - (q.i % 2 ? 0 : 70)), out ? .045 : .11); q.y = lerp(q.y, GY + (out ? -640 : [-296, -432, -432, -296][q.i]) + Math.sin(t * .16 + q.i * 2) * 13, .11); q.r = lerp(q.r, clamp((q.x - x0) * .03, -.5, .5), .3); if (q.hot) q.hot--; }
    if (t >= 34 && t <= 106 && (t - 34) % 9 === 0) { const q = d.q[(t - 34) / 9 % 4]; q.hot = 6; sfx('zap'); d.s.push({ x0: q.x, y0: q.y + 22, tx: rnd(-22, 22), ty: rnd(-255, -130), n: 0 }); }
    for (const s of d.s) { s.n++; if (s.n === 6) { hitS(f, foe, 1.45, { kb: .1, stop: 1 }); spark(foe.x + s.tx, GY + foe.y + s.ty, '#ffb35a', 7, 8); } } d.s = d.s.filter(s => s.n < 7);
    if (t === 116) { d.m = { x0: d.u ? d.u.x : f.x, y0: d.u ? d.u.y + 24 : GY - 430, a: 0 }; d.m.x = d.m.x0; d.m.y = d.m.y0; sfx('missile'); }
    if (d.m) { const k = (t - 116) / 20, x = lerp(d.m.x0, foe.x, k), y = lerp(d.m.y0, GY + foe.y - 170, k * k); if (t > 116) d.m.a = Math.atan2(y - d.m.y, x - d.m.x); d.m.x = x; d.m.y = y; G.parts.push({ kind: 'steam', x, y, vx: rnd(-.6, .6), vy: rnd(-.6, .6), r: rnd(11, 18), col: '#fff', t: 0, n: 26, g: 0 });
      if (t === 136) { d.m = 0; d.lock = 0; hitS(f, foe, 11, { launch: 15, kb: 12, stop: 12 }); kaboom(foe.x, x, y); } }
  },
  draw(c, f, foe, t, d) {
    const D = d.dir || f.dir, bx = foe.x, by = GY + foe.y - 175;
    if (d.u) { if (d.u.scan && Math.abs(d.u.x - foe.x) < 420) { const g = c.createLinearGradient(0, d.u.y, 0, GY); g.addColorStop(0, 'rgba(95,224,245,.6)'); g.addColorStop(1, 'rgba(95,224,245,.12)'); c.fillStyle = g; const x = d.u.x + D * 76, z = lerp(x, foe.x, .75) + Math.sin(G.tick * .22) * 30; c.beginPath(); c.moveTo(x - 5, d.u.y + 22); c.lineTo(x + 5, d.u.y + 22); c.lineTo(z + 92, GY + 12); c.lineTo(z - 92, GY + 12); c.fill(); } c.save(); c.translate(d.u.x, d.u.y); c.scale(D, 1); c.rotate(-.04); uavShape(c, G.tick * 1.1); c.restore(); }
    if (d.lock) { const s = t < 12 ? 1.9 - t * .075 : 1 + Math.sin(t * .3) * .04; c.save(); c.translate(bx, by); c.scale(s, s); for (const [w, col] of [[11, INK], [6, '#ff4a3a']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(P2('M-88,-60 V-92 H-56 M56,-92 H88 V-60 M88,60 V92 H56 M-56,92 H-88 V60')); } c.restore(); }
    for (const q of d.q || []) { c.save(); c.translate(q.x, q.y); c.rotate(q.r); quadShape(c, G.tick * 1.3 + q.i, q.hot > 2); c.restore(); }
    c.lineCap = 'round'; for (const s of d.s || []) { const k = Math.min(1, s.n / 6), p = Math.max(0, k - .4), X = q => lerp(s.x0, foe.x + s.tx, q), Y = q => lerp(s.y0, GY + foe.y + s.ty, q); for (const [w, col] of [[17, INK], [11, '#ff7f2a'], [5, '#fff3c4']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X(p), Y(p)); c.lineTo(X(k), Y(k)); c.stroke(); } }
    if (d.m) { c.save(); c.translate(d.m.x, d.m.y); c.rotate(d.m.a); c.fillStyle = '#ffd257'; c.beginPath(); c.moveTo(-30, -8); c.lineTo(-58 - RNG() * 22, 0); c.lineTo(-30, 8); c.fill(); fs(c, P2('M-32,-10 L-42,-22 L-22,-22 L-12,-10Z M-32,10 L-42,22 L-22,22 L-12,10Z'), '#ff7f2a', 3.5); fs(c, P2('M-32,-10 L22,-10 C36,-8 42,-3 44,0 C42,3 36,8 22,10 L-32,10Z'), '#f1f4fa', 4); fs(c, P2('M20,-10 C36,-8 42,-3 44,0 C42,3 36,8 20,10Z'), '#e23b2e', 3); c.restore(); }
    if (t > -58 && t <= 140) { const j = joints(f), a = world(f, j.hN), b = world(f, j.hF); c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(P2('M-26,-18 L-34,-48 M26,-18 L34,-48')); c.fillStyle = '#ff7f2a'; c.beginPath(); c.arc(-34, -50, 5, 0, TAU); c.arc(34, -50, 5, 0, TAU); c.fill(); fs(c, P2('M-42,-20 h84 v42 h-84Z'), '#39425a', 4); fs(c, P2('M-22,-14 h44 v28 h-44Z'), '#0f3d3a', 2.5); c.strokeStyle = '#6dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.moveTo(0, 0); c.lineTo(Math.cos(t * .2) * 12, Math.sin(t * .2) * 12); c.stroke(); c.fillStyle = '#e8ecf4'; c.beginPath(); c.arc(-32, 0, 5, 0, TAU); c.arc(32, 0, 5, 0, TAU); c.fill(); c.restore(); }
  } };

// three laps through you, each faster, then the finish line. He leaves the screen, so the runner is drawn at d.x and f waits hidden
SUP.hamoudi = { dur: 260,
  tick(f, foe, t, d) {
    f.pk = .34; const q = Math.sin(t * .24);
    if (t < 0) {
      f.mood = 'norm'; f.ptgt = t < -50 ? { l: q * .16, h: 0, r: 0, aN: [2.7, 3.5], aF: [.2, 1.3], lN: [-.45, -.4], lF: [.55, .1] } : { l: t < -22 ? .95 : 1.08, h: -.75, r: 0, aN: [.12, .06], aF: [.34, .2], lN: [-.3, t < -22 ? -1.75 : -1.3], lF: [1.4, -.45] };
      if (t === -50 || t === -22) { sfx('beep'); word(f.x, GY - 400, t === -50 ? 'READY' : 'SET', '#fff', 54, 26); } return;
    }
    if (t === 0) { facing(f, foe); d.dir = f.dir; d.n = 0; d.a = 0; d.x = d.x0 = f.x; f.gone = 1; sfx('gun'); G.flash = .3; word(f.x, GY - 400, 'GO!', '#ffe14d', 84, 34); }
    const D = d.dir, edge = G.cam.w / 2 + 140, last = d.n === 3;
    if (d.held) { const s = Math.sin(t * .45); foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; foe.mood = 'hurt'; foe.ptgt = { ...PO.dizzy, l: s * .3, h: -.15 + s * .2, aN: [1 + s, 1.7 + s], aF: [1.2 - s, 1.8 - s] }; }
    if (!d.end) {
      const o = d.a / Math.PI | 0; d.x += D * (last ? Math.max(20, Math.abs(foe.x - d.x0) / 27) : (G.cam.w + 280) / [42, 32, 25][d.n]); d.a += [.46, .56, .68, .72][d.n]; if ((d.a / Math.PI | 0) !== o) sfx('land');
      G.parts.push({ x: d.x - D * 24, y: GY - rnd(290, 370), vx: -D * rnd(1, 5), vy: rnd(-3, 0), r: rnd(3, 7), col: '#a9e4ff', t: 0, n: 20, g: .3 });
      if (last) { d.ak = lerp(d.ak || .1, 1, .2); f.x = lerp(f.x, foe.x - D * 230, .06); }
      if (!d.hit && (foe.x - d.x) * D < (last ? 84 : 50)) {
        d.hit = 1;
        if (last) {
          d.end = t; d.held = 0; if (foe.st === 'puppet') { set(foe, 'hurt'); foe.stun = 20; } f.gone = 0; f.x = foe.x - D * 84; f.pose = copy(runPose(d.a, .2)); hitS(f, foe, 11.5, { launch: 14, kb: 15, stop: 12 }); shake(24); G.flash = .4; sfx('cheer'); word(clamp(f.x - D * 230, G.cam.x - G.cam.w / 2 + 180, G.cam.x + G.cam.w / 2 - 180), GY - 330, '42.2 KM!', '#ffe14d', 62, 62);
        } else {
          const r = hitS(f, foe, [3.9, 3.9, 4.2][d.n], { kb: .5, keep: d.held, stop: 4 }); shake(9); word(foe.x, GY - 400, ['KM 10', 'KM 21', 'KM 30'][d.n], '#fff', 62, 34); if (r === 2 && !d.held) { d.held = 1; if (foe.st !== 'puppet') set(foe, 'puppet'); }
          if (d.n === 2) { sfx('splash'); spark(foe.x, GY + foe.y - 290, '#8fdcff', 26, 13); } // water station
        }
      }
      if (!d.end && (d.x - G.cam.x) * D > edge) { d.n++; d.hit = 0; d.x = d.x0 = G.cam.x - D * edge; if (d.n === 3) { sfx('btn'); d.ax = clamp(foe.x, G.cam.x - G.cam.w / 2 + 165, G.cam.x + G.cam.w / 2 - 165); } }
    } else {
      const p = t - d.end; f.x += D * Math.max(0, 15 - p * .9); d.a += .6; f.mood = p < 10 ? 'yell' : 'win'; f.ptgt = p < 15 ? { ...runPose(d.a, -.05), aN: [2.7, 3.1], aF: [2.5, 2.9] } : PO.win; if (p === 26) sfx('ting');
      if (p < 44 && p % 2 === 0) G.parts.push({ x: G.cam.x + rnd(-.5, .5) * G.cam.w, y: GY - 520, vx: rnd(-2, 2), vy: rnd(2, 6), r: rnd(5, 10), col: ['#ffe14d', '#ff6a2b', '#5fe0f5', '#5fbf6a', '#fff'][p / 2 % 5], t: 0, n: 80, g: .08 });
      if (p > 60) G.sup.t = SUP.hamoudi.dur;
    }
  },
  back(c, f, foe, t, d) { // inflatable finish arch
    if (!d.ak) return; c.save(); c.translate(d.ax, GY + 12); c.scale(1, d.ak); fs(c, P2('M-158,0 L-158,-462 Q-158,-504 -116,-504 L116,-504 Q158,-504 158,-462 L158,0 L118,0 L118,-432 L-118,-432 L-118,0Z'), '#e2571c', 5); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-151, -458, 9, 454); c.fillRect(125, -426, 9, 422);
    fs(c, P2('M-112,-496 h224 v56 h-224Z'), '#fff', 3.5); c.fillStyle = INK; for (let i = 0; i < 16; i++) for (const y of [-496, -447]) c.fillRect(-112 + i * 14, y + (i % 2 ? 3.5 : 0), 14, 3.5); c.font = '400 38px "Bowlby One","Arial Black",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FINISH', 0, -467); c.restore();
  },
  draw(c, f, foe, t, d) {
    if (t < 0) return; const D = d.dir, p = d.end ? t - d.end : 0; c.lineCap = 'round';
    if (d.ak && !d.end) { c.save(); c.globalAlpha = d.ak; for (const [w, col] of [[17, INK], [10, '#fff'], [3, '#e23b2e']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(d.ax - 120, GY - 205); c.quadraticCurveTo(foe.x, GY - 190, d.ax + 120, GY - 205); c.stroke(); } c.restore(); }
    if (!d.end) {
      const R = { id: f.id, x: d.x, y: 0, dir: D, pose: runPose(d.a, .3 + d.n * .05), mood: d.n > 1 ? 'yell' : 'norm', v: '', sc: 1 }; if (d.n) dashLines(c, d.x, D, t); drawFighter(c, R, t);
      if (d.n === 2 && !d.hit) { const h = world(R, joints(R).hN); c.save(); c.translate(h[0] + D * 6, h[1] - 16); c.rotate(D * .15); fs(c, P2('M-14,-18 L14,-18 L10,18 L-10,18Z'), '#f4fbff', 3.5); fs(c, P2('M-14,-18 C-8,-25 8,-25 14,-18Z'), '#6fcff5', 3); c.restore(); }
    } else if (p < 60) { // the tape stays across his chest, then drops
      const h = world(f, [6, -76]), l = Math.max(18, 135 - p * 2.6), s = Math.sin(t * .5) * 12; for (const [w, col] of [[17, INK], [10, '#fff'], [3, '#e23b2e']]) { c.strokeStyle = col; c.lineWidth = w; for (const y of [0, 26]) { c.beginPath(); c.moveTo(h[0] + D * 26, h[1]); c.lineTo(h[0] - D * 30, h[1] + y * .3); c.quadraticCurveTo(h[0] - D * (30 + l * .5), h[1] - 14 + s + y + p * .8, h[0] - D * (30 + l), h[1] + y + s * .6 + p * 2.2); c.stroke(); } }
    }
    if (p > 25 && p < 52) { const h = world(f, [6, -57]), k = Math.sin((p - 25) / 27 * Math.PI) * 1.6; c.save(); c.translate(h[0], h[1]); c.rotate(p * .05); c.scale(k, k); fs(c, P2('M0,-26 L5,-5 L26,0 L5,5 L0,26 L-5,5 L-26,0 L-5,-5Z'), '#fff', 2.5); c.restore(); }
  } };

// Haysam's second super, lights out. He tiptoes off, only his eyes show for a moment, and he never comes back: endSuper() turns that into a draw
const GONE = { dur: 172, leave: 1,
  tick(f, foe, t, d) {
    f.inv = 99; f.mood = 'norm'; f.pk = .26; G.lamp = foe;
    if (t < 0) { // looks behind him, looks back, finger on his lips
      if (t === -60 || t === -34) f.dir *= -1; f.ptgt = t < -60 ? PO.idle : t < -34 ? { ...PO.idle, h: -.12, aN: [.1, .3], aF: [.2, .4] } : { ...PO.idle, l: .1, h: .08, aN: [.1, .2], aF: [1.35, 3.35] }; if (t === -26) word(f.x + f.dir * 40, GY - 430, 'shhh...', '#dfe6ff', 46, 40); return;
    }
    if (t === 0) { facing(f, foe); d.dir = f.dir; d.a = 0; foe.y = foe.vy = 0; set(foe, 'puppet'); foe.pose.r = 0; sfx('off'); }
    foe.vx = foe.vy = 0; foe.y = 0; G.dark = lerp(G.dark, 1, .1); const D = d.dir;
    if (t < 56) { // tiptoe away
      const o = d.a / Math.PI | 0, s = Math.sin(d.a += .24), q = Math.cos(d.a); if ((d.a / Math.PI | 0) !== o) sfx('tip'); f.dir = -D; f.x = clamp(f.x - D * 4.4, G.cam.x - G.cam.w / 2 + 70, G.cam.x + G.cam.w / 2 - 70); f.ptgt = { l: .24, h: .04, r: 0, aN: [1.1, 2.5 + s * .2], aF: [1.3, 2.4 - s * .2], lN: [s * .6 + .15, s * .6 - .4 - Math.max(0, q) * 1.1], lF: [.15 - s * .6, -s * .6 - .4 - Math.max(0, -q) * 1.1] };
    }
    if (t === 56) f.gone = 1; d.eyes = t > 40 && t < 84 && !(t > 62 && t < 67) && !(t > 74 && t < 78);
    lonely(foe, t); if (t === 92) word(foe.x, GY - 420, '?', '#fff', 80, 44); if (t === 100 || t === 134) sfx('cricket');
  },
  draw() {} };
function lonely(f, t) { const s = Math.sin(t * .07), up = t > 150; if (t % 46 === 30) f.dir *= -1; f.mood = 'norm'; f.ptgt = { ...PO.idle, l: .03, h: s * .12, aN: up ? [.75, 2.3] : [.15, .5], aF: up ? [.95, 2.1] : [.25, .5], lN: [-.2, -.24], lF: [.26, .06] }; }
function dusk(c) { // darkness over everything, with a weak lamp on whoever is left
  if (G.sup && G.sup.S.night) { G.sup.S.night(c, G.sup.f, G.sup.foe, G.sup.t, G.sup.d, G.dark); return; }
  const C = G.cam, k = G.dark, L = G.lamp, S = G.sup, x = L ? L.x : C.x, g = c.createRadialGradient(x, GY - 170, 60, x, GY - 170, 460); g.addColorStop(0, `rgba(6,4,18,${k * .3})`); g.addColorStop(.5, `rgba(6,4,18,${k * .84})`); g.addColorStop(1, `rgba(6,4,18,${k * .985})`); c.fillStyle = g; c.fillRect(C.x - C.w, -2600, C.w * 2, 4200);
  if (S && S.d.eyes) { const h = world({ ...S.f, gone: 0 }, joints(S.f).head); for (const q of [-13, 25]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(h[0] + S.f.dir * q, h[1] - 6, 11, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#0c0808'; c.beginPath(); c.arc(h[0] + S.f.dir * q - S.f.dir * 4, h[1] - 6, 4.5, 0, TAU); c.fill(); } }
}

// Adam: a peck on the neck from behind, then the slap
function heartShape(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fs(c, P2('M0,18 C-30,-2 -20,-24 -7,-20 C-3,-19 0,-15 0,-12 C0,-15 3,-19 7,-20 C20,-24 30,-2 0,18Z'), '#ff5c8d', 3.5); c.fillStyle = lit(.6); c.beginPath(); c.ellipse(-8, -10, 4, 3, -.6, 0, TAU); c.fill(); c.restore(); }
SUP.adam = { dur: 152,
  pre(f) { headSprite(f.id, 'kiss', ''); },
  tick(f, foe, t, d) {
    f.pk = .35; f.mood = 'win'; const HIT = 94;
    if (t < 0) { const s = Math.sin(t * .45); f.ptgt = t < -40 ? { ...PO.idle, l: -.05, h: -.14, aN: [2.15 + s * .08, 3.55 + s * .2], aF: [.2, 1.2] } : { ...PO.idle, l: .08, h: .1, aN: [.75 + s * .16, 2.0], aF: [1.0 - s * .16, 1.95] }; if (t === -58) sfx('ting'); return; } // hair first, then he rubs his hands
    if (!d.got && t < HIT && foe.st !== 'block') { d.got = 1; set(foe, 'puppet'); }
    if (d.got && t < HIT) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; }
    if (t === 0) { d.x0 = f.x; d.a = 0; const s = f.x < foe.x ? 1 : -1; d.x1 = foe.x + s * 124; if (d.x1 < -50 || d.x1 > 1330) d.x1 = foe.x - s * 124; }
    if (t <= 32) { // sneaks around
      const u = t / 32, o = d.a / Math.PI | 0; d.a += .42; if ((d.a / Math.PI | 0) !== o) sfx('tip'); f.x = lerp(d.x0, d.x1, u * u * (3 - 2 * u)); f.dir = d.x1 >= d.x0 ? 1 : -1; f.ptgt = { ...runPose(d.a, .5), aN: [1.1, 2.4], aF: [1.3, 2.3] };
      if (d.got) { foe.mood = 'norm'; foe.ptgt = { ...PO.idle, h: Math.sin(t * .25) * .16 }; } if (t === 14) word(foe.x, GY - 430, '?', '#fff', 74, 26); if (t === 32) { facing(f, foe); if (d.got) foe.dir = f.dir; } return;
    }
    const s = Math.sin(t * 1.5);
    if (t < 72) {
      f.mood = t > 38 ? 'kiss' : 'win'; f.ptgt = { l: t > 42 && t < 68 ? .5 : .22, h: -.12, r: 0, aN: [.7, 1.75], aF: [1.25, 1.8], lN: [-.5, -.6], lF: [.5, .1] };
      if (t === 46 || t === 60) { const b = t === 46; sfx('kiss'); d.mark = 1; hitS(f, foe, b ? 3 : 2.5, { kb: .1, keep: d.got, stop: b ? 6 : 2 }); word(foe.x + f.dir * (b ? 20 : 90), GY - (b ? 440 : 400), b ? 'MWAH!' : 'mwah', '#ff9dbd', b ? 80 : 46, 40); }
      if (d.got) { foe.mood = t < 46 ? 'norm' : 'hurt'; foe.ptgt = t < 46 ? PO.idle : { ...PO.idle, l: .24 + s * .02, h: .3 + s * .05, aN: [.5 + s * .1, 2.5], aF: [.7 - s * .1, 2.6], lN: [-.12, -.35], lF: [.2, -.1] }; } // full body shiver
      return;
    }
    if (t < HIT) {
      f.pk = t < 89 ? .24 : .7; f.ptgt = t < 89 ? { ...PO.idle, l: -.28, h: .1, aN: [-2.0, -2.75], aF: [1.2, 1.7], lN: [-.5, -.7], lF: [.45, .1] } : { ...PO.idle, l: .3, h: .05, aN: [2.3, 2.15], aF: [-.3, .6], lN: [-.6, -.8], lF: [.6, .1] }; f.mood = t < 84 ? 'win' : 'yell'; if (t === 88) sfx('whoosh');
      if (d.got) { foe.mood = 'norm'; foe.ptgt = { ...PO.idle, l: .1, h: .12, aN: [1.7, 3.55 + Math.sin(t * .8) * .18], aF: [.3, .8] }; } return; // wipes the neck, sees nothing coming
    }
    if (t === HIT) { if (d.got) { d.got = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -f.dir; } d.mark = 0; sfx('slap'); G.flash = .5; hitS(f, foe, 18, { launch: 12, kb: 14, stop: 14 }); shake(26); burst(foe.x + f.dir * -34, GY + foe.y - 300 * foe.sc, 1, '#ffb52e'); word(foe.x + f.dir * 60, GY - 440, 'KAFF!', '#fff', 88, 56); }
    f.mood = t < HIT + 14 ? 'yell' : 'win'; const h = Math.sin(t * .7); f.ptgt = t < HIT + 14 ? { ...PO.idle, l: .38, aN: t < HIT + 5 ? [2.2, 2.0] : [1.3, 1.0], aF: [-.3, .6], lN: [-.6, -.8], lF: [.6, .1] } : { ...PO.idle, l: -.08 + h * .05, h: -.18 + h * .07, aN: [.5, 2.2 + h * .12], aF: [1.3, 1.65] }; if (t === HIT + 24) word(f.x, GY - 430, 'hehehe', '#ffe14d', 46, 34);
  },
  draw(c, f, foe, t, d) {
    if (d.mark && t > 70) { const p = foe.pose.l, h = world(foe, [-13 * Math.cos(p) + 124 * Math.sin(p), -13 * Math.sin(p) - 124 * Math.cos(p)]); c.save(); c.translate(h[0], h[1]); c.rotate(-.4 * foe.dir); fs(c, P2('M-11,0 C-8,-8 -3,-7 0,-4 C3,-7 8,-8 11,0 C7,8 -7,8 -11,0Z'), '#e0245e', 0); c.strokeStyle = '#ffd0de'; c.lineWidth = 1.6; c.stroke(P2('M-8,0 Q0,2 8,0')); c.restore(); }
    for (let i = 0; i < 9; i++) { const q = t - 46 - i * 4; if (q > 0 && q < 44) heartShape(c, foe.x - f.dir * 26 + (i % 3 - 1) * 40 + Math.sin(q * .16 + i * 2) * 18, GY - 280 - q * 3.6, Math.min(1, q / 7) * (i % 2 ? .75 : 1.1) * Math.min(1, (44 - q) / 10), Math.sin(q * .14 + i) * .3); }
    if (t > 72 && t < 108) { const h = world(f, joints(f).hN), L = LOOK[f.id]; c.save(); c.translate(h[0], h[1]); c.rotate(f.dir * (Math.PI - f.pose.aN[1])); c.scale(f.dir * .78, .78); openHand(c, L.skin, L.shade); c.restore(); }
    if (t > 88 && t < 100) { const s = world(f, joints(f).sN); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.arc(s[0], s[1], 124, f.dir > 0 ? -2.3 : -Math.PI + 2.3, f.dir > 0 ? -.35 : -Math.PI + .35, f.dir < 0); c.stroke(); }
  } };

// Raghid: one wrap after another until the belly goes off
const EAT = [-52, -40, -28, -17, -7, 3, 12, 20, 27, 33, 38, 43, 47], POP = 74, KB = [0, 1, 2, 3, 4, 5, 0, 1];
function bitShape(c, k, s = 1) { // chicken, pickle, fry, garlic, paper, tomato, then a whole wrap
  c.save(); c.scale(s, s); if (k === 0) { fs(c, P2('M-15,-6 C-14,-15 4,-17 13,-10 C19,-3 15,11 5,13 C-6,15 -17,6 -15,-6Z'), '#d8873a', 3.5); c.strokeStyle = '#8a4a1a'; c.lineWidth = 3; c.stroke(P2('M-8,-5 L6,-9 M-6,4 L9,0')); }
  else if (k === 1) { fs(c, P2('M-14,0 a14,11 0 1 0 28,0 a14,11 0 1 0 -28,0Z'), '#6f9f35', 3.5); fs(c, P2('M-9,0 a9,7 0 1 0 18,0 a9,7 0 1 0 -18,0Z'), '#b9d876', 0); } else if (k === 2) fs(c, P2('M-20,-5 h40 v10 h-40Z'), '#f4d264', 3.5); else if (k === 3) fs(c, P2('M-12,-6 C-6,-16 10,-12 12,-2 C20,4 8,14 0,10 C-10,16 -20,4 -12,-6Z'), '#fff8e8', 3.5);
  else if (k === 4) { fs(c, P2('M-16,-12 L12,-15 L17,10 L2,6 L-12,14Z'), '#fffdf6', 3.5); c.fillStyle = '#d3262b'; c.fill(P2('M-13,-3 L14,-6 L15,1 L-13,4Z')); } else if (k === 5) { fs(c, P2('M-14,0 a14,12 0 1 0 28,0 a14,12 0 1 0 -28,0Z'), '#dd3a2c', 3.5); c.strokeStyle = '#ffb09a'; c.lineWidth = 3; c.stroke(P2('M-7,-4 L-3,0 M7,-4 L3,0 M0,8 V3')); } else wrapShape(c, 1.2); c.restore();
}
SUP.raghid = { dur: 178,
  pre(f) { headSprite(f.id, 'win', 'burst'); headSprite(f.id, 'hurt', 'burst'); },
  tick(f, foe, t, d) {
    f.pk = .4; if (d.bx === undefined) { d.bx = clamp(f.x - f.dir * 122, -90, 1370); d.n = 0; d.j = 0; d.a = 0; } if (t === -72) { sfx('poof'); d.bag = 1; }
    if (t < POP) {
      while (d.n < EAT.length && t >= EAT[d.n]) { d.n++; sfx('munch'); d.j = .09; const m = d.m = world(f, [joints(f).head[0] + 10, joints(f).head[1] + 38]); spark(m[0], m[1], d.n % 2 ? '#f4d264' : '#d8873a', 5, 6); if (d.n % 3 === 1) word(f.x + f.dir * 40, GY - 440, ['NOM', 'NOM NOM', 'NOM NOM NOM'][Math.min(2, d.n / 4 | 0)], '#ffe14d', 40 + d.n * 2, 24); }
      f.bel = lerp(f.bel || 0, d.n * 10.4, .16); d.j *= .93; const next = EAT.find(q => q >= t), s = Math.sin(t * .5); f.bw = Math.sin(G.tick * .55) * d.j;
      f.mood = next !== undefined && next - t < 7 ? 'yell' : t % 8 < 4 ? 'norm' : 'win'; f.ptgt = { ...PO.idle, l: -.1 - f.bel * .0014, h: -.12 + s * .06, aN: [1.05 + s * .35, 2.95], aF: [1.15 - s * .35, 2.8] };
      if (t === 0) { facing(f, foe); d.dir = f.dir; }
      if (t >= 0 && t < 50) { const go = clamp(((foe.x - f.x) * d.dir - 300) * .05, 0, 5); if (go > .6) { const o = d.a / Math.PI | 0; d.a += .3; f.x += d.dir * go; if ((d.a / Math.PI | 0) !== o) { sfx('stomp'); shake(4); } const r = runPose(d.a, -.24); f.ptgt = { ...f.ptgt, l: -.24, lN: r.lN, lF: r.lF }; } } // waddles closer with his mouth full
      if (t >= 52) { const k = (t - 52) / (POP - 52); f.hot = k * .55; f.bw = Math.sin(t * 2.3) * .05 * (.4 + k); f.x += Math.sin(t * 2.9) * 3 * k; f.mood = 'hurt'; f.ptgt = { ...PO.idle, l: -.3, h: -.2, aN: [2.2 + Math.sin(t) * .3, 2.7], aF: [2.0 - Math.sin(t) * .3, 2.6], lN: [-.5, -.4], lF: [.55, .2] }; if (t % 4 === 0) sfx('creak'); if (t === 54) word(f.x, GY - 460, 'uh oh', '#fff', 62, 26); shake(2 + k * 5); }
      return;
    }
    if (t === POP) {
      const x = f.x + f.dir * 74, y = GY - 185; d.o = [x, y]; f.bel = f.bw = f.hot = 0; f.v = 'burst'; d.bag = 0; kaboom(x, x, y); G.stop = 7; d.s = []; for (let i = 0; i < 34; i++) { const a = rnd(0, TAU), v = rnd(5, 21); d.s.push({ k: i % 6, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, a: rnd(0, 6), w: rnd(-.4, .4), z: rnd(.8, 1.35) }); }
    }
    for (const q of d.s) { q.x += q.vx; q.y += q.vy; q.vy += .75; q.a += q.w; if (q.y > GY + 4) { q.y = GY + 4; q.vy *= -.35; q.vx *= .6; q.w *= .5; } }
    const p = t - POP; // eight bits find you, then a whole wrap
    for (let i = 0; i < 9; i++) if (p === 8 + i * 5 + (i > 7 ? 9 : 0)) { const last = i === 8, r = hitS(f, foe, last ? 8.3 : 1.9, last ? { launch: 13, kb: 14, stop: 11 } : { kb: 2.4, stop: 1 }); sfx(last ? 'slap' : 'splash'); if (r === 2) foe.stain = '#fff1c9'; spark(foe.x, GY + foe.y - 190, ['#d8873a', '#7cae3e', '#f4d264', '#fff8e8'][i % 4], 8, 9); if (last) { shake(22); word(foe.x, GY - 400, 'SAHTEIN!', '#ffe14d', 84, 58); } }
    f.x -= f.dir * Math.max(0, 9 - p * .7); f.mood = p < 46 ? 'hurt' : 'win'; const s = Math.sin(p * .3);
    f.ptgt = p < 16 ? { ...PO.hurt, l: -.55, aN: [-1.9, -2.1], aF: [2.3, 2.5], lN: [-.2, -.2], lF: [.8, .5] } : p < 46 ? { ...PO.dizzy, l: s * .16, h: s * .22 } : { ...PO.idle, l: -.12, h: -.12, aN: [.55 + s * .12, 2.0 + s * .2], aF: [.5, 1.7] }; // pats what is left of the belly
    if (p === 72) { sfx('burp'); word(f.x + f.dir * 60, GY - 420, 'burp', '#c9e08a', 46, 30); f.mood = 'yell'; } if (p > 71 && p < 84) f.mood = 'yell'; if (p % 7 === 0) G.parts.push({ kind: 'steam', x: f.x + rnd(-30, 30), y: GY - 380, vx: rnd(-.6, .6), vy: -2, r: rnd(12, 20), col: '#8a8088', t: 0, n: 34, g: 0 });
  },
  draw(c, f, foe, t, d) {
    if (d.bag) { const k = Math.min(1, (t + 72) / 8), left = Math.max(0, 4 - d.n / 3 | 0); c.save(); c.translate(d.bx, GY + 6); c.scale(k, k); for (let i = 0; i < left; i++) { c.save(); c.translate(-30 + i * 20, -122); c.rotate(-.2 + i * .13); wrapShape(c, .7); c.restore(); } fs(c, P2('M-52,-124 L-42,-116 L-30,-126 L-17,-116 L-3,-126 L11,-116 L25,-126 L39,-116 L52,-124 L48,0 L-48,0Z'), '#d9a968', 4.5); c.fillStyle = 'rgba(80,40,10,.18)'; c.fillRect(-48, -112, 20, 110); c.fillStyle = '#b3201f'; c.font = '800 30px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MALAK', 3, -76); c.fillText('TAWOUK', 3, -46); c.restore(); }
    if (t < POP) { const m = world(f, [joints(f).head[0] + 10, joints(f).head[1] + 38]); for (const a of EAT) { const u = (t - a + 18) / 18; if (u > 0 && u < 1) { const v = 1 - u, z = (p0, p1, p2, p3) => v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; c.save(); c.translate(z(d.bx, d.bx, m[0] + f.dir * 250, m[0]), z(GY - 120, GY - 660, GY - 600, m[1])); c.rotate(f.dir * (u * 5 - 6.7)); c.scale(1 - u * .3, 1 - u * .3); wrapShape(c, .85); c.restore(); } } return; }
    for (const q of d.s || []) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); bitShape(c, q.k, q.z); c.restore(); }
    const p = t - POP; for (let i = 0; i < 9; i++) { const n = 8 + i * 5 + (i > 7 ? 9 : 0), t0 = i > 7 ? 26 : 0, u = (p - t0) / (n - t0); if (u <= 0 || u >= 1) continue; const at = v => [lerp(d.o[0], foe.x, v), lerp(d.o[1], GY + foe.y - 130 - i * 53 % 160, v) - Math.sin(v * Math.PI) * (i > 7 ? 330 : (i % 3 - .6) * 90)]; const [x, y] = at(u); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(...at(Math.max(0, u - .22))); c.lineTo(x, y); c.stroke(); c.save(); c.translate(x, y); c.rotate(p * .5 + i); bitShape(c, i > 7 ? 6 : KB[i], 1.45); c.restore(); }
  } };

// Maysar's old white 4x4, nose to the right, 0,0 on the ground between the wheels. D keeps the lettering readable when it drives left
const ARCH = P2('M82,-62 a58,58 0 0 1 116,0Z M-196,-62 a58,58 0 0 1 116,0Z'), LADA = P2('M-212,-64 L-221,-132 C-223,-156 -216,-170 -204,-177 L-176,-250 C-170,-264 -158,-270 -142,-270 L16,-270 C34,-270 45,-266 55,-253 L108,-182 L196,-169 C212,-166 220,-157 222,-142 L227,-70 L198,-62 A58,58 0 0 0 82,-62 L-80,-62 A58,58 0 0 0 -196,-62Z');
function ladaShape(c, D, o) {
  const L = LOOK.maysar, wheel = (x, y, r, far) => { c.save(); c.translate(x, y); c.fillStyle = far ? '#0e0e12' : '#1c1c22'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke(); if (!far) { c.rotate(o.a); c.strokeStyle = '#44444d'; c.lineWidth = 5; c.setLineDash([7, 7.2]); c.beginPath(); c.arc(0, 0, r - 6, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#b4bcb3'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * .6, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#454b46'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(Math.cos(i / 8 * TAU) * r * .44, Math.sin(i / 8 * TAU) * r * .44, 3.7, 0, TAU); c.fill(); } c.fillStyle = '#e6eae3'; c.beginPath(); c.arc(0, 0, r * .22, 0, TAU); c.fill(); c.stroke(); } c.restore(); };
  c.lineJoin = c.lineCap = 'round'; wheel(-116, -48, 44, 1); wheel(160, -48, 44, 1); fs(c, P2('M-206,-96 H214 V-56 H-206Z'), '#17171c', 3); fs(c, ARCH, '#0c0c10', 3); c.strokeStyle = '#3a3a42'; c.lineWidth = 8; c.stroke(P2('M-196,-52 L-232,-46'));
  const g = c.createLinearGradient(0, -270, 0, -62); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f3f1ea'); g.addColorStop(1, '#cbc6ba'); fs(c, LADA, g, 5);
  c.save(); c.clip(LADA); const R = seeded(12); // rust, mud and a dent
  c.fillStyle = '#b06a34'; for (const [x, y, w, h] of [[-204, -70, 20, 9], [-60, -64, 26, 8], [66, -66, 18, 9], [212, -74, 14, 12], [-150, -262, 20, 6], [112, -176, 10, 5]]) { c.beginPath(); c.ellipse(x, y, w, h, .1, 0, TAU); c.fill(); } c.fillStyle = '#8a5a2b'; for (let i = 0; i < 74; i++) { const s = i % 2 ? 140 : -138, a = Math.PI * (1 + R()), r = 58 + R() * R() * 42; c.beginPath(); c.arc(s + Math.cos(a) * r, -62 + Math.sin(a) * r, 1.6 + R() * 4.4, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(70,62,72,.4)'; c.lineWidth = 2.6; c.stroke(P2('M-216,-160 Q0,-150 220,-152 M-56,-262 L-56,-70 L68,-70 Q90,-92 90,-184 M112,-180 Q150,-164 206,-160 M-176,-112 Q-160,-126 -146,-108')); c.restore();
  // glass, then Maysar leaning out of the driver's window
  const w1 = P2('M-166,-253 L-66,-255 L-66,-186 L-191,-186Z'), w2 = P2('M-48,-255 L12,-255 C25,-255 33,-251 41,-241 L82,-186 L-48,-186Z'); for (const w of [w1, w2]) { fs(c, w, '#33434f', 4); c.save(); c.clip(w); c.fillStyle = 'rgba(190,225,240,.32)'; c.fill(P2('M-150,-262 L-118,-262 L-150,-180 L-184,-180Z M-106,-262 L-94,-262 L-126,-180 L-138,-180Z M52,-262 L74,-262 L78,-180 L58,-180Z')); c.restore(); } fs(c, P2('M56,-247 L105,-183 L94,-183 L47,-247Z'), '#9cc3d3', 3);
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke(P2('M-187,-226 l6,-14 M-194,-208 l6,-14 M-201,-190 l6,-14')); fs(c, P2('M-42,-170 h26 v8 h-26Z'), '#2a2a31', 2);
  if (o.mood) { c.save(); c.clip(w2); fs(c, P2('M-40,-178 C-40,-214 44,-214 50,-178Z'), L.c1, 3); c.strokeStyle = '#15151a'; c.lineWidth = 7; c.stroke(P2('M52,-184 L66,-214')); c.restore(); seg(c, [-28, -178], [6, -166], 25, L.c1); seg(c, [8, -165], [46, -171], 18, L.skin); seg(c, [36, -169], [38, -169.500], 18, L.watch); fist(c, [53, -172], L.skin, 1.57, 12); c.save(); c.translate(4, -226 + (o.bob || 0)); c.rotate(o.nod || 0); c.drawImage(headSprite('maysar', o.mood, ''), -SW * .31, -132 * .62, SW * .62, SH * .62); c.restore(); }
  c.save(); c.translate(12, -118); c.scale(D, 1); c.font = '800 66px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INK; c.lineWidth = 9; c.strokeText('LADA', 0, 0); c.fillStyle = '#d3231d'; c.fillText('LADA', 0, 0); c.restore();
  c.save(); c.translate(-186, -146); c.scale(D, 1); c.font = '800 22px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a2a31'; c.fillText('4x4', 0, 0); c.restore();
  fs(c, P2('M205,-158 L223,-152 L227,-104 L209,-104Z'), '#17171c', 3); c.fillStyle = '#ffeaa6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(218, -132, 8, 14, -.06, 0, TAU); c.fill(); c.stroke(); fs(c, P2('M184,-152 h14 v9 h-14Z M206,-112 h16 v8 h-16Z'), '#ff8a1f', 2.5); fs(c, P2('M-222,-138 h11 v32 h-8Z'), '#cf2a20', 3); fs(c, P2('M78,-206 h15 q5,0 5,5 v18 h-20Z'), '#17171c', 3);
  fs(c, P2('M194,-94 h44 q6,0 6,6 v8 q0,6 -6,6 h-44Z M-198,-94 h-36 q-6,0 -6,6 v8 q0,6 6,6 h36Z'), '#26262d', 3.5); wheel(-138, -46, 46); wheel(140, -46, 46);
}
function keyRing(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(0, 8, 9, 0, TAU); c.stroke(); c.strokeStyle = '#e6bd4c'; c.lineWidth = 3.5; c.stroke(); for (const r of [-.35, .4]) { c.save(); c.translate(0, 15); c.rotate(r); fs(c, P2('M-6,0 h12 v10 h-3 v22 h-6 v-5 h-4 v-5 h4 v-12 h-3Z'), '#d5dae3', 2.5); c.restore(); } c.restore(); }
// the car rolls in when he shows the keys: two runs over you, then a flying one
SUP.maysar = { dur: 340,
  pre(f) { G.bub = G.bub.filter(b => b.f !== f); for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); }, // he sings it at the wheel instead
  tick(f, foe, t, d) {
    const D = d.D ??= f.dir, s = d.s ??= clamp(G.cam.w / 1100, .8, 1), edge = G.cam.w / 2 + 290 * s, V = edge * 2 / 40, was = d.x;
    if (d.x === undefined) { d.px = D > 0 ? Math.min(f.x - 40, foe.x - 300 * s) : Math.max(f.x + 40, foe.x + 300 * s); d.x = d.x0 = G.cam.x - D * edge; if ((d.x0 - d.px) * D > -90) d.x0 = d.px - D * 90; d.dir = D; d.a = d.y = d.r = d.v = d.j = d.n = d.jolt = 0; }
    const smoke = (n, col, k = 1) => { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: d.x - d.dir * 226 * s * k, y: GY + d.y - (k > 0 ? 40 : 170), vx: -d.dir * k * rnd(1, 4), vy: rnd(-2.4, -.4), r: rnd(11, 22), col, t: 0, n: 32, g: 0 }); };
    const mud = n => { for (let i = 0; i < n; i++) for (const w of [-138, 140]) G.parts.push({ x: d.x + d.dir * w * s, y: GY + 4, vx: -d.dir * rnd(2, 10), vy: rnd(-9, -2), r: rnd(3, 8), col: i % 2 ? '#8a5a2b' : '#a9783f', t: 0, n: 26, g: .5 }); };
    d.jolt *= .87; f.pk = .35;
    if (t < 0) {
      f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.05, h: -.08, aN: [.3, 1.3], aF: [1.4, 2.8 + Math.sin(t * .5) * .16] }; if (t === -72 || t === -56) sfx('keys');
      const u = clamp((t + 66) / 52, 0, 1); d.x = lerp(d.x0, d.px, 1 - (1 - u) * (1 - u)); if (u > 0 && u < 1 && t % 8 === 0) { sfx('putt'); smoke(2, '#5d5660'); d.jolt = .5; } if (t === -14) { sfx('skid'); d.jolt = 1; }
    } else if (t < 12) { // in through the window
      const k = (t + 1) / 12; if (!t) { sfx('jump'); d.fx = f.x; } f.x = lerp(d.fx, d.px + D * 10 * s, k); f.y = -Math.sin(k * Math.PI) * 130; f.vy = 0; f.ptgt = PO.jump;
      if (t === 11) { f.y = 0; f.gone = 1; d.in = 1; d.jolt = 1.3; sfx('clank'); sfx('starter'); d.b = [d.x, GY - 270 * s]; G.bub.push({ f, s: LOOK[f.id].line, t: 0, n: 999, at: d.b }); }
    } else if (t < 38) { // old engine
      if (t % 5 === 0) { d.jolt = Math.max(d.jolt, .55); smoke(2, t % 2 ? '#3d3840' : '#6a626c'); } if (t === 26) sfx('rev'); if (t === 31) sfx('honk'); if (t > 25) { d.a += .75; mud(1); }
    } else if (!d.end) {
      if (t % 14 === 0) sfx('motor'); if (t % 3 === 0) smoke(1, '#6a626c');
      if (d.n < 2) {
        const dir = d.dir = f.dir = d.n ? -D : D; d.v = d.n ? V : Math.min(V, d.v + 2.1); d.x += dir * d.v; mud(1);
        if (!d.hit && (d.x + dir * 222 * s - foe.x) * dir > 0) { d.hit = 1; const r = hitS(f, foe, 4.5, { kb: .4, keep: d.held, stop: 6 }); shake(15); sfx('heavy'); word(foe.x, GY - 460, d.n ? 'W HAYDE!' : 'TAK!', '#fff', d.n ? 66 : 76, 30); if (r === 2 && !d.held) { d.held = 1; if (foe.st !== 'puppet') set(foe, 'puppet'); foe.dir = -dir; } }
        else if (d.hit === 1 && (d.x - dir * 138 * s - foe.x) * dir > 0) { d.hit = 2; hitS(f, foe, 1.5, { kb: .1, keep: d.held, stop: 2 }); sfx('boing'); shake(8); }
        if ((d.x - G.cam.x) * dir > edge) { d.n++; d.hit = 0; const q = d.n === 1 ? D : -D; d.dir = -q; d.x = d.x1 = G.cam.x + q * edge; sfx(d.n === 1 ? 'skid' : 'rev'); sfx('honk'); if (d.n === 1) word(G.cam.x + q * (G.cam.w / 2 - 160), GY - 460, 'TIT TIIIT!', '#ffe14d', 50, 24); }
      } else { // and now with a jump
        const N = 34, u = ++d.j / N, x1 = foe.x - D * 40 * s, H = 125; d.dir = f.dir = D; d.x = lerp(d.x1, x1, u); d.y = -4 * H * u * (1 - u); d.r = -Math.atan(4 * H * (1 - 2 * u) / Math.abs(x1 - d.x1)) * .8; if (d.j < 5) mud(2);
        if (d.j >= N) {
          d.end = t; d.y = d.r = 0; d.jolt = 2.4; if (d.held) { d.held = 0; foe.sq = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; } hitS(f, foe, 11.5, { launch: 14, kb: 15, stop: 13 }); shake(30); G.flash = .45; sfx('crash'); sfx('skid'); word(foe.x, GY - 440, 'LADAAA!', '#ff6a4a', 94, 62); mud(9); smoke(5, '#e8d6c6'); smoke(5, '#e8d6c6', -1); d.cap = { x: d.x + D * 140 * s, y: GY - 50, vx: D * 9, vy: -13, a: 0 };
        }
      }
    } else {
      const p = t - d.end; d.x += D * Math.max(0, 16 - p * .85); if (p % 5 === 0 && p < 62) smoke(1, p % 2 ? '#fff' : '#cfc8cf', -.72); f.mood = 'win'; const q = d.cap; q.x += q.vx; q.y += q.vy; q.vy += .8; q.a += q.vx * .06; if (q.y > GY - 6) { q.y = GY - 6; q.vy *= -.5; q.vx *= .86; }
      if (p === 20) G.bub = G.bub.filter(b => b.at !== d.b);
      if (p === 24) { d.in = 0; f.gone = 0; f.x = clamp(d.x + D * 50 * s, -60, 1340); f.y = -90; f.vy = 0; f.dir = D; f.pose = copy(PO.jump); sfx('clank'); d.jolt = 1; }
      if (p > 24) f.ptgt = f.y < 0 ? PO.jump : { ...PO.idle, l: -.1, h: -.1, aN: [-.4, .5], aF: [1.4, 2.8 + Math.sin(t * .4) * .2] }; if (p === 40) sfx('keys');
      if (p === 66) { d.off = 1; puff(d.x - 110 * s, 16, '#e8e2da'); puff(d.x + 110 * s, 16, '#e8e2da'); sfx('poof'); } if (p > 76) G.sup.t = SUP.maysar.dur;
    }
    if (d.in) f.inv = Math.max(f.inv, 3);
    if (d.held) { const w = Math.sin(t * .5) * .16; foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = 'hurt'; foe.sq = lerp(foe.sq || 1, .4, .3); foe.ptgt = { ...PO.down, aN: [-1.5 + w, -1.9 + w * 2], aF: [1.9 - w, 2.5 - w], lN: [.2 + w, .1 + w] }; }
    if (d.n < 2 && !d.end) { const hump = w => d.held ? 34 * Math.exp(-(((d.x + d.dir * w * s - foe.x) / 52) ** 2)) : 0, a = hump(140), b = hump(-138); d.y = -(a + b) / 2; d.r = -Math.atan2(a - b, 278 * s); }
    if (was !== undefined && Math.abs(d.x - was) < 200) d.a += Math.abs(d.x - was) / (46 * s); if (d.b) { d.b[0] = d.x + d.dir * 14 * s; d.b[1] = GY + d.y - 262 * s; }
  },
  car(c, f, t, d) { c.save(); c.translate(d.x, GY + 14 + d.y - Math.abs(Math.sin(t * 1.3)) * 9 * d.jolt); c.fillStyle = `rgba(8,2,16,${.4 + d.y * .0014})`; c.beginPath(); c.ellipse(0, -d.y + 2, 235 * d.s, 14, 0, 0, TAU); c.fill(); c.scale(d.dir * d.s, d.s); c.rotate(d.r + Math.sin(t * 1.7) * .02 * d.jolt); const q = Math.sin(t * .32); ladaShape(c, d.dir, { a: d.a, mood: d.in ? d.end ? 'win' : t % 16 < 8 ? 'yell' : 'win' : '', bob: q * 2, nod: q * .07 }); c.restore(); if (d.v && !d.end) dashLines(c, d.x - d.dir * 170 * d.s, d.dir, t); },
  back(c, f, foe, t, d) { if (d.x !== undefined && !d.off && !d.held) SUP.maysar.car(c, f, t, d); },
  draw(c, f, foe, t, d) {
    if (d.held) SUP.maysar.car(c, f, t, d); if (d.cap && !d.off) { c.save(); c.translate(d.cap.x, d.cap.y); c.rotate(d.cap.a); c.fillStyle = '#c9d0c8'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 0, 17, 15, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(4, 0, 5, 0, TAU); c.stroke(); c.restore(); }
    if (!f.gone && (t < 0 || d.end && f.y >= 0)) { const h = world(f, joints(f).hF); keyRing(c, h[0] + f.dir * 6, h[1] - 6, Math.sin(t * .55) * 1.1); }
  } };

// Raafat: two claps, a charge, both hands on your head, then he shakes you, bumps you and swings you round
const headAt = (f, x, y) => { const h = joints(f).head, r = f.pose.l * .5 + f.pose.h, k = f.big || 1; return world(f, [h[0] + (x * Math.cos(r) - y * Math.sin(r)) * k, h[1] + (x * Math.sin(r) + y * Math.cos(r)) * k]); };
SUP.raafat = { dur: 460,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); },
  tick(f, foe, t, d) {
    const D = d.D ??= f.dir, go = p => { d.ph = p; d.pt = -1; }; f.hide = 'A'; f.pk = .4; d.ph ??= 'clap'; d.pt = (d.pt ?? -1) + 1; const p = d.pt;
    const side = x => clamp(f.x + f.dir * x, G.cam.x - G.cam.w / 2 + 190, G.cam.x + G.cam.w / 2 - 190); // words stay on the screen
    const clap = (u, close = 7) => { d.k = u < -close ? d.k || 0 : u <= 0 ? ((u + close) / close) ** 2 : u < 5 ? 1 : Math.max(0, 1 - (u - 4) / 9); }, dust = n => { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: f.x - f.dir * 40 + rnd(-20, 20), y: GY + 4, vx: -f.dir * rnd(1, 6), vy: rnd(-2, 0), r: rnd(10, 19), col: '#e8d6c6', t: 0, n: 22, g: 0 }); };
    if (d.ph === 'clap') { f.y = f.y > -4 ? 0 : f.y * .8; // t = -22 and t = 4
      const c = t < -10 ? t + 22 : t - 4, up = Math.max(0, d.k || 0); clap(c, 9); f.mood = c >= -2 && c < 9 ? 'yell' : 'norm'; d.on = clamp((t + 76) / 16, 0, 1); if (t === -76) f.dir = foe.x >= f.x ? 1 : -1;
      f.ptgt = { ...PO.idle, l: -.07 + up * .15, h: -.1 + up * .16, lN: [-.34 - up * .06, -.5 - up * .15], lF: [.4 + up * .1, -.02 - up * .12] }; if (t < 0) ease(f.pose, f.ptgt, .3);
      if (c === 0) { sfx('clap'); shake(t < 0 ? 7 : 11); d.ring = { t: 0, n: t < 0 ? 0 : 1 }; word(f.x + f.dir * 150, GY - 178, 'CLAP!', t < 0 ? '#fff' : '#ffe14d', t < 0 ? 58 : 74, 22); }
      if (t > 4) { const gap = (foe.x - f.x) * f.dir; if (gap < 300) f.x = clamp(lerp(f.x, foe.x - f.dir * 320, .14), -50, 1330); } if (t === 17) { go('run'); d.a = 0; facing(f, foe); G.bub = G.bub.filter(b => b.f !== f); }
    } else if (d.ph === 'run') {
      facing(f, foe); d.D = f.dir; const o = d.a / Math.PI | 0; d.a += .62; if ((d.a / Math.PI | 0) !== o) { sfx('stomp'); shake(5); } dust(1); f.mood = 'yell'; f.ptgt = { ...runPose(d.a, .34), h: -.12 }; f.x += f.dir * Math.min(27, 9 + p * 1.7, Math.max(0, (foe.x - f.x) * f.dir - 118));
      if ((foe.x - f.x) * f.dir <= 126) {
        const r = hitS(f, foe, 4, { kb: .5, stop: 9 }); sfx('clap'); shake(16);
        if (r === 2) { set(foe, 'puppet'); foe.dir = -f.dir; foe.vx = foe.vy = 0; d.held = 1; d.X = 118; d.Y = -headAt(foe, 0, 0)[1] + GY; go('hold'); word(side(300), GY - 392, 'GOTCHA!', '#fff', 56, 30); }
        else { hitS(f, foe, 19.5, { kb: 18, stop: 9 }); word(foe.x, GY - 420, 'DOFF!', '#fff', 76, 40); go('bye'); } // slapped away on the guard
      }
    } else if (d.ph === 'hold') {
      const s = Math.sin(p * .85); f.mood = p > 74 && p < 92 ? 'yell' : p < 20 ? 'norm' : 'win'; f.x += clamp(clamp(f.x, 264, 1016) - f.x, -5, 5); foe.mood = 'hurt'; d.Y = lerp(d.Y, 378, .16); d.X = lerp(d.X, p < 60 ? 116 : p < 74 ? 156 : p < 82 ? 134 : 124, .25);
      const q = p >= 22 && p < 58 ? 1 : 0; d.sx = q * s * 17; d.low = lerp(d.low || 0, p > 70 && p < 86 ? 1 : 0, .3); f.ptgt = p < 60 ? { ...PO.idle, l: -.04 + q * s * .07, h: -.12 - q * s * .06, lN: [-.42, -.55], lF: [.46, .02] } : p < 74 ? { ...PO.idle, l: -.26, h: -.36, lN: [-.45, -.6], lF: [.5, .02] } : p < 82 ? { ...PO.idle, l: .24, h: .3, lN: [-.55, -.7], lF: [.6, 0] } : { ...PO.idle, l: -.06, h: -.08 };
      foe.ptgt = { l: q * -s * .1, h: p > 74 ? -.3 : q * s * .22, r: 0, aN: [1.0 + s * .5, 1.3 + s * .7], aF: [-.5 - s * .5, -.2 - s * .7], lN: [Math.sin(p * .5) * .75, Math.sin(p * .5) * .75 - .5], lF: [-Math.sin(p * .5) * .75 + .1, -Math.sin(p * .5) * .75 - .4] };
      if (q && (p - 22) % 7 === 3) { hitS(f, foe, 1.1, { kb: .1, keep: 1, stop: 1 }); sfx('rope'); shake(6); }
      if (p === 77) { const h = headAt(foe, 30, 0); hitS(f, foe, 5, { kb: .1, keep: 1, stop: 9 }); sfx('clank'); burst(h[0], h[1], 1, '#ffb52e'); word(side(280), GY - 392, 'TOK!', '#ffe14d', 84, 30); shake(20); G.flash = .3; }
      if (p === 94) { go('spin'); d.q = 0; d.w = .06; }
    } else if (d.ph === 'spin') { // both turn like one piece: the facing goes 1 .. 0 .. -1 .. 0 .. 1
      const o = d.q / Math.PI | 0; d.w = Math.min(.46, d.w + .013); d.q += d.w; if ((d.q / Math.PI | 0) !== o) { sfx('whoosh'); dust(2); } const z = Math.cos(d.q), a = Math.abs(z) < .34 ? .34 * (z < 0 ? -1 : 1) : z; f.dir = d.D * a; foe.dir = -f.dir; f.mood = 'yell'; foe.mood = 'hurt'; d.sx = 0; d.X = lerp(d.X, 138, .1); d.Y = lerp(d.Y, 326, .1);
      f.ptgt = { ...PO.idle, l: -.16, h: -.1, lN: [-.3, -.4], lF: [.34, 0] }; const w = Math.sin(p * .9) * .12; foe.ptgt = { l: 0, h: -.2, r: Math.min(1.4, p * .05), aN: [.3 + w, .5 + w], aF: [-.2 - w, .1 - w], lN: [-.16 + w, -.3 + w], lF: [.2 - w, .05 - w] };
      if (d.q >= TAU * 3) { f.dir = d.D; foe.dir = -d.D; d.held = 0; set(foe, 'hurt'); foe.stun = 20; d.sx = 0; const h = headAt(foe, 0, 0); foe.x = clamp(foe.x + f.x + f.dir * d.X - h[0], -60, 1340); foe.y = Math.min(-1, foe.y); hitS(f, foe, 9, { launch: 12, kb: 19, stop: 10 }); sfx('gun'); shake(26); G.flash = .4; word(side(300), GY - 330, 'YALLA BYE!', '#ffe14d', 60, 46); go('bye'); }
    } else { // dusts his hands off
      f.mood = 'win'; const c = p < 35 ? p - 28 : p - 40; clap(c, 6); d.on = clamp((62 - p) / 10, 0, 1); f.ptgt = p < 14 ? { ...PO.idle, l: .22, h: .06, lN: [-.5, -.6], lF: [.6, .04] } : { ...PO.idle, l: -.05, h: -.08 }; if (c === 0) { sfx('clap'); d.ring = { t: 0, n: 0 }; } if (p > 62) G.sup.t = SUP.raafat.dur;
    }
    if (d.ring && ++d.ring.t > 16) d.ring = 0;
    if (d.held) { const h = headAt(foe, 0, 0), k = d.ph === 'spin' ? 1 : .55; foe.vx = foe.vy = 0; foe.x += (f.x + f.dir * d.X + (d.sx || 0) - h[0]) * k; foe.y = Math.min(0, foe.y + (GY - d.Y - h[1]) * k); }
  },
  arm(c, f, foe, t, d, far) {
    const L = LOOK[f.id], j = joints(f), k = scale(f), s = f.dir, S = world(f, far ? j.sF : j.sN), mid = [f.x + s * 70 * k, S[1] - 18 * k]; let T, a, m = far ? 1 : -1, z = .6 * k;
    if (d.held) { const u = headAt(foe, 0, -10), o = headAt(foe, 0, 0), e = 55 * LOOK[foe.id].w; T = headAt(foe, far ? -e : e - 14 * (d.low || 0), 26 + (far ? 0 : 34 * (d.low || 0))); a = Math.atan2(u[0] - o[0], o[1] - u[1]) + (far ? .16 : -.16) * Math.sign(s); m *= Math.sign(s); }
    else if (d.ph === 'run') { T = [S[0] + s * (far ? 96 : 112) * k, S[1] - (24 + Math.sin(d.a * 2 + (far ? 1 : 0)) * 9) * k]; a = .75 * s; m = s; }
    else if (d.ph === 'bye' && d.pt < 14) { T = [S[0] + s * (far ? 88 : 104) * k, S[1] - 30 * k]; a = 1.1 * s; m = s; }
    else { const q = d.k || 0, open = far ? [f.x + s * 148 * k, S[1] - 34 * k] : [f.x - s * 74 * k, S[1] - 40 * k], hit = [mid[0] + s * (far ? 8 : -3) * k, mid[1]]; T = [lerp(open[0], hit[0], q), lerp(open[1], hit[1], q)]; a = s * lerp(far ? .6 : -.5, far ? .34 : .5, q); m = far ? -s : s; }
    const on = d.held || d.ph === 'run' ? 1 : d.on ?? 1; if (on < 1) { const h = world(f, far ? j.hF : j.hN), e = on * on * (3 - 2 * on); T = [lerp(h[0], T[0], e), lerp(h[1], T[1], e)]; }
    let A = 54 * k, B = 52 * k; const dx = T[0] - S[0], dy = T[1] - S[1], n = Math.max(6, Math.hypot(dx, dy)); if (n > (A + B) * .985) { const q = n / (A + B) / .985; A *= q; B *= q; } const x = clamp((A * A - B * B + n * n) / (2 * n), -A, A), y = Math.sqrt(Math.max(0, A * A - x * x)), ux = dx / n, uy = dy / n, e1 = [S[0] + ux * x - uy * y, S[1] + uy * x + ux * y], e2 = [S[0] + ux * x + uy * y, S[1] + uy * x - ux * y], E = e1[1] > e2[1] ? e1 : e2; // elbow hangs down
    limb(c, S, E, T, 23 * L.b * k, 19 * L.b * k, L.skin, L.skin); seg(c, S, [lerp(S[0], E[0], .55), lerp(S[1], E[1], .55)], 28 * L.b * k, L.c1); if (far) { c.strokeStyle = 'rgba(15,5,25,.2)'; c.lineWidth = 26 * L.b * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...S); c.lineTo(...E); c.lineTo(...T); c.stroke(); }
    if (on < .35) { fist(c, T, L.skin, 0, 16 * k); return; } c.save(); c.translate(...T); c.rotate(a); c.scale((m < 0 ? -1 : 1) * z, z); c.translate(0, 8); c.lineWidth = 5; openHand(c, L.skin, L.shade); c.restore();
  },
  back(c, f, foe, t, d) {
    if (d.ph === 'spin') { c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = -d.q * d.D - i * 1.6; c.strokeStyle = `rgba(255,255,255,${.5 - i * .09})`; c.lineWidth = 9 - i; c.beginPath(); c.ellipse(f.x, GY - 296 + i * 26, 210 + i * 14, 34, 0, a, a + 1.1); c.stroke(); } }
    if (d.ph) SUP.raafat.arm(c, f, foe, t, d, 1);
  },
  draw(c, f, foe, t, d) {
    if (!d.ph) return; if (d.ph === 'run') dashLines(c, f.x, f.dir, t); SUP.raafat.arm(c, f, foe, t, d, 0);
    if (d.ring) { const k = d.ring.t / 16, S = world(f, joints(f).sN), x = f.x + f.dir * 72 * scale(f), y = S[1] - 40; c.strokeStyle = d.ring.n ? '#ffe14d' : '#fff'; c.lineCap = 'round'; c.globalAlpha = 1 - k; c.lineWidth = 8 * (1 - k) + 2; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, r = 40 + k * (d.ring.n ? 74 : 54); c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 26 * (1 - k)), y + Math.sin(a) * (r + 26 * (1 - k))); c.stroke(); } c.globalAlpha = 1; }
  } };

// Haysam: he calls a squirrel, it bites his hand, he winds up and throws it at your face
SUP.haysam = { dur: 460,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); },
  tick(f, foe, t, d) {
    const q = d.q ??= { x: clamp(f.x - f.dir * 330, -190, 1470), y: GY - 28, m: 'run', dir: f.dir, h: 0 }, go = p => { d.ph = p; d.pt = -1; }, hand = () => world(f, joints(f).hN), face = () => headAt(foe, 0, 0), side = x => clamp(x, G.cam.x - G.cam.w / 2 + 190, G.cam.x + G.cam.w / 2 - 190); f.pk = .4;
    if (t < 0) { // here, squirrel... no, not my hand
      if (t < -50) { f.mood = 'win'; f.y = 0; f.ptgt = { ...PO.idle, l: .2, h: .2, aN: [.75, 1.3 + Math.sin(t * .8) * .12], aF: [.1, .5], lN: [-.35, -.6], lF: [.45, .02] }; if (t === -76) word(side(f.x + f.dir * 120), GY - 400, 'bss bss', '#fff', 46, 26); }
      const X = f.x + f.dir * 40; if (t < -59) { q.x += clamp((X - q.x) / Math.max(1, -59 - t), -24, 24); if (t % 6 === 0) sfx('tip'); } else if (t < -50) { const h = hand(), u = (t + 59) / 9; q.m = 'fly'; q.h = -.7; q.x = lerp(X, h[0], u); q.y = lerp(GY - 28, h[1], u) - Math.sin(u * Math.PI) * 36; if (t === -59) sfx('squeak'); }
      if (t === -50) { q.m = 'bite'; const h = hand(); sfx('chomp'); sfx('squeak'); shake(12); burst(h[0], h[1], 0, '#ffb52e'); word(side(f.x + f.dir * 190), GY - 120, 'CHOMP!', '#ffb52e', 62, 30); }
      if (t >= -50) { SUP.haysam.ouch(f, t); f.y = t === -1 ? 0 : -Math.abs(Math.sin((t + 50) * .32)) * 24; if (t === -32) word(side(f.x), GY - 440, 'AYYYY!', '#fff', 70, 40); if (t % 14 === 0) sfx('squeak'); } return;
    }
    d.ph ??= 'shake'; d.pt = (d.pt ?? -1) + 1; const p = d.pt;
    if (d.ph === 'shake') { f.y = f.vy = 0; facing(f, foe); q.dir = f.dir; SUP.haysam.ouch(f, t); if (p === 8) sfx('squeak'); if (p > 16) { go('wind'); } }
    else if (d.ph === 'wind') { // two big circles with the arm, over the top
      const u = (p + 1) / 24, a = 1.55 - (TAU * 2 - .5) * u * u, o = d.o || 0; d.o = (1.55 - a) / TAU * 2 | 0; if (d.o !== o) { sfx('whip'); shake(4); } f.mood = 'yell'; f.pk = .6; f.pose.aN = [a, a]; f.ptgt = { ...PO.idle, l: -.2 + Math.cos(a) * -.16, h: -.12, aN: [a, a], aF: [.9, 1.8], lN: [-.5, -.7], lF: [.55, .1] };
      if (p >= 23) { const h = hand(); f.pose.aN = [a + TAU * 2, a + TAU * 2]; Object.assign(q, { m: 'fly', x: h[0], y: h[1], h: 0 }); facing(f, foe); q.dir = f.dir; d.n0 = Math.max(60, Math.abs(foe.x - h[0])); sfx('whoosh'); sfx('squeal'); word(side(f.x - f.dir * 70), GY - 415, 'KHOD!', '#ffe14d', 68, 34); shake(10); go('fly'); }
    } else {
      if (d.ph === 'fly') {
        const T = face(), n = (T[0] - q.x) * q.dir, s = Math.min(42, Math.max(0, n)); d.tr = [...(d.tr || []), [q.x, q.y]].slice(-7); q.h += .55; q.y = lerp(q.y, T[1], n > 0 ? s / n : 1); q.x += q.dir * s; d.arc = Math.sin(clamp(1 - n / d.n0, 0, 1) * Math.PI) * 46;
        if (n <= 58) {
          const r = hitS(f, foe, 5, { kb: .1, stop: 6 }); d.tr = 0; d.arc = 0;
          if (r === 2) { set(foe, 'puppet'); foe.vx = foe.vy = 0; d.held = 1; d.X = foe.x; q.m = 'face'; q.look = q.sit = 0; sfx('chomp'); shake(14); word(side(foe.x), GY - 455, 'SPLAF!', '#fff', 70, 30); go('face'); }
          else { hitS(f, foe, 18.5, { kb: 16, stop: 9 }); word(side(foe.x), GY - 420, 'BONK!', '#fff', 74, 36); sfx('squeak'); Object.assign(q, { x: foe.x - q.dir * 70, vx: -q.dir * 5, vy: -12 }); go('off'); }
        }
      } else if (d.ph === 'face') { // you run around with a squirrel on your face
        const s = Math.sin(p * .8), z = p > 52; foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = z && p < 74 ? 'hurt' : 'yell'; if (p === 1 || p === 27) foe.dir *= -1; if (p === 52) foe.dir = -q.dir;
        if (!z) { foe.x = clamp(d.X + Math.sin(p * .121) * q.dir * 78, -50, 1330); if (p % 8 === 0) sfx('tip'); }
        foe.ptgt = z ? { ...PO.dizzy, l: Math.sin(p * .3) * .1, h: -.08, aN: [.5, 1.1], aF: [.6, 1.2] } : { ...runPose(p * .42, -.06 + s * .08), h: s * .16, aN: [2.0 + s * .3, 3.4 + s * .3], aF: [2.2 - s * .3, 3.3 - s * .3] };
        const i = [8, 17, 26, 35, 44].indexOf(p); if (i >= 0) { const T = face(); hitS(f, foe, 1.2, { kb: .1, keep: 1, stop: 1 }); for (const b of G.parts) if (b.kind === 'burst' && !b.t) { b.x = T[0]; b.y = T[1] - 20; } sfx(i % 2 ? 'chomp' : 'scratch'); shake(5); word(T[0] + [-90, 100, -80, 90, 0][i], T[1] - [60, 90, 100, 60, 120][i], ['KRRSH', 'chomp', 'KRRSH', 'chomp', 'KRRSH'][i], i % 2 ? '#ffb52e' : '#fff', 42, 22); for (let k = 0; k < 5; k++) G.parts.push({ x: T[0], y: T[1] - 50, vx: rnd(-7, 7), vy: rnd(-8, -2), r: rnd(3, 6), col: LOOK[foe.id].hair || SQ.fur, t: 0, n: 26, g: .4 }); }
        q.look = p > 54 && p < 72 ? 1 : 0; if (p === 55) sfx('ting'); q.sit = p > 72 ? 1 : 0;
        if (p === 79) { const T = face(); d.held = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -q.dir; hitS(f, foe, 12.5, { launch: 12, kb: 16, stop: 12 }); sfx('boing'); sfx('heavy'); G.flash = .4; shake(24); burst(T[0], T[1], 1); word(side(foe.x - q.dir * 40), GY - 440, 'BOOF!', '#ffe14d', 88, 44); d.claw = 1; Object.assign(q, { m: 'fly', x: T[0] - q.dir * 60, y: T[1], vx: -q.dir * 9, vy: -13, h: 0 }); go('off'); }
      } else { // it runs home past him, and he wants nothing to do with it
        if (q.m === 'fly') { q.x += q.vx; q.y += q.vy; q.vy += .95; q.h -= .42; if (q.y >= GY - 28) { q.y = GY - 28; q.m = 'run'; q.h = 0; q.dir *= -1; sfx('land'); sfx('squeak'); } } else { q.x += q.dir * Math.min(17, 6 + p * .3); if (p % 7 === 0) sfx('tip'); }
        if (p > 66 && Math.abs(q.x - f.x) > 190 || p > 120) G.sup.t = SUP.haysam.dur;
      }
      const w = Math.sin(t * .5), near = d.ph === 'off' && q.m === 'run' && Math.abs(q.x - f.x) < 170; if (near && !d.eek) { d.eek = 1; word(side(f.x), GY - 435, 'AY!', '#fff', 62, 30); }
      if (d.ph === 'fly' || d.ph === 'face' && p < 8) { f.mood = 'yell'; f.pk = .5; f.ptgt = { ...PO.idle, l: .34, h: .04, aN: [1.7, 1.6], aF: [-.4, .5], lN: [-.6, -.8], lF: [.66, .08] }; }
      else if (near) { f.mood = 'yell'; f.ptgt = { ...PO.idle, l: -.3, h: -.1, aN: [2.2 + w * .2, 3.0], aF: [2.1 - w * .2, 2.9], lN: [.9, -.9], lF: [-.05, -.12] }; } // up on one leg
      else { f.mood = d.ph === 'face' ? 'win' : 'norm'; f.ptgt = d.ph === 'face' ? { ...PO.idle, l: -.06 + w * .04, h: -.14 + w * .06, aN: [.55 + w * .3, 1.3 + w * .5], aF: [1.3, 1.65] } : { ...PO.idle, l: .06, h: .1, aN: [.75, 2.75 + w * .06], aF: [.7, 2.2] }; if (d.ph === 'off' && t % 9 === 0) { const h = hand(); G.parts.push({ kind: 'steam', x: h[0] + f.dir * 14, y: h[1] - 6, vx: f.dir * 1.6, vy: -.6, r: 8, col: '#fff', t: 0, n: 18, g: 0 }); } } // blows on it
    }
  },
  ouch(f, t) { const s = Math.sin(t * .62), k = Math.sin(t * .32); f.mood = 'yell'; f.pk = .5; f.ptgt = { ...PO.idle, l: -.1 + s * .06, h: -.18 + s * .08, aN: [1.5 + s * .34, 1.65 + s * .55], aF: [.7 - s * .2, 2.7], lN: k > 0 ? [.5, -.9] : [-.2, -.35], lF: k > 0 ? [.1, -.05] : [.8, -.6] }; },
  draw(c, f, foe, t, d) {
    const q = d.q; if (!q) return; const h = world(f, joints(f).hN);
    if (d.ph === 'fly' || d.ph === 'face' || d.ph === 'off') { const r = 17 + Math.sin(t * .4) * 3; c.fillStyle = 'rgba(255,60,40,.5)'; c.beginPath(); c.arc(h[0], h[1], r, 0, TAU); c.fill(); c.strokeStyle = '#ff4a33'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * .02; c.beginPath(); c.moveTo(h[0] + Math.cos(a) * (r + 6), h[1] + Math.sin(a) * (r + 6)); c.lineTo(h[0] + Math.cos(a) * (r + 13), h[1] + Math.sin(a) * (r + 13)); c.stroke(); } }
    if (d.claw) { const e = [[-18, -30], [0, -34], [18, -30]]; c.lineCap = 'round'; for (const [w, col] of [[7, 'rgba(120,20,30,.35)'], [3.5, '#d6323f']]) { c.strokeStyle = col; c.lineWidth = w; for (const [x, y] of e) { c.beginPath(); c.moveTo(...headAt(foe, x + 10, y + 14)); c.lineTo(...headAt(foe, x - 4, y + 58)); c.stroke(); } } }
    if (q.m === 'face') { const T = headAt(foe, 6, 8), u = headAt(foe, 6, -40); squirrelBack(c, T[0], T[1], Math.atan2(u[0] - T[0], T[1] - u[1]), 1.16 * (foe.big ? 1.3 : 1), t, q.look, q.sit); return; }
    if (q.m === 'bite') { const a = d.ph === 'wind' ? f.pose.aN[1] - .3 * clamp(d.pt / 10, 0, 1) : Math.sin(t * .62 - 1.1) * .75; squirrel(c, h[0], h[1] + 4, q.dir, 'bite', t, a); if (d.ph === 'wind' && d.pt > 9) { const s = world(f, joints(f).sN), g = Math.atan2(h[1] - s[1], h[0] - s[0]); c.lineCap = 'round'; for (const [r, w, o] of [[120, 12, .6], [168, 8, .4]]) { c.strokeStyle = `rgba(255,255,255,${o})`; c.lineWidth = w; c.beginPath(); c.arc(s[0], s[1], r, g + f.dir * -.25, g - f.dir * 1.5, f.dir > 0); c.stroke(); } } return; }
    if (d.ph === 'fly' && d.tr) { c.lineCap = 'round'; for (let i = 1; i < d.tr.length; i++) for (const o of [-20, 8, 30]) { c.strokeStyle = `rgba(255,${o > 0 ? 255 : 225},${o > 0 ? 255 : 77},${i / d.tr.length * .7})`; c.lineWidth = 6; c.beginPath(); c.moveTo(d.tr[i - 1][0] - q.dir * 40, d.tr[i - 1][1] + o - d.arc); c.lineTo(d.tr[i][0] - q.dir * 40, d.tr[i][1] + o - d.arc); c.stroke(); } }
    if (q.m === 'run') { c.fillStyle = 'rgba(8,2,16,.3)'; c.beginPath(); c.ellipse(q.x, GY + 8, 46, 7, 0, 0, TAU); c.fill(); } squirrel(c, q.x, q.y - (d.arc || 0), q.dir, q.m, t, q.h);
  } };

// Khal Khal's motorcycle, nose to the right, 0,0 on the ground between the wheels. o.mood puts him on it, o.fire = flame from the exhaust, o.rev = 0..1
const TIP = [-216, -92];
function motoShape(c, D, o) {
  const L = LOOK.khal, RED0 = '#c4365c', R = seeded(5), wheel = (x, a, fast) => {
    c.save(); c.translate(x, -43); c.fillStyle = '#1b1b21'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.fill(); c.stroke(); c.rotate(a); c.strokeStyle = '#46464f'; c.lineWidth = 5; c.setLineDash([6, 7.300]); c.beginPath(); c.arc(0, 0, 37, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#d3d8e0'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#33353e'; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill();
    if (fast) { c.strokeStyle = 'rgba(214,220,230,.75)'; c.lineWidth = 4; for (const r of [9, 15]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r, i * 2.1 + r, i * 2.1 + r + 1.3); c.stroke(); } } else { c.strokeStyle = '#d3d8e0'; c.lineWidth = 8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 3) * 23, Math.sin(i * TAU / 3) * 23); c.stroke(); } }
    c.fillStyle = '#eef1f5'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  c.lineJoin = c.lineCap = 'round';
  const T = o.lean ?? .3, hip = [-66, -172 + (o.bob || 0)], P = (x, y) => [hip[0] + x * Math.cos(T) - y * Math.sin(T), hip[1] + x * Math.sin(T) + y * Math.cos(T)], grip = [26, -229], b = L.b, arm = (S, G, far) => { // elbow hangs down
    const A = 54, B = 54, dx = G[0] - S[0], dy = G[1] - S[1], n = Math.min(A + B - 2, Math.hypot(dx, dy)), q = Math.atan2(dy, dx), k = Math.acos(clamp((A * A + n * n - B * B) / (2 * A * n), -1, 1)), E = [S[0] + Math.cos(q + k) * A, S[1] + Math.sin(q + k) * A]; limb(c, S, E, G, 27 * b, 23 * b, L.c1, L.c1); seg(c, mix(E, G, .8), mix(E, G, .84), 17, L.c2); if (far) { c.strokeStyle = 'rgba(15,5,25,.22)'; c.lineWidth = 27 * b; c.beginPath(); c.moveTo(...S); c.lineTo(...E); c.lineTo(...G); c.stroke(); } fist(c, G, L.skin, 1.5, 15); };
  if (o.mood) arm(P(41, -98), [40, -233], 1);
  c.strokeStyle = INK; c.lineWidth = 17; c.stroke(P2('M98,-140 L130,-43')); c.strokeStyle = '#3a3b45'; c.lineWidth = 10; c.stroke(P2('M98,-140 L130,-43')); // fork
  wheel(130, o.a, o.fast); wheel(-114, o.b ?? o.a, o.fast || o.burn); c.strokeStyle = '#50525d'; c.lineWidth = 6; c.stroke(P2('M124,-62 L130,-43'));
  fs(c, P2('M-132,-58 L-44,-92 L-26,-52 L-60,-36 L-118,-34Z'), '#26262e', 4); fs(c, P2('M-86,-60 a15,15 0 1 0 30,0 a15,15 0 1 0 -30,0Z'), '#3d3f49', 3);
  c.strokeStyle = INK; c.lineWidth = 9; c.stroke(P2('M-182,-160 L-236,-170 L-230,-152 L-186,-146 M-214,-166 l3,13')); c.strokeStyle = '#3b3d47'; c.lineWidth = 4; c.stroke(P2('M-182,-160 L-236,-170 L-230,-152 L-186,-146 M-214,-166 l3,13')); // rack
  fs(c, P2('M-34,-142 C-40,-112 -40,-84 -28,-62 L-58,-72 C-72,-92 -86,-100 -92,-104 L-60,-142Z'), '#1d1d25', 3.5); fs(c, P2('M74,-208 L54,-202 C48,-176 50,-104 58,-66 L82,-84 C70,-126 70,-168 80,-204Z'), '#22222a', 3.5);
  const red = c.createLinearGradient(0, -170, 0, -100); red.addColorStop(0, RED0); red.addColorStop(1, '#6d1433'); fs(c, P2('M-44,-138 L-198,-162 C-204,-148 -198,-134 -186,-130 C-140,-122 -104,-108 -78,-90 C-62,-98 -48,-116 -44,-138Z'), red, 4); fs(c, P2('M-203,-154 L-192,-152 L-190,-134 L-200,-137Z'), '#ff5a3c', 2.5);
  const grey = c.createLinearGradient(0, -140, 0, -40); grey.addColorStop(0, '#8b909e'); grey.addColorStop(1, '#5b606e'); fs(c, P2('M178,-102 C176,-82 160,-80 134,-90 C114,-95 100,-86 93,-68 C86,-50 78,-41 60,-41 L-34,-41 C-52,-41 -62,-52 -76,-70 C-98,-98 -142,-114 -190,-124 L-192,-142 C-140,-134 -96,-120 -72,-99 C-58,-85 -48,-71 -30,-67 L44,-67 C60,-70 66,-86 72,-106 C92,-124 142,-126 178,-102Z'), grey, 4); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.stroke(P2('M-26,-61 L46,-61 M86,-104 C104,-114 140,-114 162,-103 M-180,-134 C-138,-126 -104,-112 -82,-96')); fs(c, P2('M-30,-70 H52 V-64 H-30Z'), '#15151a', 2);
  const g = c.createLinearGradient(70, -210, 170, -100); g.addColorStop(0, '#8e1f41'); g.addColorStop(.45, RED0); g.addColorStop(.7, '#a32549'); g.addColorStop(1, '#6b1230'); fs(c, P2('M178,-106 C174,-138 142,-192 106,-211 C92,-217 76,-213 72,-202 L66,-150 C66,-130 70,-116 80,-109 C112,-122 150,-120 178,-106Z'), g, 4);
  c.strokeStyle = 'rgba(255,215,228,.75)'; c.lineWidth = 5; c.stroke(P2('M112,-198 C134,-182 152,-156 160,-134')); c.lineWidth = 3; c.stroke(P2('M94,-203 L101,-201')); c.fillStyle = '#e8c9d2'; for (const [x, y] of [[96, -132], [118, -138], [104, -152]]) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); }
  fs(c, P2('M-20,-150 C-22,-168 -44,-172 -66,-168 L-150,-177 C-178,-180 -198,-170 -196,-158 C-194,-148 -178,-148 -166,-148 L-50,-136 C-32,-134 -20,-138 -20,-150Z'), '#272832', 4); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; c.stroke(P2('M-182,-168 C-160,-174 -120,-168 -92,-165'));
  fs(c, P2('M-184,-169 L-96,-160 L-96,-139 L-184,-149Z'), '#39b27a', 2.5); c.save(); c.translate(-140, -154); c.rotate(.105); c.scale(D, 1); c.font = '800 19px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0c2a1c'; c.fillText('KHAL KHAL', 0, 1); c.restore(); // the green sticker
  // the loud part: a fat chrome exhaust
  if (o.fire > .04) { const f = o.fire, z = 1 + R() * .1 + Math.sin(o.t * 2.3) * .16; for (const [k, col] of [[1, '#ff5a1f'], [.7, '#ffb52e'], [.38, '#fff3c0']]) { c.fillStyle = col; c.globalAlpha = Math.min(1, f * 1.8); c.fill(P2(`M${TIP[0] + 6},${TIP[1] - 15 * k} C${TIP[0] - 34 * f * z},${TIP[1] - 30 * k} ${TIP[0] - 60 * f * z * k},${TIP[1] - 8} ${TIP[0] - 118 * f * z * k},${TIP[1] - 14} C${TIP[0] - 70 * f * z * k},${TIP[1] + 8} ${TIP[0] - 30 * f * z},${TIP[1] + 26 * k} ${TIP[0] + 8},${TIP[1] + 15 * k}Z`)); } c.globalAlpha = 1; }
  c.strokeStyle = INK; c.lineWidth = 17; c.stroke(P2('M-50,-50 C-64,-44 -78,-56 -92,-68')); c.strokeStyle = '#a7adba'; c.lineWidth = 10; c.stroke(P2('M-50,-50 C-64,-44 -78,-56 -92,-68')); const ch = c.createLinearGradient(-150, -104, -146, -62); ch.addColorStop(0, '#f8fafc'); ch.addColorStop(.35, '#aeb5c2'); ch.addColorStop(.55, '#e9edf2'); ch.addColorStop(1, '#6f7686'); fs(c, P2('M-84,-80 L-88,-58 L-206,-76 C-215,-84 -214,-106 -204,-110Z'), ch, 4); c.strokeStyle = 'rgba(30,30,44,.5)'; c.lineWidth = 3; c.stroke(P2('M-108,-85 L-111,-61 M-186,-104 L-189,-74')); c.save(); c.translate(...TIP); c.rotate(.14); c.fillStyle = '#15121a'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(5, 0, 8, 17, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
  if (o.mood) { // the rider: legs behind the shield, both hands on the bars
    const leg = (H, K, F, far) => { limb(c, H, K, F, 37 * b, 28 * b, L.pants, L.pants); if (far) { c.strokeStyle = 'rgba(15,5,25,.28)'; c.lineWidth = 34 * b; c.beginPath(); c.moveTo(...H); c.lineTo(...K); c.lineTo(...F); c.stroke(); } foot(c, F, 0, L, 0); }; leg([hip[0] + 14, hip[1] + 2], [12, -158], [22, -84], 1); if (o.kick) leg([hip[0] - 8, hip[1]], [-44, -112 - o.kick * 26], [-66, -44 - o.kick * 34], 0); else leg([hip[0] - 8, hip[1]], [-2, -150], [4, -82], 0);
    c.save(); c.translate(...hip); c.rotate(T); torso(c, { id: 'khal', dir: D }, L, ''); c.restore(); const h = P(5, -176); c.save(); c.translate(...h); c.rotate(T * .4 + (o.nod || 0)); if (o.big) c.scale(o.big, o.big); c.drawImage(headSprite('khal', o.mood, ''), -SW / 2, -132, SW, SH); c.restore();
  }
  c.strokeStyle = INK; c.lineWidth = 13; c.stroke(P2('M76,-200 L70,-226')); fs(c, P2('M44,-226 C58,-248 92,-256 114,-242 C124,-235 126,-222 121,-212 C104,-204 78,-206 58,-214Z'), g, 4); fs(c, P2('M110,-242 C126,-238 132,-222 124,-210 L107,-209 C103,-220 104,-234 110,-242Z'), o.rev ? '#fffbe0' : '#e9eff2', 3); fs(c, P2('M76,-230 C86,-238 98,-238 103,-233 L101,-217 C92,-213 83,-215 77,-219Z'), '#ff9d2b', 3); c.strokeStyle = 'rgba(255,215,228,.7)'; c.lineWidth = 3.5; c.stroke(P2('M60,-232 C72,-244 90,-247 102,-243'));
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke(P2('M50,-216 L16,-208')); seg(c, [52, -224], [14, -230], 11, '#2b2c35');
  if (o.mood) arm(P(-41, -98), grip, 0);
}
// kick, kick, ROAR, over you twice, then he parks the back wheel on you and opens the throttle
const EARS = { l: -.06, h: .16, r: 0, aN: [-2.0, 2.5], aF: [2.0, 3.7], lN: [-.3, -.55], lF: [.42, -.06] };
SUP.khal = { dur: 900,
  pre(f) { G.bub = G.bub.filter(b => b.f !== f); for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); }, // he says it on the bike
  tick(f, foe, t, d) {
    if (!d.D) { // no room behind him: he jumps over you and starts from the open side
      d.D = f.dir; d.s = clamp(G.cam.w / 1100, .85, 1); const z = 340 * d.s, lo = Math.max(-120, G.cam.x - G.cam.w / 2 + 200 * d.s), hi = Math.min(1400, G.cam.x + G.cam.w / 2 - 200 * d.s), at = D => D > 0 ? Math.min(f.x, foe.x - z) : Math.max(f.x, foe.x + z), out = x => Math.max(lo - x, x - hi, 0);
      if (out(at(d.D)) > 70 && out(foe.x + d.D * z) < out(at(d.D))) { d.D *= -1; d.flip = 1; d.x1 = foe.x - d.D * z; } d.x1 = clamp(d.x1 ?? at(d.D), lo, hi);
    }
    const D = d.D, s = d.s, go = p => { d.ph = p; d.pt = -1; }, edge = G.cam.w / 2 + 260 * s, V = edge * 2 / 38, was = d.x, lim = x => clamp(x, G.cam.x - G.cam.w / 2 + 200, G.cam.x + G.cam.w / 2 - 200);
    if (was === undefined) { d.x = d.x1; d.x0 = f.x; d.dir = D; d.a = d.b = d.y = d.r = d.w = d.v = d.j = d.n = d.rev = d.fire = d.kick = d.hit = d.held = 0; d.rings = []; d.ph = 'kick'; }
    const tip = SUP.khal.at(d, TIP[0], TIP[1]), smoke = (n, col, r = 1) => { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: tip[0], y: tip[1], vx: -d.dir * rnd(2, 7), vy: rnd(-2.2, .4), r: rnd(9, 18) * r, col, t: 0, n: 30, g: 0 }); };
    const loud = n => { d.rings.push({ x: tip[0], y: tip[1], t: 0, n }); d.fire = 1; shake(6 + n * 6); smoke(2, '#4a434d'); }, plug = k => { if (foe.y === 0 && foe.st === 'idle') ease(foe.pose, EARS, k); }, cry = (s, col, z, n) => { G.parts = G.parts.filter(q => !q.sub); word(G.cam.x, GY + 44, s, col, z, n); Object.assign(G.parts[G.parts.length - 1], { sub: 1, vy: 0 }); }, khal = z => cry('KHAL KHAL!', '#ffe14d', z, 38); // big words run along the bottom, clear of the health bars
    const low = () => { for (const b of G.parts) if (b.kind === 'burst' && !b.t) b.y = GY - 70; }, over = () => { const r = hitS(f, foe, 4, { kb: .4, keep: d.held, stop: 6 }); low(); shake(16); sfx('heavy'); if (r === 2 && !d.held) { d.held = 1; if (foe.st !== 'puppet') set(foe, 'puppet'); foe.dir = -D; foe.stain = '#2c2830'; } return r; };
    d.j *= .86; d.fire *= .84; d.kick *= .8; f.pk = .4; f.mood = 'yell'; for (const q of d.rings) q.t++; d.rings = d.rings.filter(q => q.t < 20);
    if (t < 0) {
      if (t === -76) { d.on = 1; puff(d.x, 14, '#e8e2da'); sfx('poof'); d.fx = clamp(d.x - D * 60 * s, -60, 1340); }
      if (t < -62) { const k = (t + 78) / 16; f.x = lerp(d.x0, d.fx ?? d.x0, k); f.y = -Math.sin(k * Math.PI) * (d.flip ? 330 : 130); f.ptgt = PO.jump; }
      if (t === -62) { f.x = d.fx; f.y = f.vy = 0; f.dir = D; if (d.flip && foe.y === 0 && foe.st !== 'puppet') facing(foe, f); f.gone = 1; d.in = 1; d.j = 1.2; sfx('land'); }
      if (t === -57 || t === -45) { sfx('kick'); d.kick = 1; d.j = .8; word(lim(d.x), GY - 470 * s, 'tk tk tk', '#fff', 44, 20); } if (t === -49 || t === -38) { smoke(3, '#8a828c'); d.j = .5; }
      if (t === -34) { d.kick = 1; d.run = 1; sfx('bang'); loud(2); loud(1); G.flash = .3; cry('BRRRAAAAP!', '#ffe14d', 68, 44); d.at = SUP.khal.at(d, -8, -345); G.bub.push({ f, s: LOOK[f.id].line, t: 0, n: 999, hd: d.at }); }
      if (t >= -34) { const q = (t + 34) % 17; d.rev = q < 11 ? Math.min(1, .45 + q * .09) : Math.max(.4, 1 - (q - 10) * .11); if (q === 5) loud(1); d.j = Math.max(d.j, .5 + d.rev * .5); plug(.34); foe.mood = foe.y === 0 && foe.st === 'idle' ? 'hurt' : foe.mood; }
    } else {
      d.pt = (d.pt ?? -1) + 1; if (d.ph === 'kick') go('rev'); const p = d.pt, E = -D;
      if (d.ph === 'rev' || p < 0) { d.rev = lerp(d.rev, 1, .3); d.b += .9; plug(.62); G.parts.push({ kind: 'steam', x: SUP.khal.at(d, -150, 0)[0], y: GY + 6, vx: -D * rnd(2, 8), vy: rnd(-2, 0), r: rnd(12, 24), col: '#efeaf0', t: 0, n: 28, g: 0 }); if (p === 3) loud(2); if (p > 13) go('run'); }
      else if (d.ph === 'run') { // front wheel in the air, then down on you
        f.dir = D; d.rev = .82 + Math.sin(p * .5) * .1; d.v = Math.min(V, d.v + 3.4); d.x += D * d.v; d.w = lerp(d.w, (foe.x - d.x) * D > 250 * s ? -.5 : 0, .22); if (p === 1) loud(1);
        if (!d.hit && (d.x + D * 168 * s - foe.x) * D > 0) { d.hit = 1; d.w *= .3; over(); khal(62); } else if (d.hit === 1 && (d.x - D * 114 * s - foe.x) * D > 0) { d.hit = 2; hitS(f, foe, 1, { kb: .1, keep: d.held, stop: 2 }); low(); sfx('boing'); shake(8); }
        if ((d.x - G.cam.x) * D > edge) go('turn');
      } else if (d.ph === 'turn') { d.rev = p < 6 ? lerp(d.rev, .35, .3) : lerp(d.rev, .9, .3); if (p === 3) sfx('skid'); if (p === 9) sfx('meep'); if (p > 13) { d.dir = E; d.x = G.cam.x - E * edge; d.v = V; d.hit = d.w = 0; go('back'); } }
      else if (d.ph === 'back') { // comes back and brakes with the back wheel on your belly
        f.dir = E; d.rev = .9; const X = foe.x + E * (114 * s - 50), left = (X - d.x) * E; d.x += E * (d.held ? Math.min(V, Math.max(3, left * .24)) : V);
        if (!d.hit && (d.x + E * 168 * s - foe.x) * E > 0) { d.hit = 1; const r = over(); khal(66); if (r !== 2) { hitS(f, foe, 14.5, { kb: 16, stop: 9 }); word(lim(foe.x), GY - 330, 'BONK!', '#fff', 74, 36); d.v = V * .7; go('done'); } }
        if (d.held && d.hit && left < 8) { d.x = X; sfx('skid'); go('burn'); }
        f.x = lerp(f.x, clamp(d.x, -60, 1340), .08);
      } else if (d.ph === 'burn') { // RAN TAN TAN TAN
        d.rev = p % 6 < 4 ? 1 : .8; d.b += 1.3; d.j = 1.1; if (p % 9 === 0) { const i = p / 9 | 0; loud(1); word(lim(foe.x - E * (i % 2 ? 260 : 130)), GY - 215 - i % 3 * 72, i ? 'TAN' : 'RAN', i % 2 ? '#ffb52e' : '#fff', 52 + i * 3, 20); } if (p === 14) khal(70);
        for (let i = 0; i < 2; i++) G.parts.push({ kind: 'steam', x: foe.x - E * rnd(50, 90), y: GY - rnd(6, 40), vx: -E * rnd(3, 10), vy: rnd(-3.4, -.4), r: rnd(16, 32), col: i ? '#fff' : '#d5ced6', t: 0, n: 34, g: 0 }); if (p % 3 === 0) G.parts.push({ x: foe.x - E * 50, y: GY - 34, vx: -E * rnd(6, 13), vy: rnd(-8, -2), r: rnd(3, 6), col: '#22222a', t: 0, n: 24, g: .5 });
        if (p % 10 === 5) { hitS(f, foe, .9, { kb: 0, keep: 1, stop: 0 }); G.parts = G.parts.filter(b => b.kind !== 'burst'); } f.x = lerp(f.x, clamp(d.x, -60, 1340), .08);
        if (p >= 49) { f.dir = D; d.held = 0; foe.sq = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = E; hitS(f, foe, 10, { launch: 14, kb: 15, stop: 12 }); f.dir = E; sfx('bang'); loud(3); shake(28); G.flash = .45; cry('BRAAAAAP!', '#ff6a4a', 72, 44); d.v = 15; go('done'); }
      } else { // wheelie to a stop, one last bang from the exhaust
        d.v *= .93; d.x += E * d.v; d.w = lerp(d.w, p < 16 ? -.62 : 0, .16); d.rev = p < 16 ? 1 - p * .03 : p < 30 ? lerp(d.rev, .12, .2) : .06; f.mood = p < 16 ? 'yell' : 'win'; if (p === 17) { sfx('land'); d.j = 1; } if (p > 28 && p % 7 === 0 && !d.off) { d.j = .45; smoke(1, '#8a828c', .7); } f.x = lerp(f.x, clamp(d.x - E * 60 * s, -60, 1340), .16);
        if (p === 40) { sfx('bang'); loud(2); smoke(5, '#2f2a33', 1.4); word(lim(tip[0]), tip[1] - 90, 'PAF!', '#fff', 60, 26); d.j = 1.4; }
        if (p === 56) { d.off = 1; d.in = d.run = 0; puff(d.x, 20, '#e8e2da'); sfx('poof'); G.bub = G.bub.filter(b => b.hd !== d.at); f.gone = 0; f.x = clamp(d.x - E * 60 * s, -60, 1340); f.y = -70; f.vy = 0; f.pose = copy(PO.jump); }
        if (p > 56) f.ptgt = f.y < 0 ? PO.jump : { ...PO.win, l: -.08 }; if (p > 74) G.sup.t = SUP.khal.dur;
      }
    }
    if (d.in) f.inv = Math.max(f.inv, 3); if (d.at) [d.at[0], d.at[1]] = SUP.khal.at(d, -8, -345);
    if (d.held) { const w = Math.sin(t * (d.ph === 'burn' ? 1.5 : .5)) * .18; foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = d.ph === 'burn' && t % 16 < 8 ? 'yell' : 'hurt'; foe.sq = lerp(foe.sq || 1, d.ph === 'burn' ? .5 : .42, .3); foe.ptgt = { ...PO.down, h: .1 + w * .6, aN: [-1.5 + w, -1.9 + w * 2], aF: [1.9 - w, 2.5 - w], lN: [.2 + w, .1 + w], lF: [.5 - w, -.3 + w] }; }
    const hump = w => d.held ? 36 * Math.exp(-(((d.x + d.dir * w * s - foe.x - foe.dir * -46) / 66) ** 2)) : 0, h1 = hump(130), h0 = hump(-114); d.y = -(h1 + h0) / 2; d.r = -Math.atan2(h1 - h0, 244 * s);
    if (was !== undefined && Math.abs(d.x - was) < 200) { const q = (d.x - was) * d.dir / (43 * s); d.a += q; d.b += q; }
    if (d.run) { const out = (d.x - G.cam.x) / (G.cam.w / 2), sp = Math.abs(d.x - (was ?? d.x)) < 200 ? d.x - (was ?? d.x) : 0; motor(d.rev + rnd(-.02, .02), 1.75 / (1 + Math.max(0, Math.abs(out) - .9) * 1.6), out * .7, 1 / (1 + sp * Math.sign(d.x - G.cam.x) * .0065)); }
  },
  // a point of the drawing -> world: wheelie round the back wheel, then the bump, then the side it faces
  at(d, x, y) { const cw = Math.cos(d.w), sw = Math.sin(d.w), a = -114 + (x + 114) * cw - y * sw, b = (x + 114) * sw + y * cw, q = Math.cos(d.r), z = Math.sin(d.r); return [d.x + d.dir * d.s * (a * q - b * z), GY + 14 + d.y + d.s * (a * z + b * q)]; },
  moto(c, f, d, t) {
    c.save(); c.translate(d.x, GY + 14 + d.y); c.fillStyle = 'rgba(8,2,16,.4)'; c.beginPath(); c.ellipse(0, -d.y + 2, 205 * d.s, 13, 0, 0, TAU); c.fill(); c.scale(d.dir * d.s, d.s); c.rotate(d.r); c.translate(-114, 0); c.rotate(d.w + Math.sin(t * 2.1) * .012 * d.j); c.translate(114, -Math.abs(Math.sin(t * 1.9)) * 6 * d.j);
    motoShape(c, d.dir, { a: d.a, b: d.b, t, fast: d.v > 12 && d.ph !== 'burn', burn: d.ph === 'burn' || d.ph === 'rev', fire: d.fire, rev: d.run ? d.rev : 0, mood: d.in ? f.mood : '', kick: d.kick > .05 ? d.kick : 0, lean: d.w < -.1 ? .22 : .3, bob: Math.sin(t * 1.3) * 2 * d.j, nod: Math.sin(t * .5) * .05, big: f.big }); c.restore();
    if ((d.ph === 'run' || d.ph === 'back') && d.v) dashLines(c, d.x - d.dir * 150 * d.s, d.dir, t);
  },
  back(c, f, foe, t, d) { if (d.on && !d.off && !d.held) SUP.khal.moto(c, f, d, t); },
  draw(c, f, foe, t, d) {
    if (d.on && !d.off && d.held) SUP.khal.moto(c, f, d, t); c.lineCap = 'round';
    for (const q of d.rings || []) { const k = q.t / 20; for (let i = 0; i < 3; i++) { const r = 40 + (k * 260 + i * 34) * (.8 + q.n * .25), a = d.dir > 0 ? Math.PI : 0; c.strokeStyle = `rgba(255,${i === 1 ? 225 : 255},${i === 1 ? 77 : 255},${(1 - k) * .8})`; c.lineWidth = (12 - i * 2.5) * (1 - k * .5); c.beginPath(); c.arc(q.x, q.y, r, a - .8, a + .8); c.stroke(); } }
  } };

// extra supers: hold duck and press Super
function newsShape(c, look) { // newspaper with two eye holes
  fs(c, P2('M-68,-44 L0,-39 L68,-44 L68,58 L0,63 L-68,58Z'), '#f4ecd6', 4); c.strokeStyle = 'rgba(60,45,30,.35)'; c.lineWidth = 2.5; c.stroke(P2('M0,-39 V63')); c.fillStyle = INK; c.font = '800 19px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KEFRAYA NEWS', 0, -28);
  for (const x of [-22, 22]) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, -2, 14, 12, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x + look * 7, -1, 5.5, 0, TAU); c.fill(); }
  c.fillStyle = '#b9ab8c'; c.fillRect(-58, 22, 26, 26); c.fillRect(32, 22, 26, 26); c.strokeStyle = '#9b8d70'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-26, 25 + i * 7); c.lineTo(-7, 25 + i * 7); c.moveTo(7, 25 + i * 7); c.lineTo(26, 25 + i * 7); } c.stroke();
}
function caseShape(c, n, on) { // ticking briefcase
  c.strokeStyle = INK; c.lineWidth = 11; c.stroke(P2('M-15,-46 V-60 H15 V-46')); c.strokeStyle = '#8a6636'; c.lineWidth = 5; c.stroke(P2('M-15,-46 V-60 H15 V-46')); fs(c, P2('M-50,-46 h100 v58 h-100Z'), '#6a3d1e', 4.5); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-46, -42, 92, 8); fs(c, P2('M-42,-32 h10 v12 h-10Z M32,-32 h10 v12 h-10Z'), '#e6bd4c', 2.5);
  fs(c, P2('M-22,-34 h44 v32 h-44Z'), '#1b1016', 3); c.fillStyle = '#ff5140'; c.font = '800 30px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0' + n, 0, -17); if (on) { c.fillStyle = '#ff5140'; c.beginPath(); c.arc(0, -68, 8, 0, TAU); c.fill(); }
}
const SUP2 = {
  khaled: { dur: 204,
    pre(f, foe) { for (const m of ['norm', 'yell', 'hurt']) headSprite(foe.id, m, 'hat'); for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, 'spy'); },
    tick(f, foe, t, d) {
      f.pk = .3; f.mood = 'norm'; if (t < 66) { facing(f, foe); d.dir = f.dir; } const D = d.dir, B = 150;
      if (t < 0) { // coat, hat, dark glasses
        if (t === -40) { f.v = 'spy'; G.flash = .4; puff(f.x, 16, '#e6d2ae'); sfx('poof'); } if (t === -28) { sfx('clank'); word(f.x, GY - 425, 'TOP SECRET', '#ff6a57', 46, 34); } f.ptgt = t < -40 ? PO.power : { ...PO.idle, l: 0, h: .06, aN: [.15, .5], aF: [2.3, 3.25] }; return;
      }
      if (d.held) { const s = Math.sin(t * .5); foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; if (t < 98) { foe.mood = 'hurt'; foe.ptgt = { ...PO.hurt, l: -.3 + s * .1, h: -.25 + s * .1 }; } else { foe.mood = t < 128 ? 'norm' : 'yell'; foe.ptgt = { ...PO.idle, l: .2 + (t > 128 ? s * .06 : 0), h: .5, aN: t > 128 ? [1.6, 2.7] : [.5, 2.1], aF: t > 128 ? [1.9, 2.8] : [.8, 2.2] }; } }
      if (t < 46) { // tiptoe up behind a newspaper
        const o = (d.a || 0) / Math.PI | 0, s = Math.sin(d.a = (d.a || 0) + .26), q = Math.cos(d.a); if ((d.a / Math.PI | 0) !== o) sfx('tip'); f.x += D * clamp(((foe.x - f.x) * D - 192) / Math.max(1, 44 - t), -6, 24);
        f.ptgt = { l: .26, h: .02, r: 0, aN: [.95, 2.5], aF: [1.1, 2.4], lN: [s * .62 + .15, s * .62 - .4 - Math.max(0, q) * 1.1], lF: [.15 - s * .62, -s * .62 - .4 - Math.max(0, -q) * 1.1] }; if (t === 20) word(foe.x, GY - 430, '?', '#fff', 74, 30);
      } else if (t < 98) { // now he is you, with a hat on
        if (t === 46) { f.gone = 1; d.fp = copy(foe.pose); puff(f.x, 18, '#fff'); sfx('poof'); word(foe.x, GY - 430, '?!', '#ffe14d', 78, 30); }
        const k = (t - 66) % 9, i = (t - 66) / 9 | 0, M = [MOVE.jab, MOVE.cross, MOVE.kick][i]; d.fm = t < 66 || !M ? 'norm' : 'yell'; ease(d.fp, t < 66 ? foe.pose : !M ? PO.idle : k < 4 ? M.wind : M.hit, .55);
        if (t > 66 && M && k === 4) { const r = hitS(f, foe, 3.2, { kb: .4, keep: d.held, stop: 4 }); word(foe.x + [-60, 90, 0][i], GY - [390, 330, 440][i], 'CHOP!', i > 1 ? '#ffe14d' : '#fff', 48 + i * 8, 20); shake(8); if (r === 2 && !d.held) { d.held = 1; if (foe.st !== 'puppet') set(foe, 'puppet'); } }
      } else if (t < B) { // back to Khaled: slide the case over and stroll off
        if (t === 98) { f.gone = 0; f.pose = copy(PO.idle); puff(f.x, 16, '#fff'); sfx('poof'); } if (t === 103) { d.c = { x: f.x + D * 46, y: GY - 120 }; sfx('whoosh'); } if (d.c) { d.c.x = lerp(d.c.x, foe.x - D * 96, .2); d.c.y = lerp(d.c.y, GY + 2, .2); } if (t > 103 && (B - t) % 8 === 0) sfx('tick');
        if (t < 112) f.ptgt = { ...PO.cast, l: .3, aN: t < 103 ? [-.4, .3] : [.9, 1.1] };
        else { f.dir = -D; const x = clamp(f.x - D * 4.6, Math.max(-20, G.cam.x - G.cam.w / 2 + 90), Math.min(1300, G.cam.x + G.cam.w / 2 - 90)), go = Math.abs(x - f.x) > 1 && (f.x - x) * D > 0; if (go) { f.x = x; d.a += .2; } const s = go ? Math.sin(d.a) : 0, q = Math.cos(d.a); f.ptgt = go ? { l: -.03, h: -.04, r: 0, aN: [-s * .45, .25 - s * .4], aF: [s * .45, .3 + s * .4], lN: [s * .52, s * .52 - .1 - Math.max(0, q) * .8], lF: [-s * .52, -s * .52 - .1 - Math.max(0, -q) * .8] } : { ...PO.idle, l: -.04, aN: [.15, .4], aF: [2.3, 3.25] }; }
      } else { // never looks back
        if (t === B) { const x = foe.x - D * 60; if (foe.st === 'puppet') { set(foe, 'hurt'); foe.stun = 20; } d.held = 0; d.c = 0; f.dir = D; hitS(f, foe, 14, { launch: 15, kb: 12, stop: 12 }); f.dir = -D; kaboom(foe.x, x, GY - 130); } if (t === B + 18) word(clamp(f.x - D * 100, G.cam.x - G.cam.w / 2 + 175, G.cam.x + G.cam.w / 2 - 175), GY - 452, 'MISSION DONE', '#fff', 31, 36);
        f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.05, h: -.02, aN: [.15, .4], aF: [2.3, 3.25], lN: [-.2, -.25], lF: [.24, .05] };
      }
    },
    draw(c, f, foe, t, d) {
      if (t >= 0 && t < 46) { const h = world(f, joints(f).head), y = Math.sin(d.a * 2) * 3; c.save(); c.translate(h[0] + f.dir * 20, h[1] + 8 + y); c.rotate(f.dir * .05); newsShape(c, clamp(f.dir * .5 + Math.sin(t * .22) * .8, -1, 1)); for (const x of [-68, 68]) fist(c, [x, 30], LOOK[f.id].skin, 0, 14); c.restore(); }
      if (f.gone && d.fp) drawFighter(c, { id: foe.id, x: f.x, y: 0, dir: f.dir, pose: d.fp, mood: d.fm, v: 'hat', sc: 1 }, G.tick);
      if (d.c) { c.save(); c.translate(d.c.x, d.c.y); c.rotate(t > 134 ? Math.sin(t * 1.6) * .05 : 0); caseShape(c, clamp(Math.ceil((150 - t) / 15), 1, 3), (150 - t) % 8 < 4); c.restore(); }
    } },
  baraa: { dur: 178,
    tick(f, foe, t, d) {
      d.q ??= -1.6; d.R ??= 165; facing(f, foe);
      if (t < 118) {
        const o = Math.floor(d.q / TAU); d.q += t < 0 ? .2 : Math.min(.62, .27 + t * .006); d.R = lerp(d.R, t < 0 ? 165 : 262, .06); f.vy = 0; f.y = -46 * Math.max(0, Math.sin(d.q)); const s = Math.sin(d.q * 1) * .22; f.pk = .5; f.mood = 'yell';
        f.ptgt = { l: .06, h: 0, r: 0, aN: [-.25, 1.35 + s], aF: [.15, 1.55 + s], lN: [f.y < -8 ? .25 : -.1, f.y < -8 ? -.5 : -.2], lF: [f.y < -8 ? .4 : .15, f.y < -8 ? -.4 : .05] };
        if (t >= 0) { const gap = Math.abs(foe.x - f.x) - 182; if (gap > 0) f.x += f.dir * Math.min(16, gap * .16); }
        if (Math.floor(d.q / TAU) !== o) { sfx('rope'); if (t >= 0) { d.n = (d.n || 0) + 1; word(f.x - f.dir * 30, GY - 440, String(d.n), '#ffd27a', 58, 22); if (Math.abs(foe.x - f.x) < 300) { sfx('whip'); hitS(f, foe, 1.6, { kb: .5, stop: 1 }); } } }
        return;
      }
      if (t === 118) { f.y = f.vy = 0; sfx('whip'); if (foe.st !== 'block') { d.tie = 1; set(foe, 'puppet'); foe.ptgt = { l: 0, h: .1, r: 0, aN: [.12, .1], aF: [-.05, .05], lN: [-.06, -.08], lF: [.08, .06] }; } }
      if (d.tie) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; foe.mood = 'hurt'; if (t % 4 === 0 && t < 144) { foe.dir *= -1; sfx('rope'); } }
      f.ptgt = t < 144 ? { ...PO.cast, l: -.2, aN: [1.3 + Math.sin(t * .8) * .3, 1.7], aF: [1.5, 1.7] } : t < 158 ? { ...PO.power, l: -.4, aN: [-1.6, -1.2], aF: [2.3, 2.7] } : PO.win; f.mood = 'yell';
      if (t === 146) { if (d.tie) { d.tie = 0; set(foe, 'hurt'); foe.stun = 20; } sfx('heavy'); hitS(f, foe, 8.6, { launch: 14, kb: 10, stop: 9 }); word(foe.x, GY - 390, 'YALLA!', '#ffb066', 84, 50); shake(16); }
    },
    draw(c, f, foe, t, d) {
      const j = joints(f), a = world(f, j.hN), b = world(f, j.hF), rope = (p, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); };
      if (t < 118) for (let i = 4; i >= 0; i--) {
        const q = d.q - i * .15, cy = GY + f.y - 214, x = f.x + f.dir * Math.cos(q) * d.R, y = cy + Math.sin(q) * 246, nx = -Math.sin(q) * 34 * f.dir, ny = Math.cos(q) * 34, p = P2(`M${a[0]},${a[1]} C${lerp(a[0], x, .6) - nx},${lerp(a[1], y, .6) - ny} ${x - nx},${y - ny} ${x},${y} C${x + nx},${y + ny} ${lerp(b[0], x, .6) + nx},${lerp(b[1], y, .6) + ny} ${b[0]},${b[1]}`);
        if (i) { c.globalAlpha = .34 - i * .07; rope(p, 9, '#ffe9c9'); c.globalAlpha = 1; } else { rope(p, 14, INK); rope(p, 8, '#ff7a1a'); }
      } else if (t < 146) {
        const e = [foe.x, GY + foe.y - 180], p = P2(`M${a[0]},${a[1]} Q${(a[0] + e[0]) / 2},${Math.max(a[1], e[1]) + 34 - (t - 118)} ${e[0]},${e[1]}`); rope(p, 14, INK); rope(p, 8, '#ff7a1a');
        if (d.tie) for (let i = 0; i < 6; i++) { const y = GY + foe.y - 112 - i * 25, w = 58 * (LOOK[foe.id].b || 1) + (LOOK[foe.id].belly || 0) * .5, z = P2(`M${foe.x - w},${y - 7} Q${foe.x},${y + 17} ${foe.x + w},${y - 5}`); rope(z, 15, INK); rope(z, 9, i % 2 ? '#ffb066' : '#ff7a1a'); }
      }
      for (const h of [a, b]) { c.save(); c.translate(...h); seg(c, [-5 * f.dir, 5], [9 * f.dir, -9], 8, '#fff4e0'); c.restore(); }
    } },
  anas: { dur: 172,
    tick(f, foe, t, d) {
      f.mood = 'win'; f.pk = .4;
      if (t < 0) { if (t % 13 === 0) sfx('flick'); f.ptgt = { ...PO.idle, h: Math.sin(t * .2) * .15, aN: [1.2, 2.2 + Math.sin(t * .7) * .5], aF: [1.5, 2.3 - Math.sin(t * .7) * .5] }; return; }
      if (!d.got && t < 92 && foe.st !== 'block') { d.got = 1; set(foe, 'puppet'); foe.ptgt = PO.idle; }
      if (d.got && t < 134) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .75; foe.mood = 'hurt'; }
      if (t === 0) { d.x0 = f.x; const s = f.x < foe.x ? 1 : -1; d.x1 = foe.x + s * 168; if (d.x1 < -50 || d.x1 > 1330) d.x1 = foe.x - s * 168; sfx('jump'); } // land behind, or stay in front if there is a wall
      if (t <= 22) { const u = t / 22; f.x = lerp(d.x0, d.x1, u); f.y = -Math.sin(u * Math.PI) * 230; f.vy = 0; f.ptgt = PO.jump; if (t === 22) { f.y = 0; facing(f, foe); if (d.got) foe.dir = f.dir; sfx('land'); } return; }
      if (t < 96) {
        const s = Math.sin(t * .55); f.ptgt = { ...PO.idle, l: .12, h: s * .08, aF: [2.35 + s * .12, 1.95 - s * .1], aN: [.4, 1.9] }; foe.ptgt = { ...PO.dizzy, l: -.06 + s * .05, h: -.16 - s * .13, aN: [2.2 + s * .5, 2.9], aF: [1.9 - s * .5, 2.7], lN: [-.25 + s * .12, -.4], lF: [.3 - s * .12, 0] };
        if (t % 15 === 0) { sfx('flick'); d.w = 1; hitS(f, foe, 2.3, { kb: .1, keep: d.got, stop: 1 }); word(foe.x - f.dir * 40 + rnd(-20, 20), GY - 420, ['flick', 'boing', 'dling', 'hehe', 'flick'][t / 15 - 2] || 'flick', '#ffb3cc', 46, 30); }
      } else if (t < 134) {
        if (t % 9 === 0) sfx('creak'); f.x -= f.dir * 5.6; f.ptgt = { ...PO.cast, l: -.34, aN: [1.95, 1.9], aF: [2.1, 1.9], lN: [-.6 + Math.sin(t * .5) * .3, -.7], lF: [.5 - Math.sin(t * .5) * .3, .2] }; if (d.got) foe.ptgt = { ...PO.hurt, l: -.34, h: -.36, aN: [2.6, 3], aF: [1.3, 2] };
      } else {
        if (t === 134) { if (d.got) { set(foe, 'hurt'); foe.stun = 20; } sfx('twang'); G.flash = .3; hitS(f, foe, 11.5, { launch: 12, kb: 12, stop: 10 }); word(foe.x, GY - 390, 'TWANG!', '#ffd0de', 84, 50); shake(18); }
        f.ptgt = PO.win;
      }
      d.w = (d.w || 0) * .9;
    },
    draw(c, f, foe, t, d) {
      if (!d.got || t < 22 || t >= 134) return; const L = LOOK[foe.id], j = joints(foe), r = foe.pose.l * .5 + foe.pose.h, w = 46 * L.w, a = world(foe, [j.head[0] - w * Math.cos(r), j.head[1] - w * Math.sin(r)]), h = world(f, joints(f).hF), k = t < 96 ? .55 + Math.sin(t * 1.3) * .3 * d.w : 1, b = [lerp(a[0], h[0], k), lerp(a[1], h[1], k)], p = P2(`M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + (t < 96 ? 0 : 10 + Math.sin(t) * 5)} ${b[0]},${b[1]}`);
      c.lineCap = 'round'; for (const [q, col] of [[30, INK], [22, L.skin]]) { c.strokeStyle = col; c.lineWidth = q; c.stroke(p); } c.strokeStyle = L.shade; c.lineWidth = 6; c.stroke(p);
      c.save(); c.translate(...b); c.rotate(Math.sin(t * .6) * .15 - .15 * f.dir); c.fillStyle = L.skin; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 21, 31, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = L.shade; c.lineWidth = 5; c.beginPath(); c.arc(2 * f.dir, -4, 12, 1.4, 5.4); c.stroke(); c.restore();
      const sk = LOOK[f.id].skin; fist(c, [b[0] - f.dir * 6, b[1] + 16], sk, 1.57 * f.dir, 13); if (d.w > .3) { c.strokeStyle = '#fff'; c.lineWidth = 5; for (const q of [-.7, 0, .7]) { const z = -1.57 + q; c.beginPath(); c.moveTo(b[0] + Math.cos(z) * 44, b[1] + Math.sin(z) * 44); c.lineTo(b[0] + Math.cos(z) * 62, b[1] + Math.sin(z) * 62); c.stroke(); } }
    } }
};
// Oubayda's giant tablet, 168 x 224, middle at 0,0. o: back (the metal side), end (call is over), crack, hole (a head went through it)
const HOLE = (() => { const q = seeded(12), a = []; for (let i = 0; i < 18; i++) { const g = i / 18 * TAU, r = i % 2 ? .93 + q() * .1 : 1.06 + q() * .12; a.push([Math.cos(g) * 58 * r, Math.sin(g) * 80 * r - 4]); } return a; })();
const HANDSET = P2('M-11,-2 C-11,-10 11,-10 11,-2 L11,4 L5,4 L4.500,-1.500 C2,-2.500 -2,-2.500 -4.500,-1.500 L-5,4 L-11,4Z');
function tabletShape(c, o = {}) {
  const rim = new Path2D(), scr = new Path2D(); rim.roundRect(-84, -112, 168, 224, 17); scr.roundRect(-73, -99, 146, 198, 7); if (o.hole) for (const p of [rim, scr]) { HOLE.forEach((z, i) => i ? p.lineTo(...z) : p.moveTo(...z)); p.closePath(); }
  c.lineJoin = c.lineCap = 'round'; const g = c.createLinearGradient(-84, -112, 84, 112); for (const [k, col] of o.back ? [[0, '#eef1f6'], [.5, '#bcc4d0'], [1, '#8d97a8']] : [[0, '#3a3d49'], [1, '#17181f']]) g.addColorStop(k, col); c.fillStyle = g; c.fill(rim, 'evenodd'); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(rim);
  if (o.back) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.stroke(P2('M-74,-88 L-74,60')); fs(c, P2('M-70,-98 h34 q8,0 8,8 v30 q0,8 -8,8 h-26 q-8,0 -8,-8Z'), '#a3acbb', 3); for (const [x, y, r] of [[-50, -84, 9], [-50, -64, 6]]) { c.fillStyle = '#17181f'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#7fa8ff'; c.beginPath(); c.arc(x - 2, y - 2, r * .32, 0, TAU); c.fill(); } return; }
  const s = c.createLinearGradient(0, -99, 0, 99); s.addColorStop(0, o.end ? '#59607a' : '#1fa6c9'); s.addColorStop(1, o.end ? '#2b2e40' : '#5b35c4'); c.fillStyle = s; c.fill(scr, 'evenodd');
  if (!o.hole) {
    const q = o.ring || 0; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; if (q) for (const i of [0, .5]) { const r = (q + i) % 1; c.globalAlpha *= 1; c.strokeStyle = `rgba(255,255,255,${.6 * (1 - r)})`; c.beginPath(); c.arc(0, -46, 28 + r * 22, 0, TAU); c.stroke(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -46, 28, 0, TAU); c.fill(); c.fillStyle = o.end ? '#59607a' : '#2c7fc4'; c.beginPath(); c.arc(0, -53, 10, 0, TAU); c.fill(); c.fill(P2('M-18,-28 C-18,-43 18,-43 18,-28 C10,-19 -10,-19 -18,-28Z'));
    c.fillStyle = '#fff'; c.font = '800 25px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.end ? 'Call ended' : 'Incoming call', 0, 14, 138);
    for (const [x, col, r] of o.end ? [[0, '#e8323c', 0]] : [[-36, '#e8323c', 2.35], [36, '#2fb866', 0]]) { c.save(); c.translate(x, 61); fs(c, P2('M-21,0 A21,21 0 1 0 21,0 A21,21 0 1 0 -21,0Z'), col, 3); c.rotate(r ? 0 : -2.3); c.fillStyle = '#fff'; c.fill(HANDSET); c.restore(); }
  }
  c.fillStyle = 'rgba(255,255,255,.14)'; if (!o.hole) c.fill(P2('M-73,-99 L10,-99 L-73,40Z'));
  if (o.crack || o.hole) { const q = seeded(5); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5; c.beginPath(); const n = o.hole ? HOLE.map(z => [z, [clamp(z[0] * 1.5, -72, 72), clamp(z[1] * 1.4, -98, 98)]]) : Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU + q() * .4; return [[0, -10], [clamp(Math.cos(a) * 120, -72, 72), clamp(Math.sin(a) * 120, -98, 98)]]; }); for (const [a, b] of n) { c.moveTo(...a); c.lineTo(lerp(a[0], b[0], .5) + (q() - .5) * 16, lerp(a[1], b[1], .5) + (q() - .5) * 16); c.lineTo(...b); } c.stroke(); }
}
const glass = (x, y, n) => { for (let i = 0; i < n; i++) spark(x, y, i % 3 ? '#dff4ff' : '#7fd0ff', 1, 14); };
// Oubayda takes a very short call on a very big tablet. It is for you
SUP2.oubayda = { dur: 204, THROW: 88, HIT: 102, POP: 146,
  tick(f, foe, t, d) {
    const { THROW, HIT, POP } = SUP2.oubayda; f.pk = .32;
    if (t < 0) { // it drops from the sky, nearly takes him down with it, and rings
      if (t === -70) sfx('drop'); if (t === -42) { sfx('heavy'); sfx('land'); shake(13); for (let i = 0; i < 10; i++) G.parts.push({ kind: 'steam', x: f.x + rnd(-80, 80), y: GY + 6, vx: rnd(-4, 4), vy: rnd(-1.5, 0), r: rnd(9, 18), col: '#e8d6c6', t: 0, n: 26, g: 0 }); }
      if (t === -32 || t === -14) sfx('tabring'); if (t === -31) word(f.x + f.dir * 205, GY - 440, 'RING!', '#9fe8ff', 52, 32); f.mood = t < -42 ? 'yell' : t < -34 ? 'hurt' : 'norm';
      f.ptgt = t < -42 ? { ...PO.idle, l: -.14, h: -.3, aN: [1.35, 1.9], aF: [1.5, 2] } : t < -33 ? { ...PO.crouch, l: .28, h: .1, aN: [.8, .9], aF: [.95, 1] } : { ...PO.idle, l: -.04, h: .1, aN: [1.05, 1.5], aF: [1.2, 1.65] }; return;
    }
    if (t === 0) { facing(f, foe); d.D = f.dir; d.a = 0; } const D = d.D;
    if (t < THROW) {
      const go = t > 8 && t < 64 && (foe.x - f.x) * D < 330 && (D > 0 ? f.x > -40 : f.x < 1320); if (go) { f.x -= D * 4; d.a += .2; } const s = go ? Math.sin(d.a) : 0, q = go ? Math.cos(d.a) : 0, tk = Math.sin(t * .5); // walks backwards while he talks, to make room
      if (t === 2) sfx('btn'); if (t === 14) say(f, 26, 'Alo?'); if (t === 24 || t === 33) sfx('gab'); if (t === 28) word(foe.x, GY - 430, '?', '#fff', 74, 30); if (t === 42) say(f, 26, 'Eh, lahza'); if (t === 66) sfx('beep'); if (t === 70) word(clamp(f.x + D * 230, G.cam.x - G.cam.w / 2 + 215, G.cam.x + G.cam.w / 2 - 215), GY - 440, 'IT\'S FOR YOU!', '#9fe8ff', 52, 40);
      const legs = go ? { lN: [-s * .5, -s * .5 - .1 - Math.max(0, q) * .8], lF: [s * .5, s * .5 - .1 - Math.max(0, -q) * .8] } : { lN: PO.idle.lN, lF: PO.idle.lF }; f.mood = t < 14 ? 'norm' : t < 24 || t > 42 && t < 58 || t > 66 ? 'yell' : 'norm';
      f.ptgt = t < 66 ? { l: -.05, h: -.12 + (t > 24 && t < 42 ? Math.sin(t * .7) * .07 : 0), r: 0, aN: [-1.15, 3.3], aF: t > 42 ? [1.35, 2.5 + tk * .2] : [.6 + tk * .1, 1.7 + tk * .25], ...legs } : { ...PO.idle, l: -.34, h: .1, aN: [-2.25, -2.95], aF: [1.5, 1.8], lN: [-.35, -.6], lF: [.7, .2] };
    } else {
      f.ptgt = t < THROW + 16 ? { ...PO.cast, l: .42, h: -.1, aN: [1.55, 1.6], aF: [-.5, .3] } : t < POP ? { ...PO.idle, l: -.06, h: -.08 + Math.sin(t * .3) * .05, aN: [.35, 2.6], aF: [2.1, 3.3] } : PO.win; f.pk = t < THROW + 16 ? .6 : .2; f.mood = t < THROW + 16 ? 'yell' : 'win'; // the hand sign for "call me"
      const h = world(foe, joints(foe).head);
      if (t === THROW) { const p = world(f, joints(f).hN); d.b = { x: p[0] + D * 12, y: p[1] - 98, x0: p[0] + D * 12, y0: p[1] - 98, a: 0 }; sfx('whoosh'); sfx('whip'); }
      if (t < HIT) { const u = (t - THROW + 1) / (HIT - THROW); d.b.x = lerp(d.b.x0, h[0] - D * 24 * (1 - u), u); d.b.y = lerp(d.b.y0, h[1], u) - Math.sin(u * Math.PI) * 40; d.b.a = D * u * TAU * 2; if (t % 5 === 0) sfx('whoosh'); }
      if (t === HIT) {
        G.flash = .35; shake(20); sfx('glass'); glass(h[0], h[1], 26);
        if (foe.st === 'block') { hitS(f, foe, 21.7, { kb: 9, stop: 10 }); d.b = { ...d.b, vx: -D * 3.5, vy: -13, va: -D * .23, crack: 1 }; word(foe.x, GY - 400, 'CLONK!', '#fff', 72, 40); }
        else { d.on = 1; set(foe, 'puppet'); foe.dir = -D; hitS(f, foe, 12.7, { kb: .1, keep: 1, stop: 12 }); word(foe.x, GY - 430, 'CRASH!', '#9fe8ff', 84, 40); }
      }
      if (d.on) { // his head is now inside the tablet, and somebody calls again
        const r = t > HIT + 14, s = Math.sin(t * 1.7), z = Math.sin(t * .22); foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; foe.mood = 'hurt'; foe.ptgt = r ? { ...PO.dizzy, l: z * .1 + s * .05, h: s * .1, aN: [-1.7 + s * .15, -2.2 + s * .2], aF: [1.75 - s * .15, 2.1 - s * .2], lN: [-.3, -.45], lF: [.35, 0] } : { ...PO.hurt, l: -.3, h: -.2 };
        if (t === HIT + 15 || t === HIT + 30) { sfx('tabring'); word(foe.x + (t > HIT + 20 ? 1 : -1) * D * 150, GY - 330, 'RING', '#fff', 46, 24); }
        if (t === POP) { d.on = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; hitS(f, foe, 9, { launch: 14, kb: 11, stop: 11 }); d.b = { x: h[0], y: h[1], a: 0, vx: D * 2.5, vy: -13, va: D * .27, hole: 1 }; sfx('zap'); sfx('bang'); glass(h[0], h[1], 22); G.flash = .5; shake(24); word(foe.x, GY - 400, 'BZZZT!', '#ffe14d', 88, 50); }
      }
      const b = d.b; if (b.vy !== undefined && !b.flat && t !== HIT && t !== POP) { b.x += b.vx; b.y += b.vy; b.vy += .85; b.a += b.va; if (b.y > GY - 34) { b.flat = 1; b.y = GY + 8; sfx('clank'); sfx('glass'); glass(b.x, GY - 6, 12); shake(6); } }
    }
  },
  draw(c, f, foe, t, d) {
    if (t < -70) return; const { THROW, HIT } = SUP2.oubayda, D = f.dir, j = joints(f), k = scale(f), hN = world(f, j.hN), hF = world(f, j.hF), hd = world(f, j.head), B = f.big || 1, sk = LOOK[f.id].skin, Z = 1.02 * k;
    const put = (x, y, a, z, q, o) => { const w = Math.cos(q); c.save(); c.translate(x, y); c.rotate(a); c.scale(Math.max(.06, Math.abs(w)) * z * (o.back ? D : 1), z); tabletShape(c, o); c.restore(); };
    const P0 = [(hN[0] + hF[0]) / 2 + D * 26, (hN[1] + hF[1]) / 2 - 88 * k];
    if (t < 0) {
      const u = clamp((t + 70) / 28, 0, 1), y = P0[1] - 900 * (1 - u * u), on = t > -33, s = on && (t + 33) % 18 < 13 ? Math.sin(t * 2.6) : 0;
      if (u < 1) { const g = c.createLinearGradient(P0[0] - 90, 0, P0[0] + 90, 0); for (const [q, a] of [[0, 0], [.5, .5], [1, 0]]) g.addColorStop(q, `rgba(159,232,255,${a})`); c.fillStyle = g; c.fillRect(P0[0] - 90, P0[1] - 1200, 180, y - P0[1] + 1200); }
      put(P0[0] + s * 3, y, D * -.04 + s * .03, Z, 0, { ring: on ? (t + 33) % 18 / 18 || .01 : 0 }); if (s) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; for (const m of [-1, 1]) for (const r of [98, 114]) { c.beginPath(); c.arc(P0[0], y, r, (m > 0 ? 0 : Math.PI) - .34, (m > 0 ? 0 : Math.PI) + .34); c.stroke(); } }
      if (u >= 1) for (const h of [hN, hF]) fist(c, h, sk, 1.57 * D, 15);
    } else if (t < THROW) {
      const e = x => x * x * (3 - 2 * x), u = e(clamp(t / 13, 0, 1)), w = e(clamp((t - 65) / 8, 0, 1)), ear = [hd[0] - D * 82 * k * B, hd[1] + 4 * k], up = [hN[0] + D * 12, hN[1] - 98 * k], x = lerp(lerp(P0[0], ear[0], u), up[0], w), y = lerp(lerp(P0[1], ear[1], u), up[1], w), q = lerp(2.25 * u, 0, w); // turned round: from outside you see its back
      put(x, y, D * (.1 * u * (1 - w) - .5 * w), Z, q, { back: Math.cos(q) < 0, end: t > 40 }); fist(c, hN, sk, w > .5 ? 0 : 1.57 * D, 15);
    } else if (d.on) { const L = foe, h = world(L, joints(L).head), s = t > HIT + 14 && (t - HIT - 15) % 15 < 12 ? Math.sin(t * 2.6) : 0; put(h[0] + s * 3, h[1], L.dir * (L.pose.l * .5 + L.pose.h) + s * .03, scale(L) * (L.big || 1) * .98, 0, { hole: 1 }); if (s) { c.strokeStyle = '#9fe8ff'; c.lineWidth = 6; c.lineCap = 'round'; for (const m of [-1, 1]) for (const r of [112, 130]) { c.beginPath(); c.arc(h[0], h[1], r * scale(L) * (L.big || 1), (m > 0 ? 0 : Math.PI) - .3, (m > 0 ? 0 : Math.PI) + .3); c.stroke(); } } }
    else if (d.b) { const b = d.b; c.save(); if (b.flat) { c.translate(b.x, b.y); c.scale(1, .17); put(0, 0, 1.4, Z, 0, { hole: b.hole, crack: b.crack, end: 1 }); } else { if (t < HIT) for (const i of [2, 1]) { c.globalAlpha = .2 * (3 - i); put(b.x - D * i * 34, b.y, b.a - D * i * .5, Z, 0, { end: 1 }); } c.globalAlpha = 1; put(b.x, b.y, b.a, Z, 0, { hole: b.hole, crack: b.crack, end: 1 }); } c.restore(); }
  } };
// Omar's Merkava, nose to the right, 0,0 on the ground under the middle. The gun turns round GUN, he stands in HATCH
const GUN = [112, -166], BARREL = 252, HATCH = [-52, -184];
const TRACK = P2('M-190,2 L176,2 C206,2 246,-28 244,-48 C242,-66 222,-70 204,-70 L-206,-70 C-228,-70 -244,-60 -242,-44 C-240,-24 -214,2 -190,2Z'), HULL = P2('M-250,-70 L-258,-116 L-240,-134 L112,-134 L268,-92 L276,-76 L246,-62 L-244,-62Z'), SKIRT = P2('M-248,-114 L200,-114 L254,-90 L236,-54 ' + 'q-30,-22 -60,0 '.repeat(8) + 'Z'), TURRET = P2('M-186,-144 L-198,-176 L-168,-205 L-24,-213 L52,-205 L176,-167 L158,-142 L96,-128 L-120,-128Z');
function tankShape(c, D, o) { // o.part: 1 only what stands behind him, 2 the rest
  c.lineJoin = c.lineCap = 'round';
  if (o.part !== 2) { // antenna with the flag, open hatch lid
    const w = o.t * .16, y = i => Math.sin(w - i * .55) * i * 1.1, top = [-196, -400]; c.strokeStyle = INK; c.lineWidth = 7; c.stroke(P2('M-168,-196 Q-178,-300 -196,-404')); c.strokeStyle = '#4b4a42'; c.lineWidth = 3; c.stroke(P2('M-168,-196 Q-178,-300 -196,-404'));
    const N = 12, fw = 96, fh = 62, e = new Path2D(); for (let i = 0; i <= N; i++) e.lineTo(top[0] - i * fw / N, top[1] + y(i)); for (let i = N; i >= 0; i--) e.lineTo(top[0] - i * fw / N, top[1] + fh + y(i)); e.closePath(); c.save(); c.clip(e); c.fillStyle = '#d8232a'; c.fillRect(top[0] - fw - 4, top[1] - 30, fw + 8, fh + 60); const m = new Path2D(); for (let i = 0; i <= N; i++) m.lineTo(top[0] - i * fw / N, top[1] + fh * .25 + y(i)); for (let i = N; i >= 0; i--) m.lineTo(top[0] - i * fw / N, top[1] + fh * .75 + y(i)); c.fillStyle = '#fff'; c.fill(m); c.translate(top[0] - fw / 2, top[1] + fh / 2 + y(6)); c.scale(1.45, 1.45); c.fillStyle = '#1f8a43'; c.fill(CEDAR); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(e);
    fs(c, P2('M-106,-206 L-134,-262 L-118,-272 L-86,-208Z'), '#8c8466', 4); fs(c, P2('M-122,-258 L-114,-262 L-94,-216 L-104,-214Z'), '#5c573f', 2.5);
    if (o.part === 1) return;
  }
  // tracks and wheels under the skirts
  c.save(); c.translate(12, -7); fs(c, TRACK, '#141418', 4); c.restore(); fs(c, TRACK, '#26262c', 4.5); c.strokeStyle = '#4c4b50'; c.lineWidth = 8; c.lineCap = 'butt'; c.setLineDash([11, 8]); c.lineDashOffset = -o.a * 26; c.stroke(P2('M200,-66 L-206,-66 C-226,-66 -240,-58 -238,-44 C-236,-26 -212,-3 -190,-3 L176,-3 C204,-3 240,-30 240,-48')); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'round';
  for (const [x, y, r] of [[-214, -44, 19], [220, -46, 19], [-168, -29, 25], [-98, -29, 25], [-28, -29, 25], [42, -29, 25], [112, -29, 25], [172, -29, 25]]) { c.save(); c.translate(x, y); c.rotate(o.a * 26 / r); c.fillStyle = '#1c1c22'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#9a9271'; c.beginPath(); c.arc(0, 0, r * .72, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4a4633'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(Math.cos(i / 6 * TAU) * r * .46, Math.sin(i / 6 * TAU) * r * .46, 2.9, 0, TAU); c.fill(); } c.fillStyle = '#c9c19c'; c.beginPath(); c.arc(0, 0, r * .24, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  const paint = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }, R = seeded(31);
  fs(c, HULL, paint(-134, -62, '#c9c29f', '#8b8364'), 5); c.strokeStyle = 'rgba(40,34,30,.45)'; c.lineWidth = 2.6; c.stroke(P2('M112,-134 L128,-114 M150,-122 L240,-98 M144,-116 L230,-93')); fs(c, P2('M236,-104 L258,-98 L256,-86 L234,-92Z'), '#33312a', 3); c.fillStyle = '#ffeaa6'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(262, -90, 5, 8, -.2, 0, TAU); c.fill(); c.stroke();
  fs(c, SKIRT, paint(-114, -54, '#b8b08b', '#857d5e'), 4.5); c.save(); c.clip(SKIRT); c.strokeStyle = 'rgba(40,34,30,.55)'; c.lineWidth = 3; c.beginPath(); for (let x = -184; x < 230; x += 60) { c.moveTo(x, -116); c.lineTo(x, -50); } c.stroke(); c.fillStyle = 'rgba(40,34,30,.6)'; for (let x = -238; x < 230; x += 60) for (const q of [10, 44]) { c.beginPath(); c.arc(x + q, -104, 2.4, 0, TAU); c.fill(); }
  c.fillStyle = '#6d5233'; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(-250 + R() * 500, -54 - R() * R() * 34, 1.6 + R() * 4, 0, TAU); c.fill(); } c.restore();
  // basket at the back, and the row of chains with iron balls
  fs(c, P2('M-184,-150 L-240,-154 L-246,-188 L-184,-192Z'), '#6b6549', 3.5); fs(c, P2('M-236,-176 C-236,-204 -204,-204 -202,-180Z'), '#5a6141', 3); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(P2('M-243,-171 L-184,-172 M-226,-153 L-228,-188 M-206,-152 L-206,-190')); for (let i = 0; i < 9; i++) { const x = -236 + i * 13, q = Math.sin(o.t * .5 + i) * 2.4 * (o.j || 0); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, i > 4 ? -132 : -152); c.lineTo(x + q, -128); c.stroke(); c.fillStyle = '#2d2c2a'; c.beginPath(); c.arc(x + q, -124, 5.2, 0, TAU); c.fill(); }
  // gun, then the turret over its root
  c.save(); c.translate(...GUN); c.rotate(o.g); c.translate(-46 * (o.rec || 0), 0); const tube = (x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.fill(); c.stroke(); }, m = paint(-14, 14, '#d3ccaa', '#7d7657'); tube(10, -8, 236, 16, 3, m); tube(24, -11, 92, 22, 5, m); tube(116, -16, 48, 32, 9, m); tube(BARREL - 18, -12, 18, 24, 4, m); c.fillStyle = '#17171b'; c.beginPath(); c.ellipse(BARREL - 1, 0, 3.5, 8, 0, 0, TAU); c.fill(); fs(c, P2('M-30,-28 L36,-17 L42,15 L-22,26Z'), '#8f8767', 4); c.restore();
  fs(c, TURRET, paint(-213, -128, '#d6cfac', '#958d6c'), 5); c.save(); c.clip(TURRET); c.fillStyle = 'rgba(60,50,40,.18)'; c.fill(P2('M-198,-176 L-24,-184 L176,-167 L158,-120 L-200,-120Z')); c.strokeStyle = 'rgba(40,34,30,.5)'; c.lineWidth = 3; c.stroke(P2('M-198,-176 L-24,-184 L176,-167 M-24,-184 L-24,-213 M18,-181 L10,-128 M80,-176 L64,-128')); c.restore();
  for (const x of [32, 46, 60]) { c.save(); c.translate(x, -176); c.rotate(.5); fs(c, P2('M-5,-15 h10 v18 h-10Z'), '#3a382e', 2.6); c.restore(); }
  c.save(); c.translate(-92, -154); c.scale(D, 1); c.font = '800 38px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INK; c.lineWidth = 7; c.strokeText('MERKAVA', 0, 0); c.fillStyle = '#fbf6e4'; c.fillText('MERKAVA', 0, 0); c.restore();
  // machine gun and the front lip of the hatch, in front of his belt
  fs(c, P2('M26,-222 h8 v18 h-8Z'), '#3a382e', 3); fs(c, P2('M8,-238 h44 v14 h-44Z M52,-234 h44 v6 h-44Z'), '#2b2a26', 3); fs(c, P2('M-108,-216 C-104,-203 0,-203 4,-216 L4,-206 C0,-191 -104,-191 -108,-206Z'), '#a59d7a', 4);
}
function tankShell(c, D, on) { // nose to the right
  fs(c, P2('M-62,-24 h9 v48 h-9Z'), '#c79a35', 3.5); fs(c, P2('M-54,-21 H8 V21 H-54Z'), '#5d6844', 4); fs(c, P2('M8,-21 C34,-19 50,-8 56,0 C50,8 34,19 8,21Z'), on ? '#ffe9a0' : '#d9372c', 4); fs(c, P2('M0,-22 h9 v44 h-9Z'), '#e6bd4c', 3); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-50, -16, 48, 6); c.save(); c.translate(-26, 3); c.scale(D, 1); c.font = '800 22px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fbf6e4'; c.fillText('OMAR', 0, 0); c.restore();
}
const SALUTE = { ...PO.idle, l: -.05, h: -.06, aN: [-2.2, 2.3], aF: [.12, .1], lN: [-.1, -.12], lF: [.12, .06] }, HUG = { l: .2, h: .2, r: 0, aN: [1.0, 1.7], aF: [1.2, 1.6], lN: [-.55, -.6], lF: [.7, .25] };
// Omar in uniform: the tank rolls in, he climbs up and gives the order. You catch the shell, and for a moment that looks like good news
SUP2.omar = { dur: 224, FIRE: 54, HIT: 61, POP: 136,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, 'camo'); },
  // a point of the drawing -> world: the hull rocks round the ground under it
  at(d, x, y) { const q = Math.cos(d.r), z = Math.sin(d.r); return [d.x + d.D * d.s * (x * q - y * z + d.k), GY + 14 + d.s * (x * z + y * q)]; },
  tick(f, foe, t, d) {
    const S = SUP2.omar, { FIRE, HIT, POP } = S;
    if (!d.D) { // the tank needs a lot of room: on the short side he jumps over you and takes the other one
      d.s = (G.maxDist || 760) < 600 ? .92 : 1.1; const z = 468 * d.s, out = D => { const x = foe.x - D * z; return Math.max(100 - x, x - 1180, 0); }; d.D = f.dir; if (out(d.D) > 60 && out(-d.D) < out(d.D)) { d.D *= -1; d.flip = 1; }
      d.x1 = foe.x - d.D * z; d.x0 = G.cam.x - d.D * (G.cam.w / 2 + 320 * d.s); if ((d.x1 - d.x0) * d.D < 260) d.x0 = d.x1 - d.D * 260; d.x = d.x0; d.r = d.vr = d.k = d.vk = d.a = d.rec = d.j = d.v = d.blink = 0; d.g = -.42; d.fx = f.x; d.dur = S.dur; d.pad = 0;
    }
    const D = d.D, s = d.s, hip = joints(f).hip * scale(f), seat = () => S.at(d, ...HATCH), dust = (x, n, v = 1) => { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: x + rnd(-30, 30), y: GY + 6, vx: -D * rnd(0, 4) * v, vy: rnd(-1.8, 0), r: rnd(10, 22), col: '#e8d6c6', t: 0, n: 30, g: 0 }); };
    const gone = d.dur - 40; f.pk = .3; d.vr += -d.r * .14 - d.vr * .2; d.r += d.vr; d.vk += -d.k * .1 - d.vk * .28; d.k += d.vk; d.rec *= .88; d.j *= .92; d.blink *= .8;
    if (!d.off && t > -46 && t % 13 === 0) sfx('tank'); if (t > -16) d.pad = d.off ? 0 : 105 * s;
    if (t < 0) {
      if (t === -62) { f.v = 'camo'; puff(f.x, 12, '#9aa886'); sfx('poof'); G.flash = .25; } if (t === -58) sfx('snare');
      f.mood = 'norm'; f.ptgt = t < -62 ? PO.power : t < -16 ? SALUTE : PO.jump;
      const u = clamp((t + 46) / 38, 0, 1), was = d.x; d.x = lerp(d.x0, d.x1, 1 - (1 - u) * (1 - u)); d.a += Math.abs(d.x - was) / (26 * s); if (u > 0 && u < 1) { d.j = 1; shake(3); if (t % 2) dust(d.x - D * 200 * s, 2); } if (t === -9) { d.vr = .02; sfx('skid'); sfx('clank'); }
      if (t >= -16) { const k = (t + 17) / 17, p = seat(); f.x = lerp(d.fx, p[0], k); f.y = lerp(0, p[1] - GY + hip, k) - Math.sin(k * Math.PI) * (d.flip ? 330 : 190); f.vy = 0; f.mood = 'yell'; if (t === -16) sfx('jump'); if (k > .5) { d.in = 1; f.dir = D; if (d.flip && foe.y === 0 && foe.st !== 'puppet') facing(foe, f); } }
      return;
    }
    if (t === 0) { sfx('land'); sfx('clank'); d.vr = -.014; d.j = 1; }
    if (!d.off) { const p = seat(); f.x = p[0]; f.y = Math.min(-1, p[1] - GY + hip); f.vx = f.vy = 0; f.dir = D; }
    const mz = () => S.at(d, GUN[0] + (BARREL - d.rec * 46) * Math.cos(d.g), GUN[1] + BARREL * Math.sin(d.g)), piv = S.at(d, ...GUN);
    if (t < HIT && foe.st !== 'puppet') { const m = piv[0] + D * (BARREL + 92) * s; if ((foe.x - m) * D < 0) foe.x = m; } // the barrel keeps you at a distance
    if (t < FIRE) {
      if (t === 8 || t === 22) sfx('turret'); if (t > 8) d.g = lerp(d.g, clamp(Math.atan2(GY + foe.y - 176 - piv[1], Math.max(200, Math.abs(foe.x - piv[0]))), -.3, .1), .12); if (t === 24) word(foe.x, GY - 440, '!', '#ffe14d', 90, 34); if (t > 24 && foe.y === 0 && foe.st === 'idle') foe.mood = 'hurt';
      if (t === 30) say(f, 26, '2awwes!'); f.mood = t > 28 ? 'yell' : 'norm'; f.ptgt = t < 28 ? { ...PO.idle, l: .08, aN: [.3, 1.25], aF: [1.5, 1.6] } : t < 47 ? { ...PO.idle, l: -.12, h: -.12, aN: [.3, 1.25], aF: [2.8, 3.1] } : { ...PO.idle, l: .24, aN: [.1, .9], aF: [1.35, 1.45] }; if (t >= 47) f.pk = .6;
    } else {
      f.ptgt = t < FIRE + 16 ? { ...EARS, h: .24 } : t < POP - 32 ? { ...PO.idle, l: -.04, h: Math.sin(t * .2) * .06, aN: [.3, 1.25], aF: [2.1, 3 + Math.sin(t * .45) * .42] } : t < POP ? { ...EARS, h: .2 } : { ...PO.win, aN: [-2.6, 3.2] }; f.mood = t < FIRE + 16 ? 'yell' : 'win'; // waves bye-bye, then fingers in his ears again
      if (t === FIRE) {
        const m = mz(); d.b = { x: m[0], y: m[1], x0: m[0], y0: m[1] }; d.rec = 1; d.vr = -.036; d.vk = -7; d.j = 1.4; d.f = t; G.flash = .6; G.stop = 4; shake(28); sfx('cannon'); word(d.x + D * 225 * s, GY - 318, 'TAKHHH!', '#ffb52e', 54, 40);
        for (let i = 0; i < 26; i++) G.parts.push({ kind: 'steam', x: m[0], y: m[1], vx: D * rnd(1, 15), vy: rnd(-3.5, 2.5), r: rnd(14, 34), col: i % 3 ? '#fff' : '#b9b0a8', t: 0, n: 40, g: 0 }); dust(d.x, 12, 3);
      }
      const b = d.b, chest = [foe.x - D * 74, GY + foe.y - 172];
      if (t < HIT) { const u = (t - FIRE + 1) / (HIT - FIRE); b.x = lerp(b.x0, chest[0], u); b.y = lerp(b.y0, chest[1], u); }
      if (t === HIT) {
        if (foe.st === 'block') { G.parts = G.parts.filter(q => q.s !== 'TAKHHH!'); hitS(f, foe, 22, { kb: 10, stop: 10 }); kaboom(foe.x, b.x + D * 40, b.y); b.off = 1; d.dur = HIT + 96; }
        else { d.on = 1; d.v = 21; set(foe, 'puppet'); foe.dir = -D; hitS(f, foe, 3, { kb: .1, keep: 1, stop: 9 }); sfx('heavy'); sfx('skid'); word(foe.x, GY - 430, 'TOK!', '#fff', 84, 34); shake(16); }
      }
      if (d.on) { // caught it! hamdella... and then it starts to beep
        const p = t - HIT, z = Math.sin(t * 1.9), late = p > 45; foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; foe.x += D * d.v; d.v *= .87; if (d.v > 2 && t % 2) dust(foe.x + D * 20, 2, -2); if (d.v < .4) d.v = 0;
        foe.mood = p < 19 || late ? 'hurt' : 'win'; foe.ptgt = p < 19 ? { ...HUG, l: -.16, h: -.12, lN: [-.9, -.95], lF: [.35, .5] } : late ? { ...HUG, l: .16 + z * .03, h: .3 + z * .05 } : { ...HUG, l: 0, h: p < 28 ? .3 : -.16 }; if (p === 22) say(foe, 34, 'Hamdella');
        if ([46, 54, 60, 65, 69, 72, 74].includes(p)) { sfx('beep'); d.blink = 1; } if (p === 47) { word(foe.x + D * 70, GY - 450, '?!', '#ffe14d', 78, 28); G.bub = G.bub.filter(q => q.f !== foe); }
        const a = world(foe, joints(foe).hN), e = world(foe, joints(foe).hF); b.x = (a[0] + e[0]) / 2; b.y = (a[1] + e[1]) / 2 - 6;
        if (t === POP) { d.on = 0; b.off = 1; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; hitS(f, foe, 19, { launch: 16, kb: 12, stop: 12 }); foe.stain = '#2c2830'; kaboom(foe.x, b.x, b.y); for (let i = 0; i < 14; i++) spark(b.x, b.y, i % 2 ? '#e6bd4c' : '#5d6844', 1, 17); }
      }
      if (t === gone) { d.off = 1; for (const x of [-170, 0, 170]) puff(d.x + x * s, 13, '#e8e2da'); sfx('poof'); f.vy = 0; } if (d.off) { f.vx = 0; f.ptgt = f.y < 0 ? PO.jump : SALUTE; f.mood = 'win'; if (t === gone + 16) sfx('snare'); } if (t >= d.dur) G.sup.t = S.dur;
    }
  },
  tank(c, t, d, part) { c.save(); c.translate(d.x + d.D * d.s * d.k, GY + 14); if (part !== 1) { c.fillStyle = 'rgba(8,2,16,.42)'; c.beginPath(); c.ellipse(0, 3, 262 * d.s, 15, 0, 0, TAU); c.fill(); } c.scale(d.D * d.s, d.s); c.rotate(d.r + Math.sin(t * 1.9) * .006 * d.j); if (part !== 1) c.translate(0, -Math.abs(Math.sin(t * 1.4)) * 3 * d.j); tankShape(c, d.D, { part, a: d.a, g: d.g, rec: d.rec, j: d.j, t }); c.restore(); },
  back(c, f, foe, t, d) { if (d.D && t > -46 && !d.off) SUP2.omar.tank(c, t, d, d.in ? 1 : 0); },
  draw(c, f, foe, t, d) {
    if (!d.D || t < -46) return; const S = SUP2.omar, { FIRE, HIT } = S, D = d.D, s = d.s; if (d.in && !d.off) S.tank(c, t, d, 2);
    if (t > 20 && t < FIRE && !d.off) { const a = S.at(d, GUN[0] + BARREL * Math.cos(d.g), GUN[1] + BARREL * Math.sin(d.g)), y = GY + foe.y - 178, x = foe.x - D * 34; c.strokeStyle = 'rgba(255,40,40,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(...a); c.lineTo(x, y); c.stroke(); c.fillStyle = 'rgba(255,40,40,.35)'; c.beginPath(); c.arc(x, y, 15 + Math.sin(t * .8) * 3, 0, TAU); c.fill(); c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    const b = d.b; if (!b) return;
    if (t - d.f < 7) { const k = 1 - (t - d.f) / 7, m = [b.x0, b.y0]; c.save(); c.translate(...m); c.scale(D, 1); c.rotate(d.g); for (const [q, col] of [[1, '#ff5a1f'], [.72, '#ffb52e'], [.42, '#fff3c0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-8, 0); for (const [x, y] of [[40, -78], [64, -30], [150, -52], [128, -14], [236, 0], [128, 14], [150, 52], [64, 30], [40, 78]]) c.lineTo(x * q * (.5 + k * .6), y * q * (.5 + k * .6)); c.fill(); } c.restore(); }
    if (b.off) return; const fly = t <= HIT && !d.on, a = fly ? Math.atan2(b.y - b.y0, Math.abs(b.x - b.x0) || 1) : .04;
    if (fly) { c.lineCap = 'round'; for (const [y, w, l] of [[-15, 6, 150], [0, 10, 210], [15, 6, 130]]) { c.strokeStyle = y ? 'rgba(255,255,255,.7)' : 'rgba(255,190,70,.8)'; c.lineWidth = w; c.beginPath(); c.moveTo(b.x - D * 62, b.y + y); c.lineTo(b.x - D * (62 + Math.min(l, Math.abs(b.x - b.x0))), b.y + y); c.stroke(); } }
    if (d.blink > .1) { c.fillStyle = `rgba(255,70,50,${d.blink * .5})`; c.beginPath(); c.arc(b.x + D * 30, b.y, 62, 0, TAU); c.fill(); }
    c.save(); c.translate(b.x + (d.on && t > HIT + 45 ? Math.sin(t * 2.4) * 2.5 : 0), b.y); c.scale(D, 1); c.rotate(a); tankShell(c, D, d.blink > .35); c.restore();
    if (d.on) fist(c, world(foe, joints(foe).hN), LOOK[foe.id].skin, 1.57 * foe.dir, 15);
  } };
// Bilal's jersey night: dribble, step back, paint the line, and the hoop comes to you
function ballShape(c, r) { c.fillStyle = '#ee7a24'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(120,40,0,.28)'; c.beginPath(); c.arc(-r * .3, r * .42, r * 1.02, 0, TAU); c.arc(r * .28, -r * .3, r * 1.02, 0, TAU, true); c.fill('evenodd'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.moveTo(-r * .72, -r * .8); c.quadraticCurveTo(-r * .12, 0, -r * .72, r * .8); c.moveTo(r * .72, -r * .8); c.quadraticCurveTo(r * .12, 0, r * .72, r * .8); c.stroke(); c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = 4; c.stroke(); }
// rim at 0,0. part 0 = board and the back of the rim, 1 = net and the front of it, so the ball can pass between
function hoopShape(c, part, n) {
  const rim = (a, b) => { for (const [w, col] of [[14, INK], [8, '#f2541b']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, 58, 14, 0, a, b); c.stroke(); } };
  if (!part) {
    c.fillStyle = INK; c.beginPath(); c.roundRect(-96, -124, 192, 124, 10); c.fill(); c.fillStyle = '#222979'; c.beginPath(); c.roundRect(-91, -119, 182, 114, 7); c.fill(); c.fillStyle = '#fbfbfd'; c.beginPath(); c.roundRect(-83, -111, 166, 98, 4); c.fill();
    c.strokeStyle = '#f2541b'; c.lineWidth = 6; c.strokeRect(-34, -72, 68, 50); c.fillStyle = '#222979'; c.font = '800 23px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KEFRAYA', 0, -92); fs(c, P2('M-15,-24 h30 v14 h-30Z'), '#f2541b', 3.5); rim(Math.PI, TAU); return;
  }
  const H = 62 + n * 20, w = 35 + n * 9, at = (k, a) => [Math.cos(a) * lerp(58, w, Math.sin(k * 1.57)), Math.sin(a) * lerp(14, 8, k) + H * k];
  for (const [lw, col] of [[6.5, 'rgba(26,16,22,.75)'], [3, '#fff']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const a = i / 8 * Math.PI, m = Math.PI / 8; for (let k = 0; k <= 4; k++) { const p = at(k / 4, clamp(a + s * (k % 2) * m, 0, Math.PI)); k ? c.lineTo(...p) : c.moveTo(...p); } } c.stroke(); }
  rim(0, Math.PI);
}
SUP.bilal = { dur: 200, HOOP: 26, REL: 64, NET: 98, HIT: [108, 126, 143],
  pre(f) { for (const m of ['norm', 'yell', 'win', 'hurt']) headSprite(f.id, m, 'hoops'); },
  crown(foe) { const p = world(foe, joints(foe).head), k = scale(foe) * (foe.big || 1) * (foe.sq || 1); return [p[0], GY + (p[1] - GY) * (foe.sq || 1) - 74 * k - 22]; }, // where the ball touches the hair
  tick(f, foe, t, d) {
    const S = SUP.bilal, { HOOP, REL, NET, HIT } = S, b = d.b ||= { x: f.x, y: GY - 200, a: 0 };
    if (!d.D) { // he wants a long shot: with a wall behind him he jumps over you and shoots from the other side
      const M = G.maxDist || 760, z = Math.min(570, M - 30), out = D => { const x = foe.x - D * z; return Math.max(20 - x, x - 1260, 0); }; d.D = f.dir; if (out(d.D) > 60 && out(-d.D) < out(d.D)) { d.D *= -1; d.flip = 1; }
      d.x0 = f.x; d.x1 = clamp(foe.x - d.D * (d.flip ? z : Math.max(z, Math.min(Math.abs(foe.x - f.x) + 70, M - 10))), -10, 1290); d.net = d.a = 0; d.sky = 1; d.dur = S.dur; d.tr = [];
    }
    const D = d.D, hand = far => world(f, far ? joints(f).hF : joints(f).hN), over = () => { const q = hand(1); return [q[0] - D * 4, q[1] - 25]; }, side = x => clamp(x, G.cam.x - G.cam.w / 2 + 200, G.cam.x + G.cam.w / 2 - 200); f.pk = .35; d.net *= .9;
    if (t > -26) d.sky = t < d.dur - 34 ? 1.18 : 1;
    if (t < 0) {
      if (t === -62) { f.v = 'hoops'; puff(f.x, 13, '#fed102'); sfx('poof'); G.flash = .3; for (let i = 0; i < 12; i++) spark(f.x, GY - 200, i % 2 ? '#fed102' : '#222979', 1, 11); }
      f.mood = 'norm'; if (t < -54) { f.ptgt = PO.power; return; } d.ball = 1;
      const J = d.flip ? -34 : -54, was = f.x; // over you first, if he has to
      if (t < J) { const k = (t + 55) / 21; f.x = lerp(d.x0, foe.x - D * 130, k); f.y = -Math.sin(k * Math.PI) * 330; f.vy = 0; f.ptgt = PO.jump; if (t === -54) sfx('jump'); const h = hand(1); b.x = h[0]; b.y = h[1] - 14; b.a += D * .1; if (k > .5) { f.dir = D; if (foe.y === 0 && foe.st !== 'puppet') facing(foe, f); } if (t === J - 1) { f.y = 0; sfx('land'); d.x0 = f.x; } return; }
      f.y = 0; const u = clamp((t - J) / (-6 - J), 0, 1); f.x = lerp(d.x0, d.x1, u * u * (3 - 2 * u)); d.a += Math.abs(f.x - was) / 30; const s = Math.sin(d.a), q = Math.cos(d.a), n = (t + 54) % 12, k = 1 - Math.abs(n / 6 - 1); // bent low, one hand on the ball
      f.ptgt = { l: .2, h: -.12, r: 0, aN: [.55, .95 + (n < 3 || n > 9 ? .2 : 0)], aF: [1.05, 1.9], lN: [.1 + s * .5, -.6 + s * .4 - Math.max(0, -q) * .5], lF: [.62 - s * .5, -.3 - s * .4 - Math.max(0, q) * .5] };
      const h = hand(0); b.x = lerp(b.x, h[0] + D * 12, .6); b.y = lerp(h[1] + 32, GY - 12, k * k * (3 - 2 * k)); b.a -= D * .16; if (n === 6) sfx('dribble'); if ((t === -40 || t === -20) && u < 1) sfx('squeal2'); return;
    }
    if (t === 0) { f.dir = D; d.cx = foe.x; d.rx = Math.max(150, Math.abs(foe.x - f.x) - 62); sfx('chalk'); d.hx = foe.x; d.H = Math.max(478, GY + foe.y - S.crown(foe)[1] + 66); d.hy = GY - d.H; }
    f.vx = 0; f.x = d.x1; f.dir = D; const m = f.x + D * 300; if (t < NET && foe.st !== 'puppet' && (foe.x - m) * D < 0) foe.x = m; // nobody comes near the shooter
    if (!d.off) { d.hx = lerp(d.hx, foe.x, t < NET ? .3 : .12); d.hy = lerp(d.hy, GY - d.H + (t < NET ? foe.y * .8 : 0), .25); }
    // the line, then the hoop
    if (t < HOOP) { d.line = clamp((t + 1) / 20, 0, 1); f.mood = 'norm'; f.ptgt = t < 21 ? { ...PO.crouch, l: .5, aN: [.75 + Math.sin(t * .5) * .16, .7 + Math.sin(t * .5) * .16], aF: [-.35, .9] } : { ...PO.idle, l: .02, h: -.16, aN: [.3, 1.1], aF: [.2, 1.3] }; if (t < 21 && t % 2 === 0) for (const s of [-1, 1]) { const a = d.line * 1.3 * s; G.parts.push({ kind: 'steam', x: d.cx - D * d.rx * Math.cos(a), y: GY + 16 + 30 * Math.sin(a), vx: rnd(-1, 1), vy: rnd(-1.6, -.2), r: rnd(7, 13), col: '#fff', t: 0, n: 22, g: 0 }); } }
    if (t === HOOP) { sfx('ting'); sfx('whoosh'); G.flash = .2; for (let i = 0; i < 16; i++) spark(foe.x + rnd(-90, 90), GY - 520 + rnd(-60, 60), i % 2 ? '#fed102' : '#fff', 1, 7); } if (t === HOOP + 10) { sfx('clank'); shake(6); }
    if (t > HOOP + 4 && t < NET && foe.y === 0 && foe.st === 'idle') foe.mood = 'hurt';
    if (t < 40) { const h = hand(1); b.x = lerp(b.x, h[0], .45); b.y = lerp(b.y, h[1] - 16, .45); }
    // ready, up, and let it go at the top of the jump
    else if (t < REL) { const k = clamp((t - 52) / (REL - 52), 0, 1); f.mood = 'norm'; f.pk = .4; f.ptgt = t < 52 ? { ...PO.crouch, l: .16, h: -.1, aN: [.45, 1.75], aF: [.6, 1.9] } : { ...PO.idle, l: -.02, h: -.16, aN: [1.45, 2.3], aF: [2.35, 2.75], lN: [-.12, -.3], lF: [.1, -.12] }; if (t === 52) sfx('jump'); f.y = -110 * Math.sin(k * 1.57); f.vy = 0; const h = over(), g = clamp((t - 39) / 8, 0, 1); b.x = lerp(b.x, h[0], g); b.y = lerp(b.y, h[1], g); }
    else {
      const p = t - REL; f.y = p < 15 ? -110 * Math.cos(p / 15 * 1.57) : 0; f.vy = 0; if (p === 15) { sfx('land'); f.y = 0; }
      f.ptgt = t < HIT[2] ? { ...PO.idle, l: .02, h: -.2, aN: [.35, 1.5], aF: [2.6, 1.75], lN: [-.2, p < 15 ? -.5 : -.35], lF: [.3, 0] } : { ...PO.win, aN: [-2.6, 3.2] }; f.mood = t < NET ? 'norm' : 'win';
      if (t === REL) { const h = over(); d.s = [h[0], h[1]]; sfx('whoosh'); say(f, 34, 'Tleteee!'); }
      if (t <= NET) { const u = p / (NET - REL); b.x = lerp(d.s[0], d.hx, u); b.y = lerp(d.s[1], d.hy - 16, u) - 4 * 142 * u * (1 - u); b.a -= D * .2; d.tr.push([b.x, b.y]); }
      if (t === NET) { d.net = 1; d.in = 1; sfx('swish'); word(side(d.hx - D * 268), GY - 505, 'SWISH!', '#fff', 62, 40); if (foe.st === 'block') d.blk = 1; else set(foe, 'puppet'); }
      if (d.tr.length && (t > NET || d.tr.length > 13)) d.tr.shift();
      const [H1, H2, H3] = HIT;
      if (!d.blk && t >= NET && t < H3) { const q = Math.sin(t * .9); foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = 'hurt'; foe.sq = lerp(foe.sq || 1, 1, .2); foe.dir = -D; foe.pk = .4; foe.ptgt = t < H1 ? { ...PO.idle, l: -.08, h: -.42, aN: [.9, 2.3], aF: [1.2, 2.2] } : { ...PO.dizzy, l: q * .07, h: .16 + q * .08, aN: [.5 + q * .2, 1.1], aF: [.6 - q * .2, 1.2] }; }
      if (t > NET && !d.free) {
        const c = S.crown(foe), i = t < H1 ? 0 : t < H2 ? 1 : 2; d.in = t < H1 - 2 ? 1 : 0; b.a += D * .05;
        if (!i) { const u = (t - NET) / (H1 - NET); b.x = lerp(d.hx, c[0], u); b.y = lerp(d.hy - 16, c[1], u * u); } else { const u = (t - HIT[i - 1]) / (HIT[i] - HIT[i - 1]); b.x = c[0]; b.y = c[1] - 4 * (i === 1 ? 58 : 44) * u * (1 - u); }
        const go = v => { d.free = 1; b.vx = D * v; b.vy = -15; };
        if (t === H1 && (d.blk ||= foe.st === 'block' ? 1 : 0)) { hitS(f, foe, 22, { kb: 9, stop: 9, up: 330 }); sfx('dribble'); go(7); d.dur = H1 + 56; }
        else if (t === H1 || t === H2) { hitS(f, foe, 6, { keep: 1, kb: .1, stop: 5, up: GY - c[1] - 14 }); foe.sq = .82; sfx('bonk'); word(clamp(c[0] + D * 125, G.cam.x - G.cam.w / 2 + 62, G.cam.x + G.cam.w / 2 - 62), GY - 372, i + '', '#ffe14d', i > 1 ? 112 : 92, 26); }
        else if (t === H3) {
          foe.sq = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; hitS(f, foe, 10, { launch: 11, kb: 9, stop: 13, up: GY - c[1] - 14 }); sfx('bonk'); sfx('buzzer'); sfx('cheer'); shake(24); G.flash = .45; word(side(c[0]), GY - 412, '3 POINTS!', '#ffe14d', 84, 60); go(4);
          for (let i = 0; i < 34; i++) G.parts.push({ x: G.cam.x + rnd(-.5, .5) * G.cam.w, y: GY - rnd(480, 760), vx: rnd(-2, 2), vy: rnd(2, 6), r: rnd(5, 10), col: ['#fed102', '#fff', '#3b46b8'][i % 3], t: 0, n: 80, g: .08 });
        }
      }
      if (d.free) { b.x += b.vx; b.y += b.vy; b.vy += .8; b.a += b.vx * .03; if (b.y > GY - 12 && b.vy > 0) { b.y = GY - 12; b.vy *= -.62; if (b.vy < -3) sfx('dribble'); } }
      if (t === d.dur - 30) { d.off = 1; for (let i = 0; i < 9; i++) G.parts.push({ kind: 'steam', x: d.hx + rnd(-80, 80), y: d.hy + rnd(-100, 50), vx: rnd(-2, 2), vy: rnd(-2, 1), r: rnd(18, 32), col: '#fed102', t: 0, n: 30, g: 0 }); sfx('poof'); }
      if (t >= d.dur) G.sup.t = S.dur;
    }
  },
  back(c, f, foe, t, d) {
    if (!d.line) return; const D = d.D, a = d.line * 1.3; c.globalAlpha = clamp((d.dur - t) / 24, 0, 1); c.lineCap = 'butt'; for (const [w, col] of [[18, 'rgba(26,16,22,.45)'], [11, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = -20; i <= 20; i++) { const q = a * i / 20; c.lineTo(d.cx - D * d.rx * Math.cos(q), GY + 16 + 30 * Math.sin(q)); } c.stroke(); } c.lineCap = 'round'; c.globalAlpha = 1; // three-point line
  },
  draw(c, f, foe, t, d) {
    if (!d.ball) return; const S = SUP.bilal, b = d.b, k = t < S.HOOP || d.off ? 0 : clamp((t - S.HOOP) / 10, 0, 1), z = k < 1 ? k * (1.35 - .35 * k) : 1, dy = -(1 - k) * 90 + (t > S.HOOP + 10 ? Math.sin((t - S.HOOP - 10) * .6) * 9 * Math.exp(-(t - S.HOOP - 10) * .12) : 0);
    const hoop = part => { if (!k) return; c.save(); c.translate(d.hx, d.hy + dy); c.scale(z, z); hoopShape(c, part, d.net); c.restore(); }, ball = () => { c.save(); c.translate(b.x, b.y); c.rotate(b.a); ballShape(c, 25); c.restore(); };
    if (k) { const g = c.createRadialGradient(d.hx, d.hy - 40, 20, d.hx, d.hy - 40, 190); g.addColorStop(0, 'rgba(254,225,90,.38)'); g.addColorStop(1, 'rgba(254,209,2,0)'); c.fillStyle = g; c.fillRect(d.hx - 190, d.hy - 230, 380, 380); }
    hoop(0); d.tr.forEach((p, i) => { c.globalAlpha = i / d.tr.length * .4; c.fillStyle = '#ffb35a'; c.beginPath(); c.arc(p[0], p[1], 6 + 17 * i / d.tr.length, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    if (d.in) ball(); hoop(1); if (!d.in) { ball(); if (t < 40 && t > -54 && !(d.flip && t < -34)) fist(c, world(f, t < 0 ? joints(f).hN : joints(f).hF), LOOK.bilal.skin, f.dir * (t < 0 ? 1 : 2), 15); }
    if (t >= 0 && t < 21) { const h = world(f, joints(f).hN); c.save(); c.translate(h[0] + d.D * 8, h[1] + 12); c.rotate(-.5 * d.D); fs(c, P2('M-9,-14 h18 v34 h-18Z'), '#fbfbfd', 3.5); fs(c, P2('M-9,14 h18 v8 h-18Z'), '#222979', 3); c.restore(); } // chalk
  } };
// Mike the land surveyor. His instrument on three legs, the feet at 0,0, looking right
function levelShape(c, tilt, on) {
  for (const [x, y] of [[50, -6], [-50, -2], [6, 12]]) { seg(c, [0, -244], [x, y], 8, '#e9b23a'); seg(c, [x * .78, lerp(-244, y, .78)], [x, y], 5, '#2b2f3a'); } seg(c, [-19, -120], [21, -122], 4, '#2b2f3a'); fs(c, P2('M-25,-256 h50 v13 h-50Z'), '#2b2f3a', 3.5);
  c.save(); c.translate(0, -288); c.rotate(tilt); fs(c, P2('M-19,-34 C-19,-52 19,-52 19,-34 L12,-34 C12,-42 -12,-42 -12,-34Z'), '#2b2f3a', 3); c.fillStyle = '#fbf7ec'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-24, -36, 48, 68, 9); c.fill(); c.stroke(); c.fillStyle = '#1f9a6a'; c.fillRect(-22, 14, 44, 9); fs(c, P2('M-36,-15 L-22,-13 L-22,-17 L34,-21 L34,11 L-22,7 L-22,3 L-36,5Z'), '#2b2f3a', 3.5);
  c.fillStyle = '#8fd8ff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(35, -5, 6, 14, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = on ? '#ff2a2a' : '#5d6472'; c.beginPath(); c.arc(-12, -26, 4, 0, TAU); c.fill(); c.restore();
}
function stakeShape(c) { fs(c, P2('M-7,-74 h14 v66 l-7,13 l-7,-13Z'), '#dcb680', 3.5); fs(c, P2('M-7,-74 h14 v17 h-14Z'), '#e0322b', 3); fs(c, P2('M7,-54 C18,-60 24,-46 36,-52 L32,-42 L37,-34 C24,-30 18,-42 7,-38Z'), '#ff7a1a', 2.6); }
// three floors in Kefraya stone, bottom middle at 0,0, HQ high
const HQ = 232;
function houseShape(c, lit2) {
  const g = c.createLinearGradient(-130, 0, 130, 0); g.addColorStop(0, '#c9a874'); g.addColorStop(.4, '#efddb4'); g.addColorStop(1, '#f7ebcb'); fs(c, P2(`M-122,0 V${-HQ + 16} H122 V0Z`), g, 5); c.strokeStyle = 'rgba(120,84,40,.32)'; c.lineWidth = 2; c.beginPath(); for (let y = 12; y < HQ - 18; y += 18) { c.moveTo(-119, -y); c.lineTo(119, -y); for (let x = -112 + y % 36; x < 118; x += 36) { c.moveTo(x, -y); c.lineTo(x, -y - 18); } } c.stroke();
  for (let i = 0; i < 3; i++) { const y = -18 - i * 70; for (const x of [-76, 0, 76]) { if (!i && !x) { fs(c, P2(`M-20,0 V-52 Q0,-68 20,-52 V0Z`), '#6b3f22', 3.5); continue; } fs(c, P2(`M${x - 17},${y - 40} h34 v36 h-34Z`), (x + i * 50) % 3 && lit2 ? '#ffe27a' : '#5d87b4', 3.5); fs(c, P2(`M${x - 28},${y - 41} h10 v38 h-10Z M${x + 18},${y - 41} h10 v38 h-10Z`), '#1f7a5c', 2.6); } if (i) { fs(c, P2(`M-108,${y + 2} h216 v8 h-216Z`), '#b98f57', 3); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); for (let x = -104; x <= 104; x += 13) { c.moveTo(x, y + 2); c.lineTo(x, y - 15); } c.moveTo(-107, y - 15); c.lineTo(107, y - 15); c.stroke(); } }
  fs(c, P2(`M-134,${-HQ + 18} v-18 h268 v18Z`), '#b8442c', 4.5);
}
function signShape(c, sold) { fs(c, P2('M-6,0 V-70 h12 V0Z'), '#8a5a30', 3.5); fs(c, P2('M-60,-150 h120 v84 h-120Z'), '#fffaf0', 4.5); arabic(c, 'للبيع', 0, -121, 36, '#c62822'); c.fillStyle = INK; c.font = '800 20px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FOR SALE', 0, -84); if (sold) { c.save(); c.translate(0, -108); c.rotate(-.22); c.strokeStyle = '#d8232a'; c.lineWidth = 5; c.fillStyle = 'rgba(255,250,240,.86)'; c.beginPath(); c.roundRect(-55, -20, 110, 40, 6); c.fill(); c.stroke(); c.fillStyle = '#d8232a'; c.font = '400 28px "Bowlby One","Arial Black",sans-serif'; c.fillText('SOLD', 0, 2); c.restore(); } }
function stampShape(c) { // the rubber at 0,0, 250 wide
  fs(c, P2('M-34,-172 C-44,-214 44,-214 34,-172 C28,-150 22,-128 26,-96 H-26 C-22,-128 -28,-150 -34,-172Z'), '#a3582c', 5); c.strokeStyle = lit(.35); c.lineWidth = 7; c.stroke(P2('M14,-186 C22,-168 10,-150 11,-118')); fs(c, P2('M-104,-96 C-104,-108 104,-108 104,-96 L122,-34 H-122Z'), '#c97a3f', 5); fs(c, P2('M-126,-36 h252 v20 h-252Z'), '#7a3d1c', 4); fs(c, P2('M-118,-17 h236 v17 h-236Z'), '#d8232a', 4);
}
SUP.mike = { dur: 206, STK: [50, 58, 66, 74], UP: 88, TOP: 128, HIT: 160,
  pre(f) { for (const m of ['norm', 'yell', 'win', 'hurt']) headSprite(f.id, m, 'survey'); },
  pegs: x => [[x - 152, GY - 16], [x + 184, GY + 46], [x + 152, GY - 16], [x - 184, GY + 46]], // in the order they land
  tick(f, foe, t, d) {
    const { STK, UP, TOP, HIT, pegs } = SUP.mike;
    if (!d.D) { const M = Math.min(G.maxDist || 760, 640); d.D = f.dir; d.x0 = f.x; const z = clamp(Math.abs(foe.x - f.x), 400, M - 30); d.x1 = clamp(foe.x - d.D * z, 0, 1280); d.cx = clamp(d.x1 + d.D * Math.max(400, Math.abs(foe.x - d.x1)), 200, 1080); d.sky = 1; d.up = 0; d.st = 0; d.iy = -760; }
    const D = d.D; f.dir = D; f.vx = 0; f.pk = .25;
    if (t < 0) {
      if (t === -60) { f.v = 'survey'; puff(f.x, 14, '#ff9a3a'); sfx('poof'); G.flash = .3; } f.mood = t < -40 ? 'yell' : 'norm'; const k = clamp((t + 56) / 26, 0, 1), was = f.x; f.x = lerp(d.x0, d.x1, k * k * (3 - 2 * k)); const w = Math.min(1, Math.abs(f.x - was) / 4), s = Math.sin(t * .45) * w;
      f.ptgt = t < -56 ? PO.power : t < -30 ? { ...PO.idle, lN: [-.3 + s * .6, -.55 + s * .4], lF: [.42 - s * .6, -.06 - s * .4] } : { ...PO.idle, h: -.2, aN: [2.5, 2.9] }; if (t > -26) d.iy = Math.min(0, d.iy + 62); if (t === -13) { sfx('clank'); sfx('stomp'); shake(8); for (let i = 0; i < 6; i++) G.parts.push({ kind: 'steam', x: f.x + D * 92 + rnd(-50, 50), y: GY + 6, vx: rnd(-3, 3), vy: rnd(-1.5, 0), r: rnd(8, 16), col: '#e8d6c6', t: 0, n: 24, g: 0 }); } return;
    }
    d.iy = 0; f.x = d.x1; d.sky = t > 70 && t < HIT + 14 && !d.blk ? 1.3 : 1;
    if (t === 0) { if (foe.st === 'block') { d.blk = 1; d.cx = foe.x; } else { set(foe, 'puppet'); foe.vx = foe.vy = 0; d.fx = foe.x; } sfx('beep'); }
    if (!d.blk && t < HIT && foe.st === 'puppet') { foe.vx = foe.vy = 0; foe.dir = -D; foe.mood = t < 40 ? 'norm' : 'hurt'; const k = clamp(t / 34, 0, 1), was = foe.x; foe.x = lerp(d.fx, d.cx, k * k * (3 - 2 * k)); const w = Math.min(1, Math.abs(foe.x - was) / 3), s = Math.sin(t * .5) * w; foe.y = -HQ * d.up; foe.pk = .3; foe.ptgt = t < STK[0] ? { ...PO.idle, h: -.05, aN: [.5, .9], aF: [.6, 1.1], lN: [-.3 + s * .6, -.55 + s * .4], lF: [.42 - s * .6, -.06 - s * .4] } : d.up > 0 && d.up < 1 ? { ...PO.slip, l: Math.sin(t * .4) * .25, r: 0, lN: [-.3, -.5], lF: [.5, .1] } : d.up ? { ...PO.idle, h: -.45, l: -.08, aN: [2.2, 2.6], aF: [2.4, 2.8] } : { ...PO.hurt, l: -.1, aN: [2.2, 2.5], aF: [2.3, 2.6] }; }
    // 1 measure
    if (t < 44) { f.mood = 'norm'; f.ptgt = { ...PO.idle, l: .27, h: -.02, aN: [1.2, 1.95], aF: [1.45, 2.15], lN: [-.4, -.6], lF: [.5, 0] }; d.on = t > 5; if (t % 11 === 6) sfx('beep'); if (t === 40) { hitS(f, foe, 2, { keep: d.blk ? 0 : 1, kb: 0 }); sfx('ting'); } }
    // 2 four pegs, tape, a sign
    else if (t < UP) { d.on = 0; const i = STK.indexOf(t); f.mood = 'yell'; f.ptgt = { ...PO.cast, h: 0, aN: [1.45 + (t % 8 < 4 ? .35 : 0), 1.7], aF: [.5, 1.9] }; if (i >= 0) { d.st = i + 1; const p = pegs(d.cx)[i]; sfx('stomp'); shake(6); spark(p[0], p[1], '#e8c79a', 8, 6); hitS(f, foe, 2.2, { keep: d.blk ? 0 : 1, kb: 0, up: i % 2 ? 120 : 240 }); } if (t === 82) { d.sign = 1; sfx('stomp'); } }
    // 3 a house grows under your feet
    else if (t < HIT) {
      if (!d.blk) { const k = clamp((t - UP) / (TOP - UP), 0, 1); d.up = k * k * (3 - 2 * k); if (t < TOP) { shake(5); if (t % 8 === 0) { sfx('stomp'); sfx('turret'); } if (t % 3 === 0) for (const s of [-1, 1]) G.parts.push({ kind: 'steam', x: d.cx + s * rnd(100, 150), y: GY + rnd(-8, 12), vx: s * rnd(.5, 3), vy: rnd(-2.4, -.4), r: rnd(12, 24), col: '#e6d2ac', t: 0, n: 30, g: 0 }); } if (t === TOP) { sfx('ready'); d.lit = 1; } }
      f.mood = t < TOP ? 'yell' : 'win'; f.ptgt = t < HIT - 9 ? { ...PO.win, aN: [2.5 + Math.sin(t * .25) * .16, 2.9], aF: [2.4, 2.8] } : { ...PO.idle, l: .4, aN: [1.2, .9], aF: [.6, 1.6] }; if (t === HIT - 9) { sfx('missile'); f.pk = .5; }
    }
    // 4 sold
    d.sy = t < HIT - 32 ? -1100 : t < HIT - 8 ? lerp(-1100, d.blk ? -430 : -HQ - 372, Math.min(1, (t - HIT + 32) / 12)) : t < HIT ? lerp(d.blk ? -430 : -HQ - 372, d.blk ? -345 : 0, ((t - HIT + 8) / 8) ** 2) : t < HIT + 16 ? (d.blk ? -345 : -16) : -16 - (d.blk ? 330 : 0) - (t - HIT - 16) ** 2 * 4.5;
    if (t === HIT) { d.up = 0; d.sold = 1; d.lit = 0; G.flash = .6; sfx('boom'); shake(28); word(clamp(d.cx, G.cam.x - G.cam.w / 2 + 170, G.cam.x + G.cam.w / 2 - 170), GY - 430, 'SOLD!', '#ff5a4a', 104, 58); for (let i = 0; i < 26; i++) G.parts.push({ kind: 'steam', x: d.cx + rnd(-190, 190), y: GY - rnd(0, 120), vx: rnd(-7, 7), vy: rnd(-3, 1), r: rnd(16, 34), col: '#e6d2ac', t: 0, n: 38, g: 0 }); if (!d.blk) { foe.y = 0; hitS(f, foe, 12.5, { keep: 1, kb: 0, stop: 12, up: 60 }); foe.sq = .16; } else hitS(f, foe, 12.5, { kb: 6, stop: 10, up: 320 }); }
    if (t > HIT) { f.mood = 'win'; f.ptgt = { ...PO.win, aN: [2.7, 3.1], aF: [.5, 2.3] }; if (!d.blk && !d.free) { foe.vx = foe.vy = 0; foe.y = 0; foe.mood = 'hurt'; foe.ptgt = { ...PO.dizzy, aN: [1.2, 1.4], aF: [1.3, 1.5] }; foe.sq = t < HIT + 20 ? .16 : lerp(foe.sq, 1, .3); if (t === HIT + 27) { d.free = 1; foe.sq = 0; hitS(f, foe, 1, { launch: 9, kb: 6 }); sfx('boing'); } } }
  },
  tape(c, d, front) { // the plot: chalk lines first, then red and white tape between the pegs
    const p = SUP.mike.pegs(d.cx), run = [[0, 2, 3, 0], [2, 1, 3, 0], [3, 1, 4, 1], [0, 3, 4, 0]]; for (const [a, b, n, fr] of run) if (d.st >= n && fr === front) for (const [w, col, dash] of [[11, INK, []], [6.5, '#fff', []], [6.5, '#e0322b', [16, 16]]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.lineCap = 'butt'; const A = p[a], B = p[b]; c.beginPath(); c.moveTo(A[0], A[1] - 50); c.quadraticCurveTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 38, B[0], B[1] - 50); c.stroke(); } c.setLineDash([]); c.lineCap = 'round';
  },
  peg(c, d, t, i) { const n = SUP.mike.STK[i], p = SUP.mike.pegs(d.cx)[i]; if (t < n - 7 || t >= SUP.mike.HIT && !d.blk && i % 2 === 0) return; c.save(); c.translate(p[0], p[1] - Math.max(0, n - t) * 92); stakeShape(c); c.restore(); },
  back(c, f, foe, t, d) {
    if (!d.D || t < 0) return; const M = SUP.mike, p = M.pegs(d.cx); if (t > 24) { c.fillStyle = d.sold ? 'rgba(216,35,42,.34)' : 'rgba(255,214,64,.3)'; c.strokeStyle = '#fff6e3'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); for (const i of [0, 2, 1, 3]) c.lineTo(...p[i]); c.closePath(); c.fill(); c.stroke(); c.setLineDash([]); }
    M.peg(c, d, t, 0); M.peg(c, d, t, 2); if (!d.sold || d.blk) M.tape(c, d, 0);
    if (d.up > 0) { c.save(); c.beginPath(); c.rect(d.cx - 200, GY - 900, 400, 912); c.clip(); c.translate(d.cx, GY + 12 + (1 - d.up) * HQ); houseShape(c, d.lit); c.restore(); }
  },
  draw(c, f, foe, t, d) {
    if (!d.D) return; const M = SUP.mike, D = d.D, x = f.x + D * 92; if (t > -26 && t < 198) { c.save(); c.translate(t < 0 ? d.x1 + D * 92 : x, GY + 12 + d.iy); c.scale(D, 1); levelShape(c, d.on ? Math.sin(t * .16) * .12 : 0, d.on); c.restore(); }
    if (d.on) { // a red laser that runs over you, and the distance on the floor
      const y = GY + foe.y - 190 + Math.sin(t * .22) * 140, x0 = x + D * 40, y0 = GY - 282; c.strokeStyle = 'rgba(255,40,40,.35)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x0, y0); c.lineTo(foe.x - D * 30, y); c.stroke(); c.strokeStyle = '#ff2a2a'; c.lineWidth = 3.5; c.stroke(); c.fillStyle = 'rgba(255,40,40,.35)'; c.beginPath(); c.arc(foe.x - D * 30, y, 17, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(foe.x - D * 30, y, 6, 0, TAU); c.fill();
      const a = x, b = foe.x - D * 40, m = (a + b) / 2, yy = GY + 48; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(a, yy); c.lineTo(b, yy); c.moveTo(a, yy - 13); c.lineTo(a, yy + 13); c.moveTo(b, yy - 13); c.lineTo(b, yy + 13); c.stroke(); c.font = '800 30px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.beginPath(); c.roundRect(m - 58, yy - 21, 116, 42, 8); c.fill(); c.fillStyle = '#ffd640'; c.fillText((Math.abs(b - a) / 31).toFixed(2) + ' m', m, yy + 2);
    }
    if (d.sign) { const p = M.pegs(d.cx)[D > 0 ? 3 : 1]; c.save(); c.translate(p[0] - D * 52, p[1] + 10); c.scale(1.12, 1.12); signShape(c, d.sold); c.restore(); }
    M.peg(c, d, t, 1); M.peg(c, d, t, 3); M.tape(c, d, 1); if (t > M.HIT - 32 && d.sy > -1100) { if (t < M.HIT) { c.fillStyle = 'rgba(8,2,16,.3)'; c.beginPath(); c.ellipse(d.cx, GY + 14, 130, 18, 0, 0, TAU); c.fill(); } c.save(); c.translate(d.cx, GY + 14 + d.sy); stampShape(c); c.restore(); }
  } };
/* ---------- the electrician ---------- */
const zigzag = (c, a, b, w, col, amp = 22, n = 7) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(...a); const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; for (let i = 1; i < n; i++) { const q = (Math.random() - .5) * 2 * amp; c.lineTo(lerp(a[0], b[0], i / n) + u[0] * q, lerp(a[1], b[1], i / n) + u[1] * q); } c.lineTo(...b); c.stroke(); c.lineJoin = 'round'; };
const flashes = (c, a, b, amp, n) => { zigzag(c, a, b, 13, 'rgba(120,220,255,.45)', amp, n); zigzag(c, a, b, 5, '#fff9c4', amp, n); };
// a yellow steel pole: steps, a warning sign, a transformer, three insulators and the wires. The foot is at 0,0
const ARM = -528;
function poleShape(c, D) {
  c.lineCap = 'round'; for (const [x, s] of [[-100, 26], [0, 34], [100, 26]]) for (const q of [-1, 1]) { const y = ARM - 44; c.strokeStyle = '#15131c'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + q * 380, y + s + 60, x + q * 1500, y - 60); c.stroke(); }
  const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#b87a00'); g.addColorStop(.42, '#ffc814'); g.addColorStop(.72, '#fff0a0'); g.addColorStop(1, '#eab000');
  c.save(); c.translate(-D * 42, -412); fs(c, P2('M-27,-46 C-27,-58 27,-58 27,-46 V42 C27,54 -27,54 -27,42Z'), '#8b95a3', 4); c.strokeStyle = 'rgba(30,34,46,.55)'; c.lineWidth = 3; c.stroke(P2('M-15,-46 V44 M0,-44 V47 M15,-46 V44')); fs(c, P2('M-15,-54 v-12 h9 v12Z M6,-54 v-12 h9 v12Z'), '#c96a34', 2.6); c.restore();
  c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, y = -84 - i * 44; c.moveTo(s * 10, y); c.lineTo(s * 29, y); } c.stroke(); c.strokeStyle = '#c9ced8'; c.lineWidth = 5; c.stroke();
  fs(c, P2(`M-16,0 L-11,${ARM - 26} H11 L16,0Z`), g, 4.5); fs(c, P2('M-34,0 v-13 h68 v13Z'), '#8b95a3', 4); fs(c, P2('M-15,-40 L15,-56 V-74 L-15,-58Z M-15,-88 L15,-104 V-122 L-15,-106Z'), '#1d1a24', 0);
  fs(c, P2(`M-128,${ARM - 9} h256 v18 h-256Z`), g, 4.5); c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(-72, ARM + 6); c.lineTo(-8, ARM + 58); c.moveTo(72, ARM + 6); c.lineTo(8, ARM + 58); c.stroke(); c.strokeStyle = '#eab000'; c.lineWidth = 4; c.stroke();
  for (const x of [-100, 0, 100]) { fs(c, P2(`M${x - 5},${ARM - 9} v-10 h10 v10Z`), '#8b95a3', 2.6); for (const [y, w] of [[-20, 15], [-30, 12], [-40, 9]]) fs(c, P2(`M${x - w},${ARM + y} q${w},-11 ${w * 2},0 q-${w},7 -${w * 2},0Z`), '#8c3b22', 2.8); }
  c.save(); c.translate(0, -186); fs(c, P2('M0,-34 L31,20 H-31Z'), '#fff', 4); fs(c, P2('M0,-26 L24,15 H-24Z'), '#ffd21f', 2.5); c.fillStyle = INK; c.fill(P2('M4,-14 L-7,2 L0,2 L-4,12 L8,-3 L1,-3 L7,-14Z')); c.restore();
}
// what you see when the current goes through somebody
function bones(c, q) {
  const j = joints(q), K = scale(q), p = q.pose, LM = [[j.sF, j.eF, j.hF], [[15, 0], j.kF, j.fF], [[-15, 0], j.kN, j.fN], [j.sN, j.eN, j.hN]], neck = mix(j.sN, j.sF, .5); c.save(); c.translate(q.x, GY + q.y); c.scale(q.dir * K * (q.sq ? 1.3 - q.sq * .3 : 1), K * (q.sq || 1)); c.translate(0, -j.hip); c.rotate(p.r); c.lineCap = c.lineJoin = 'round';
  const head = r => { c.save(); c.translate(...j.head); c.rotate(p.l * .5 + p.h); c.beginPath(); c.ellipse(4, -4, 50 + r, 72 + r, 0, 0, TAU); c.fill(); c.restore(); };
  for (const [w, col] of [[14, '#fff27a'], [0, '#130f1c']]) { c.strokeStyle = c.fillStyle = col; for (const l of LM) { c.lineWidth = 40 + w; c.beginPath(); for (const o of l) c.lineTo(...o); c.stroke(); } c.lineWidth = 84 + w; c.beginPath(); c.moveTo(0, -18); c.lineTo(neck[0], neck[1] + 22); c.stroke(); head(w / 2); }
  const bone = (a, b, w = 8) => { c.strokeStyle = c.fillStyle = '#fffdf2'; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); for (const o of [a, b]) { c.beginPath(); c.arc(o[0] - 3.5, o[1], w * .68, 0, TAU); c.arc(o[0] + 3.5, o[1], w * .68, 0, TAU); c.fill(); } };
  for (const l of LM) { bone(l[0], l[1]); bone(l[1], l[2], 7); for (const i of [-1, 0, 1]) { const o = l[2]; c.lineWidth = 4; c.beginPath(); c.moveTo(...o); c.lineTo(o[0] + i * 7 + 5, o[1] + 14); c.stroke(); } }
  bone([0, -4], neck, 8); c.lineWidth = 6; for (let i = 0; i < 4; i++) { const m = mix([0, -30], neck, .25 + i * .23), w = 24 + i * 4; c.beginPath(); c.moveTo(m[0] - w, m[1] + 6); c.quadraticCurveTo(m[0], m[1] - 9, m[0] + w, m[1] + 6); c.stroke(); } c.beginPath(); c.ellipse(0, -2, 26, 11, 0, 0, TAU); c.fill();
  c.translate(...j.head); c.rotate(p.l * .5 + p.h); c.fillStyle = '#fffdf2'; c.fill(P2('M4,-60 C-32,-60 -44,-34 -40,-8 C-38,8 -30,14 -24,18 L-20,48 C-10,58 20,58 30,48 L34,18 C42,12 48,4 48,-10 C50,-36 38,-60 4,-60Z')); c.fillStyle = '#130f1c'; c.beginPath(); c.ellipse(-14, -10, 12, 14, .1, 0, TAU); c.ellipse(25, -10, 11, 14, -.1, 0, TAU); c.fill(); c.fill(P2('M6,4 L-1,17 H13Z')); c.strokeStyle = '#130f1c'; c.lineWidth = 3.4; c.stroke(P2('M-19,31 H31 M-9,24 V41 M1,24 V43 M11,24 V43 M21,24 V41')); c.restore();
}
// up the pole, takes a live wire in his hand and jumps: he has rubber boots on, you do not
SUP.elec = { dur: 208, UP: 24, JUMP: 56, LAND: 78, OFF: 134, H: 206,
  pre(f) { for (const m of ['norm', 'yell', 'win', 'hurt']) headSprite(f.id, m, 'volt'); },
  tick(f, foe, t, d) {
    const { UP, JUMP, LAND, OFF, H, dur } = SUP.elec; if (!d.D) { d.D = f.dir; d.x0 = clamp(f.x, 0, 1280); d.px = d.x0 + d.D * 45; d.py = -1100; d.sky = 1.26; }
    const D = d.D, s = Math.sin(t * .36), hold = [2.75, 3.05]; f.pk = .4; d.sky = t < -10 ? 1.2 : t < LAND + 4 ? 1.42 : t < OFF ? 1.26 : 1;
    if (!d.free) { f.vx = f.vy = 0; f.dir = D; f.inv = Math.max(f.inv, 3); }
    if (t < UP) {
      if (t === -62) { f.v = 'volt'; puff(f.x, 14, '#ffd21f'); sfx('poof'); G.flash = .3; } f.x = lerp(f.x, d.x0, .3); d.py = t < -52 ? -1100 : t < -40 ? -1100 * (1 - ((t + 52) / 12) ** 2) : 0;
      if (t === -40) { sfx('clank'); sfx('stomp'); shake(16); G.parts.push({ kind: 'crack', x: d.px, y: GY + 14, t: 0, n: 90, col: '' }); for (let i = 0; i < 10; i++) G.parts.push({ kind: 'steam', x: d.px + rnd(-70, 70), y: GY + 6, vx: rnd(-4, 4), vy: rnd(-2, 0), r: rnd(10, 22), col: '#e8d6c6', t: 0, n: 28, g: 0 }); }
      const k = clamp((t + 30) / (UP + 30), 0, 1); f.mood = t < -34 ? 'yell' : 'norm'; f.y = -H * k; if (k > 0 && t % 9 === 0) sfx('clank');
      f.ptgt = t < -52 ? PO.power : k <= 0 ? { ...PO.idle, h: -.34, aN: [.5, 1.4], aF: [2.1, 2.6] } : { l: .1, h: -.22, r: 0, aN: [1.95 + s * .38, 2.35 + s * .5], aF: [2.75 - s * .3, 3.25 - s * .1], lN: [.95 + s * .42, -.55 + s * .3], lF: [.8 - s * .42, -.85 - s * .3] }; return;
    }
    if (t < JUMP) {
      f.x = d.x0; f.y = -H; f.mood = t < UP + 12 ? 'norm' : 'win'; f.ptgt = { l: -.2, h: t < UP + 12 ? -.1 : .2, r: 0, aN: hold, aF: [1.05, 1.5], lN: [.5, -.35], lF: [1.05, -.7] };
      if (t === UP + 10) { d.live = 1; sfx('elec'); G.flash = .35; const h = world(f, joints(f).hN); spark(h[0], h[1], '#bff1ff', 16, 9); } if (t === UP + 16) word(foe.x, GY - 440, '?!', '#fff', 78, 34); if (d.live && t % 8 === 0) sfx('elec'); if (t > JUMP - 6) f.ptgt = { ...PO.crouch, l: .5, aN: hold }; return;
    }
    if (t < LAND) {
      if (t === JUMP) { sfx('jump'); say(f, 40, 'Yallaaa!'); } const u = (t - JUMP + 1) / (LAND - JUMP); f.mood = 'yell'; f.x = lerp(d.x0, foe.x, u); f.y = lerp(-H, -330 * scale(foe), u) - 50 * Math.sin(u * Math.PI); f.ptgt = { ...PO.jump, l: .1, aN: hold, aF: [1.9, 2.4], lN: u > .6 ? [.1, -.1] : [.9, -1.1], lF: u > .6 ? [.25, 0] : [1.3, -.5] }; return;
    }
    if (t === LAND) {
      if (foe.st === 'block') { d.blk = d.free = 1; d.live = 0; hitS(f, foe, 22, { kb: 8, stop: 9, up: 330 }); sfx('elec'); f.vy = -7; f.vx = -D * 7; f.x = foe.x - D * 20; }
      else { set(foe, 'puppet'); foe.vx = foe.vy = 0; foe.y = 0; hitS(f, foe, 5.5, { keep: 1, kb: 0, stop: 9, up: 330 }); sfx('bonk'); shake(16); foe.sq = .74; }
    }
    if (d.blk) { f.mood = 'hurt'; f.ptgt = f.y < 0 ? PO.jump : PO.idle; if (t > LAND + 46) { d.off || puff(d.px, 18, '#ffe48a'); d.off = 1; } if (t > LAND + 56) G.sup.t = dur; return; }
    if (t < OFF) {
      const p = t - LAND, j = Math.sin(t * 2.4) * .16; foe.vx = foe.vy = foe.y = 0; foe.mood = 'hurt'; foe.sq = lerp(foe.sq, .68, .3); foe.pk = .8; foe.ptgt = { l: j * .3, h: j * .6, r: 0, aN: [-1.5 + j, -2.1 - j], aF: [1.6 - j, 2.2 + j], lN: [-.55 + j, -.2], lF: [.6 - j, .25] }; foe.gone = p > 3 && (t >> 2) % 2 ? 1 : 0;
      f.x = foe.x; f.y = -226 * scale(foe) + j * 14; f.mood = 'win'; f.ptgt = { l: j * .2, h: -.12, r: 0, aN: hold, aF: [2.5 + j, 3], lN: [-.18 + j * .3, -.1], lF: [.24 - j * .3, .05] };
      if (p % 9 === 4) { hitS(f, foe, 1.6, { keep: 1, kb: 0, stop: 0, up: 160 }); sfx('elec'); shake(7); G.flash = Math.max(G.flash, .16); } if (p === 8) word(clamp(foe.x + D * 230, G.cam.x - G.cam.w / 2 + 215, G.cam.x + G.cam.w / 2 - 215), GY - 250, 'TZZZZZT!', '#9fe8ff', 64, 44); if (p % 4 === 0) spark(foe.x + rnd(-60, 60), GY - rnd(20, 230), p % 8 ? '#fff27a' : '#9fe8ff', 5, 9);
    } else if (t === OFF) {
      foe.gone = 0; foe.sq = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; f.dir = D; hitS(f, foe, 9, { launch: 14, kb: 12, stop: 13 }); if (foe.st !== 'block') foe.stain = '#1c1820'; d.live = 0; d.free = 1; f.y = -226 * scale(foe); f.vy = -8; f.vx = -D * 5; sfx('elec'); sfx('boom'); sfx('ready'); shake(26); G.flash = .7; word(clamp(foe.x, G.cam.x - G.cam.w / 2 + 350, G.cam.x + G.cam.w / 2 - 350), GY - 430, 'EJIT EL KAHRABA!', '#ffe14d', 62, 66); spark(foe.x, GY - 180, '#fff27a', 26, 14);
    } else {
      f.mood = 'win'; if (f.y === 0) f.vx *= .7; f.ptgt = f.y < 0 ? { ...PO.jump, aN: [2.2, 2.7] } : { ...PO.win, aN: [.5, 2.4], aF: [2.6 + Math.sin(t * .3) * .2, 3] }; if (t < OFF + 44 && t % 4 === 0) G.parts.push({ kind: 'steam', x: foe.x + rnd(-40, 40), y: GY + foe.y - rnd(40, 200), vx: rnd(-.6, .6), vy: rnd(-2.6, -1), r: rnd(10, 20), col: '#6a6270', t: 0, n: 34, g: 0 }); if (t === dur - 16) { d.off = 1; puff(d.px, 20, '#ffe48a'); sfx('poof'); }
    }
  },
  back(c, f, foe, t, d) {
    if (!d.D || d.off || d.py < -1000) return; if (d.live) { const g = c.createRadialGradient(d.px, GY + ARM, 30, d.px, GY + ARM, 420); g.addColorStop(0, `rgba(255,236,120,${.4 + Math.random() * .16})`); g.addColorStop(1, 'rgba(255,214,64,0)'); c.fillStyle = g; c.fillRect(d.px - 420, GY + ARM - 420, 840, 840); }
    c.fillStyle = 'rgba(8,2,16,.36)'; c.beginPath(); c.ellipse(d.px, GY + 8, 62, 9, 0, 0, TAU); c.fill(); c.save(); c.translate(d.px, GY + 6 + d.py); poleShape(c, d.D); c.restore();
  },
  draw(c, f, foe, t, d) {
    const S = SUP.elec; if (!d.D || t < S.UP + 4 || d.off) return; const a = [d.px + (f.x < d.px ? -100 : 100) * (t < S.JUMP ? d.D * (f.x < d.px ? 1 : -1) : 1), GY + ARM - 26]; if (t < S.JUMP) a[0] = d.px - d.D * 100;
    const up = t < S.OFF && !d.blk, h = up ? world(f, joints(f).hN) : [a[0] + Math.sin(t * .2) * 26, GY - 250 + Math.sin(t * .13) * 12], len = Math.hypot(h[0] - a[0], h[1] - a[1]), sag = Math.max(18, 120 - len * .2); c.lineCap = 'round';
    for (const [w, col] of [[13, INK], [7, '#e0322b']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + h[0]) / 2, Math.max(a[1], h[1]) + sag * .5, ...h); c.stroke(); } c.strokeStyle = '#d98b4a'; c.lineWidth = 6; c.beginPath(); c.moveTo(...h); c.lineTo(h[0] + 3, h[1] - 14); c.stroke();
    if (up) fist(c, h, '#ff7a1a', f.pose.aN[1] * f.dir, 17); // rubber glove
    if (d.live) { flashes(c, [h[0], h[1] - 12], [h[0] + rnd(-60, 60), h[1] - rnd(30, 80)], 12, 4); if (t < S.LAND) flashes(c, a, [a[0] + rnd(-70, 70), a[1] + rnd(-60, 40)], 12, 4); }
    if (foe.gone) bones(c, foe); if (t > S.LAND && t < S.OFF && !d.blk) { const y = GY - 232; for (let i = 0; i < 3; i++) flashes(c, [foe.x + rnd(-40, 40), y], [foe.x + rnd(-130, 130), GY + rnd(-20, 14)], 26, 7); const g = c.createRadialGradient(foe.x, GY - 130, 20, foe.x, GY - 130, 230); g.addColorStop(0, 'rgba(255,244,150,.34)'); g.addColorStop(1, 'rgba(255,214,64,0)'); c.fillStyle = g; c.fillRect(foe.x - 230, GY - 360, 460, 460); }
  } };
/* ---------- playing cards ---------- */
const SUIT = { s: P2('M0,-11 C4,-5 11,0 11,5 C11,11 4,11 2,6 L4,12 L-4,12 L-2,6 C-4,11 -11,11 -11,5 C-11,0 -4,-5 0,-11Z'), h: P2('M0,11 C-4,5 -12,0 -11,-5 C-10,-11 -2,-11 0,-5 C2,-11 10,-11 11,-5 C12,0 4,5 0,11Z'), d: P2('M0,-12 L9,0 L0,12 L-9,0Z'), c: P2('M-3,12 L-1,4 C-4,10 -12,8 -11,1 C-10,-3 -5,-3 -4,-2 C-8,-8 -4,-12 0,-12 C4,-12 8,-8 4,-2 C5,-3 10,-3 11,1 C12,8 4,10 1,4 L3,12Z') }, HANDS = [['A', 's'], ['K', 'h'], ['Q', 'c'], ['J', 'd'], ['10', 's'], ['A', 'h']];
function smallCard(c, i, z = 1) { const [v, k] = HANDS[i % 6], col = k === 'h' || k === 'd' ? '#d8232a' : '#17131c'; c.save(); c.scale(z, z); c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-25, -35, 50, 70, 7); c.fill(); c.stroke(); c.fillStyle = col; c.font = '800 24px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, -13, -21); c.fillText(v, 13, 23); c.save(); c.scale(1.35, 1.35); c.fill(SUIT[k]); c.restore(); c.restore(); }
function jesterCap(c) { // goes over a head
  const bell = (x, y) => { c.fillStyle = '#ffd23a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y + 3, 2.2, 0, TAU); c.fillStyle = INK; c.fill(); };
  fs(c, P2('M-54,-36 L-4,-44 C-8,-86 -40,-114 -78,-102 C-100,-94 -108,-70 -104,-50 C-92,-66 -70,-66 -54,-36Z'), '#d8232a', 4); fs(c, P2('M62,-36 L12,-44 C16,-86 48,-114 86,-102 C108,-94 116,-70 112,-50 C100,-66 78,-66 62,-36Z'), '#2f9e44', 4); fs(c, P2('M-28,-42 C-30,-86 -12,-108 4,-130 C20,-108 38,-86 36,-42Z'), '#ffd23a', 4); fs(c, P2('M-57,-50 C-22,-62 30,-62 65,-50 L63,-30 C30,-43 -22,-43 -55,-30Z'), '#6a2c9c', 4); bell(-104, -44); bell(112, -44); bell(4, -134);
}
const CW = 236, CH = 344;
function bigCard(c, id, mood, back) { // the middle is at 0,0
  c.fillStyle = back ? '#6a2c9c' : '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-CW / 2, -CH / 2, CW, CH, 22); c.fill(); c.stroke(); c.save(); c.beginPath(); c.roundRect(-CW / 2 + 13, -CH / 2 + 13, CW - 26, CH - 26, 13); c.clip();
  if (back) { c.fillStyle = '#4b1c74'; c.fillRect(-CW, -CH, CW * 2, CH * 2); c.fillStyle = '#ffd23a'; for (let y = -5; y < 6; y++) for (let x = -4; x < 5; x++) if ((x + y) & 1) { c.save(); c.translate(x * 25, y * 33); c.scale(1.15, 1.15); c.fill(SUIT.d); c.restore(); } }
  else { const g = c.createRadialGradient(0, -10, 20, 0, -10, 190); g.addColorStop(0, '#fff3b8'); g.addColorStop(1, '#ffc93a'); c.fillStyle = g; c.fillRect(-CW, -CH, CW * 2, CH * 2); c.fillStyle = 'rgba(216,35,42,.16)'; for (let i = 0; i < 12; i += 2) { c.beginPath(); c.moveTo(0, -4); c.arc(0, -4, 320, i / 12 * TAU, (i + 1) / 12 * TAU); c.fill(); } c.save(); c.translate(-3, 18); c.scale(.92, .92); c.save(); c.beginPath(); c.rect(-90, -46, 190, 240); c.clip(); c.drawImage(headSprite(id, mood, ''), -SW / 2, -132, SW, SH); c.restore(); jesterCap(c); c.restore(); }
  c.restore(); c.strokeStyle = back ? '#ffd23a' : '#6a2c9c'; c.lineWidth = 4; c.beginPath(); c.roundRect(-CW / 2 + 13, -CH / 2 + 13, CW - 26, CH - 26, 13); c.stroke(); if (back) return;
  c.font = '800 34px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 9; c.strokeStyle = '#fffdf6'; c.fillStyle = '#d8232a'; for (const y of [-CH / 2 + 36, CH / 2 - 36]) { c.strokeText('JOKER', 0, y); c.fillText('JOKER', 0, y); for (const q of [-1, 1]) { c.save(); c.translate(q * 74, y); c.scale(1.2, 1.2); c.fill(q > 0 ? SUIT.h : SUIT.d); c.restore(); } }
}
// consider me a joker card: five cards in your face, then the sixth is as big as a door and you are on it
SUP2.elec = { dur: 196, TH: [4, 12, 20, 28, 36], CALL: 50, SLAM: 70, RIP: 128,
  pre(f, foe) { for (const m of ['norm', 'yell', 'win', 'hurt']) { headSprite(f.id, m, 'joker'); headSprite(foe.id, m, ''); } },
  tick(f, foe, t, d) {
    const S = SUP2.elec, { TH, CALL, SLAM, RIP } = S; if (!d.D) { const M = Math.min(G.maxDist || 760, 640); d.D = f.dir; d.x0 = f.x; d.x1 = clamp(foe.x - d.D * clamp(Math.abs(foe.x - f.x), 370, M - 30), 0, 1280); d.c = []; d.s = []; d.sky = 1; }
    const D = d.D, s = Math.sin(t * .5); f.dir = D; f.vx = 0; f.pk = .42;
    if (t < 0) {
      if (t === -62) { f.v = 'joker'; puff(f.x, 22, '#8a3cc8'); sfx('poof'); G.flash = .35; for (let i = 0; i < 18; i++) G.parts.push({ x: f.x + rnd(-40, 40), y: GY - 260, vx: rnd(-7, 7), vy: rnd(-9, -2), r: rnd(5, 10), col: ['#2f9e44', '#ffd23a', '#d8232a', '#8a3cc8'][i % 4], t: 0, n: 50, g: .3 }); }
      const k = clamp((t + 60) / 24, 0, 1); f.x = lerp(d.x0, d.x1, k * k * (3 - 2 * k)); f.mood = t < -50 ? 'yell' : 'norm'; f.ptgt = t < -52 ? PO.power : { ...PO.idle, l: -.04, h: .1, aN: [.55, 1.5 + s * .1], aF: [.95, 2.1 - s * .1] }; d.mix = t > -40 && t < -4; if (d.mix && t % 5 === 0) sfx('flick'); return;
    }
    f.x = d.x1; d.mix = 0;
    if (t < CALL) { // the throws
      const i = TH.findIndex(q => t >= q - 4 && t < q + 4); f.mood = 'win'; f.ptgt = i < 0 ? { ...PO.idle, l: -.1, aN: [-1.6, -.7] } : t < TH[i] ? { ...PO.idle, l: -.2, aN: [-2, -2.5], aF: [1.2, 1.8] } : { ...PO.idle, l: .3, aN: [1.5, 1.6], aF: [.4, 1.6], lF: [.62, .08] }; f.pk = .6;
      if (TH.includes(t)) { const x = f.x + D * 40; d.c.push({ i: d.c.length, x, y: GY - 215, x0: x, y0: GY - 215, t0: t }); sfx('whoosh'); sfx('flick'); }
    }
    for (const q of d.c) { const u = (t - q.t0) / 11; if (q.done) { q.y += q.vy; q.vy += .8; q.x += q.vx; continue; } q.x = lerp(q.x0, foe.x - D * 26, u); q.y = lerp(q.y0, GY + foe.y - (q.big ? 200 : 120 + q.i * 57 % 170), u) - Math.sin(u * Math.PI) * 26; if (u >= 1 && !q.big) { q.done = 1; q.vx = -D * rnd(1, 4); q.vy = -7; hitS(f, foe, 1.8, { kb: 1, stop: 1, up: GY - q.y }); sfx('slash'); } }
    if (t === CALL) { d.blk = foe.st === 'block' ? 1 : 0; if (!d.blk) { set(foe, 'puppet'); foe.vx = foe.vy = 0; } d.cx = foe.x; d.on = 1; sfx('drop'); }
    if (t >= CALL && t < SLAM) { f.mood = 'yell'; f.ptgt = { ...PO.win, l: -.14, aN: [2.8, 3.2], aF: [.4, 1.8] }; if (!d.blk) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = 'hurt'; foe.ptgt = { ...PO.idle, h: -.42, aN: [2, 2.5], aF: [2.1, 2.6] }; } }
    d.y = t < CALL + 2 ? -1200 : t < SLAM ? -1200 * (1 - ((t - CALL - 2) / (SLAM - CALL - 2)) ** 2) : 0; d.a = t < SLAM ? (SLAM - t) * .52 : t > 94 && t < 112 ? (t - 94) / 18 * TAU : 0;
    if (t === SLAM) { shake(24); sfx('stomp'); sfx('heavy'); for (let i = 0; i < 16; i++) G.parts.push({ kind: 'steam', x: d.cx + rnd(-130, 130), y: GY + rnd(-6, 10), vx: rnd(-6, 6), vy: rnd(-2.4, 0), r: rnd(12, 24), col: '#e8d6f4', t: 0, n: 30, g: 0 }); if (d.blk) { hitS(f, foe, 14, { kb: 9, stop: 9, up: 330 }); d.on = 0; d.half = [{ x: d.cx, y: GY - 190, vx: -4, vy: -9, a: 0 }, { x: d.cx, y: GY - 190, vx: 4, vy: -11, a: 0 }]; sfx('rip'); } else { hitS(f, foe, 4, { keep: 1, kb: 0, stop: 8, up: 200 }); foe.gone = 1; } }
    if (t > SLAM && t < RIP) {
      f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.2 + s * .07, h: -.3 + s * .1, aN: [.5, 2.5 + s * .2], aF: [.7, 2.4 - s * .2] }; if (t === SLAM + 5 || t === SLAM + 32) { sfx('haha'); } if (t === SLAM + 6 || t === SLAM + 18 || t === SLAM + 33) word(clamp(f.x + D * (t % 2 ? 60 : -30), G.cam.x - G.cam.w / 2 + 130, G.cam.x + G.cam.w / 2 - 130), GY - (t === SLAM + 18 ? 490 : 425), t > SLAM + 20 ? 'HA HA HA!' : 'HA HA!', '#7dff8a', 52, 34);
      if (!d.blk) { foe.vx = foe.vy = foe.y = 0; foe.x = d.cx; if (t > 110) f.ptgt = t < 116 ? { ...PO.idle, l: -.2, aN: [-2, -2.5], aF: [1.2, 1.8] } : { ...PO.idle, l: .3, aN: [1.5, 1.6], aF: [.4, 1.6], lF: [.62, .08] }; if (t === 116) { const x = f.x + D * 40; d.c.push({ i: 5, big: 1, x, y: GY - 215, x0: x, y0: GY - 215, t0: t + 1 }); sfx('whoosh'); } }
    }
    if (t === RIP && !d.blk) {
      foe.gone = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; hitS(f, foe, 11, { launch: 14, kb: 12, stop: 12 }); d.on = 0; d.c = d.c.filter(q => !q.big); d.half = [{ x: d.cx, y: GY - 190, vx: -8, vy: -12, a: 0 }, { x: d.cx, y: GY - 190, vx: 8, vy: -14, a: 0 }]; sfx('rip'); sfx('boom'); sfx('haha'); shake(26); G.flash = .5; word(clamp(d.cx, G.cam.x - G.cam.w / 2 + 210, G.cam.x + G.cam.w / 2 - 210), GY - 430, 'JOKER!', '#7dff8a', 100, 62);
      for (let i = 0; i < 18; i++) { const a = rnd(0, TAU), v = rnd(5, 17); d.s.push({ k: 'shdc'[i % 4], x: d.cx, y: GY - 190, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, a, w: rnd(-.3, .3), z: rnd(1.3, 2.6) }); }
    }
    for (const q of d.s) { q.x += q.vx; q.y += q.vy; q.vy += .6; q.a += q.w; } if (d.half) for (const q of d.half) { q.x += q.vx; q.y += q.vy; q.vy += .75; q.a += q.vx * .018; }
    if (d.blk && t > SLAM + 50) G.sup.t = S.dur; if (t > RIP) { const b = clamp((t - RIP - 14) / 12, 0, 1) * clamp((S.dur - 8 - t) / 10, 0, 1); f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.1 + b * .75, h: b * .2, aN: [.6 + b * .4, 2 - b * .4], aF: [.5 - b * 1.6, 1.8 - b * 2.6] }; } // and a bow
  },
  back(c, f, foe, t, d) { if (d.on && t >= SUP2.elec.CALL) { const g = c.createRadialGradient(d.cx, GY - 180, 40, d.cx, GY - 180, 420); g.addColorStop(0, 'rgba(160,70,220,.5)'); g.addColorStop(1, 'rgba(90,20,140,0)'); c.fillStyle = g; c.fillRect(d.cx - 420, GY - 600, 840, 840); } },
  draw(c, f, foe, t, d) {
    if (d.mix) { const j = joints(f), a = world(f, j.hN), b = world(f, j.hF); for (let i = 0; i < 9; i++) { const u = ((t * .055 + i / 9) % 1 + 1) % 1; c.save(); c.translate(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 120 - 14); c.rotate((u - .5) * 2.4 * f.dir); smallCard(c, i, .62); c.restore(); } }
    for (const q of d.c || []) { if (q.y > GY + 90) continue; if (!q.done && t >= q.t0) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(q.x - d.D * 32, q.y); c.lineTo(q.x - d.D * 120, q.y + 4); c.stroke(); } c.save(); c.translate(q.x, q.y); c.rotate(t * .55 * d.D); smallCard(c, q.i, q.big ? 1.2 : 1); c.restore(); }
    if (d.on && d.y > -1100) { const cs = Math.cos(d.a), z = Math.abs(cs) < .08 ? .08 : Math.abs(cs), w = t > SUP2.elec.SLAM ? Math.sin(t * .42) * .035 : 0; c.fillStyle = 'rgba(8,2,16,.4)'; c.beginPath(); c.ellipse(d.cx, GY + 12, 125 * z, 13, 0, 0, TAU); c.fill(); c.save(); c.translate(d.cx, GY + 12 + d.y); c.rotate(w); c.scale(z, 1); c.translate(0, -CH / 2); bigCard(c, foe.id, t % 22 < 12 ? 'hurt' : 'yell', cs < 0); c.restore(); }
    if (d.half) d.half.forEach((q, i) => { if (q.y > GY + 320) return; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.save(); c.clip(P2(i ? 'M8,-190 L-10,-120 L14,-60 L-12,0 L12,60 L-8,120 L6,190 L150,190 L150,-190Z' : 'M8,-190 L-10,-120 L14,-60 L-12,0 L12,60 L-8,120 L6,190 L-150,190 L-150,-190Z')); bigCard(c, foe.id, 'hurt'); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(P2('M8,-172 L-10,-120 L14,-60 L-12,0 L12,60 L-8,120 L4,172')); c.restore(); });
    for (const q of d.s || []) { if (q.y > GY + 60) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(q.z, q.z); fs(c, SUIT[q.k], q.k === 'h' || q.k === 'd' ? '#e8323c' : '#17131c', 2, '#fff'); c.restore(); }
  } };
/* ---------- Raed the architect ---------- */
const archPts = (x, w, y0, ys) => { const p = [[x - w, y0], [x - w, ys]]; for (let i = 1; i < 12; i++) { const a = Math.PI * (1 - i / 12); p.push([x + Math.cos(a) * w, ys - Math.sin(a) * w * 1.05]); } p.push([x + w, ys], [x + w, y0]); return p; }, boxPts = (x, y, w, h) => [[x, y], [x, y - h], [x + w, y - h], [x + w, y], [x, y]], ptsPath = p => P2('M' + p.map(q => q.map(n => n.toFixed(1)).join()).join('L') + 'Z');
const F1 = 204, F2 = 118, F3 = 84, DOOR = archPts(0, 66, 0, -106), WINL = archPts(-112, 20, -48, -104), WINR = archPts(112, 20, -48, -104);
const PLAN = [[boxPts(-152, 0, 304, F1), DOOR, [...WINL, WINL[0]], [...WINR, WINR[0]]], [boxPts(-142, 0, 284, F2), ...[-72, 0, 72].map(x => { const p = archPts(x, 24, -20, -66); return [...p, p[0]]; }), [[-108, -20], [108, -20]]], [[[-172, 0], [-98, -F3], [98, -F3], [172, 0], [-172, 0]], [[-134, -F3 / 2], [134, -F3 / 2]]]];
const REST = [0, -F1, -F1 - F2], HANG = [-352, -F1 - 142, -F1 - F2 - 142];
const LEN = l => l.reduce((s, p, i) => i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0);
function drawPlan(c, lines, k) { // the first part k of a drawing, gives back where the pencil is
  let left = lines.reduce((s, l) => s + LEN(l), 0) * k, tip = lines[0][0]; c.beginPath(); for (const l of lines) { if (left <= 0) break; c.moveTo(...l[0]); for (let i = 1; i < l.length; i++) { const n = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); tip = left >= n ? l[i] : mix(l[i - 1], l[i], left / n); c.lineTo(...tip); left -= n; if (left <= 0) break; } } c.stroke(); return tip;
}
function storey(c, i, on) { // the same three pieces, built: a house of the village with arches and red tiles
  if (i === 2) { fs(c, P2(`M-172,0 L-98,${-F3} H98 L172,0Z`), '#d4492c', 5); c.save(); c.clip(P2(`M-172,0 L-98,${-F3} H98 L172,0Z`)); c.strokeStyle = 'rgba(110,24,10,.55)'; c.lineWidth = 3; c.beginPath(); for (let y = 0; y < 6; y++) for (let x = -12; x < 13; x++) { const X = x * 16 + (y % 2) * 8, Y = -y * 15; c.moveTo(X - 8, Y - 13); c.quadraticCurveTo(X, Y - 1, X + 8, Y - 13); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(20, -F3, 160, F3); c.restore(); fs(c, P2('M-178,-6 H178 V7 H-178Z'), '#f4ead2', 4); fs(c, P2(`M-104,${-F3 - 8} H104 V${-F3 + 3} H-104Z`), '#a83219', 3.5); return; }
  const H = i ? F2 : F1, W = i ? 142 : 152, g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#d9bf8d'); g.addColorStop(.4, '#fbeccb'); g.addColorStop(1, '#fff6df'); const p = new Path2D(); p.addPath(P2(`M${-W},0 V${-H} H${W} V0Z`)); if (!i) for (const q of [DOOR, WINL, WINR]) p.addPath(ptsPath(q)); c.fillStyle = g; c.fill(p, 'evenodd');
  c.save(); c.clip(p, 'evenodd'); c.strokeStyle = 'rgba(150,110,60,.28)'; c.lineWidth = 2; c.beginPath(); for (let y = 20; y < H; y += 20) { c.moveTo(-W, -y); c.lineTo(W, -y); for (let x = -W + y % 40; x < W; x += 40) { c.moveTo(x, -y); c.lineTo(x, -y - 20); } } c.stroke(); c.restore(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(p);
  if (!i) { for (const q of [DOOR, WINL, WINR]) { c.strokeStyle = '#b98f57'; c.lineWidth = 9; const a = P2('M' + q.map(z => [z[0] * 1, z[1] - 5].join()).join('L')); c.stroke(a); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(ptsPath(q)); } return; }
  for (const x of [-72, 0, 72]) { const q = ptsPath(archPts(x, 24, -20, -66)); fs(c, q, on ? '#ffe27a' : '#4d86c4', 4); c.strokeStyle = '#fff6df'; c.lineWidth = 3.4; c.stroke(P2(`M${x},-88 V-20 M${x - 23},-54 H${x + 23}`)); } fs(c, P2('M-112,-20 H112 V-11 H-112Z'), '#b98f57', 3.4); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); for (let x = -108; x <= 108; x += 12) { c.moveTo(x, -20); c.lineTo(x, -42); } c.moveTo(-111, -42); c.lineTo(111, -42); c.stroke();
}
function pencilShape(c) { c.save(); c.rotate(-.95); fs(c, P2('M0,0 L30,-13 H150 V13 H30Z'), '#ffd23a', 4.5); fs(c, P2('M0,0 L30,-13 V13Z'), '#f3d3a8', 4); c.fillStyle = INK; c.fill(P2('M0,0 L13,-5.500 V5.500Z')); c.strokeStyle = 'rgba(150,90,0,.6)'; c.lineWidth = 3; c.stroke(P2('M32,-4 H150 M32,5 H150')); fs(c, P2('M150,-13 h14 v26 h-14Z'), '#c9ced8', 4); fs(c, P2('M164,-13 h12 q10,0 10,13 q0,13 -10,13 h-12Z'), '#e8646a', 4); c.restore(); }
// he unrolls the plan of a house, draws it floor by floor over your head, and forgets the columns
SUP2.raed = { dur: 208, S: [6, 52, 84], N: [26, 15, 13], L: [44, 77, 107], COL: 148,
  pre(f) { for (const m of ['norm', 'yell', 'win', 'hurt']) headSprite(f.id, m, 'archi'); },
  tick(f, foe, t, d) {
    const S = SUP2.raed, { L, N, COL } = S; if (!d.D) { const M = Math.min(G.maxDist || 760, 640); d.D = f.dir; d.x0 = f.x; const z = clamp(Math.abs(foe.x - f.x), 330, M - 30); d.x1 = clamp(foe.x - d.D * z, 0, 1280); d.cx = clamp(d.x1 + d.D * Math.max(330, Math.abs(foe.x - d.x1)), 170, 1110); d.sky = 1; }
    const D = d.D, s = Math.sin(t * .4); f.dir = D; f.vx = 0; f.pk = .32;
    if (t < 0) {
      if (t === -62) { f.v = 'archi'; puff(f.x, 14, '#dfe8ff'); sfx('poof'); G.flash = .3; } const k = clamp((t + 58) / 26, 0, 1), was = f.x; f.x = lerp(d.x0, d.x1, k * k * (3 - 2 * k)); const w = Math.min(1, Math.abs(f.x - was) / 4); f.mood = t < -44 ? 'yell' : 'norm'; d.roll = clamp((t + 50) / 34, 0, 1); if (t === -50) sfx('chalk'); if (t === -30) sfx('chalk'); if (t === -16) sfx('stomp');
      f.ptgt = t < -56 ? PO.power : t < -16 ? { ...PO.idle, aN: [1.5, 1.7], aF: [1.7, 1.8], lN: [-.3 + s * .5 * w, -.55 + s * .3 * w], lF: [.42 - s * .5 * w, -.06 - s * .3 * w] } : { ...PO.idle, h: -.1, aN: [2.2, 2.8], aF: [.6, 2.1] }; return;
    }
    f.x = d.x1; d.roll = 1; d.sky = t < COL + 10 ? 1.16 : 1;
    if (t === 0) { if (foe.st === 'block') { d.blk = 1; d.cx = foe.x; } else { set(foe, 'puppet'); foe.vx = foe.vy = 0; d.fx = foe.x; } }
    if (d.blk && t < COL) foe.x = clamp(foe.x, d.cx - 26, d.cx + 26);
    if (!d.blk && t < COL) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.dir = -D; const k = clamp(t / 24, 0, 1), was = foe.x; foe.x = lerp(d.fx, d.cx, k * k * (3 - 2 * k)); const w = Math.min(1, Math.abs(foe.x - was) / 3); foe.pk = .3; foe.mood = t < 20 ? 'norm' : 'hurt'; foe.sq = t < L[0] ? 0 : lerp(foe.sq || 1, [.47, .455, .44][L.findLastIndex(q => t >= q)] / scale(foe), .4); foe.ptgt = t < L[0] ? { ...PO.idle, h: -.38, aN: [.6, 1.6], aF: [1.9, 2.5], lN: [-.3 + s * .5 * w, -.55], lF: [.42 - s * .5 * w, -.06] } : { ...PO.dizzy, l: 0, h: s * .08, aN: [-.6, .2 + s * .2], aF: [.7, 1.1 - s * .2], lN: [-.3, -.4], lF: [.4, .1] }; }
    const i = S.S.findLastIndex(q => t >= q), p = t - S.S[Math.max(0, i)];
    if (t < L[2]) { // draws like a conductor
      const on = i >= 0 && p < N[i]; f.mood = on ? 'norm' : 'yell'; f.ptgt = { ...PO.idle, l: on ? .08 : .28, h: -.16, aN: on ? [1.9 + Math.sin(t * .55) * .42, 2.2 + Math.cos(t * .4) * .5] : [1.1, .9], aF: [.6, 2.2] }; f.pk = .5; if (on && t % 7 === 0) sfx('scratch'); if (i >= 0 && p === N[i]) { sfx('ting'); d.done = i + 1; } if (i >= 0 && p === N[i] + 4) sfx('drop');
    }
    const n = L.indexOf(t); if (n >= 0) { shake(16 + n * 4); sfx('stomp'); sfx('heavy'); hitS(f, foe, 4, { keep: d.blk ? 0 : 1, kb: 0, stop: 6, up: 330 - n * 60 }); word(clamp(d.cx + D * 130, G.cam.x - G.cam.w / 2 + 200, G.cam.x + G.cam.w / 2 - 200), GY - 470, ['TAK!', 'TIK!', 'TAAAK!'][n], '#fff', 62 + n * 8, 26); for (let q = 0; q < 12; q++) G.parts.push({ kind: 'steam', x: d.cx + rnd(-170, 170), y: GY + REST[n] + rnd(-6, 10), vx: rnd(-4, 4), vy: rnd(-2, 0), r: rnd(10, 22), col: '#f0e2c2', t: 0, n: 28, g: 0 }); }
    if (t >= L[2] && t < COL) {
      if (t === L[2] + 6) { d.lit = 1; sfx('ready'); say(f, 24, 'Tohfeee!'); } f.mood = t < 134 ? 'win' : 'hurt'; f.ptgt = t < 134 ? { ...PO.idle, l: -.12, h: -.1, aN: [1.7, 2.6 + s * .06], aF: [.4, 1.9] } : { ...PO.hurt, l: -.1, h: .1, aN: [2.4, 3.6], aF: [2.3, 3.5] }; if (t === 130) { say(f, 24, 'Nsit el 3awamid!'); G.bub[G.bub.length - 1].t = 4; } if (t > 126) { d.shk = (t - 126) / 22; if (t % 6 === 0) { sfx('creak'); shake(4); } }
    }
    if (t === COL) { d.fall = 1; d.lit = 0; shake(30); G.flash = .45; sfx('crash'); sfx('boom'); word(clamp(d.cx + D * 90, G.cam.x - G.cam.w / 2 + 320, G.cam.x + G.cam.w / 2 - 320), GY - 440, 'NO COLUMNS!', '#ff8a3a', 66, 60); for (let q = 0; q < 34; q++) G.parts.push({ kind: 'steam', x: d.cx + rnd(-190, 190), y: GY - rnd(0, 300), vx: rnd(-7, 7), vy: rnd(-3, 2), r: rnd(18, 38), col: q % 4 ? '#e6d2ac' : '#c96a4a', t: 0, n: 44, g: 0 }); for (let q = 0; q < 16; q++) G.parts.push({ x: d.cx + rnd(-140, 140), y: GY - rnd(60, 320), vx: rnd(-8, 8), vy: rnd(-9, -1), r: rnd(6, 13), col: q % 3 ? '#efddb4' : '#d4492c', t: 0, n: 40, g: .6 }); if (!d.blk) { foe.y = 0; hitS(f, foe, 11, { keep: 1, kb: 0, stop: 12, up: 60 }); foe.sq = .16; } else hitS(f, foe, 11, { kb: 8, stop: 10, up: 300 }); }
    if (t > COL) { const q = t - COL; f.mood = q < 16 ? 'hurt' : 'norm'; f.ptgt = q < 34 ? { ...PO.hurt, l: -.1, h: .12, aN: [2.4, 3.6], aF: [2.3, 3.5] } : { ...PO.idle, l: -.06, h: .06 + s * .03, aN: [.75, 1.4], aF: [1.05, 1.3] }; if (!d.blk && !d.free) { foe.vx = foe.vy = foe.y = 0; foe.mood = 'hurt'; foe.ptgt = { ...PO.dizzy, aN: [1.2, 1.4], aF: [1.3, 1.5] }; foe.sq = q < 20 ? .16 : lerp(foe.sq, 1, .3); if (q === 27) { d.free = 1; foe.sq = 0; hitS(f, foe, 1, { launch: 10, kb: 7 }); sfx('boing'); spark(d.cx, GY - 60, '#efddb4', 14, 10); } } }
  },
  back(c, f, foe, t, d) { // the arena turns into the plan
    if (!d.roll) return; const C = G.cam, a = t < SUP2.raed.COL ? 1 : clamp(1 - (t - SUP2.raed.COL) / 14, 0, 1); if (!a) return; const w = C.w + 60, x0 = C.x - d.D * w / 2, e = x0 + d.D * w * d.roll, x = Math.min(x0, e), n = Math.abs(e - x0); c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x, -1400, n, 2400); c.clip(); c.fillStyle = '#1b4fa8'; c.fillRect(x, -1400, n, 2400);
    for (const [q, col, lw] of [[40, 'rgba(255,255,255,.13)', 1.5], [200, 'rgba(255,255,255,.3)', 2.4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let X = Math.floor(x / q) * q; X < x + n; X += q) { c.moveTo(X, -700); c.lineTo(X, 900); } for (let Y = -680; Y < 900; Y += q) { c.moveTo(x, Y + GY % q); c.lineTo(x + n, Y + GY % q); } c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, GY + 14); c.lineTo(x + n, GY + 14); c.stroke(); if (t >= 0) { c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(d.cx, GY - 720); c.lineTo(d.cx, GY + 14); c.stroke(); c.setLineDash([]); const y = GY + 44; c.beginPath(); c.moveTo(d.cx - 152, y); c.lineTo(d.cx + 152, y); c.moveTo(d.cx - 152, y - 10); c.lineTo(d.cx - 152, y + 10); c.moveTo(d.cx + 152, y - 10); c.lineTo(d.cx + 152, y + 10); c.stroke(); c.font = '800 24px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b4fa8'; c.fillRect(d.cx - 42, y - 14, 84, 28); c.fillStyle = '#fff'; c.fillText('9.80 m', d.cx, y + 1); }
    c.restore(); if (d.roll < 1) { const g = c.createLinearGradient(e - 24, 0, e + 24, 0); g.addColorStop(0, '#b9c8e8'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#8fa5d0'); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.rect(e - 24, -1400, 48, 2400); c.fill(); c.stroke(); }
  },
  draw(c, f, foe, t, d) {
    const S = SUP2.raed, { L, N, COL } = S; if (!d.D || t < 0) return; if (t < L[2]) { const h = world(f, joints(f).hN); c.save(); c.translate(h[0] + d.D * 24, h[1] - 26); c.scale(-d.D * .42, .42); c.rotate(2); pencilShape(c); c.restore(); fist(c, h, LOOK.raed.skin, f.pose.aN[1] * f.dir, 15); }
    if (d.fall) { const q = t - COL, k = Math.min(1, q / 9); c.globalAlpha = clamp((S.dur - t) / 14, 0, 1); if (k < 1) for (const i of [0, 1, 2]) { c.save(); c.translate(d.cx + (i - 1) * 26 * k, GY + 14 + REST[i] * (1 - k * k)); c.rotate([.03, -.14, .16][i] * k); c.scale(1, 1 - k * (i === 2 ? .3 : .84)); storey(c, i); c.restore(); } else rubble(c, d); c.globalAlpha = 1; return; }
    let tip; for (const i of [0, 1, 2]) {
      const p = t - S.S[i]; if (p < 0) continue; const solid = p >= N[i], u = clamp((t - S.S[i] - N[i] - 4) / (L[i] - S.S[i] - N[i] - 4), 0, 1), y = lerp(HANG[i], REST[i], u * u) + (t > L[i] ? 0 : 0), w = d.shk ? Math.sin(t * 2.3 + i) * d.shk * 5 : 0; c.save(); c.translate(d.cx + w, GY + 14 + y); if (d.shk) c.rotate(Math.sin(t * 1.1 + i * 2) * d.shk * .02);
      if (solid) { storey(c, i, d.lit); if (p < N[i] + 4) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; c.strokeStyle = '#fff'; c.lineWidth = 12; drawPlan(c, PLAN[i], 1); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } } else { for (const [lw, col] of [[13, 'rgba(255,255,255,.22)'], [5, '#fff']]) { c.strokeStyle = col; c.lineWidth = lw; const q = drawPlan(c, PLAN[i], p / N[i]); tip = [d.cx + q[0], GY + 14 + y + q[1]]; } } c.restore();
    }
    if (tip) { c.save(); c.translate(...tip); c.scale(d.D > 0 ? 1 : -1, 1); pencilShape(c); c.restore(); }
    if (d.shk > .3) { c.strokeStyle = INK; c.lineWidth = 4; c.stroke(P2(`M${d.cx - 120},${GY - 190} l24,-26 l-6,-22 l28,-30 M${d.cx + 90},${GY - 60} l16,-40 l-10,-22 l22,-34 M${d.cx + 30},${GY - 230} l-14,-24 l18,-22`)); }
  } };
function rubble(c, d) { // what is left of the house
  const R = seeded(21); c.save(); c.translate(d.cx, GY + 16); for (let i = 0; i < 26; i++) { const k = i / 26, x = (R() - .5) * 330 * (1 - k * .55), y = -k * 46 - R() * 10, w = 20 + R() * 26; c.save(); c.translate(x, y); c.rotate((R() - .5) * 1.4); fs(c, P2(`M${-w / 2},-11 h${w} v20 h${-w}Z`), ['#efddb4', '#d9bf8d', '#fbeccb', '#d4492c'][i % 4], 3.4); c.restore(); } c.translate(20, -44); c.rotate(.2); c.scale(.62, .62); storey(c, 2); c.restore();
}
/* ---------- Fadel's Mini ---------- */
// nose to the right, 0,0 on the ground between the wheels. D keeps the lettering readable when it looks left
const MINI = P2('M-180,-44 C-190,-74 -190,-112 -172,-134 L78,-140 C118,-140 156,-134 174,-114 C188,-98 190,-70 184,-44Z'), MROOF = P2('M-168,-190 C-166,-208 -152,-220 -128,-222 C-76,-227 -4,-227 30,-220 C52,-215 66,-203 78,-188 C72,-183 64,-184 58,-187 C10,-195 -100,-195 -152,-186 C-160,-184 -168,-184 -168,-190Z');
function miniShape(c, D, o) {
  const L = LOOK.fadel, RED1 = '#d3202a', wheel = (x, far) => { c.save(); c.translate(x, -41); c.fillStyle = far ? '#0e0e12' : '#1b1b21'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 41, 0, TAU); c.fill(); c.stroke(); if (!far) { c.rotate(o.a); c.fillStyle = '#2f3038'; c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.fill(); c.strokeStyle = '#e4e8ef'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; c.moveTo(Math.cos(q) * 6, Math.sin(q) * 6); c.lineTo(Math.cos(q) * 25, Math.sin(q) * 25); } c.stroke(); c.lineWidth = 4.5; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.stroke(); c.fillStyle = '#17171c'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); } c.restore(); };
  c.lineJoin = c.lineCap = 'round'; wheel(-98, 1); wheel(132, 1); fs(c, P2('M-168,-92 H172 V-36 H-168Z'), '#121216', 3);
  const glass = P2('M-168,-130 C-164,-160 -158,-184 -150,-204 L46,-204 C68,-186 88,-160 102,-136Z'); fs(c, glass, '#24333f', 4.5); c.save(); c.clip(glass); c.fillStyle = 'rgba(190,225,240,.3)'; c.fill(P2('M-128,-215 L-98,-215 L-128,-128 L-162,-128Z M-86,-215 L-74,-215 L-104,-128 L-116,-128Z M56,-215 L84,-215 L104,-128 L72,-128Z')); c.restore();
  const g = c.createLinearGradient(0, -140, 0, -56); g.addColorStop(0, '#ff5a4c'); g.addColorStop(.3, RED1); g.addColorStop(1, '#8f0f1c'); fs(c, MINI, g, 5); c.save(); c.clip(MINI); c.fillStyle = '#17171c'; c.fillRect(-190, -54, 380, 20); for (const x of [-112, 118]) { c.beginPath(); c.arc(x, -42, 53, 0, TAU); c.fill(); } fs(c, P2('M86,-146 C120,-142 156,-132 176,-110 L170,-104 C150,-124 118,-133 84,-135Z'), '#fff', 0); c.fillStyle = lit(.3); c.beginPath(); c.ellipse(-60, -127, 100, 5, -.02, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = '#e6e9ef'; c.lineWidth = 4.5; c.stroke(P2('M-173,-135 L80,-141')); c.fillStyle = '#0c0c10'; for (const x of [-112, 118]) { c.beginPath(); c.arc(x, -42, 47, Math.PI, 0); c.fill(); }
  c.strokeStyle = 'rgba(60,4,10,.75)'; c.lineWidth = 3; c.stroke(P2('M-46,-136 L-46,-72 L58,-72 Q78,-92 76,-138')); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(P2('M-44,-206 L-46,-139')); fs(c, P2('M-34,-126 h24 v7 h-24Z'), '#e6e9ef', 2.4); fs(c, P2('M80,-120 L100,-116 L94,-102 L76,-104Z'), '#e6e9ef', 2.6); c.fillStyle = '#d3202a'; c.font = '800 13px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(88, -111); c.scale(D, 1); c.fillText('S', 0, 0); c.restore();
  fs(c, MROOF, '#fbfaf5', 4.5); c.save(); c.clip(MROOF); c.strokeStyle = '#d3202a'; c.lineWidth = 6; c.stroke(P2('M-170,-203 C-100,-214 0,-214 80,-200')); c.restore();
  c.fillStyle = o.on || o.run ? '#fff6c8' : '#e9edf2'; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.ellipse(162, -99, 16, 20, -.12, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#eef1f6'; c.lineWidth = 4; c.beginPath(); c.ellipse(162, -99, 19.500, 23.500, -.12, 0, TAU); c.stroke(); fs(c, P2('M-184,-116 h13 v34 h-14Z'), o.rev ? '#fff' : '#e8323c', 3); c.strokeStyle = '#e6e9ef'; c.lineWidth = 2.6; c.strokeRect(-185, -117, 15, 36); fs(c, P2('M168,-64 h20 q9,0 9,8 q0,8 -9,8 h-20Z M-170,-64 h-18 q-9,0 -9,8 q0,8 9,8 h18Z'), '#e6e9ef', 3.2);
  if (o.on || o.run) { const q = c.createLinearGradient(170, 0, 330, 0); q.addColorStop(0, 'rgba(255,246,190,.6)'); q.addColorStop(1, 'rgba(255,246,190,0)'); c.fillStyle = q; c.fill(P2('M172,-110 L340,-150 L340,-30 L172,-92Z')); }
  c.save(); c.translate(8, -95); c.scale(D, 1); c.font = '400 38px "Bowlby One","Arial Black",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INK; c.lineWidth = 8; c.strokeText('MINI', 0, 0); c.fillStyle = '#fff'; c.fillText('MINI', 0, 0); c.restore();
  if (o.mood) { c.save(); c.beginPath(); c.rect(-44, -260, 150, 122); c.clip(); fs(c, P2('M-34,-138 C-34,-176 46,-176 52,-138Z'), L.c1, 3); c.strokeStyle = '#15151a'; c.lineWidth = 7; c.stroke(P2('M54,-142 L70,-172')); c.restore(); seg(c, [-24, -140], [8, -130], 23, L.c1); seg(c, [10, -129], [46, -134], 17, L.skin); fist(c, [53, -135], L.skin, 1.57, 12); c.save(); c.translate(6, -180 + (o.bob || 0)); c.rotate(o.nod || 0); c.drawImage(headSprite('fadel', o.mood, ''), -SW * .29, -132 * .58, SW * .58, SH * .58); c.restore(); }
  fs(c, P2('M80,-164 h15 q6,0 6,6 v14 h-21Z'), '#fbfaf5', 3); wheel(-112); wheel(118);
}
// over you, backwards over you again to say sorry, then a hand-brake spin that sends you flying
SUP2.fadel = { dur: 400,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); },
  tick(f, foe, t, d) {
    const D = d.D ??= f.dir, s = d.s ??= clamp(G.cam.w / 1100, .85, 1.05), edge = G.cam.w / 2 + 250 * s, was = d.x, go = p => { d.ph = p; d.pt = 0; d.hit = 0; }, side = x => clamp(x, G.cam.x - G.cam.w / 2 + 210, G.cam.x + G.cam.w / 2 - 210);
    if (d.x === undefined) { d.px = D > 0 ? Math.min(f.x - 30, foe.x - 330 * s) : Math.max(f.x + 30, foe.x + 330 * s); d.x = d.x0 = G.cam.x - D * edge; if ((d.x0 - d.px) * D > -90) d.x0 = d.px - D * 90; d.a = d.y = d.r = d.v = d.w = d.jolt = d.pt = 0; d.ph = ''; }
    const smoke = (n, col, k = 1) => { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: d.x - D * 170 * s * k + rnd(-20, 20), y: GY - rnd(0, 26), vx: -D * k * rnd(1, 5), vy: rnd(-2, -.3), r: rnd(12, 24), col, t: 0, n: 32, g: 0 }); };
    d.jolt *= .87; f.pk = .35; d.on = 0; d.pt++;
    if (t < 0) { // the key first: bip bip
      f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.05, h: -.08, aN: [.3, 1.3], aF: [1.4, 2.6 + (t < -48 && t % 14 < 7 ? .3 : 0)] }; if (t === -70) sfx('bip'); const u = clamp((t + 62) / 46, 0, 1); d.x = lerp(d.x0, d.px, 1 - (1 - u) * (1 - u)); d.run = u > 0; if (u > 0 && u < 1 && t % 12 === 0) sfx('motor'); if (t === -18) { sfx('skid'); d.jolt = 1; smoke(4, '#e8e2da', -1); }
    } else if (t < 12) { const k = (t + 1) / 12; if (!t) { sfx('jump'); d.fx = f.x; } f.x = lerp(d.fx, d.px + D * 10 * s, k); f.y = -Math.sin(k * Math.PI) * 130; f.vy = 0; f.ptgt = PO.jump; if (t === 11) { f.y = 0; f.gone = 1; d.in = 1; d.jolt = 1.2; sfx('clank'); go('rev'); } }
    else if (d.ph === 'rev') { if (d.pt === 3) sfx('rev'); if (d.pt === 9) sfx('meep'); if (d.pt > 4) { d.a += .9; smoke(1, '#fff'); d.jolt = Math.max(d.jolt, .5); } if (d.pt > 18) go('over'); }
    else if (d.ph === 'over' || d.ph === 'back') {
      const q = d.ph === 'over' ? 1 : -1, V = q > 0 ? 27 * s : 17 * s; if (q < 0 && d.pt < 16) { if (d.pt === 2) { say(f, 40, 'Sorryyy!'); Object.assign(G.bub[G.bub.length - 1], { at: d.b }); } if (d.pt % 6 === 0) sfx('beep'); }
      else {
        d.v = Math.min(V, d.v + (q > 0 ? 2.4 : 1.5)); d.x += D * q * d.v; if (q < 0 && t % 7 === 0) sfx('beep'); if (q > 0 && t % 13 === 0) sfx('motor');
        const nose = d.x + D * q * 184 * s; if (!d.hit && (nose - foe.x) * D * q > 0) { d.hit = 1; const r = hitS(f, foe, 4.5, { kb: .4, keep: d.held, stop: 6 }); shake(14); sfx('heavy'); word(side(foe.x), GY - 440, q > 0 ? 'BOOM!' : 'OUPS!', '#fff', 74, 28); if (r === 2 && !d.held) { d.held = 1; if (foe.st !== 'puppet') set(foe, 'puppet'); foe.dir = -D; } }
        else if (d.hit === 1 && (d.x - D * q * 112 * s - foe.x) * D * q > 0) { d.hit = 2; hitS(f, foe, 1.5, { kb: .1, keep: d.held, stop: 2 }); sfx('boing'); shake(8); }
        if ((d.x - foe.x) * D * q > 330 * s) { d.v = 0; d.jolt = 1.4; sfx('skid'); smoke(4, '#e8e2da', q); go(q > 0 ? 'back' : 'spin'); d.sx = d.x; if (q < 0) { d.held = d.held ? 2 : 0; sfx('rev'); } }
      }
    } else if (d.ph === 'spin') { // twice round itself, tyres smoking
      const N = 46, u = Math.min(1, d.pt / N), e = u * u * (3 - 2 * u); d.x = lerp(d.sx, foe.x - D * 96 * s, e); d.w = u * TAU * 2; d.jolt = .6; if (d.pt === 10 || d.pt === 30) sfx('skid'); if (d.pt === 6) word(side(d.x), GY - 400, 'WIIIIII!', '#ffe14d', 60, 34); for (let i = 0; i < 2; i++) G.parts.push({ kind: 'steam', x: d.x + rnd(-150, 150) * s, y: GY + rnd(-14, 12), vx: rnd(-3, 3), vy: rnd(-1.6, 0), r: rnd(16, 30), col: '#f4f0ec', t: 0, n: 34, g: 0 });
      if (u >= 1) { d.w = 0; d.end = t; d.jolt = 2; if (d.held) { d.held = 0; foe.sq = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; } hitS(f, foe, 12, { launch: 14, kb: 15, stop: 13 }); shake(28); G.flash = .45; sfx('crash'); sfx('meep'); word(side(foe.x), GY - 440, 'MINI!', '#ff6a5a', 104, 60); spark(foe.x, GY - 160, '#ffe14d', 20, 13); go('end'); }
    } else {
      const p = t - d.end; f.mood = 'win'; if (p === 22) { d.in = 0; f.gone = 0; f.x = clamp(d.x - D * 105 * s, -60, 1340); f.y = -90; f.vy = 0; f.dir = D; f.pose = copy(PO.jump); sfx('clank'); d.jolt = 1; } if (p > 22) f.ptgt = f.y < 0 ? PO.jump : { ...PO.idle, l: -.1, h: -.1, aN: [-.4, .5], aF: [1.4, 2.8 + Math.sin(t * .4) * .2] }; if (p === 44) sfx('bip'); d.on = p > 43 && p < 58 && p % 8 < 4; if (p === 64) { d.off = 1; puff(d.x - 90 * s, 14, '#e8e2da'); puff(d.x + 90 * s, 14, '#e8e2da'); sfx('poof'); } if (p > 74) G.sup.t = SUP2.fadel.dur; } if (d.in) { f.x = clamp(d.x, -200, 1480); f.vx = 0;
    }
    if (d.in) f.inv = Math.max(f.inv, 3);
    if (d.held) { const w = Math.sin(t * .5) * .16; foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = 'hurt'; if (d.held === 1) { foe.sq = lerp(foe.sq || 1, .4, .3); foe.ptgt = { ...PO.down, aN: [-1.5 + w, -1.9 + w * 2], aF: [1.9 - w, 2.5 - w], lN: [.2 + w, .1 + w] }; } else { foe.sq = lerp(foe.sq || 1, 1, .12); foe.pk = .16; foe.ptgt = { ...PO.dizzy, l: w, h: w * 1.4 }; } }
    if (d.held === 1 && (d.ph === 'over' || d.ph === 'back')) { const hump = w => 32 * Math.exp(-(((d.x + D * w * s - foe.x) / 50) ** 2)), a = hump(118), b = hump(-112); d.y = -(a + b) / 2; d.r = -Math.atan2(a - b, 230 * s); } else { d.y = lerp(d.y, 0, .4); d.r = lerp(d.r, 0, .4); }
    if (was !== undefined && Math.abs(d.x - was) < 200) d.a += (d.x - was) * D / (41 * s); (d.b ||= [0, 0]); d.b[0] = d.x + D * 6 * s; d.b[1] = GY + d.y - 236 * s;
  },
  car(c, f, t, d) {
    const q = Math.sin(t * .32), k = Math.cos(d.w), z = (k < 0 ? -1 : 1) * Math.max(.34, Math.abs(k)); c.save(); c.translate(d.x, GY + 12 + d.y - Math.abs(Math.sin(t * 1.3)) * 8 * d.jolt); c.fillStyle = 'rgba(8,2,16,.42)'; c.beginPath(); c.ellipse(0, -d.y + 2, 190 * d.s * Math.abs(z), 13, 0, 0, TAU); c.fill(); c.scale(d.D * d.s * z, d.s); c.rotate(d.r + Math.sin(t * 1.7) * .018 * d.jolt);
    miniShape(c, d.D * (k < 0 ? -1 : 1), { a: d.a, on: d.on, run: d.in || t < 0 && d.run, rev: d.ph === 'back', mood: d.in ? d.end || d.ph === 'spin' ? 'win' : d.ph === 'back' ? 'hurt' : t % 16 < 8 ? 'yell' : 'win' : '', bob: q * 2, nod: q * .06 }); c.restore(); if (d.ph === 'over' && d.v > 8) dashLines(c, d.x - d.D * 120 * d.s, d.D, t); if (d.ph === 'back' && d.v > 6) dashLines(c, d.x + d.D * 120 * d.s, -d.D, t);
  },
  back(c, f, foe, t, d) { if (d.x !== undefined && !d.off && d.held !== 1) SUP2.fadel.car(c, f, t, d); },
  draw(c, f, foe, t, d) { if (d.held === 1) SUP2.fadel.car(c, f, t, d); if (!f.gone && (t < 0 || d.end && f.y >= 0)) { const h = world(f, joints(f).hF); c.save(); c.translate(h[0] + f.dir * 8, h[1] - 10); c.rotate(f.dir * .4); c.fillStyle = '#17171c'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#e6e9ef'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#d3202a'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); if (d.on || t > -74 && t < -60) { c.strokeStyle = '#ffe14d'; for (const r of [24, 34]) { c.beginPath(); c.arc(0, 0, r, -.9, .5); c.stroke(); } } c.restore(); } } };
// Wael at high noon: walks back for a duel, two close-ups of the eyes, then both revolvers. Six shots make you dance, the last two send you home
const DUEL = { l: 0, h: .26, r: 0, aN: [.08, .42], aF: [.22, .52], lN: [-.2, -.28], lF: [.24, .1] }, EW = 900, EH = 290;
function eyeStrip(id, v, a, b) { // only the eyes, very close
  const o = document.createElement('canvas'); o.width = EW; o.height = EH; const c = o.getContext('2d'), g = c.createLinearGradient(0, 0, 0, EH); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, EW, EH);
  c.translate(EW / 2, EH / 2); c.scale(6.7, 6.7); c.translate(-6, 13); drawHead(c, id, 'norm', v); return o;
}
SUP2.wael = { dur: 242, DRAW: 50, SH: [60, 69, 78, 86, 93, 99], BIG: 130,
  pre(f, foe, d) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, 'cowboy'); d.eyes = [eyeStrip(f.id, 'cowboy', '#ffb84a', '#d9571c'), eyeStrip(foe.id, foe.v, '#bfe6e0', '#4c9a96')]; },
  th(f, d, n) { return d.up && !n ? d.up : 1.57 - f.pose[n ? 'aN' : 'aF'][1] + d.tw; }, // the angle a gun points at, down is positive
  mz(f, d, n) { const h = world(f, joints(f)[n ? 'hN' : 'hF']), q = SUP2.wael.th(f, d, n), x = 95, y = -23; return [h[0] + f.dir * (x * Math.cos(q) - y * Math.sin(q)), h[1] + x * Math.sin(q) + y * Math.cos(q)]; },
  tick(f, foe, t, d) {
    const S = SUP2.wael, { DRAW, SH, BIG } = S;
    if (!d.D) { const M = G.maxDist || 760, gap = Math.abs(foe.x - f.x), z = clamp(gap, Math.min(540, M - 40), M - 10); d.D = f.dir; d.x0 = f.x; d.x1 = clamp(foe.x - d.D * z, -10, 1290); d.e0 = foe.x; d.e1 = clamp(d.x1 + d.D * z, -20, 1300); d.a = d.rN = d.rF = d.tw = d.up = f.open = f.guns = 0; d.sh = []; d.hush = 1; } // with a wall behind him it is you who has to step back
    const D = d.D, p = t - BIG, free = foe.st !== 'block'; f.pk = .35; f.dir = D; f.pw = Math.sin(t * .15) * .8 + Math.sin(t * .37) * .4; d.rN *= .78; d.rF *= .78;
    f.open = lerp(f.open || 0, t >= DRAW && p < 88 ? 1 : 0, .3);
    if (t > -58 && t % 8 === 0 && p < 92 && !(p > 40 && p < 70)) { const h = headAt(f, 54, 46); G.parts.push({ kind: 'steam', x: h[0], y: h[1], vx: D * rnd(.1, .7), vy: rnd(-1.7, -1), r: rnd(4, 7), col: '#fff', t: 0, n: 46, g: 0 }); }
    if (t < 0) {
      if (t === -62) { f.v = 'cowboy'; puff(f.x, 15, '#d9b98a'); sfx('poof'); G.flash = .25; } if (t === -56) sfx('western'); f.mood = 'norm'; if (t < -62) { f.ptgt = PO.power; return; }
      const u = clamp((t + 52) / 44, 0, 1), k = u * u * (3 - 2 * u), was = f.x, o = d.a / Math.PI | 0; f.x = lerp(d.x0, d.x1, k); if (Math.abs(d.e1 - d.e0) > 3) foe.x = lerp(d.e0, d.e1, k); d.a += Math.abs(f.x - was) / 34; if ((d.a / Math.PI | 0) !== o) sfx('spur');
      const s = Math.sin(d.a), q = Math.cos(d.a), w = Math.min(1, Math.abs(f.x - was) / 3); f.ptgt = { ...DUEL, lN: [lerp(-.2, -s * .42, w), lerp(-.28, -s * .42 - .1 - Math.max(0, -q) * .6, w)], lF: [lerp(.24, s * .42, w), lerp(.1, s * .42 - .1 - Math.max(0, q) * .6, w)] }; return;
    }
    f.vx = 0; f.x = d.x1; const m = f.x + D * 330; if (foe.st !== 'puppet' && t < BIG && (foe.x - m) * D < 0) foe.x = m; // nobody walks into a duel
    const aim = (n, x, y) => { const h = world(f, joints(f)[n ? 'sN' : 'sF']); return 1.57 - Math.atan2(y - h[1], Math.abs(x - h[0])); }, arms = (x, y) => { const a = aim(1, x, y), b = aim(0, x, y); return { aN: [a + d.rN * .3, a + d.rN * .55], aF: [b + d.rF * .3, b + d.rF * .55] }; };
    const fire = (n, x, y) => { const q = S.mz(f, d, n); d.sh.push({ a: q, b: [x, y], t, n }); d[n ? 'rN' : 'rF'] = 1; for (let i = 0; i < 5; i++) G.parts.push({ kind: 'steam', x: q[0], y: q[1], vx: D * rnd(1, 6), vy: rnd(-1.6, .6), r: rnd(6, 14), col: '#fff', t: 0, n: 26, g: 0 }); };
    if (t < DRAW) {
      if (t === 3 || t === 27) sfx('toll'); const z = Math.sin(t * .8) * .06; f.mood = 'norm'; f.ptgt = { ...DUEL, h: t < 8 ? .26 : -.02, aN: [.1, .5 + z], aF: [.26, .6 - z] };
    } else if (p < 0) {
      if (t === DRAW) { f.guns = 1; sfx('cock'); sfx('whip'); word(f.x, GY - 440, 'DRAW!', '#ffe14d', 78, 34); } f.pk = .55; f.mood = t < SH[0] ? 'norm' : 'yell'; const low = t < SH[5] + 7, i = SH.indexOf(t); if (t === BIG - 12) sfx('cock');
      f.ptgt = { ...PO.idle, l: low ? .06 : -.04, h: low ? .1 : -.02, lN: [-.36, -.5], lF: [.44, .02], ...arms(foe.x, low ? GY : GY - 185) }; if (!low) f.mood = 'norm';
      if (i >= 0) { // at the feet, left and right in turn
        const x = foe.x + D * (i % 2 ? 34 : -40), n = i % 2; fire(n, x, GY + 6); sfx('shot'); shake(6); for (let k = 0; k < 5; k++) G.parts.push({ kind: 'steam', x: x + rnd(-14, 14), y: GY + 6, vx: rnd(-2, 2), vy: rnd(-4, -1), r: rnd(8, 17), col: '#e8d6c6', t: 0, n: 26, g: 0 }); spark(x, GY, '#ffcf6a', 5, 9);
        if (free) { if (foe.st !== 'puppet') { set(foe, 'puppet'); foe.dir = -D; } d.hop = t; d.leg = n; hitS(f, foe, 2, { keep: 1, kb: .1, stop: 2, low: 1 }); if (!i) word(clamp(foe.x, G.cam.x - G.cam.w / 2 + 190, G.cam.x + G.cam.w / 2 - 190), GY - 450, 'DANCE!', '#ffe14d', 80, 50); if (i % 2) sfx('ric'); } else { hitS(f, foe, 2, { kb: 1, stop: 2, low: 1 }); sfx('ric'); }
      }
    } else {
      if (p === 0) {
        G.bub = G.bub.filter(q => q.f !== foe); for (const n of [0, 1]) fire(n, foe.x - D * 20, GY + foe.y - 180 - n * 14); sfx('shot'); sfx('bang'); shake(24); G.flash = .5; word(clamp(foe.x - D * 60, G.cam.x - G.cam.w / 2 + 230, G.cam.x + G.cam.w / 2 - 230), GY - 440, 'BANG BANG!', '#ff8a3a', 74, 50);
        if (free) { set(foe, 'hurt'); foe.stun = 20; foe.dir = -D; hitS(f, foe, 10, { launch: 13, kb: 12, stop: 12 }); } else hitS(f, foe, 10, { kb: 9, stop: 9 }); d.hop = 0;
      }
      if (p === 24) { sfx('twirl'); d.hush = 0; } if (p >= 24 && p < 46) d.tw -= TAU * 2 / 22; if (p === 46) d.tw = 0;
      f.mood = p < 24 ? 'yell' : p > 76 ? 'win' : 'norm'; d.up = p >= 46 && p < 76 ? lerp(d.up || -.4, -1.92, .3) : 0; // one twirl, then he blows the smoke off
      f.ptgt = p < 14 ? { ...PO.idle, l: -.08, h: -.06, lN: [-.36, -.5], lF: [.44, .02], ...arms(foe.x, GY - 185) } : p < 46 ? { ...DUEL, h: 0, aN: [.55, 1.5], aF: [.8, 1.6] } : p < 78 ? { ...DUEL, h: .1, aN: [.3, 1.3], aF: [.62, 2.05] } : p < 90 ? { ...DUEL, h: .1, aN: [-.1, .25], aF: [.1, .3] } : { ...DUEL, l: .04, h: .16, aN: [.05, .35], aF: [2.35, 3.2] };
      if (p === 58) { sfx('blowout'); const q = S.mz(f, d, 0); for (let i = 0; i < 9; i++) G.parts.push({ kind: 'steam', x: q[0], y: q[1], vx: D * rnd(1.500, 7), vy: rnd(-1.4, .5), r: rnd(6, 15), col: '#fff', t: 0, n: 38, g: 0 }); }
      if (p === 78) sfx('twirl'); if (p >= 78 && p < 90) d.tw -= TAU / 12; if (p === 90) { d.tw = 0; f.guns = 0; sfx('cock'); } if (p === 98) sfx('spur');
    }
    if (d.hop && foe.st === 'puppet') { // hopping over the bullets
      const q = t - d.hop, late = q > 9, z = Math.sin(t * .9) * .08, h = d.leg ? 1 : 0; foe.vx = foe.vy = 0; foe.y = late ? 0 : -Math.sin(q / 9 * Math.PI) * 58; foe.mood = 'hurt'; if (t === SH[5] + 9) say(foe, 34, 'Khalas!');
      foe.ptgt = late ? { ...PO.idle, l: -.06 + z, h: -.1, aN: [2.5 + z, 3.0], aF: [2.3 - z, 2.9] } : { l: h ? .16 : -.16, h: -.12, r: 0, aN: [h ? 2.3 : 1.2, 2.8], aF: [h ? 1.2 : 2.3, 2.7], lN: h ? [1.35, -.7] : [-.1, -.2], lF: h ? [.05, -.15] : [1.45, -.55] };
    }
    if (t >= S.dur - 1) { f.guns = f.open = 0; }
  },
  back(c, f, foe, t, d) {
    if (t < -62) return; const C = G.cam, a = clamp((t + 62) / 16, 0, 1) * clamp((SUP2.wael.dur - t) / 24, 0, 1), g = c.createLinearGradient(0, GY - 640, 0, GY + 60); g.addColorStop(0, `rgba(255,120,30,${.5 * a})`); g.addColorStop(.75, `rgba(255,205,110,${.5 * a})`); g.addColorStop(1, `rgba(214,150,80,${.45 * a})`); c.fillStyle = g; c.fillRect(C.x - C.w, -2000, C.w * 2, 3000); // low sun, dust in the air
    const s = c.createRadialGradient(C.x, GY - 330, 60, C.x, GY - 330, 330); s.addColorStop(0, `rgba(255,248,205,${.85 * a})`); s.addColorStop(.38, `rgba(255,232,150,${.5 * a})`); s.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = s; c.fillRect(C.x - 340, GY - 670, 680, 680);
    const k = (t + 58) / 118; if (k > 0 && k < 1 && d.D) { // tumbleweed
      const x = C.x - d.D * (k - .5) * (C.w + 220), y = GY - 26 - Math.abs(Math.sin(k * 15)) * 46, q = seeded(19); c.fillStyle = 'rgba(8,2,16,.3)'; c.beginPath(); c.ellipse(x, GY + 14, 40, 7, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.rotate(-d.D * k * 22); for (const [w, col] of [[6, INK], [3, '#b98d4e']]) { const r = seeded(19); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 15; i++) { const g = r() * TAU, e = 20 + r() * 22; c.moveTo(Math.cos(g) * e, Math.sin(g) * e); c.quadraticCurveTo((r() - .5) * 50, (r() - .5) * 50, Math.cos(g + 2 + r() * 2) * e, Math.sin(g + 2 + r() * 2) * e); } c.stroke(); } c.restore();
    }
  },
  draw(c, f, foe, t, d) {
    const S = SUP2.wael, C = G.cam, D = d.D;
    for (const s of d.sh || []) { const p = t - s.t; if (p > 6) continue; const k = 1 - p / 7, [x, y] = s.a, [u, v] = s.b; c.lineCap = 'round'; for (const [w, col] of [[11, `rgba(255,170,60,${k * .5})`], [4.500, `rgba(255,250,220,${k})`]]) { c.strokeStyle = col; c.lineWidth = w; const q = clamp(p / 5, 0, .8); c.beginPath(); c.moveTo(lerp(x, u, q), lerp(y, v, q)); c.lineTo(u, v); c.stroke(); } if (p < 5) { c.save(); c.translate(...S.mz(f, d, s.n)); c.scale(D, 1); c.rotate(S.th(f, d, s.n)); for (const [z, col] of [[1, '#ff6a1f'], [.7, '#ffc23a'], [.4, '#fff6d0']]) { c.fillStyle = col; c.beginPath(); for (const [a, b] of [[-6, 0], [14, -30], [26, -12], [62, -20], [50, -5], [96, 0], [50, 5], [62, 20], [26, 12], [14, 30]]) c.lineTo(a * z * (.6 + k * .7), b * z * (.6 + k * .7)); c.fill(); } c.restore(); } }
    if (f.guns) for (const n of [0, 1]) { const h = world(f, joints(f)[n ? 'hN' : 'hF']); c.save(); c.translate(...h); c.scale(f.dir, 1); c.rotate(S.th(f, d, n)); revolver(c); c.restore(); fist(c, h, LOOK.wael.skin, f.pose[n ? 'aN' : 'aF'][1] * f.dir, 15); }
    if (t < 4 || t > 49 || !d.eyes) return; const w = C.w * (W < H ? .8 : .6), h = w * EH / EW, y0 = GY - 300; // two comic panels: his eyes, then yours
    [[0, 4, -D, y0 - h * .55], [1, 17, D, y0 + h * .55]].forEach(([i, at, s, y]) => {
      if (t < at) return; const q = 1 - Math.pow(1 - clamp((t - at) / 8, 0, 1), 3), z = clamp((t - 43) / 6, 0, 1), x = C.x + s * (C.w * .5 - w * .5 + C.w * (1 - q + z * z)) + (i && t > 26 ? Math.sin(t * 2.1) * 2.500 : 0), e = 26 * s; c.save(); c.translate(x, y); const m = P2(`M${-w / 2 + e},${-h / 2} L${w / 2 + e},${-h / 2} L${w / 2 - e},${h / 2} L${-w / 2 - e},${h / 2}Z`); c.save(); c.clip(m); const zoom = 1.04 + (t - at) * .004; c.scale((i ? -D : D) * zoom, zoom); c.drawImage(d.eyes[i], -w / 2 - 30, -h / 2 - 10, w + 60, h + 20);
      if (i && t > 23) { const v = clamp((t - 23) / 20, 0, 1); c.translate(-w * .27, lerp(-h * .3, h * .3, v * v)); c.scale(h / 190, h / 190); fs(c, P2('M0,-26 C10,-8 15,0 15,9 C15,19 8,25 0,25 C-8,25 -15,19 -15,9 C-15,0 -10,-8 0,-26Z'), '#aee6ff', 4); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-5, 9, 3.500, 7, .2, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 13; c.lineJoin = 'miter'; c.stroke(m); c.strokeStyle = '#fff6e3'; c.lineWidth = 4; c.stroke(m); c.restore();
    });
  } };
// Adam's street football: juggle, feints, through the legs, over the head, volley
SUP2.adam = { dur: 192,
  tick(f, foe, t, d) {
    d.D ??= f.dir; const D = d.D, b = d.b ||= { x: f.x + D * 54, y: GY - 330, a: 0 }, hop = (x0, y0, x1, y1, h, u) => { b.x = lerp(x0, x1, u); b.y = lerp(y0, y1, u) - 4 * h * u * (1 - u); }; f.pk = .42; f.mood = 'win'; b.a += D * .16;
    if (t < 0) { // keeps it up: foot, foot, knee, foot
      d.on = t > -72; const x = f.x + D * 56, q = t + 60, k = Math.max(0, q / 18 | 0), u = (q % 18) / 18; b.x = x; if (q < 0) b.y = lerp(GY - 330, GY - 74, clamp((t + 72) / 12, 0, 1) ** 2); else hop(x, GY - (k === 2 ? 150 : 74), x, GY - (k === 1 ? 150 : 74), [110, 90, 120, 40][k], u); if (q >= 0 && q % 18 === 0) sfx('touch');
      const near = q < -3 ? 0 : Math.max(0, 1 - Math.min(q % 18, 18 - q % 18) / 6), kn = k === 1 && q % 18 > 9 || k === 2 && q % 18 < 9; f.ptgt = { ...PO.idle, l: -.06, h: .16, aN: [-.7, .1], aF: [.9, 1.3], lN: [-.1 + near * (kn ? 1.5 : 1.0), -.2 + near * (kn ? -.1 : .9)], lF: [.08, -.04] }; return;
    }
    if (t === 0) { facing(f, foe); d.D = f.dir; d.a = 0; }
    if (!d.got && t < 145 && foe.st !== 'block') { d.got = 1; set(foe, 'puppet'); }
    if (d.got && t < 145) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .7; if (t < 60) foe.x = lerp(foe.x, clamp(foe.x, 160, 1120), .1); if (t < 90) foe.dir = -D; }
    const step = 13, F0 = 30, N0 = F0 + step * 3, R0 = 100, H = 122, V = 144; // feints, nutmeg, rainbow, head, volley
    if (t < F0) {
      const o = d.a / Math.PI | 0; d.a += .5; if ((d.a / Math.PI | 0) !== o) sfx('touch'); f.x += D * clamp(((foe.x - f.x) * D - 158) / Math.max(1, F0 - 2 - t), -9, 26); f.ptgt = runPose(d.a, .26); b.x = f.x + D * (64 + Math.sin(d.a) * 14); b.y = lerp(b.y, GY - 20, .35); b.a += D * .2;
      if (d.got) { foe.mood = 'norm'; foe.ptgt = { ...PO.crouch, l: .22, aN: [.9, 1.6], aF: [1.2, 1.7], lN: [-.2, -.75], lF: [.75, -.3] }; }
    } else if (t < N0) { // left, right, left
      const q = t - F0, k = q / step | 0, s = k % 2 ? 1 : -1, u = (q % step) / step; if (q === 0) d.fx = f.x; f.x = lerp(f.x, d.fx + D * s * 26, .3); b.x = lerp(b.x, d.fx + D * (76 + s * 30), .32); b.y = GY - 20; b.a += D * s * .25;
      f.ptgt = { l: s * .3, h: -s * .1, r: 0, aN: [-.9 * s, .3], aF: [1.2, 1.5], lN: [.75 * Math.sin(u * TAU), .3 * Math.sin(u * TAU) - .35], lF: [-.35 * s, -.5] };
      if (d.got) { foe.mood = 'hurt'; foe.ptgt = { ...PO.idle, l: -s * .36, h: s * .3, aN: [2.0, 2.4], aF: [1.8, 2.2], lN: [-.3 + s * .55, -.5], lF: [.42 + s * .5, -.06] }; }
      if (q % step === 3) { sfx('whip'); hitS(f, foe, 1.9, { kb: .1, keep: d.got, stop: 1 }); word(foe.x + s * 60, GY - 430, ['left', 'right', 'OLÉ!'][k], k > 1 ? '#ffe14d' : '#fff', 48 + k * 9, 24); }
    } else if (t < R0) { // through the legs, and he goes round to meet it
      const q = t - N0; if (q === 0) { sfx('touch'); d.fx = f.x; d.bx = b.x; d.tx = clamp(foe.x + D * 176, -50, 1330); }
      b.x = lerp(d.bx, d.tx - D * 62, Math.min(1, q / 17)); b.y = GY - 20; b.a += D * .5; const u = clamp((q - 5) / 22, 0, 1); f.x = lerp(d.fx, d.tx, u * u * (3 - 2 * u)); d.a += .5; f.dir = u >= 1 ? -D : u <= 0 ? D : (q / 5 | 0) % 2 ? -D : D; f.ptgt = u < 1 ? { ...runPose(d.a, .14), aN: [-1.4, -1.3], aF: [1.5, 1.6] } : PO.idle;
      if (d.got) { foe.mood = q < 16 ? 'yell' : 'norm'; foe.ptgt = q < 18 ? { l: .8, h: .55, r: 0, aN: [.3, .15], aF: [.5, .3], lN: [-.62, -.55], lF: [.66, .5] } : { ...PO.idle, h: Math.sin(t * .5) * .3, lN: [-.5, -.5], lF: [.5, .3] }; }
      if (q === 8) { hitS(f, foe, 3, { kb: .1, keep: d.got, stop: 3 }); word(foe.x, GY - 430, 'NUTMEG!', '#7ff0b0', 76, 40); }
    } else if (t < V) {
      f.dir = -D; if (t === R0) { sfx('touch'); d.bx = b.x; }
      if (t < H) { hop(d.bx, GY - 20, foe.x, GY + foe.y - 400 * foe.sc, 120, (t - R0) / (H - R0)); b.a -= D * .3; f.ptgt = t < R0 + 9 ? { ...PO.idle, l: .3, aN: [-1.2, -.8], aF: [1.4, 1.8], lN: [-.7, -2.1], lF: [.25, -.1] } : { ...PO.idle, l: -.1, h: -.3 }; if (d.got) { foe.mood = 'norm'; foe.ptgt = { ...PO.idle, l: -.08, h: -.42, aN: [.3, .8], aF: [.4, .9] }; } }
      else {
        if (t === H) { sfx('boing'); hitS(f, foe, 3, { kb: .1, keep: d.got, stop: 4 }); word(foe.x + D * 30, GY - 450, 'BONK', '#ffd27a', 58, 26); d.by = b.y; }
        hop(foe.x, d.by, f.x - D * 74, GY - 128, 70, (t - H) / (V - H)); if (d.got) { foe.mood = 'hurt'; foe.ptgt = { ...PO.dizzy, l: Math.sin(t * .4) * .14, h: .35 }; }
        f.mood = 'yell'; f.ptgt = t < V - 4 ? { l: .12, h: .06, r: 0, aN: [1.3, 2.0], aF: [-.9, -.2], lN: [-1.05, -2.0], lF: [.2, 0] } : { l: -.42, h: .16, r: 0, aN: [-1.1, -.2], aF: [1.9, 2.3], lN: [1.75, 1.7], lF: [-.06, -.14] }; if (t >= V - 4) f.pk = .7;
      }
    } else if (!d.done) {
      if (t === V) { sfx('gun'); G.flash = .4; shake(16); d.shot = 1; d.v = Math.max(34, Math.abs(foe.x - b.x) / 4); f.pose.lN = [1.6, 1.6]; } f.ptgt = { l: -.42, h: .16, r: 0, aN: [-1.1, -.2], aF: [1.9, 2.3], lN: [1.75, 1.7], lF: [-.06, -.14] }; f.mood = 'yell';
      b.x -= D * d.v; b.y = lerp(b.y, GY + foe.y - 200, .5); if ((b.x - foe.x) * D < 48) { d.done = t; b.x = foe.x + D * 48; if (d.got) { d.got = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = D; } hitS(f, foe, 11.8, { launch: 13, kb: 15, stop: 12 }); burst(b.x, b.y, 1, '#ffb52e'); shake(24); sfx('cheer'); word(foe.x, GY - 390, 'GOLAZO!', '#ffe14d', 84, 60); d.vx = D * 5; d.vy = -14; }
    } else { b.x += d.vx; b.y += d.vy; d.vy += .8; if (b.y > GY - 20) { b.y = GY - 20; d.vy *= -.55; d.vx *= .8; if (d.vy < -2) sfx('touch'); } f.ptgt = t < d.done + 9 ? f.ptgt : { ...PO.win, l: -.12, h: -.2, aN: [1.9 + Math.sin(t * .3) * .12, 2.0], aF: [1.9 - Math.sin(t * .3) * .12, 2.0] }; f.mood = 'win'; }
  },
  draw(c, f, foe, t, d) {
    const b = d.b; if (!b || !d.on) return; const g = clamp((GY - b.y) / 400, 0, 1); c.fillStyle = `rgba(8,2,16,${.4 - g * .25})`; c.beginPath(); c.ellipse(b.x, GY + 14, 24 - g * 9, 6, 0, 0, TAU); c.fill();
    if (d.shot && !d.done) dashLines(c, b.x, -d.D, t); if (t > 100 && t < 122) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.lineCap = 'round'; c.setLineDash([3, 15]); c.beginPath(); for (let i = 0; i < 9; i++) { const u = clamp((t - 100 - i) / 22, 0, 1), x = lerp(d.bx, foe.x, u), y = lerp(GY - 20, GY - 400 * foe.sc, u) - 480 * u * (1 - u); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]); }
    c.save(); c.translate(b.x, b.y); if (d.shot && !d.done) c.scale(1.25, .86); ballShape(c, 23, b.a); c.restore();
  } };
// Raghid (and Maysar, and Shado) sees red: carries you to the end of the map
SUP2.raghid = { dur: 250,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, 'rage'); },
  tick(f, foe, t, d) {
    f.pk = .5; const huff = n => { const h = world(f, joints(f).head); for (const s of [-1, 1]) for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: h[0] + s * 54, y: h[1] - 6, vx: s * rnd(2, 5), vy: rnd(-3, -.5), r: rnd(9, 16), col: '#fff', t: 0, n: 24, g: 0 }); };
    const dust = v => G.parts.push({ kind: 'steam', x: f.x - f.dir * 40, y: GY + 4, vx: -f.dir * rnd(1, v), vy: rnd(-2, 0), r: rnd(10, 19), col: '#e8d6c6', t: 0, n: 22, g: 0 });
    if (t < 0) {
      if (t === -46) { f.v = 'rage'; G.flash = .45; shake(14); sfx('heavy'); huff(6); } if (t > -46 && t % 5 === 0) huff(1); if (t > -46 && t % 15 === 0) sfx('snort'); const q = Math.sin(t * .42), z = Math.sin(t * 1.9) * .05;
      f.ptgt = t < -46 ? { ...PO.power, l: -.08 + z, h: -.05 + z, aN: [.1, 1.5], aF: [.5, 2.0] } : { ...PO.idle, l: .5 + z, h: -.24, aN: [-.75, .35], aF: [-.35, .75], lN: [-.5 + Math.max(0, q) * .7, -1.0 - Math.max(0, q) * .5], lF: [.62, .05] }; if (t > -46 && q > .9 && t % 2 === 0) { dust(6); sfx('rope'); } return;
    }
    if (t === 0) { facing(f, foe); d.a = 0; d.n = 0; d.sum = 0; d.pt = 0; d.ph = (foe.x - f.x) * f.dir < 330 ? 'back' : 'run'; d.to = clamp(foe.x - f.dir * 400, -50, 1330); }
    d.pt++; f.mood = 'yell'; const D = f.dir, stepSnd = () => { const o = d.a / Math.PI | 0; d.a += .66; if ((d.a / Math.PI | 0) !== o) { sfx('stomp'); shake(5); } dust(5); if (d.pt % 3 === 0) huff(1); }, naf = () => { if (d.pt % 14 === 2) { sfx('naf'); word(f.x - D * 30, GY - 430 - d.pt % 3 * 14, 'NafNaf', d.pt % 28 < 14 ? '#fff' : '#ffb09a', 58, 26); } }, bull = () => ({ ...runPose(d.a, .74), h: -.34, aN: [-.9, .2], aF: [-.6, .5] });
    if (d.ph === 'back') { f.x = lerp(f.x, d.to, .2); d.a -= .5; f.ptgt = runPose(d.a, -.05); if (d.pt > 14) { d.ph = 'run'; d.pt = 0; } }
    else if (d.ph === 'run') {
      stepSnd(); naf(); f.x += D * Math.min(24, 8 + d.pt * 1.4); f.ptgt = bull();
      if ((foe.x - f.x) * D < 118) {
        const r = hitS(f, foe, 5, { kb: 1, stop: 7 }); d.sum = 5; d.pt = 0; shake(16); if (r === 2) { set(foe, 'puppet'); foe.dir = -D; foe.vx = foe.vy = 0; d.ph = 'carry'; } else { hitS(f, foe, 18.5, { kb: 18, stop: 9 }); word(foe.x, GY - 400, 'DOFF!', '#fff', 76, 40); d.ph = 'done'; }
      }
    } else if (d.ph === 'carry') {
      stepSnd(); naf(); f.x += D * Math.min(25, 14 + d.pt); f.ptgt = bull(); const s = Math.sin(d.a * 1.4); foe.vx = foe.vy = 0; foe.dir = -D; foe.x = clamp(lerp(foe.x, f.x + D * 205, .4), -60, 1340); foe.y = lerp(foe.y, -58, .3); foe.mood = 'hurt'; foe.ptgt = { l: .5 + s * .06, h: .2 + s * .12, r: 0, aN: [1.7 + s * .4, 1.3 + s * .3], aF: [2.1 - s * .4, 1.8 - s * .3], lN: [.75 + s * .15, .35], lF: [1.0 - s * .15, .6] };
      if (d.pt % 7 === 0 && d.n < 5) { d.n++; d.sum += .9; hitS(f, foe, .9, { kb: 0, keep: 1, stop: 0 }); }
      if (D > 0 ? f.x >= 1130 : f.x <= 150) {
        G.bub.length = 0; set(foe, 'hurt'); foe.stun = 20; hitS(f, foe, 23.5 - d.sum, { launch: 13, kb: -3, stop: 14 }); d.ph = 'done'; d.pt = 0; d.w = [foe.x + D * 30, GY - 240]; d.wt = t; G.flash = .55; shake(30); sfx('boom'); burst(d.w[0], d.w[1], 1, '#ff7a4a'); word(f.x - D * 40, GY - 420, 'NAFNAF!', '#ff6a4a', 96, 60);
      }
    } else { f.x -= D * Math.max(0, 7 - d.pt * .5); if (d.pt % 6 === 0) huff(1); if (d.pt % 24 === 4) sfx('snort'); const s = Math.sin(d.pt * .3); f.ptgt = { ...PO.idle, l: .16 + s * .06, h: -.1 + s * .05, aN: [-.25, 1.1 + s * .1], aF: [.55, 1.5 - s * .1], lN: [-.45, -.5], lF: [.5, .1] }; if (d.pt > 54) G.sup.t = SUP2.raghid.dur; }
  },
  draw(c, f, foe, t, d) {
    if (d.ph === 'run' || d.ph === 'carry') dashLines(c, f.x, f.dir, t);
  },
  back(c, f, foe, t, d) { // cracked wall
    if (d.w && t - d.wt < 46) { const k = Math.min(1, (t - d.wt + 2) / 6), a = Math.min(1, (46 - t + d.wt) / 14); c.save(); c.translate(d.w[0], d.w[1]); c.globalAlpha = a; c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[13, INK], [6, '#fff']]) { const q = seeded(33); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 9; i++) { let g = i / 9 * TAU + q() * .4, x = 0, y = 0; c.moveTo(0, 0); for (let n = 0; n < 4; n++) { g += (q() - .5) * 1.1; const l = (26 + q() * 34) * k; x += Math.cos(g) * l; y += Math.sin(g) * l; c.lineTo(x, y); } } c.stroke(); } c.restore(); }
  } };
/* ---------- Generator-Man ---------- */
// the generator of the neighbourhood: 0,0 on the ground under its middle, the control panel on the right. D keeps the words readable when it looks left
const GENBOX = P2('M-112,-34 V-146 Q-112,-162 -96,-162 H92 Q108,-162 108,-146 V-34 Q108,-24 98,-24 H-102 Q-112,-24 -112,-34Z'), GZ = 1.35;
function genShape(c, D, o) {
  c.lineJoin = c.lineCap = 'round'; fs(c, P2('M-80,-158 V-196 Q-80,-212 -96,-212 H-114 V-196 H-98 Q-96,-196 -96,-192 V-158Z'), '#737987', 4); fs(c, P2('M-124,-8 h240 v14 h-240Z'), '#2b2c34', 4); for (const x of [-88, 82]) fs(c, P2(`M${x - 10},-28 h20 v22 h-20Z`), '#3f424e', 3.4);
  const g = c.createLinearGradient(0, -162, 0, -24); g.addColorStop(0, '#ffa43a'); g.addColorStop(.35, '#f07d17'); g.addColorStop(1, '#b64f0b'); fs(c, GENBOX, g, 5); c.save(); c.clip(GENBOX); c.fillStyle = lit(.32); c.fillRect(-106, -157, 208, 7); c.fillStyle = 'rgba(40,10,0,.22)'; c.fillRect(-112, -38, 220, 16); c.restore();
  fs(c, P2('M-20,-162 v-9 h34 v9Z'), '#2b2c34', 3.4); fs(c, P2('M-98,-148 H10 V-104 H-98Z'), '#5a2a08', 3); c.strokeStyle = '#ffb45c'; c.lineWidth = 4; c.stroke(P2('M-90,-139 H2 M-90,-130 H2 M-90,-121 H2 M-90,-112 H2'));
  fs(c, P2('M-98,-94 H10 V-42 H-98Z'), '#ffd640', 3.4); fs(c, P2('M-72,-90 L-52,-48 H-92Z'), '#fff', 2.6); c.fillStyle = INK; c.fill(P2('M-69,-80 L-79,-64 H-72 L-76,-53 L-64,-68 H-71 L-66,-80Z'));
  c.save(); c.translate(-20, -68); c.scale(D, 1); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 25px "Bowlby One","Arial Black",sans-serif'; c.fillText('5', 0, -9); c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif'; c.fillText('AMPER', 0, 12); c.restore();
  fs(c, P2('M22,-150 H98 V-44 H22Z'), '#dfe3ea', 3.6); c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); c.arc(43, -128, 14, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#d3202a'; c.lineWidth = 3; const n = o.on ? .7 + Math.sin(o.t * .9) * .12 : -2.2; c.beginPath(); c.moveTo(43, -126); c.lineTo(43 + Math.sin(n) * 11, -126 - Math.cos(n) * 11); c.stroke();
  for (const [y, on, off] of [[-96, '#5ee04a', '#2c5a28'], [-76, '#6b1c1c', '#ff4a3a']]) { c.fillStyle = o.on ? on : off; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(43, y, 7, 0, TAU); c.fill(); c.stroke(); } fs(c, P2('M32,-62 h22 v12 h-22Z'), '#2b2c34', 2.6);
  fs(c, P2('M66,-146 h26 v72 h-26Z'), '#2b2c34', 3); const a = lerp(1, -1, o.lv); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(79, -112); c.lineTo(86, -112 - 30 * a); c.stroke(); c.strokeStyle = '#e8edf4'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#e8323c'; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.arc(87, -112 - 33 * a, 9.500, 0, TAU); c.fill(); c.stroke();
}
// a line of bulbs from the mast on the generator to the other side of the street
function bulbs(c, x, D, on, t) {
  const A = [x - D * 40, GY - 470], B = [x + D * 1240, GY - 500], S = 150, at = u => [lerp(A[0], B[0], u), lerp(A[1], B[1], u) + Math.abs(Math.sin(u * Math.PI * 2)) * S * .42]; c.lineCap = 'round'; for (const [w, col] of [[13, INK], [6, '#8b95a3']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(A[0], GY - 200); c.lineTo(...A); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 48; i++) c.lineTo(...at(i / 48)); c.stroke();
  for (let i = 1; i < 16; i++) { const [q, y] = at(i / 16), z = on * (.86 + Math.sin(t * .7 + i * 2.1) * .14); if (z > .02) { const g = c.createRadialGradient(q, y + 20, 3, q, y + 20, 92); g.addColorStop(0, `rgba(255,232,150,${.7 * z})`); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.fillRect(q - 92, y - 72, 184, 184); } fs(c, P2(`M${q - 5},${y - 1} h10 v10 h-10Z`), '#2b2c34', 2); c.fillStyle = z > .02 ? '#fff3c0' : '#59545f'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(q, y + 18, 10, 0, TAU); c.fill(); c.stroke(); }
}
const peekEyes = (c, q, look, o) => { // a pair of eyes in the dark; o.s = squeezed shut, o.lid = half closed, o.grin = teeth
  const h = world({ ...q, gone: 0 }, joints(q).head), z = scale(q) * (q.big || 1); c.save(); c.translate(...h); c.scale(q.dir * z, z); if (q.big) c.translate(0, -8); c.lineCap = 'round';
  for (const [x, s] of [[-14, 1], [28, -1]]) { if (o.s) { c.strokeStyle = '#fff'; c.lineWidth = 5.500; c.beginPath(); c.moveTo(x - s * 11, -14); c.lineTo(x + s * 8, -4); c.lineTo(x - s * 11, 6); c.stroke(); continue; } c.save(); c.beginPath(); c.rect(x - 20, o.lid ? -7 : -40, 40, 60); c.clip(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, -4, 13, o.lid ? 11 : 15, 0, 0, TAU); c.fill(); c.fillStyle = '#0c0808'; c.beginPath(); c.arc(x + look * 6, -3, o.lid ? 5.500 : 5, 0, TAU); c.fill(); c.restore(); }
  if (o.grin) { const m = P2('M-14,40 C0,46 20,46 32,39 C28,54 18,59 9,59 C-1,59 -10,54 -14,40Z'); c.fillStyle = '#fff'; c.fill(m); c.strokeStyle = 'rgba(12,8,24,.75)'; c.lineWidth = 1.600; c.stroke(P2('M-4,43 V56 M3,44 V58 M10,44 V59 M17,44 V58 M24,42 V55')); } c.restore();
};
// starts the generator, switches it off: the whole street goes black and the slaps come from everywhere. When the light is back he is right in front of you
SUP.gen = { dur: 236, OFF: 26, SL: [58, 82, 106, 130], ON: 168, HIT: 190,
  pre(f, foe) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); for (const m of ['yell', 'hurt']) headSprite(foe.id, m, ''); },
  tick(f, foe, t, d) {
    const { OFF, SL, ON, HIT, dur } = SUP.gen; if (!d.D) { d.D = f.dir; d.x1 = d.D > 0 ? clamp(f.x, 205, 1180) : clamp(f.x, 100, 1075); d.e1 = d.D > 0 ? Math.max(foe.x, d.x1 + 155) : Math.min(foe.x, d.x1 - 155); d.gx = d.x1 - d.D * 178; d.y = -1100; d.on = d.lv = d.glow = 0; d.see = 0; d.look = 1; }
    const D = d.D, fit = s => { d.sd = foe.x + s * 124 < -55 || foe.x + s * 124 > 1335 ? -s : s; }, L = SL.length; f.pk = .4; f.vx = 0; f.inv = Math.max(f.inv, 3); d.pad = d.off ? 0 : Math.max(0, (f.x - d.gx) * D + 70); d.glow *= .84; d.lv = lerp(d.lv, d.on || t < -16 ? 0 : 1, .5);
    if (d.on && !d.off) { if (t % 16 === 0) sfx('diesel'); if (t % 6 === 0) G.parts.push({ kind: 'steam', x: d.gx - D * 146, y: GY - 270, vx: -D * rnd(.5, 1.6), vy: rnd(-3, -1.6), r: rnd(9, 17), col: '#4a4552', t: 0, n: 40, g: 0 }); }
    if (t < 0) {
      f.x = lerp(f.x, d.x1, .2); if (Math.abs(foe.x - d.e1) > 1) foe.x = lerp(foe.x, d.e1, .2); d.y = t < -66 ? -1100 : t < -52 ? -1100 * (1 - ((t + 66) / 14) ** 2) : 0;
      if (t === -52) { sfx('clank'); sfx('stomp'); shake(16); G.parts.push({ kind: 'crack', x: d.gx, y: GY + 14, t: 0, n: 90, col: '' }); for (let i = 0; i < 12; i++) G.parts.push({ kind: 'steam', x: d.gx + rnd(-150, 150), y: GY + 6, vx: rnd(-4, 4), vy: rnd(-2, 0), r: rnd(10, 22), col: '#e8d6c6', t: 0, n: 28, g: 0 }); }
      const p = (t + 40) % 11, pull = t >= -40 && t < -8 && p < 6; d.cord = t > -46 && t < -9; f.dir = d.cord ? -D : D; f.mood = t < -46 || pull ? 'yell' : t > -9 ? 'win' : 'norm'; // two dry pulls on the cord, the third one starts it
      if (t >= -40 && t < -8 && p === 1) { sfx('rope'); sfx('putt'); if (t > -20) { d.on = 1; sfx('diesel'); shake(7); word(d.gx, GY - 330, 'DRRRRR!', '#ffe14d', 52, 30); for (let i = 0; i < 9; i++) G.parts.push({ kind: 'steam', x: d.gx - D * 146, y: GY - 270, vx: -D * rnd(0, 3), vy: rnd(-4, -1), r: rnd(12, 24), col: '#3a3542', t: 0, n: 44, g: 0 }); } }
      f.ptgt = t < -46 ? { ...PO.power, l: -.08, h: -.1, aN: [-2.5, -2.85], aF: [2.35, 2.75] } : d.cord ? pull ? { l: -.34, h: -.1, r: 0, aN: [-.75, .9], aF: [.7, 1.2], lN: [-.5, -.5], lF: [.5, .1] } : { l: .42, h: .12, r: 0, aN: [.95, 1.15], aF: [.75, 1.0], lN: [-.35, -.7], lF: [.55, -.1] } : { ...PO.idle, l: -.06, aN: [-.3, .5], aF: [.3, .7] }; return;
    }
    if (t >= OFF && t < ON) G.dark = lerp(G.dark, 1, .4); else if (t >= ON) G.dark = G.dark < .03 ? 0 : G.dark * .55;
    if (d.got) { foe.vx = foe.vy = 0; foe.y = foe.y > -4 ? 0 : foe.y * .6; foe.mood = 'hurt'; }
    if (t <= OFF + 2) { // eyes on you, one hand behind him on the switch
      f.dir = D; f.mood = 'win'; f.ptgt = t < 6 ? { ...PO.idle, l: -.06, aN: [-.3, .5], aF: [.3, .7] } : { l: t < OFF ? -.14 : -.04, h: .06, r: 0, aN: t < OFF - 2 ? [-.58, -.42] : [-.34, -.2], aF: [.35, 1.0], lN: [-.3, -.45], lF: [.36, .02] };
      if (t === OFF) { d.on = 0; sfx('lever'); sfx('die'); shake(5); word(d.gx + D * 60, GY - 320, 'TAK!', '#fff', 74, 26); } return;
    }
    if (t === OFF + 5) word(clamp(foe.x, G.cam.x - G.cam.w / 2 + 330, G.cam.x + G.cam.w / 2 - 330), GY - 455, 'RAHIT EL KAHRABA!', '#ffe14d', 50, 30);
    if (t < SL[0] - 16) { d.see = t < OFF + 15 ? 1 : 0; d.look = Math.sin(t * .35) > 0 ? 1 : -1; f.ptgt = PO.idle; return; }
    if (t < SL[L - 1] + 10) {
      const i = SL.findIndex(s => t < s + 8), s = i < 0 ? SL[L - 1] : SL[i], q = t - s; if (q === -16) fit(-foe.dir); f.x = clamp(foe.x + d.sd * 134, -60, 1340); f.dir = -d.sd; f.mood = q < -1 ? 'win' : 'yell'; d.see = q < -2 ? 1 : 0;
      f.ptgt = q < -7 ? { ...PO.idle, l: .12, h: .06, aN: [.4, 1.6], aF: [.5, 1.7] } : q < -1 ? { ...PO.idle, l: -.22, aN: [-1.5, -1.0], aF: [.9, 1.5] } : { ...PO.idle, l: .34, aN: [2.12, 2.0], aF: [-.2, .8], lF: [.62, .06] }; if (q > -4) f.pk = .7; d.look = q < 0 ? Math.sin(t * .4) > 0 ? 1 : -1 : d.sd * foe.dir;
      if (d.got) { const w = Math.sin(t * .3) * .12; foe.ptgt = q >= 0 && q < 8 ? { ...PO.hurt, l: d.sd === foe.dir ? -.4 : .42, h: d.sd === foe.dir ? -.35 : .35 } : { ...PO.idle, l: .04 + w * .4, h: w, aN: [1.2 + w, 1.8], aF: [1.4 - w, 1.7] }; }
      if (q === 0) { if (!d.got && foe.st !== 'block') { d.got = 1; set(foe, 'puppet'); } d.glow = 1; sfx('clap'); hitS(f, foe, 2.8, { kb: 1, keep: 1, stop: 4, up: 318 * scale(foe) }); shake(9); word(foe.x - d.sd * 46, GY - 440, ['KAFF!', 'TAKH!', 'KAFF!', 'TAKH!'][i], i % 2 ? '#ffb09a' : '#fff', 58 + i * 5, 26); }
      if (q === 6 && d.got) foe.dir = d.sd; return; // looks where it came from: the next one comes from behind
    }
    if (t < ON) { // nothing. only a cricket
      d.see = 0; if (t === SL[L - 1] + 12) sfx('cricket'); d.look = (t / 9 | 0) % 2 ? 1 : -1; if (d.got) foe.ptgt = { ...PO.idle, l: -.05, h: Math.sin(t * .35) * .16, aN: [.9, 2.2], aF: [1.1, 2.1] }; if (t === ON - 8) { fit(foe.dir); if (d.got) foe.dir = d.sd; } if (t >= ON - 8) { f.x = clamp(foe.x + d.sd * 138, -60, 1340); f.dir = -d.sd; } f.mood = 'win'; f.ptgt = { ...PO.idle, l: -.1, h: .1, aN: [2.75, 3.05], aF: [.4, 1.2] }; return;
    }
    if (t === ON) { d.on = 1; sfx('lever'); sfx('diesel'); word(foe.x, GY - 440, '?!', '#fff', 80, 24); }
    if (t < HIT) { f.x = clamp(foe.x + d.sd * 138, -60, 1340); f.dir = -d.sd; f.mood = t < HIT - 6 ? 'win' : 'yell'; f.ptgt = t < HIT - 6 ? { ...PO.idle, l: -.12, h: .1 + Math.sin(t * .5) * .05, aN: [2.75, 3.05], aF: [.4, 1.2] } : { ...PO.idle, l: -.34, h: -.05, aN: [3.3, 3.7], aF: [1.1, 1.6] }; if (d.got) { foe.mood = 'yell'; foe.ptgt = { ...PO.idle, l: -.2, h: -.16, aN: [1.9, 2.7], aF: [2.0, 2.6], lN: [-.2, -.3], lF: [.3, .05] }; } }
    else if (t === HIT) {
      f.pk = .8; f.ptgt = { ...PO.idle, l: .42, aN: [2.0, 1.85], aF: [-.5, .5], lF: [.7, .08] }; f.pose.aN = [2.25, 2.2]; if (d.got) { d.got = 0; set(foe, 'hurt'); foe.stun = 20; foe.dir = d.sd; }
      hitS(f, foe, 12, { launch: 14, kb: 14, stop: 13, up: 318 * scale(foe) }); sfx('clap'); sfx('slap'); shake(26); G.flash = .4; word(clamp(foe.x - d.sd * 60, G.cam.x - Math.max(0, G.cam.w / 2 - 400), G.cam.x + Math.max(0, G.cam.w / 2 - 400)), GY - 435, 'KAFF 10 AMPER!', '#ffe14d', 58, 62); spark(foe.x, GY - 318, '#fff27a', 20, 13);
    } else { f.mood = 'win'; f.ptgt = t < HIT + 12 ? { ...PO.idle, l: .5, aN: [1.2, .9], aF: [-.5, .5], lF: [.7, .08] } : { ...PO.idle, l: -.08, h: -.05, aN: [.85 + Math.sin(t * .6) * .16, 1.75], aF: [.85 - Math.sin(t * .6) * .16, 1.75] }; if (t === dur - 18) { d.off = 1; d.on = 0; puff(d.gx, 22, '#ffd9a0'); sfx('poof'); } }
  },
  back(c, f, foe, t, d) {
    if (!d.D || d.off) return; d.li = lerp(d.li || 0, d.on ? 1 : 0, d.on ? .16 : .5); if (d.y === 0) bulbs(c, d.gx, d.D, d.li, t);
    c.fillStyle = 'rgba(8,2,16,.4)'; c.beginPath(); c.ellipse(d.gx, GY + 13, 168, 12, 0, 0, TAU); c.fill(); c.save(); c.translate(d.gx + (d.on ? Math.sin(t * 2.6) * 1.800 : 0), GY + 10 + d.y + (d.on ? Math.cos(t * 3.1) * 1.200 : 0)); c.scale(d.D * GZ, GZ); genShape(c, d.D, { on: d.on, lv: d.lv, t }); c.restore();
    if (d.cord) { const h = world(f, joints(f).hN), a = [d.gx + d.D * 146, GY - 118]; c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + h[0]) / 2, (a[1] + h[1]) / 2 + 12, ...h); c.stroke(); }
  },
  draw(c, f, foe, t, d) { // his open hand
    const { SL, ON, HIT } = SUP.gen; if (d.cord) { const h = world(f, joints(f).hN); fs(c, P2(`M${h[0] - 6},${h[1] - 17} h12 v34 h-12Z`), '#e8323c', 3); fist(c, h, LOOK.gen.skin, f.pose.aN[1] * f.dir, 15); }
    const big = t >= ON - 8 && t < HIT + 14; if (!big && !(t > SL[0] - 12 && t < SL[SL.length - 1] + 10)) return; const j = joints(f), e = world(f, j.eN), h = world(f, j.hN), z = (big ? 1.250 : .9) * scale(f); c.save(); c.translate(...h); c.rotate(Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2); c.scale(f.dir * z, z); c.translate(0, -6); openHand(c, LOOK.gen.skin, LOOK.gen.shade); c.restore();
    if (t > HIT - 2 && t < HIT + 8) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 15; c.lineCap = 'round'; const s = world(f, j.sN); c.beginPath(); c.arc(s[0], s[1], 150, f.dir > 0 ? -2 : -Math.PI + 2, f.dir > 0 ? -.1 : -Math.PI + .1, f.dir < 0); c.stroke(); }
  },
  night(c, f, foe, t, d, k) { // no lamp at all: only eyes, his teeth, and a glimpse of every slap
    const C = G.cam, a = k * .985; if (d.glow > .04) { const x = foe.x + d.sd * 34, y = GY + foe.y - 225, g = c.createRadialGradient(x, y, 30, x, y, 330); g.addColorStop(0, `rgba(30,16,8,${a * (1 - .86 * d.glow)})`); g.addColorStop(.55, `rgba(12,8,16,${a * (1 - .3 * d.glow)})`); g.addColorStop(1, `rgba(5,4,14,${a})`); c.fillStyle = g; } else c.fillStyle = `rgba(5,4,14,${a})`; c.fillRect(C.x - C.w, -2600, C.w * 2, 4200);
    if (k < .5 || t >= SUP.gen.ON) return; const hit = SUP.gen.SL.some(s => t >= s && t < s + 10), shut = t % 47 < 4; c.globalAlpha = clamp(k * 2 - 1, 0, 1); if (hit) { if (d.got) peekEyes(c, foe, 0, { s: 1 }); } else if (!shut) peekEyes(c, foe, d.look, {}); if (d.see) peekEyes(c, f, .6, { lid: 1, grin: 1 }); c.globalAlpha = 1;
  } };
/* ---------- a green Renault 12 ---------- */
// nose to the right, 0,0 on the ground between the wheels. The boot slopes down to the back, that is how you know it
const R12 = P2('M-202,-40 C-210,-46 -214,-58 -213,-72 L-210,-94 C-209,-101 -204,-104 -196,-105 L-128,-122 L74,-125 C118,-123 164,-117 200,-108 C210,-105 214,-100 214,-92 L215,-60 C215,-48 210,-42 202,-40Z'), R12T = P2('M-140,-119 C-126,-142 -110,-168 -97,-183 C-92,-189 -86,-192 -76,-193 L8,-193 C20,-193 28,-190 35,-182 C49,-166 66,-143 80,-122Z'), R12W = [P2('M-120,-125 C-110,-144 -98,-164 -88,-177 L-42,-179 V-125Z'), P2('M-31,-125 V-179 L8,-179 C17,-178 21,-175 27,-167 C39,-152 50,-138 58,-125Z')];
function r12Wheel(c, a) { c.fillStyle = '#1b1b21'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 37, 0, TAU); c.fill(); c.stroke(); c.save(); c.rotate(a); c.fillStyle = '#aeb4c0'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4a4e5a'; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; c.beginPath(); c.arc(Math.cos(q) * 17.500, Math.sin(q) * 17.500, 3.200, 0, TAU); c.fill(); } c.fillStyle = '#f1f4f8'; c.lineWidth = 2.600; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#8b93a3'; c.lineWidth = 2.200; c.stroke(P2('M-5,0 H5')); c.restore(); }
function r12Shape(c, D, o) {
  c.lineJoin = c.lineCap = 'round'; fs(c, P2('M-190,-60 H196 V-30 H-190Z'), '#22232b', 3); c.strokeStyle = '#6d7280'; c.lineWidth = 7; c.stroke(P2('M-206,-34 H-60 L-40,-40 H90'));
  if (!o.bare) for (const x of [-112, 140]) { c.save(); c.translate(x, -38); c.fillStyle = '#0e0e12'; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill(); c.restore(); }
  const g = c.createLinearGradient(0, -196, 0, -42); g.addColorStop(0, '#5cc777'); g.addColorStop(.42, '#2f9a50'); g.addColorStop(1, '#17592f'); fs(c, R12T, g, 5);
  for (const w of R12W) { fs(c, w, '#24333f', 3.600); c.save(); c.clip(w); c.fillStyle = 'rgba(190,225,240,.32)'; c.fill(P2('M-84,-182 h20 L-96,-120 h-22Z M-4,-182 h22 L-14,-120 h-24Z')); c.restore(); c.strokeStyle = '#dfe4eb'; c.lineWidth = 2.200; c.stroke(w); } c.strokeStyle = INK; c.lineWidth = 6; c.stroke(P2('M24,-126 A15,15 0 0 1 50,-134')); // the steering wheel
  fs(c, R12, g, 5); c.save(); c.clip(R12); c.fillStyle = lit(.34); c.fill(P2('M-206,-101 L-128,-118 L76,-121 C120,-119 166,-113 206,-104 V-99 C160,-108 118,-113 74,-114 L-126,-111 L-206,-94Z')); c.fillStyle = 'rgba(5,25,12,.35)'; c.fillRect(-216, -56, 432, 20); c.fillStyle = '#0c0c10'; for (const x of [-124, 126]) { c.beginPath(); c.arc(x, -40, 45, 0, TAU); c.fill(); } c.restore();
  c.strokeStyle = 'rgba(4,34,16,.8)'; c.lineWidth = 3; c.stroke(P2('M-36,-122 V-52 M66,-123 C68,-96 66,-74 60,-54 M-116,-120 C-110,-108 -92,-98 -80,-82')); if (!o.bare) c.stroke(P2('M78,-122 C120,-119 168,-112 206,-102')); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(P2('M-78,-72 H82')); c.strokeStyle = '#eef1f6'; c.lineWidth = 4; c.stroke(P2('M-78,-72 H82'));
  for (const x of [-64, 34]) fs(c, P2(`M${x},-107 h20 v6 h-20Z`), '#eef1f6', 2.200);
  fs(c, P2('M194,-106 H214 V-84 H192Z'), '#fff3c4', 3.200); fs(c, P2('M196,-80 H214 V-71 H195Z'), '#ff9a2e', 2.600); fs(c, P2('M-212,-98 H-198 V-74 H-213Z'), '#e8323c', 3); fs(c, P2('M184,-65 H222 q8,0 8,7 q0,8 -8,8 H184Z M-184,-65 H-222 q-8,0 -8,7 q0,8 8,8 H-184Z'), '#e6e9ef', 3.200);
  if (o.on) { const q = c.createLinearGradient(214, 0, 380, 0); q.addColorStop(0, 'rgba(255,246,190,.6)'); q.addColorStop(1, 'rgba(255,246,190,0)'); c.fillStyle = q; c.fill(P2('M212,-104 L390,-146 V-34 L212,-86Z')); }
  c.save(); c.translate(-2, -87); c.scale(D, 1); c.font = '400 31px "Bowlby One","Arial Black",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INK; c.lineWidth = 7; c.strokeText('R12', 0, 0); c.fillStyle = '#fff'; c.fillText('R12', 0, 0); c.restore();
  if (!o.bare) for (const x of [-124, 126]) { c.save(); c.translate(x, -37); r12Wheel(c, o.a); c.restore(); } else for (const x of [-124, 126]) { c.fillStyle = '#6d7280'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, -40, 9, 0, TAU); c.fill(); c.stroke(); }
}
function r12Bit(c, k, a) { if (k === 'wheel') r12Wheel(c, a); else if (k === 'cap') { c.fillStyle = '#e6e9ef'; c.strokeStyle = INK; c.lineWidth = 3.200; c.beginPath(); c.ellipse(0, 0, 16, 11, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#aeb4c0'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 7, 4.500, 0, 0, TAU); c.fill(); c.stroke(); } else if (k === 'hood') { fs(c, P2('M-64,8 C-30,-4 24,-9 62,-6 L64,4 C26,2 -26,8 -60,18Z'), '#3fae62', 4); } else if (k === 'door') { fs(c, P2('M-46,36 V-24 L-34,-50 H6 L38,-22 V36Z'), '#2f9a50', 4); fs(c, P2('M-34,-20 L-27,-42 H3 L24,-20Z'), '#9fc6d4', 3); fs(c, P2('M-32,-8 h18 v6 h-18Z'), '#eef1f6', 2); } else fs(c, P2('M-58,-8 H58 q9,0 9,8 q0,8 -9,8 H-58 q-9,0 -9,-8 q0,-8 9,-8Z'), '#e6e9ef', 3.400); }
// parks it, picks it up like a crate of tomatoes, throws it. It lands on its roof with you under it, then the engine has the last word
SUP2.gen = { dur: 222, UP: 30, THROW: 64, LAND: 92, BANG: 140, Z: .92,
  pre(f) { for (const m of ['norm', 'yell', 'win']) headSprite(f.id, m, ''); },
  tick(f, foe, t, d) {
    const { UP, THROW, LAND, BANG, Z, dur } = SUP2.gen, floor = GY + 11 - 96 * Z;
    if (!d.D) { const M = Math.min(G.maxDist || 760, 640), D = d.D = f.dir; d.x0 = f.x; d.x1 = clamp(foe.x - D * clamp(Math.abs(foe.x - f.x), 390, M - 30), 20, 1260); d.e1 = D > 0 ? clamp(foe.x, d.x1 + 330, 1330) : clamp(foe.x, -50, d.x1 - 330); d.x = d.s0 = Math.min(G.cam.x * D - G.cam.w / 2 - 260, d.x1 * D - 460) * D; d.y = floor; d.r = d.a = d.w = d.jolt = 0; d.bits = []; d.pad = 0; }
    const D = d.D, was = d.x, side = x => clamp(x, G.cam.x - Math.max(0, G.cam.w / 2 - 330), G.cam.x + Math.max(0, G.cam.w / 2 - 330)), smoke = (x, y, n, col) => { for (let i = 0; i < n; i++) G.parts.push({ kind: 'steam', x: x + rnd(-24, 24), y: y + rnd(-10, 10), vx: rnd(-1.6, 1.6), vy: rnd(-3.4, -1), r: rnd(12, 24), col, t: 0, n: 38, g: 0 }); };
    d.jolt *= .88; f.pk = .32; f.vx = 0; f.dir = D; f.inv = Math.max(f.inv, 3); d.pad = d.off ? 0 : t < THROW ? 105 : 40; d.sky = t < -6 ? 1.05 : t < THROW - 8 ? 1.32 : t < LAND + 6 ? 1.44 : 1.14;
    for (const b of d.bits) { b.x += b.vx; b.y += b.vy; b.vy += .8; b.a += b.w; if (b.y > GY - b.h && b.vy > 0) { b.y = GY - b.h; b.vy *= -.5; b.vx *= .82; b.w = b.k === 'wheel' ? b.vx / 37 : b.w * .5; } }
    if (t < 0) { // honks, parks behind him
      f.x = lerp(f.x, d.x1, .14); if (Math.abs(foe.x - d.e1) > 1) foe.x = lerp(foe.x, d.e1, .14); if (t === -72) sfx('honk'); const u = clamp((t + 74) / 42, 0, 1); d.x = lerp(d.s0, d.x1 - D * 4, 1 - (1 - u) ** 2); d.on = u < 1 || t % 8 < 4 && t < -22; if (u > 0 && u < 1 && t % 12 === 0) sfx('motor'); if (t === -34) { sfx('skid'); d.jolt = 1.2; smoke(d.x - D * 120, GY, 4, '#e8e2da'); }
      const go = Math.min(1, Math.abs(d.x1 - f.x) / 60); f.mood = t < -16 ? 'win' : 'norm'; f.ptgt = t > -13 ? { l: .78, h: .1, r: 0, aN: [.3, .25], aF: [.45, .35], lN: [.45, -1.3], lF: [1.25, -.35] } : go > .2 ? { ...runPose(t * .3, -.05), aN: [.3, .8], aF: [2.3, 2.8] } : { ...PO.idle, l: -.05, aN: [.3, .8], aF: [2.25 + Math.sin(t * .5) * .2, 2.8 + Math.sin(t * .5) * .3] };
    } else if (t < THROW) { // up it goes
      const j = joints(f), hy = (world(f, j.hN)[1] + world(f, j.hF)[1]) / 2, up = t >= 8, w = Math.sin(t * .34), q = t < UP ? 1 : .55; d.on = 0; if (t === 3 || t === 14) sfx('creak'); if (t === UP) { sfx('heavy'); shake(8); d.jolt = .8; } if (t === UP - 8) word(foe.x, GY - 440, '?!', '#fff', 78, 34);
      f.mood = 'yell'; f.x = d.x1 + (t >= UP ? Math.sin((t - UP) * .19) * 26 * D : 0); d.x = lerp(d.x, f.x + D * 2, .35); d.y = lerp(d.y, Math.min(floor, hy - 56 * Z + 4), up ? .34 : .08); d.r = lerp(d.r, t > THROW - 12 ? -.24 : Math.sin(t * .22) * .075, .2); if (t >= UP && t % 11 === 0) { sfx('stomp'); shake(3); }
      f.ptgt = t < 8 ? { l: .7, h: -.1, r: 0, aN: [.35 + w * .04, .3], aF: [.5, .4], lN: [.5, -1.35], lF: [1.3, -.4] } : t < 18 ? { l: .1, h: -.2, r: 0, aN: [2.3, 2.8], aF: [2.1, 2.7], lN: [.3, -1.0], lF: [1.0, -.3] } : t > THROW - 12 ? { l: -.34, h: -.2, r: 0, aN: [3.95, 3.6], aF: [2.95, 3.4], lN: [-.2, -.9], lF: [.75, .1] } : { l: w * .06, h: -.24, r: 0, aN: [3.72 + w * .05 * q, 3.25], aF: [2.55 - w * .05 * q, 3.08], lN: [-.38 + w * .2, -.62 - Math.max(0, w) * .5], lF: [.42 + w * .2, .1 - Math.max(0, -w) * .5] }; if (t < 8) d.jolt = .5;
      if (t === THROW - 1) { sfx('whoosh'); sfx('jump'); d.px = d.x; d.py = d.y; }
    } else if (t < LAND) {
      const u = (t - THROW + 1) / (LAND - THROW); d.fly = 1; d.x = lerp(d.px, foe.x, u); d.y = lerp(d.py, GY - 330 * scale(foe), u) - 4 * 135 * u * (1 - u); d.r = lerp(-.24, Math.PI * 3 - .12, u); d.a += .5; if (t === THROW + 4) sfx('drop'); f.pk = .5; f.mood = 'yell'; f.ptgt = { l: .42, h: -.1, r: 0, aN: [1.35, 1.25], aF: [1.6, 1.45], lN: [-.7, -.9], lF: [.72, .08] };
    } else if (t === LAND) {
      sfx('crash'); d.r = Math.PI * 3; d.jolt = 2; shake(24); G.flash = .3; smoke(foe.x, GY - 160, 6, '#e8e2da');
      if (foe.st === 'block') { d.blk = 1; hitS(f, foe, 22, { kb: 9, stop: 10, up: 330 * scale(foe) }); d.vx = -D * 4; d.vy = -13; d.w = -.1; }
      else { set(foe, 'puppet'); foe.vx = foe.vy = 0; hitS(f, foe, 12, { keep: 1, kb: 0, stop: 11, up: 250 }); foe.dir = -D; }
      word(side(foe.x), GY - 420, 'RENAULT 12!', '#8ff0a4', 66, 54); for (const v of [-7, 6, 10]) d.bits.push({ k: v === 6 ? 'bumper' : 'cap', x: foe.x + v * 14, y: GY - 200, vx: v * 1.2, vy: rnd(-15, -10), a: 0, w: v * .04, h: v === 6 ? 9 : 14, z: v === 6 ? .9 : 1 }); // hub caps and a bumper
    } else {
      const p = t - LAND, b = t - BANG; f.mood = 'win'; f.ptgt = p < 10 ? { l: .36, h: -.08, r: 0, aN: [1.2, 1.0], aF: [1.4, 1.2], lN: [-.6, -.8], lF: [.7, .08] } : p < 40 ? { ...PO.idle, l: -.08, h: -.04, aN: [.85 + Math.sin(t * .6) * .16, 1.75], aF: [.85 - Math.sin(t * .6) * .16, 1.75] } : b < 4 ? { ...PO.idle, l: -.14, h: .05, aN: [.6, 2.6], aF: [.5, 2.4] } : { ...PO.win, aN: [2.7 + Math.sin(t * .2) * .2, 3.1] };
      if (d.blk) { // slides off a good guard and falls apart in front of you
        d.vy += .8; d.x += d.vx; d.y += d.vy; d.r += d.w; if (d.y > floor) { d.y = floor; if (!d.dn) { d.dn = 1; sfx('crash'); shake(12); smoke(d.x, GY, 7, '#e8d6c6'); d.r = Math.PI * 3; } d.vy = 0; d.vx *= .7; d.w = 0; } if (p === 46) { d.off = 1; puff(d.x - 90, 13, '#e8e2da'); puff(d.x + 90, 13, '#e8e2da'); sfx('poof'); } if (p > 56) G.sup.t = dur; return;
      }
      if (b < 0) { // on its roof, wheels in the air
        foe.vx = foe.vy = foe.y = 0; foe.mood = 'hurt'; foe.sq = lerp(foe.sq || .8, .32, .35); const w = Math.sin(t * .5) * .16; foe.ptgt = { ...PO.down, aN: [-1.5 + w, -1.9 + w * 2], aF: [1.9 - w, 2.5 - w], lN: [.2 + w, .1 + w] }; d.x = foe.x; const y = GY - 34 - 98 * Z; d.y = lerp(d.y, y, .4) - (d.jolt > .9 ? 3 : 0); d.r = Math.PI * 3 + Math.sin(t * .42) * .07 * Math.max(.25, 1 - p / 30); d.a += .55 * Math.max(.12, 1 - p / 44);
        if (p === 15) sfx('meep'); if (p === 24) hitS(f, foe, 1, { keep: 1, kb: 0, stop: 0, up: 60 }); if (p > 10 && t % 5 === 0) smoke(d.x + D * 130, GY - 70, 1, '#5a5562'); if (b > -18 && b % 6 === 0) { sfx('putt'); d.jolt = 1.4; } return;
      }
      if (b === 0) {
        foe.sq = 0; set(foe, 'hurt'); foe.stun = 20; hitS(f, foe, 10, { launch: 14, kb: 13, stop: 13 }); foe.stain = '#1c1820'; sfx('bang'); sfx('boom'); shake(28); G.flash = .45; d.bare = 1; d.vy = -9; word(side(foe.x), GY - 430, 'BOUM!', '#ff8a3a', 104, 56); spark(d.x, GY - 120, '#ffb52e', 24, 14); smoke(d.x, GY - 120, 10, '#3a3542');
        for (const [k, x, vx, vy, w, h, z] of [['wheel', -124, -9, -15, -.2, 37, 1], ['wheel', -90, -4, -19, -.1, 37, 1], ['wheel', 90, 5, -20, .1, 37, 1], ['wheel', 126, 11, -14, .2, 37, 1], ['hood', 120, 3, -23, .26, 8, 1.100], ['door', -10, -6, -17, -.17, 14, 1]]) d.bits.push({ k, x: d.x - D * x * Z, y: d.y - 40, vx: -D * vx * .9, vy, a: 0, w: -D * w, h: h * Z, z: Z * z });
      }
      if (!d.off) { d.vy += .8; d.y += d.vy; if (d.y > floor) { if (d.vy > 4) { sfx('clank'); shake(8); } d.y = floor; d.vy = 0; } d.r = lerp(d.r, Math.PI * 3, .3); if (t % 4 === 0) smoke(d.x + rnd(-90, 90), GY - 90, 1, '#3a3542'); }
      if (t === dur - 26) { d.off = 1; puff(d.x - 90, 15, '#e8e2da'); puff(d.x + 90, 15, '#e8e2da'); sfx('poof'); }
    }
    if (t < 0) d.a += (d.x - was) * D / (37 * Z);
  },
  car(c, f, t, d) {
    const { Z } = SUP2.gen, k = clamp((d.y - (GY - 700)) / 620, .3, 1); c.fillStyle = `rgba(8,2,16,${.42 * k})`; c.beginPath(); c.ellipse(d.x, GY + 13, 200 * Z * (.6 + .4 * k), 13 * k, 0, 0, TAU); c.fill();
    c.save(); c.translate(d.x, d.y - Math.abs(Math.sin(t * 1.3)) * 7 * d.jolt); c.scale(d.D * Z, Z); c.rotate(d.r + Math.sin(t * 1.7) * .02 * d.jolt); c.translate(0, 96); r12Shape(c, d.D * (Math.cos(d.r) < 0 ? -1 : 1), { a: d.a, on: d.on, bare: d.bare }); c.restore();
  },
  back(c, f, foe, t, d) { if (d.D && !d.off && t < SUP2.gen.THROW) SUP2.gen.car(c, f, t, d); },
  draw(c, f, foe, t, d) {
    if (!d.D) return; const S = SUP2.gen; if (!d.off && t >= S.THROW) S.car(c, f, t, d); for (const b of d.bits) { const o = clamp((S.dur - t) / 20, 0, 1); c.save(); c.globalAlpha = d.blk ? 1 : o; c.translate(b.x, b.y); if (b.k !== 'wheel') c.rotate(b.a); c.scale(d.D * b.z, b.z); r12Bit(c, b.k, b.a * d.D); c.restore(); }
    if (t > 6 && t < S.THROW) { const j = joints(f); for (const n of ['F', 'N']) fist(c, world(f, j['h' + n]), LOOK.gen.skin, f.pose['a' + n][1] * f.dir, 16 * scale(f)); }
  } };
SUP2.maysar = SUP2.shado = SUP2.raghid; // the three of them share the NafNaf charge
SUP2.bashar = CHARGE; SUP2.haysam = GONE; SUP.fadel = SUP2.anas; // Fadel's first super is Anas's ear trick
function self(f, foe, dmg, s) { const p = foe.pose, y = foe.y; foe.st = 'puppet'; strike(f, foe, { dmg, sup: 1, keep: 1, raw: 1, kb: 0, stop: 4 }); foe.y = y; word(foe.x, GY - 350, s, '#ffe14d', 54, 40); return dmg; }

/* ---------- match flow ---------- */
const human = (f, q) => { const I = f.in = { ...q.key }; for (const k in q.buf) I[k] = I[k] || q.buf[k] > 0 ? 1 : 0; if (q.buf.c > 10 && !I.l && !I.r && !I.u && !I.d) I.c = 0; /* Combo waits 3 ticks for a direction that comes a moment later */ I.two = q.buf.p > 0 && q.buf.k > 0 && Math.abs(q.buf.p - q.buf.k) < 4 ? 1 : 0; };
function banner(s, sub = '', cls = '') { const b = $('ban'); b.className = ''; void b.offsetWidth; b.innerHTML = ''; const q = document.createElement('b'); q.textContent = s; b.append(q); if (sub) { const i = document.createElement('span'); i.textContent = sub; b.append(i); } b.className = 'on ' + cls; }
function newRound() { const M = G.M, id = [G.a.id, G.b.id], m = [G.a.m, G.b.m]; G.a = fighter(id[0], 440, 1, false); G.b = fighter(id[1], 840, -1, !G.net); if (G.round > 1) { G.a.m = Math.min(m[0], 60); G.b.m = Math.min(m[1], 60); } if (M.start) M.start(G.a, G.b); for (const f of [G.a, G.b]) { f.lag = f.hp; if (G.R.big) f.big = 1.5; } Object.assign(G, { phase: 'intro', t: 0, time: M.time || 60, sup: null, unv: null, puddle: null, parts: [], shots: [], bub: [], slow: 0, shrink: null, funny: 0, stop: 0, dark: 0, lamp: null }); $('hint').textContent = ''; banner(M.title ? M.title() : 'Round ' + G.round, M.sub ? M.sub() : G.round === 1 ? ARENAS[G.arena].name : ''); sfx('bell'); if (G.round === 1) { say(G.a, 100); } hud(1); G.tip = 0; if (G.round === 1 && !M.prac && document.body.classList.contains('touch') && store.get('tipc', 0) < 3) { store.set('tipc', store.get('tipc', 0) + 1); G.tip = 420; $('hint').textContent = 'New: push the joystick one way and tap Combo'; } }
// one pairing: sets faces and names, then starts at round 1
function bout(a, b) {
  G.a = { id: a, m: 0 }; G.b = { id: b, m: 0 }; G.round = 1; G.wins = [0, 0]; for (const i of [a, b]) for (const m of ['norm', 'yell', 'hurt', 'win']) headSprite(i, m, '');
  [a, b].forEach((id, i) => { const e = $(i ? 'nb' : 'na'); e.textContent = innerWidth < 480 && LOOK[id].nick || LOOK[id].name; if (G.net && G.me === i) { const u = document.createElement('small'); u.textContent = ' (you)'; e.append(u); } e.classList.toggle('you', !!G.net && G.me === i); portrait($(i ? 'pb' : 'pa'), id, i ? -1 : 1); }); newRound();
}
// M: need (rounds to win), lv, rules, arena, time, draw (Haysam may slip away), start(a,b), title(), sub(), tag(side), fin(winner), next(won), end(won), quit()
function fight(foe, M = {}, p = pick) {
  G.on = true; G.paused = false; G.M = { need: 2, ...M }; G.R = M.rules || {}; G.me = M.me || 0; G.lv = M.lv ?? level; G.L = lvOf(G.lv); G.S = { sup: 0, blk: 0, c4: 0, kef: 0, ko: 0 };
  G.arena = M.arena ?? nextMap(); arenaCanvas(G.arena); show('game'); size(); bout(p, foe);
}
function go() { audio(); sfx('bell'); if (foeSel === 'all') { G.ladder = CAST.filter(i => i !== pick).sort(() => RNG() - .5); G.step = 0; } else { G.ladder = [foeSel === 'rand' || foeSel === pick ? IDS.filter(i => i !== pick)[RNG() * (IDS.length - 1) | 0] : foeSel]; G.step = 0; } fight(G.ladder[0], { draw: 1, rules: hooks.rules && hooks.rules(), arena: mapSel === '' ? undefined : +mapSel }); }
function endRound() {
  const w = G.a.hp === G.b.hp ? -1 : G.a.hp > G.b.hp ? 0 : 1; if (w >= 0) { G.wins[w]++; const W = w ? G.b : G.a; W.next = 1; G.winner = W; if (G.funny && W === me()) G.S.kef++; say(W, 150); }
  G.phase = 'after'; G.t = 0; banner(w < 0 ? 'Draw' : LOOK[(w ? G.b : G.a).id].name + ' wins', G.funny ? 'Kefrayality!' : w >= 0 && (w ? G.b : G.a).hp >= 100 ? 'Flawless' : ''); hud(1);
}
const iWon = () => G.wins[G.me] > G.wins[1 - G.me];
function decided() { if (hooks.tally) hooks.tally(iWon()); if (!(G.M.next && G.M.next(iWon()))) over(); }
// o: t title, u smaller line under it, s text, id face, ok [label, action], no [label, action]
function result(o) { G.phase = 'over'; $('pau').hidden = true; $('rt').textContent = o.t; if (o.u) { const u = document.createElement('small'); u.textContent = ' ' + o.u; $('rt').append(u); } $('rs').textContent = o.s; $('rb').textContent = o.ok[0]; G.nextAct = o.ok[1]; const no = o.no || ['Choose another fighter', () => show('menu')]; $('rm').textContent = no[0]; G.backAct = no[1]; portrait($('rp'), o.id, 1, 'win'); $('res').hidden = false; $('rb').focus(); }
function over(draw) { // draw = one of them left (Haysam)
  const won = iWon(), last = G.step >= G.ladder.length - 1, all = G.ladder.length > 1, R = { draw: 1, rules: G.R, arena: G.M.arena }; if (G.M.end) return result(G.M.end(draw ? null : won));
  if (draw) { const [out, left] = G.a.gone ? [G.a, G.b] : [G.b, G.a]; return result({ t: 'Draw', s: `${LOOK[out.id].name} left and never came back. ${LOOK[left.id].name} is still waiting.`, id: left.id, ok: ['Rematch', () => fight(G.b.id, R)] }); }
  const s = won ? (all ? (last ? 'All ' + G.ladder.length + ' beaten. Screenshot this for the group chat.' : 'Next: ' + LOOK[G.ladder[G.step + 1]].name + '. ' + (G.ladder.length - G.step - 1) + ' left.') : LOOK[pick].name + ' beat ' + LOOK[G.b.id].name + '.') : LOOK[G.b.id].name + ' got you. Land 4 hits in a row to charge your super.';
  result({ t: won ? (last && all ? 'Champion of the group' : 'You win') : 'You lose', s, id: won ? pick : G.b.id, ok: won ? (last ? ['Play again', go] : ['Next fight', () => { G.step++; fight(G.ladder[G.step], R); }]) : ['Rematch', () => fight(G.b.id, R)] });
}
// online, both sides must compute the same fight: shared dice, and a camera that ignores the screen shape
function update() {
  const N = G.net; if (!N) return tick(IO); const view = G.cam; G.cam = N.cam; RNG = N.rng;
  try { moveCam(G.cam, 16 / 9); tick(N.io); } finally { G.cam = view; RNG = Math.random; }
}
function tick(P) {
  G.tick++; G.t++; if (G.tip && --G.tip === 0 && !G.sup && me().m < 100) $('hint').textContent = ''; for (const q of P) for (const k in q.buf) if (q.buf[k] > 0) q.buf[k]--;
  if (G.stop > 0) { G.stop--; fx(); return; } if (G.slow > 0) { G.slow--; if (G.tick % 3) { fx(); return; } }
  const a = G.a, b = G.b; human(a, P[0]); if (P[1]) human(b, P[1]); else think(b, a);
  const live = G.phase === 'fight' || G.phase === 'finish'; if (!live) { a.in = {}; b.in = {}; }
  if (G.auto) { const s = [a, b]; a.cpu = true; think(a, b); a.cpu = false; }
  const S = G.sup;
  if (S) {
    if (S.t < 0) { S.f.t++; S.S.tick(S.f, S.foe, S.t, S.d); if (G.sup === S) { ease(S.f.pose, S.f.ptgt || PO.power, .2); S.t++; } fx(); return; }
    S.S.tick(S.f, S.foe, S.t, S.d); S.t++; if (S.t >= S.S.dur) endSuper();
  }
  P.forEach((q, i) => { const f = i ? b : a, u = q.buf; if (f.in.p || f.in.k) { if (f.st !== 'atk' || f.conn && f.t > f.mv.on + 3) u.p = u.k = 0; } if (f.in.u) u.u = 0; if (f.in.c && ['idle', 'block', 'crouch', 'air'].includes(f.st)) u.c = 0; });
  if (G.M.fair && G.tick & 1) { step(b, a); step(a, b); } else { step(a, b); step(b, a); } if (G.shots.length) shots(); separate(a, b); // online: take turns going first
  if (G.sup && G.sup.f.id === 'oubayda' && G.sup.t < 150) G.sup.f.vy = 0;
  if (G.unv && --G.unv.t <= 0) { G.unv.f.v = ''; spark(G.unv.f.x, GY - 180, '#fff', 14, 8); G.unv = null; }
  if (G.puddle) { G.puddle.w = lerp(G.puddle.w, 150, .06); if (--G.puddle.n <= 0) G.puddle = null; }
  if (G.shrink) G.shrink.sc = lerp(G.shrink.sc, .42, .04);
  if (G.phase === 'intro') { if (G.t === 60 && G.round === 1) say(b, 80); if (G.t === (G.round === 1 ? 110 : 60)) { banner('Fight!', '', 'big'); sfx('bell'); G.phase = 'fight'; G.t = 0; } }
  else if (G.phase === 'fight') {
    if (!G.sup && G.t % 60 === 0 && !G.M.prac) G.time--; if (G.M.prac) for (const f of [a, b]) if (f.st === 'idle' && f.t > 45) { f.hp = Math.min(100, f.hp + 2); f.m = Math.min(100, f.m + .5); } if (G.R.full && !G.sup) for (const f of [a, b]) f.m = Math.min(100, f.m + 1);
    const dead = a.hp <= 0 ? a : b.hp <= 0 ? b : null;
    if (dead && !G.sup) { const w = dead === a ? 1 : 0; if (G.wins[w] === G.M.need - 1 && (!G.M.fin || G.M.fin(w))) { dead.hp = 1; dead.y = 0; set(dead, 'dizzy'); dead.pose.r = 0; dead.sc = 1; const W = other(dead); W.m = 100; if (W.st !== 'idle') set(W, 'idle'); W.y = 0; W.vx = 0; G.phase = 'finish'; G.t = 0; banner('Finish him!', w === G.me ? 'Press Super for a Kefrayality' : '', 'big'); sfx('ko'); } else ko(dead); }
    else if (G.time <= 0 && !G.sup) endRound();
  } else if (G.phase === 'finish') { const d = a.st === 'dizzy' || a.hp < b.hp ? a : b; if (!G.sup && d.hp <= 0) ko(d); else if (!G.sup && G.t > 330) { d.hp = 0; set(d, 'fly'); d.vy = -5; ko(d); } }
  else if (G.phase === 'left') { G.dark = lerp(G.dark, .78, .05); lonely(G.lamp, G.t + 140); if (G.t === 40) sfx('cricket'); if (G.t > 175) { if (hooks.tally) hooks.tally(false); over(1); } }
  else if (G.phase === 'ko') { if (G.t > 85) endRound(); }
  else if (G.phase === 'after') { const W = G.winner; if (W && W.next && W.st !== 'win' && W.y === 0) set(W, 'win'); if (G.t > 170) { if (Math.max(...G.wins) >= G.M.need) decided(); else { G.round++; newRound(); } } }
  if (G.dark && !G.sup && G.phase !== 'left' && G.phase !== 'over') G.dark = G.dark < .02 ? 0 : G.dark * .94;
  fx(); hud();
}
function ko(d) { G.phase = 'ko'; G.t = 0; if (d !== me()) G.S.ko = 1; G.slow = calm && !G.net ? 0 : 60; if (d.st !== 'fly' && d.st !== 'down') { set(d, 'fly'); d.vy = -9; d.vx = -d.dir * 6; } banner('K.O.', '', 'big'); sfx('ko'); shake(20); }
function fx() { for (const p of G.parts) { p.t++; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; } } G.parts = G.parts.filter(p => p.t < p.n); for (const b of G.bub) b.t++; G.bub = G.bub.filter(b => b.t < b.n); G.shake *= .86; G.flash *= .88; }

/* ---------- drawing ---------- */
let W = 0, H = 0, dpr = 1;
function size() { const r = cv.parentElement.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = W * dpr; cv.height = H * dpr; G.maxDist = G.net ? 660 : W / H < 1 ? 560 : 760; }
// tiny fighters = the same fight seen from further away, in an arena drawn bigger
// a super can ask for d.pad: room behind its fighter, for something long like a tank
// or for d.sky: a higher view, for a ball that goes way up
function moveCam(C, A) { const S = G.sup, P = S && S.d.pad || 0, X = f => f.x - (P && f === S.f ? S.d.D * P : 0), a = { x: X(G.a) }, b = { x: X(G.b) }, Z = G.R.tiny ? 1.55 : 1, w = Math.min(1600 * Z, Math.max(Math.abs(a.x - b.x) + 330, (A < 1 ? 700 : 660 * A * (S && S.d.sky || 1)) * Z, 640)); C.w = Math.min(1600 * Z, lerp(C.w, w, .08)); const lo = 640 - 800 * Z + C.w / 2, hi = 640 + 800 * Z - C.w / 2; C.x = clamp(lerp(C.x, clamp((a.x + b.x) / 2, lo, hi), .12), lo, hi); }
function render() {
  const a = G.a, b = G.b, c = ctx, A = W / H, C = G.cam, Z = G.R.tiny ? 1.55 : 1; moveCam(C, A); const vh = C.w / A;
  const s = cv.width / C.w, sx = G.shake > .4 ? rnd(-1, 1) * G.shake * .7 : 0, sy = G.shake > .4 ? rnd(-1, 1) * G.shake * .7 : 0, floor = GY + (A < 1 ? 86 : 80) * Z;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = ARENAS[G.arena].sky; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(s, 0, 0, s, (-C.x + C.w / 2 + sx) * s, (vh - floor + sy) * s); c.lineJoin = c.lineCap = 'round';
  c.drawImage(arenaCanvas(G.arena), 640 - 800 * Z, GY - 800 * Z, 1600 * Z, 900 * Z);
  const S = G.sup; if (S) { c.fillStyle = `rgba(14,4,26,${S.t < 0 ? .62 : .32})`; c.fillRect(C.x - C.w, -2000, C.w * 2, 3000); }
  if (G.puddle) { const p = G.puddle, k = Math.min(1, p.n / 40); c.globalAlpha = .85 * k; c.fillStyle = '#a7ae2a'; c.beginPath(); c.ellipse(p.x, GY + 18, p.w * 1.25, 21, 0, 0, TAU); c.fill(); c.fillStyle = '#eef29a'; c.beginPath(); c.ellipse(p.x - p.w * .4, GY + 12, p.w * .4, 5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  const top = S ? S.f : a.st === 'atk' || b.st === 'hurt' || b.st === 'down' ? a : b;
  if (S && S.S.back) S.S.back(c, S.f, S.foe, S.t, S.d);
  for (const f of [other(top), top]) { trail(c, f); drawFighter(c, f, G.tick); if (f.st === 'dizzy' || f.blind > 0 || f.daze > 0) stars(c, f); }
  for (const s of G.shots) { c.save(); c.globalAlpha = Math.min(1, s.n / 12); c.translate(s.x, s.y); if (!s.dead) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; for (const y of [-14, 0, 14]) { c.beginPath(); c.moveTo(-Math.sign(s.vx) * 40, y); c.lineTo(-Math.sign(s.vx) * (92 - Math.abs(y) * 2), y); c.stroke(); } } shoeShape(c, s.a, Math.sign(s.vx) || 1); c.restore(); }
  if (S) S.S.draw(c, S.f, S.foe, S.t, S.d);
  if (G.dark) dusk(c); if (last.dk !== G.dark > .4) $('hud').classList.toggle('dk', last.dk = G.dark > .4);
  for (const p of G.parts) { const k = 1 - p.t / p.n; if (p.kind === 'ring') { c.save(); c.translate(p.x, p.y); c.scale(1, .26); c.strokeStyle = p.col; c.globalAlpha = k * .8; c.lineWidth = 26 * k; c.beginPath(); c.arc(0, 0, 110 + 70 * (1 - k), 0, TAU); c.stroke(); c.restore(); c.globalAlpha = 1; } else if (p.kind === 'crack') { c.save(); c.translate(p.x, p.y); c.globalAlpha = Math.min(1, k * 2.5); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(P2('M-8,-6 L-46,-16 L-70,-8 L-112,-18 M-10,4 L-50,14 L-84,10 M8,-6 L44,-18 L72,-10 L110,-20 M10,4 L46,16 L90,10 M0,6 L-6,22 L8,32')); c.restore(); c.globalAlpha = 1; } else if (p.kind === 'burst') { c.save(); c.translate(p.x, p.y); c.rotate(p.a); const r = p.r * (1.25 - k * .5); c.globalAlpha = Math.min(1, k * 2); for (const [q, col] of [[1, p.col], [.55, '#fff']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, R = r * q * (i % 2 ? .42 : 1); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.fill(); } c.restore(); } else if (p.kind === 'word') { c.save(); c.translate(p.x, p.y); const z = p.t < 6 ? 1.5 - p.t * .08 : 1; c.scale(z, z); c.rotate(-.06); c.globalAlpha = Math.min(1, k * 3); c.font = `400 ${p.size}px "Bowlby One","Arial Black",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = p.size * .24; c.strokeStyle = INK; c.strokeText(p.s, 0, 0); c.fillStyle = p.col; c.fillText(p.s, 0, 0); c.restore(); } else { c.globalAlpha = p.kind === 'steam' ? k * .5 : Math.min(1, k * 2); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.kind === 'steam' ? p.r * (1.6 - k * .6) : p.r * k, 0, TAU); c.fill(); } } c.globalAlpha = 1;
  for (const q of G.bub) bubble(c, q, C);
  if (me().blind > 60 && !calm) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,250,215,${Math.min(.42, (me().blind - 60) / 300)})`; c.fillRect(0, 0, cv.width, cv.height); }
  if (G.flash > .03 && !calm) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,255,${G.flash * .85})`; c.fillRect(0, 0, cv.width, cv.height); }
}
// a coloured ribbon behind the fist or foot of a combo (drawing only)
function trail(c, f) { const m = f.st === 'atk' && f.mv && f.mv.go && f.mv.tip ? f.mv : null; f.tr ||= []; if (!m) { f.tr.length = 0; return; } if (!G.stop) { f.tr.push(world(f, joints(f)[m.tip])); if (f.tr.length > 9) f.tr.shift(); } c.save(); c.strokeStyle = m.col; c.lineCap = 'round'; for (let i = 1; i < f.tr.length; i++) { c.globalAlpha = i / f.tr.length * .75; c.lineWidth = 5 + i * 4; c.beginPath(); c.moveTo(...f.tr[i - 1]); c.lineTo(...f.tr[i]); c.stroke(); } c.restore(); }
function stars(c, f) { const h = world(f, joints(f).head); for (let i = 0; i < 4; i++) { const a = G.tick * .09 + i * TAU / 4; c.save(); c.translate(h[0] + Math.cos(a) * 72, h[1] - 92 + Math.sin(a) * 15); c.rotate(a); fs(c, P2('M0,-15 L4,-4 L15,-4 L6,3 L10,14 L0,7 L-10,14 L-6,3 L-15,-4 L-4,-4Z'), '#ffe14d', 3); c.restore(); } }
function bubble(c, q, C) {
  const h = q.at || q.hd || world(q.f, joints(q.f).head), fz = Math.max(30, C.w / W * 17); c.save(); c.font = `800 ${fz}px "Barlow Condensed","Arial Narrow",sans-serif`; const words = q.s.split(' '), lines = [''], max = q.s.length > 32 ? c.measureText(q.s).width * .57 : fz * 9; for (const w of words) { const l = lines[lines.length - 1]; if (l && c.measureText(l + ' ' + w).width > max) lines.push(w); else lines[lines.length - 1] = l ? l + ' ' + w : w; }
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + fz * 1.3, ht = lines.length * fz * 1.08 + fz * .7; let x = clamp(h[0] + q.f.dir * 20, C.x - C.w / 2 + w / 2 + 14, C.x + C.w / 2 - w / 2 - 14); let y = h[1] - (q.at ? 34 : q.f.big ? 158 : 104) - ht / 2, sd = 0; const k = Math.min(1, q.t / 7), roof = GY + (W < H ? 86 : 80) * (G.R.tiny ? 1.55 : 1) - C.w * H / W + 58 * C.w / W;
  if (!q.at && y - ht / 2 < roof) { const g = (q.f.big ? 128 : 88) + w / 2, room = s => s > 0 ? C.x + C.w / 2 - h[0] : h[0] - C.x + C.w / 2; sd = q.f.dir < 0 ? 1 : -1; if (room(sd) < g + w / 2 + 12 && room(-sd) > room(sd)) sd = -sd; x = h[0] + sd * g; y = Math.max(h[1] + 6, roof + ht / 2 + 6); } // no room above the head: speak from the side
  c.translate(x, y); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 5; const tx = clamp(h[0] - x, -w / 2 + 34, w / 2 - 34);
  c.beginPath(); c.roundRect(-w / 2, -ht / 2, w, ht, 22); c.stroke(); c.beginPath(); if (sd) { const e = -sd * w / 2; c.moveTo(e + sd * 4, -15); c.lineTo(e - sd * 22, 4); c.lineTo(e + sd * 4, 16); } else { c.moveTo(tx - 15, ht / 2 - 3); c.lineTo(tx - 2, ht / 2 + 26); c.lineTo(tx + 17, ht / 2 - 3); } c.stroke(); c.fill(); c.beginPath(); c.roundRect(-w / 2, -ht / 2, w, ht, 22); c.fill();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * fz * 1.08 + 2)); c.restore();
}
const veil = (c, w, h, a = .93) => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(38,16,30,${a})`; c.fillRect(-w, -h, w * 3, h * 3); c.globalCompositeOperation = 'source-over'; }; // turns a drawing into a dark shape: a fighter who is still locked
// one still picture of a fighter in the middle of a combo, or in any pose of PO
const SHOT = { hammer: 13, tornado: 13, butt: 13, dragon: 11, shoe: 18, knee: 10, flip: 11, grab: 21 };
function shot(el, id, k, o = {}) {
  const w = el.width = o.w || 420, h = el.height = o.h || 320, c = el.getContext('2d'), f = fighter(id, 0, 1, false), e = fighter(o.foe || (id === 'josh' ? 'raed' : 'josh'), 9999, -1, false); f.mood = 'yell'; e.mood = 'hurt'; for (const q of [f, e]) if (q.id === f.id || k === 'grab') for (const m of ['norm', 'yell', 'win', 'hurt']) headSprite(q.id, m, '');
  if (MOVE[k]) { Object.assign(f, { name: k, D: 1, conn: 1, held2: 1, gx: 110, y: { dragon: -84, knee: -46, flip: -118 }[k] || 0, vy: 0, vx: 0 }); const p = MOVE[k].go(f, e, SHOT[k])[0]; f.pose = { ...p }; if (k === 'grab') e.pose = { ...e.ptgt }; } else { f.pose = { ...(PO[k] || PO.idle) }; f.mood = o.mood || 'win'; }
  const tall = k === 'grab' ? 640 : { dragon: 540, flip: 500, knee: 460 }[k] || o.tall || 425, s = h / tall, d = document.createElement('canvas'); d.width = w; d.height = h; const q = d.getContext('2d'); q.setTransform(s, 0, 0, s, w / 2 - (o.dx ?? (k === 'shoe' ? 60 : 24)) * s, h - 34 * s - GY * s); q.lineJoin = q.lineCap = 'round';
  if (k === 'grab') drawFighter(q, e, 0); drawFighter(q, f, 0); if (k === 'shoe') { q.save(); q.translate(196, GY - 226); q.rotate(.5); q.scale(1.25, 1.25); shoeShape(q, 0, 1); q.restore(); } if (o.dark) { q.setTransform(1, 0, 0, 1, 0, 0); veil(q, w, h); } c.drawImage(d, 0, 0);
}
function portrait(el, id, dir = 1, mood = 'norm', v = '', dark = 0) { const r = 200; el.width = el.height = r; const c = el.getContext('2d'); c.clearRect(0, 0, r, r); c.save(); c.translate(100, 122); c.scale(dir * 1.05, 1.05); const L = lookOf(id, v); c.fillStyle = L.pon || L.c1; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-84, 62, 178, 90, 38); c.fill(); c.stroke(); c.drawImage(headSprite(id, mood, v), -SW / 2, -132, SW, SH); if (dark) veil(c, r, r); c.restore(); }
const last = {};
function hud(force) { const put = (k, v, fn) => { if (force || last[k] !== v) { last[k] = v; fn(v); } }; const { a, b } = G; for (const [f, n] of [[a, 'a'], [b, 'b']]) { put('h' + n, f.hp.toFixed(1), v => $('h' + n).style.transform = `scaleX(${v / 100})`); put('l' + n, f.lag.toFixed(1), v => $('l' + n).style.transform = `scaleX(${v / 100})`); put('m' + n, f.m | 0, v => { $('m' + n).style.transform = `scaleX(${v / 100})`; $('s' + n).classList.toggle('full', v >= 100); if (f === me()) $('bS').classList.toggle('full', v >= 100); }); } put('s2', me().m >= 100 && LOOK[me().id].sup2 && second(me()) && !G.sup && (G.phase === 'fight' || G.phase === 'finish') ? 1 : 0, v => { const L = LOOK[me().id], T = document.body.classList.contains('touch'); if (v) $('hint').textContent = T ? 'Super: ' + L.sup + '. Joystick down + Super: ' + L.sup2 : 'Space: ' + L.sup + '. Hold S + Space: ' + L.sup2; else if (!G.sup) $('hint').textContent = ''; }); put('t', G.M.prac ? '∞' : G.time, v => $('tm').textContent = v); put('cc', me().cc > 0 ? 1 : 0, v => $('bC').classList.toggle('wait', !!v)); put('w', G.wins.join(), () => { for (const [i, n] of ['a', 'b'].entries()) $('w' + n).textContent = G.M.tag ? G.M.tag(i) : '●'.repeat(G.wins[i]) + '○'.repeat(Math.max(0, G.M.need - G.wins[i])); }); }
let cbT; function hudCombo(f) { const e = $(f === G.a ? 'ca' : 'cb'); e.textContent = f.combo + ' hits' + (f.combo >= 4 ? '!' : ''); e.className = 'cb'; void e.offsetWidth; e.className = 'cb on'; }
function cutIn(f, alt) { const e = $('cut'), L = LOOK[f.id], s = alt ? L.sup2 : L.sup, q = alt && L.line2 || lineOf(f); $('cn').textContent = s; $('cl').textContent = q && q !== s.toLowerCase() ? '“' + q + '”' : L.name; portrait($('cp'), f.id, f === G.a ? 1 : -1, L.gap || alt && SUP2[f.id].leave ? 'norm' : 'yell', (alt ? L.v2 : L.v1) || ''); e.className = ''; void e.offsetWidth; e.style.setProperty('--c', L.tint); e.className = 'on' + (f === G.a ? '' : ' rt'); }

/* ---------- screens ---------- */
function show(s) { document.body.dataset.s = s; if (hooks.shown) hooks.shown(s); $('res').hidden = true; $('pau').hidden = true; if (s !== 'game') { G.on = false; G.phase = 'menu'; } scrollTo(0, 0); }
const dark = document.createElement('canvas'), hero = $('hero'), hc = hero.getContext('2d'); let model = fighter(pick, 0, 1, false);
$('grid').innerHTML = IDS.map(i => `<button data-i="${i}" id="p-${i}"><canvas></canvas><span>${(LOOK[i].nick || LOOK[i].name).length > 7 ? `<i class="ln">${LOOK[i].nick || LOOK[i].name}</i>` : LOOK[i].name}</span></button>`).join('');
function choose(i, peek) { if (!peek) { pick = i; store.set('pick', i); } model = fighter(i, 0, 1, false); G.poseT = 0; const L = LOOK[i], shut = hooks.locked && hooks.locked(i); model.dark = shut; $('fn').textContent = L.name; $('fn').style.setProperty('--z', Math.min(1, 5.3 / L.name.length)); $('fs').textContent = shut ? 'Locked' : L.sup; $('fw').textContent = shut || L.what; $('p2').hidden = !L.sup2 || !!shut; $('fs2').textContent = L.sup2 || ''; $('fw2').textContent = L.what2 || ''; for (const b of $('grid').children) b.setAttribute('aria-pressed', b.dataset.i === i); if (peek) return; if (foeSel === i) { foeSel = 'rand'; } fillFoe(); }
function fillFoe() { $('foe').innerHTML = '<option value="all">Everyone</option><option value="rand">Random friend</option>' + IDS.filter(i => i !== pick).map(i => `<option value="${i}">${LOOK[i].name}</option>`).join(''); $('foe').value = foeSel; if (!$('foe').value) $('foe').value = foeSel = 'all'; }
function drawHero() {
  const r = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return; if (hero.width !== (r.width * d | 0) || hero.height !== (r.height * d | 0)) { hero.width = r.width * d; hero.height = r.height * d; }
  let c = hc; const w = hero.width, h = hero.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); const cx = w * (document.body.dataset.s === 'home' && innerWidth <= 760 ? .7 : .5), cy = h * .56, R = Math.hypot(w, h); c.save(); c.translate(cx, cy); c.rotate(calm ? 0 : G.tick * .0016); c.fillStyle = 'rgba(255,214,64,.95)'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-R * .13, -R); c.lineTo(R * .13, -R); c.fill(); } c.restore(); const page = c; if (model.dark) { dark.width = w; dark.height = h; c = dark.getContext('2d'); }
  const s = Math.min(h / (LOOK[model.id].ht ? 500 : model.id === 'wael' || model.id === 'mike' || model.id === 'elec' || model.id === 'gen' ? 500 : 468), w / 330); c.setTransform(s, 0, 0, s, cx - 6 * s, h - (GY + 32) * s); c.lineJoin = c.lineCap = 'round'; const br = Math.sin(G.tick * .07) * .05; G.poseT = (G.poseT || 0) + 1; const q = G.poseT % 260; model.mood = q > 190 ? 'yell' : 'norm'; ease(model.pose, q > 190 && q < 225 ? PO.power : q >= 225 ? { ...PO.idle, aF: [1.2, 2.4], aN: [.7, 2.5] } : { ...PO.idle, l: .07 + br * .5, aN: [.45 + br, 2.15 - br], aF: [.75 - br, 2 + br] }, .14); model.v = model.id === 'baraa' && q > 190 ? 'ghutra' : model.id === 'oubayda' && q > 190 ? 'armor' : model.id === 'ribal' && q > 190 ? 'slasher' : model.id === 'chihab' && q > 190 ? 'coat' : model.id === 'bashar' && q > 190 ? 'kufiya' : model.id === 'raghid' && q > 190 ? 'rage' : model.id === 'bilal' && q > 190 ? 'hoops' : model.id === 'wael' && q > 190 ? 'cowboy' : model.id === 'mike' && q > 190 ? 'survey' : model.id === 'elec' && q > 190 ? ((G.poseT / 260 | 0) % 2 ? 'joker' : 'volt') : model.id === 'raed' && q > 190 ? 'archi' : ''; model.bel = lerp(model.bel || 0, model.id === 'shado' && q > 190 ? 62 : 0, .13); model.bw = model.bel > 14 ? Math.sin(G.tick * .4) * .03 : 0; const bit = model.id === 'haysam' && q > 190; if (bit) { const z = Math.sin(G.tick * .5); ease(model.pose, { ...PO.idle, l: .1 + z * .03, h: .04 + z * .05, aN: [1.3 + z * .22, 1.5 + z * .32], aF: [.7, 2.5] }, .3); }
  if (model.id === 'khal' && q > 190) { const z = Math.min(.87, w / s / 486), k = q - 190, up = k > 22 && k < 58 ? Math.sin((k - 22) / 36 * Math.PI) * .2 : 0, on = Math.min(1, k / 8); c.fillStyle = 'rgba(8,2,16,.32)'; c.beginPath(); c.ellipse(6, GY + 6, 205 * z, 12, 0, 0, TAU); c.fill(); c.save(); c.translate(6 + 44 * z - (1 - on) * 420, GY + 6); c.scale(z, z); c.translate(-114, 0); c.rotate(-up); c.translate(114, k % 3 - 1); motoShape(c, 1, { a: G.tick * (on < 1 ? .5 : .02), b: G.tick * .7, burn: 1, t: G.tick, rev: 1, fire: .35 + .65 * Math.max(0, Math.sin(k * .42)), mood: 'yell', lean: .3 - up * .4, nod: Math.sin(k * .5) * .04 }); c.restore(); return; }
  const dunk = model.id === 'bilal' && q > 190, bn = q % 24, bk = 1 - Math.abs(bn / 12 - 1); if (dunk) ease(model.pose, { ...PO.idle, l: .16, h: -.06, aN: [.55, .95 + (bn < 6 || bn > 18 ? .22 : 0)], aF: [1.05, 1.9], lN: [-.2, -.7], lF: [.6, -.3] }, .3);
  const west = model.v === 'cowboy'; model.guns = west ? 1 : 0; model.open = lerp(model.open || 0, west ? 1 : 0, .2); model.pw = Math.sin(G.tick * .12); if (west) { model.mood = 'norm'; ease(model.pose, { ...PO.idle, l: 0, h: .02, aN: [.35, 2.5 + br], aF: [.85, 2.55 - br], lN: [-.3, -.4], lF: [.36, .05] }, .3); }
  drawFighter(c, model, G.tick); if (model.dark) { c.setTransform(1, 0, 0, 1, 0, 0); veil(c, w, h); page.setTransform(1, 0, 0, 1, 0, 0); page.drawImage(dark, 0, 0); return; } if (west) for (const n of ['F', 'N']) { const h = world(model, joints(model)['h' + n]), a = model.pose['a' + n][1], z = q < 214 ? (214 - q) / 24 * TAU * 2 : 0; c.save(); c.translate(...h); c.rotate(1.57 - a - z); revolver(c); c.restore(); fist(c, h, LOOK.wael.skin, a, 15); } if (dunk) { const h = world(model, joints(model).hN); c.save(); c.translate(h[0] + 14, lerp(h[1] + 30, GY - 12, bk * bk * (3 - 2 * bk))); c.rotate(q * .1); ballShape(c, 25); c.restore(); fist(c, h, LOOK.bilal.skin, 1, 15); } if (bit) { const z = world(model, joints(model).hN); squirrel(c, z[0], z[1], 1, 'bite', G.tick, Math.sin(G.tick * .5 - 1) * .6); }
}
const pressed = b => { for (const x of $('lev').children) x.setAttribute('aria-pressed', x.dataset.l == level); };
$('grid').onclick = e => { const b = e.target.closest('button'); if (b) { audio(); sfx('ui'); if (!(hooks.pick && hooks.pick(b.dataset.i))) choose(b.dataset.i); } };
$('lev').onclick = e => { const b = e.target.closest('button'); if (b) { level = +b.dataset.l; store.set('level', level); pressed(); audio(); sfx('ui'); } };
$('foe').onchange = e => { foeSel = e.target.value; store.set('foe', foeSel); };
$('map').innerHTML = '<option value="">Random</option>' + ARENAS.map((a, i) => `<option value="${i}">${a.name}</option>`).join(''); $('map').value = mapSel; $('map').onchange = e => { mapSel = e.target.value; store.set('map', mapSel); };
$('go').onclick = () => { audio(); hooks.go ? hooks.go(go) : go(); }; $('rb').onclick = () => { audio(); G.nextAct(); }; $('rm').onclick = () => G.backAct(); $('pq').onclick = () => G.M.quit ? G.M.quit() : show('menu');
function pause(v) { if (!G.on || G.phase === 'over') return; G.paused = v && !G.net; $('pau').querySelector('h2').textContent = G.net ? 'The fight goes on' : 'Paused'; $('pq').textContent = G.M.quit ? 'Leave the match' : 'Choose another fighter'; $('pau').hidden = !v; if (v) $('pr').focus(); }
$('pb1').onclick = () => pause(true); $('pr').onclick = () => pause(false);
const snd = () => { const s = muted ? 'Sound is off' : 'Sound is on'; $('ps').textContent = s; $('ms').setAttribute('aria-label', s); $('ms').title = s; $('ms').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>' + (muted ? '<path d="M17 9.500l5 5M22 9.500l-5 5"/>' : '<path d="M16.500 9a4.500 4.500 0 0 1 0 6M19.300 6.200a8.500 8.500 0 0 1 0 11.600"/>') + '</svg>'; }; $('ps').onclick = $('ms').onclick = () => { muted = !muted; store.set('muted', muted); audio(); if (out) out.gain.value = muted ? 0 : .5; snd(); };
$('pf').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); if (p) p.catch(() => { $('pf').textContent = 'Full screen is blocked here'; }); else if (!document.fullscreenEnabled) $('pf').textContent = 'Full screen is blocked here'; };

/* ---------- input ---------- */
const KM = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyL: 'b', KeyC: 'b', ShiftLeft: 'b', KeyJ: 'p', KeyZ: 'p', KeyK: 'k', KeyX: 'k', Space: 's', KeyI: 's' };
const HOLD = { s: 12, c: 14 }; // how many ticks a press waits for its moment (9 for the others)
const tap = k => { if (k === 'c') store.set('tipc', 9); if (G.net) G.net.tap(k); else buf[k] = HOLD[k] || 9; };
const press = k => { if (k in buf) tap(k); if (k in key) key[k] = 1; }, release = k => { if (k in key) key[k] = 0; };
addEventListener('keydown', e => { if (!G.on) return; if (e.code === 'Escape' || e.code === 'KeyP') { pause($('pau').hidden); return; } if (G.paused || G.phase === 'over') return; const k = KM[e.code]; if (k) { e.preventDefault(); if (!e.repeat) { audio(); press(k); } } });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) release(k); });
const clear = () => { for (const k in key) key[k] = 0; }; addEventListener('blur', clear); document.addEventListener('visibilitychange', () => { if (document.hidden) { clear(); if (!G.net) pause(true); } });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch'); addEventListener('touchstart', () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); size(); } }, { passive: true });
for (const b of document.querySelectorAll('[data-k]')) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} audio(); press(k); b.classList.add('on'); }); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(v, () => { release(k); b.classList.remove('on'); }); }
const pad = $('pad'), nub = $('nub'); let padId = null;
const padMove = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); key.l = x < -.28 ? 1 : 0; key.r = x > .28 ? 1 : 0; const tall = Math.abs(y) > Math.abs(x) * .8, u = y < -.5 && tall ? 1 : 0; if (u && !key.u) tap('u'); key.u = u; key.d = y > .5 && tall ? 1 : 0; /* a rough push to the side stays a push to the side */ const m = Math.max(1, Math.hypot(x, y)); nub.style.transform = `translate(${x / m * 36}px,${y / m * 36}px)`; };
pad.addEventListener('pointerdown', e => { e.preventDefault(); padId = e.pointerId; try { pad.setPointerCapture(padId); } catch (x) {} audio(); padMove(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === padId) padMove(e); });
for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(v, e => { if (e.pointerId === padId) { padId = null; key.l = key.r = key.u = key.d = 0; nub.style.transform = ''; } });
document.addEventListener('contextmenu', e => { if (G.on) e.preventDefault(); });

/* ---------- loop ---------- */
let prev = 0, acc = 0;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(60, now - prev); prev = now; music(); acc += dt; let n = 0; while (acc >= 16.6 && n++ < 4) { acc -= 16.6; if (!G.on) G.tick++; else if (G.net) { if (!G.net.step()) break; } else for (let i = G.R.fast ? 2 : 1; i--;) if (G.on && !G.paused && G.phase !== 'over') update(); } if (acc > 50) acc = 50; if (G.on) render(); else drawHero(); }
const ro = new ResizeObserver(size); ro.observe(cv.parentElement);
for (const b of $('grid').children) portrait(b.firstChild, b.dataset.i);
choose(pick); pressed(); snd(); show('menu'); requestAnimationFrame(frame);
window.GAME = { shot, MOVE, HOLD, blow, motorChain, G, fight, bout, result, castSuper, update, render, press, release, store, hooks, show, choose, portrait, size, io, key, audio, sfx, me, pick: () => pick, level: () => level, lvl: x => { G.lv = x; G.L = lvOf(x); }, set: (k, v) => { if (k === 'pick') pick = v; if (k === 'level') level = v; } };
}
