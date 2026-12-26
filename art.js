// Everything that draws: heads, bodies, arenas. Heads are drawn once per mood and cached.
const INK = '#1a1016', GY = 620, TAU = Math.PI * 2;
const P2 = s => new Path2D(s);
// Josh's own olive oil, "Grandure": dark square bottle, black cap, cream label with a tan edge. The hand holds it at 0,0; it is 206 tall, 56 wide.
// D: the way he faces (the drawing is mirrored, the label is not). o: open (no cap), skin (draws the fingers around it)
const GRANDURE = (() => {
  const G = 'M46,14 C44,4 36,0 26,0 C10,0 4,8 4,20 L4,80 C4,94 10,100 24,100 L44,100 L44,48 M28,48 L48,48', R = 'M0,0 L42,0 C48,12 36,24 20,28 L48,100', A = 'M6,100 L6,34 C6,12 16,0 30,0 L46,0 M6,52 C20,52 34,44 42,32', N = 'M6,100 L6,0 M42,100 L42,0 M0,100 L12,100 M36,0 L48,0', D = 'M0,0 L28,0 C42,0 46,8 46,22 L46,78 C46,92 42,100 28,100 L0,100', U = 'M0,0 L12,0 M38,0 L50,0 M6,78 C6,94 12,100 25,100 C38,100 44,94 44,78 L44,0', E = 'M0,0 L46,0 L46,10 M6,40 L36,40 M6,80 C6,94 12,100 24,100 L46,100 L46,90';
  const thin = [G, R, A, N, D, U, R, E], fat = ['M4,20 L4,80 M44,48 L44,100', 'M6,0 L6,100 M20,28 L48,100', 'M42,0 L42,100', 'M6,0 L42,100', 'M6,0 L6,100 M46,22 L46,78', 'M6,0 L6,78', 'M6,0 L6,100 M20,28 L48,100', 'M6,0 L6,80'];
  const word = L => P2(L.map((s, i) => s.replace(/([\d.]+),([\d.]+)/g, (m, x, y) => (-18.6 + i * 4.78 + x * .0755).toFixed(2) + ',' + (-32 + y * .13).toFixed(2))).join(' '));
  return { thin: word(thin), fat: word(fat), body: P2('M-10,-148 L10,-148 L11.500,-122 C13,-112 28,-106 28,-92 L28,35 Q28,40 23,40 L-23,40 Q-28,40 -28,35 L-28,-92 C-28,-106 -13,-112 -11.500,-122Z'), side: P2('M-25,-92 C-25,-101 -14,-108 -11,-114 L-15,-88 L-17,38 L-23,38 Q-25.500,38 -25.500,34Z'), lab: P2('M-23.500,-61 A23.500,23.500 0 0 1 23.500,-61 L23.500,8 A23.500,23.500 0 0 1 -23.500,8Z'), lin: P2('M-21,-61 A21,21 0 0 1 21,-61 L21,8 A21,21 0 0 1 -21,8Z'), tree: P2('M-1.500,-35 C-.5,-38 -2.500,-40 -4,-42 L-2.500,-42.500 L-.5,-40.500 L.5,-43 L2,-42.500 C1.500,-40 1.500,-37 3.500,-35 L7,-34.200 L-6,-34.200Z') };
})();
function oilBottle(c, D, o = {}) {
  const T = (s, y, z, col, w = 600, x = 0) => { c.save(); c.translate(x, y); c.scale(z / 40 * 1.12, z / 40); c.font = `${w} 40px Arial,"Helvetica Neue",sans-serif`; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  c.save(); c.scale(D, 1); c.lineJoin = c.lineCap = 'round'; const g = c.createLinearGradient(-28, 0, 28, 0); for (const [k, col] of [[0, '#3b3017'], [.22, '#171107'], [.7, '#1f170a'], [1, '#4a3a17']]) g.addColorStop(k, col);
  c.lineWidth = 9; c.strokeStyle = 'rgba(255,246,214,.55)'; c.stroke(GRANDURE.body); fs(c, GRANDURE.body, g, 4);
  const n = c.createLinearGradient(0, -146, 0, -100); n.addColorStop(0, 'rgba(150,126,42,.95)'); n.addColorStop(1, 'rgba(90,70,20,0)'); c.fillStyle = n; c.fill(P2('M-8,-146 L8,-146 L9.500,-121 C11,-112 22,-106 24,-98 L-24,-98 C-22,-106 -11,-112 -9.500,-121Z'));
  c.fillStyle = 'rgba(255,248,220,.16)'; c.fill(GRANDURE.side); c.strokeStyle = 'rgba(255,252,235,.85)'; c.lineWidth = 1.8; c.stroke(P2('M-6,-140 L-7,-120 M-25,-88 L-25,-40 M25,-80 L25,-60'));
  if (o.open) fs(c, P2('M-12,-152 h24 v7 h-24Z'), '#1b1a1d', 3); else { fs(c, P2('M-14,-166 h28 v19 h-28Z'), '#1b1a1d', 3.5); c.strokeStyle = '#77757c'; c.lineWidth = 1.3; c.stroke(P2('M-9,-162 v9 M-4.500,-162 v9 M0,-162 v9 M4.500,-162 v9 M9,-162 v9 M-12,-150 h24')); }
  c.fillStyle = '#b99a78'; c.fill(GRANDURE.lab); c.fillStyle = '#fbf8f0'; c.fill(GRANDURE.lin);
  c.save(); c.scale(D, 1); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const ink = '#2b2833', gr = '#8d8791';
  T('Extra-Virgin', -64, 5.2, ink); T('Olive Oil', -58, 5.2, ink); c.fillStyle = '#b98d66'; for (const [x, y, r] of [[-5.500, -43, 2.7], [-3, -47, 3.2], [1, -49.500, 3], [4.500, -47, 3], [5.500, -43.500, 2.6], [0, -45, 3.6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.fill(GRANDURE.tree); T('SINCE', -35, 3, ink, 700, -12.5); T('1960', -35, 3, ink, 700, 12.5);
  c.strokeStyle = '#86604a'; c.lineWidth = .8; c.stroke(GRANDURE.thin); c.lineWidth = 1.4; c.stroke(GRANDURE.fat);
  T('FROM EARTH TO TABLE', -13.5, 2.9, ink, 700); T('AUTHENTIC MEDITERRANEAN KITCHEN', -5, 1.62, ink, 800); T('A journey from earth to your table', 2, 2, gr); T('100% organic', 5, 2, gr); T('Production Method:', 11, 2.2, ink, 700); T('Cold-Press, Organic', 14, 2, gr); T('1000ml', 22, 3.2, ink, 700); c.restore();
  if (o.skin) for (const [x, y, w, r] of [[18, -11, 17, -.12], [17, -1, 18, 0], [18, 9, 16, .12], [-35, -3, 17, -.5]]) { c.save(); c.translate(x + w / 2, y + 4.5); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -4.8, w, 9.6, 4.8); c.fillStyle = o.skin; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.restore(); }
  c.restore();
}
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

const LOOK = {
  oubayda: { name: 'Oubayda', line: 'ya biyeee', sup: 'Iron suit', what: 'Red and gold armor snaps on, then a chest beam.', sup2: 'Tablet call', what2: 'Takes a short call on a giant tablet, then throws it at you.', skin: '#e6b594', shade: '#c78d6c', hair: '#15110f', eye: '#5a3a22', hs: 'pomp', bs: 'goatee', brow: 7, w: .95, b: .95, top: 'suit', c1: '#2b2b35', c2: '#a9c8f7', tie: 1, pants: '#24242d', shoe: '#111', sleeve: 'long', tint: '#c9302c' },
  josh: { name: 'Josh', line: 'mn wen bijibo lkaboot', sup: 'Slippery EVOO', what: 'Sprays olive oil. You slip and your controls reverse.', skin: '#d09a74', shade: '#a86f4d', hair: '#2a211e', grey: 1, eye: '#2c1c12', hs: 'recede', bs: 'short', brow: 9, lid: .5, w: 1, b: 1.04, top: 'united', c1: '#d81e2c', c2: '#111', pants: '#f3f0ea', shorts: 1, sock: '#17151a', shoe: '#f4d11f', sleeve: 'short', tint: '#a8b820' },
  raed: { name: 'Raed', line: 'zira3a bidoon jira7a', sup: 'Hot coffee', what: 'Throws boiling cups, then runs on caffeine.', skin: '#dda985', shade: '#b67b58', hair: '#100d0d', eye: '#3a2418', hs: 'peak', bs: 'long', brow: 8, glasses: 1, w: 1, b: 1.14, top: 'atleti', c1: '#d5202f', c2: '#fff', pants: '#23408e', shorts: 1, sock: '#23408e', shoe: '#e9e9ee', sleeve: 'short', tint: '#7a4a25' },
  khaled: { name: 'Khaled', line: 'ah ah ah', sup: 'Shiny laser', what: 'The bald head charges up, blinds you and fires.', sup2: 'Spy mission', what2: 'Disguises himself as you, then leaves a ticking briefcase.', v2: 'spy', skin: '#efc1a2', shade: '#cb8f6f', hair: '#2e1f18', eye: '#4a2f1d', hs: 'bald', bs: 'full', brow: 6, w: .98, b: 1.03, top: 'tee', c1: '#4b6078', c2: '#394b60', pants: '#2d3a55', shoe: '#f1efe8', sleeve: 'short', tint: '#ffb01f' },
  omar: { name: 'Omar', line: 'man la yata2alam la yata3alam', sup: 'The big slap', what: 'His hand grows huge. Then it lands.', sup2: 'Merkava tank', v2: 'camo', what2: 'Puts on his uniform, climbs on a Merkava and fires at you.', skin: '#bd8560', shade: '#925d3e', hair: '#241a17', eye: '#2a1910', hs: 'buzz', bs: 'chin', brow: 8, smile: 1, w: 1, b: 1.12, belly: 14, top: 'tee', vneck: 1, c1: '#77737c', c2: '#5c5862', pants: '#1c1c24', shoe: '#2d7fd6', sleeve: 'short', watch: 1, tint: '#e0793c' },
  anas: { name: 'Anas', line: '', sup: 'Four laces', what: 'Ties his shoes. The laces grow and attack.', sup2: 'Ear play', what2: 'Sneaks behind you, plays with your ear, then lets it snap.', skin: '#e9b797', shade: '#c4886a', hair: '#33251d', eye: '#7f9c94', hs: 'crop', bs: 'stubble', brow: 7, w: .94, ears: 1.2, b: .98, top: 'blazer', c1: '#243553', c2: '#3c62a8', pants: '#1f2a42', shoe: '#fff', laces: 1, sleeve: 'long', tint: '#e8447a' },
  wael: { name: 'Wael', line: '', sup: 'Player two is mine', what: 'Grabs a controller and plays as you. Badly.', sup2: 'High noon', v2: 'cowboy', what2: 'Poncho on, eyes half shut, then two revolvers at once.', skin: '#ecb798', shade: '#c78869', hair: '#3f2b1f', eye: '#35241a', hs: 'thin', bs: 'big', brow: 8, lid: .25, phones: 1, w: 1.03, b: 1.1, top: 'zip', c1: '#d8c9b4', c2: '#b9a68c', pants: '#4a4137', shoe: '#efe7d8', sleeve: 'long', tint: '#7b5cf0' },
  baraa: { name: 'Baraa', line: 'ya tizzeee', sup: 'Orange iPhone', what: 'Dashdasha on. The phone flies out and comes back.', sup2: 'Jump rope', what2: 'Skips so fast the rope whips you, then ties you up.', skin: '#e3ab8c', shade: '#b97a5c', hair: '#2d2320', eye: '#7c8a72', hs: 'buzz', bs: 'handlebar', brow: 9, wrinkle: 1, w: 1, b: 1.06, top: 'funnel', c1: '#1f1f26', c2: '#101015', pants: '#23232c', shoe: 'bear', sleeve: 'long', tint: '#ff7a1a' },
  ribal: { name: 'Ribal', line: "it's not over yet", sup: 'Night slasher', what: 'Black robe, moon mask, big knife. He vanishes and strikes from behind.', skin: '#d8966c', shade: '#a8673f', hair: '#1b1310', eye: '#3d2415', hs: 'cap', bs: 'round', brow: 9.5, lid: .4, w: .98, b: 1.1, top: 'bare', c1: '#d8966c', c2: '#a8673f', pants: '#f08c22', trim: '#4d2b91', shorts: 1, shoe: 'bare', sleeve: 'none', tint: '#8f1d3a' },
  chihab: { name: 'Chihab', line: '', sup: 'Long coat tactics', what: 'Zips up the long coat, draws the plan, and his team runs over you.', skin: '#ecbf9d', shade: '#c48d69', hair: '#30231c', eye: '#3a2618', hs: 'wavy', bs: 'trim', brow: 8.5, smile: 1, w: .97, b: 1.05, top: 'leather', c1: '#2a2930', c2: '#3d3b45', pants: '#3a3940', shoe: '#efece6', sleeve: 'long', tint: '#c8202f' },
  shado: { name: 'Shado', line: 'nfo5o', line2: 'NafNaf', v2: 'rage', sup: 'The big belly', what: 'His belly blows up, then he charges at you like a giant.', sup2: 'The angry charge', what2: 'Turns red and runs straight through you.', skin: '#c98f69', shade: '#9a6443', hair: '#14100f', eye: '#2c1b12', hs: 'crew', bs: 'trim', brow: 9, w: 1.09, b: 1.22, belly: 26, big: 1, top: 'hoodie', c1: '#a8abb4', c2: '#858893', pants: '#2b3350', shoe: '#eceaf0', sleeve: 'long', tint: '#33478a' },
  jihad: { name: 'Jihad', line: '', sup: 'The gap whistle', what: 'Whistles through the gap in his front teeth. The sound wave hits you.', skin: '#cf956a', shade: '#9b6540', hair: '#18110e', eye: '#2f1d13', hs: 'fade', bs: 'trim', brow: 9.5, smile: 1, gap: 1, ears: 1.15, w: .97, b: 1.16, top: 'shirt', c1: '#242128', c2: '#38343e', pants: '#39435e', shoe: '#7a4a2a', sleeve: 'long', tint: '#168a9c' },
  bashar: { name: 'Bashar', line: 'wa ma ramayt iz ramayt', line2: 'ketef ketef shar3iye', sup: 'Wa ma ramayt iz ramayt', what: 'Keffiyeh on, one run-up, then a ball too fast to see.', v1: 'kufiya', sup2: 'Shoulder charge', what2: 'Smashes you with his shoulder. Three times.', skin: '#f0c3a5', shade: '#c98f70', hair: '#9c6f3c', beard: '#7a5230', eye: '#6f9db5', hs: 'quiff', bs: 'round', brow: 7, smile: 1, w: .95, b: 1.02, top: 'suit', c1: '#232a47', c2: '#fbfbff', tieC: '#c0202f', pants: '#1f2540', shoe: '#4a2c1a', sleeve: 'long', tint: '#b3202f' },
  majd: { name: 'Majd', line: '', sup: 'UAV and drones', what: 'His UAV finds you, the drones open fire, then a missile lands.', skin: '#e7b690', shade: '#b98561', hair: '#211814', beard: '#33241c', eye: '#2e1d14', hs: 'curly', bs: 'trim', brow: 9, w: .98, b: 1.16, top: 'polo', c1: '#24459a', c2: '#1a3274', pants: '#33363f', shoe: '#e9e7e2', sleeve: 'short', tint: '#2456b5' },
  hamoudi: { name: 'Hamoudi', line: '', sup: 'Kefraya marathon', what: 'Runs 42 km straight through you, then breaks the finish tape.', skin: '#e0a583', shade: '#b07657', hair: '#241a16', beard: '#3b2a21', eye: '#6b5a33', hs: 'spiky', bs: 'trim', brow: 8, lid: .4, smile: 1, buds: 1, w: 1, b: 1.13, top: 'race', c1: '#f7f6f2', c2: '#1f4a5c', pants: '#47464f', shorts: 1, shoe: '#ff6a2b', sleeve: 'short', watch: 1, tint: '#e2571c' },
  fadel: { name: 'Fadel', line: '', sup: 'Ear play', what: 'Sneaks behind you, plays with your ear, then lets it snap.', skin: '#eeb290', shade: '#c78463', hair: '#7a5836', beard: '#a8733f', eye: '#6d8ca3', hs: 'tidy', bs: 'trim', brow: 7, smile: 1, ears: 1.12, w: 1.01, b: 1.14, top: 'tee', c1: '#4a7dbb', c2: '#356399', pants: '#2c3650', shoe: '#f1efe8', sleeve: 'short', tint: '#2f78bd' },
  adam: { name: 'Adam', line: '', sup: 'Kiss and slap', what: 'Kisses your neck from behind, then slaps your head.', sup2: 'Street dribble', what2: 'Dribbles around you, then shoots.', skin: '#e0a67f', shade: '#b47752', hair: '#191312', eye: '#8aa3a3', hs: 'sweep', bs: 'faded', brow: 6.5, lid: .28, smile: 1, mole: 1, ears: 1.06, w: 1.02, b: 1.15, top: 'puffer', c1: '#f3f1eb', c2: '#d5d1c6', pants: '#2b303d', shoe: '#f4f2ec', sleeve: 'long', watch: 1, tint: '#c9356f' },
  raghid: { name: 'Raghid', line: '', line2: 'NafNaf', v2: 'rage', sup: 'Malak tawouk', what: 'Eats tawouk after tawouk until his belly explodes all over you.', sup2: 'The angry charge', what2: 'Turns red and runs straight through you.', skin: '#e6b294', shade: '#bb8166', hair: '#17110e', eye: '#4b3c27', hs: 'fringe', bs: 'strap', brow: 9, lid: .45, smile: 2, w: 1.12, b: 1.27, belly: 18, top: 'track', c1: '#1b1b25', c2: '#30303d', pants: '#2f3850', shoe: '#e9e6df', sleeve: 'long', tint: '#c62f22' },
  maysar: { name: 'Maysar', line: 'Maysar Nafil bihebak Maysar Nafil 7lwin', line2: 'NafNaf', v2: 'rage', sup: 'The old Lada', what: 'Jumps into his old Lada and runs you over, again and again.', sup2: 'The angry charge', what2: 'Turns red and runs straight through you.', skin: '#dda27a', shade: '#ab7350', hair: '#15110f', eye: '#3a2417', hs: 'neat', bs: 'boxed', brow: 8.6, lid: .32, smile: 3, w: 1.11, b: 1.2, belly: 12, top: 'plain', c1: '#1f2028', c2: '#32343f', pants: '#d8ccb6', shoe: '#f1eee6', sleeve: 'short', cuff: 1, watch: '#c4cad4', tint: '#2c8a57' },
  raafat: { name: 'Raafat', line: '', vs: { oubayda: 'spank and sperm' }, sup: 'Clap clap', what: 'Claps twice, charges, and grabs your head with both hands.', skin: '#e6b18c', shade: '#b98260', hair: '#17110f', beard: '#4a3022', eye: '#4a2c1a', hs: 'brush', bs: 'soft', brow: 6.9, lid: .5, smile: 4, w: 1.01, b: 1.17, ht: 1.045, leg: 1.1, top: 'vesp', c1: '#f4efe2', c2: '#dcd5c3', pants: '#232b45', shoe: '#f1eee6', sleeve: 'short', tint: '#9a3d86' },
  haysam: { name: 'Haysam', line: '', sup: 'Angry squirrel', what: 'A squirrel bites his hand, so he throws it at your face.', sup2: 'Gone', what2: 'He slips away in the dark. It is a draw. Fight and Online only.', skin: '#efcbaa', shade: '#c29673', hair: '#241b16', eye: '#4a2c1a', hs: 'slick', bs: 'shadow', brow: 7, lid: .42, tired: 1, ears: 1.08, earY: 10, w: .98, b: 1.02, top: 'denim', c1: '#335a72', c2: '#213f50', pants: '#1a191f', shoe: '#2a2930', sleeve: 'long', tint: '#2b3560' },
  khal: { name: 'Khal Khal', line: 'khal khal', sup: 'The loud motorcycle', what: 'Starts a motorcycle so loud you cover your ears, then runs you over.', skin: '#e3ae8a', shade: '#b67f5e', hair: '#1b1513', eye: '#76836f', hs: 'shaved', bs: 'dusk', brow: 7.8, lid: .5, w: 1, b: 1.13, top: 'shirt', c1: '#6d9fd6', c2: '#93bdea', pants: '#2b3247', shoe: '#5a3a28', sleeve: 'long', tint: '#9c2343' },
  bilal: { name: 'Bilal', line: '', sup: 'Three pointer', what: 'Steps back, draws the three-point line and shoots. Straight in, then onto your head.', v1: 'hoops', skin: '#ebb99d', shade: '#c08a70', hair: '#17120f', eye: '#75614a', own: 1, hs: 'own', lid: .3, w: 1, earY: 14, b: 1.16, top: 'soft', c1: '#1d1e2d', c2: '#74829a', pants: '#2b3148', shoe: '#e9e7e2', sleeve: 'long', tint: '#e0a106' }
};
// digital camouflage: green, brown and black blocks on light stone. One tile, made once
let CAMO; function camo() {
  if (CAMO) return CAMO; const n = 44, q = 8, o = document.createElement('canvas'), R = seeded(77); o.width = o.height = n * q; const c = o.getContext('2d'); c.fillStyle = '#cdc4b6'; c.fillRect(0, 0, n * q, n * q);
  for (const [col, num, len] of [['#ebe5da', 18, 12], ['#5f463f', 19, 26], ['#3c5344', 24, 30], ['#23282b', 15, 15]]) { c.fillStyle = col; for (let i = 0; i < num; i++) { let x = R() * n | 0, y = R() * n | 0; for (let k = 0; k < len; k++) { c.fillRect(x * q, y * q, q, q); c.fillRect((x + 1) % n * q, y * q, q, q); const r = R(); if (r < .35) x = (x + 1) % n; else if (r < .7) x = (x + n - 1) % n; else if (r < .85) y = (y + 1) % n; else y = (y + n - 1) % n; } } }
  CAMO = c.createPattern(o, 'repeat'); CAMO.setTransform(new DOMMatrix([.4, 0, 0, .4, 0, 0])); return CAMO;
}
const CEDAR = P2('M0,-10 L4,-5 L2.500,-5 L7,0 L4,0 L10,6 L1.500,6 L1.500,10 L-1.500,10 L-1.500,6 L-10,6 L-4,0 L-7,0 L-2.500,-5 L-4,-5Z');
function lebFlag(c, w, h) { c.fillStyle = '#fff'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#d8232a'; c.fillRect(-w / 2, -h / 2, w, h / 4); c.fillRect(-w / 2, h / 4, w, h / 4); c.save(); c.scale(h / 42, h / 42); c.fillStyle = '#1f8a43'; c.fill(CEDAR); c.restore(); }
const KIT = {}, RED = {}, ARMY = {}, WEST = {}, lookOf = (id, v) => v === 'cowboy' ? WEST[id] ||= { ...LOOK[id], phones: 0, lid: .6, squint: 1, brow: 9.5, top: 'poncho', pon: '#6f6537', c1: '#7f93aa', c2: '#586b80', pants: '#51453b', shoe: '#5d3a20', boot: '#5d3a20', spur: 1 } : v === 'hoops' ? KIT[id] ||= { ...LOOK[id], top: 'hoops', c1: '#fed102', c2: '#222979', pants: '#fed102', trim: '#222979', shorts: 1, slong: 1.02, sock: '#fbfbfd', shoe: '#fbfbfd', sleeve: 'none', band: '#222979' } : v === 'rage' ? RED[id] ||= { ...LOOK[id], skin: '#ee4e38', shade: '#a8231a', lid: 0 } : v === 'camo' ? ARMY[id] ||= { ...LOOK[id], top: 'camo', c1: camo(), c2: '#33302b', pants: camo(), sleeve: 'short', slen: .94, shoe: '#17171b', boot: '#17171b' } : LOOK[id]; // Raghid, Maysar and Shado when they lose their temper, Omar in uniform, Wael at high noon
const IDS = Object.keys(LOOK), CAST = IDS; // CAST = everyone who can play cups, leagues and teams
// Chihab's invented team: not selectable, so added after IDS
[{ skin: '#8a5a3c', shade: '#643d27', hair: '#120d0b', hs: 'buzz', bs: 'stubble', num: 8 }, { skin: '#efc6a4', shade: '#c99673', hair: '#b98a45', hs: 'crop', bs: '', num: 23 }, { skin: '#cf9a72', shade: '#a06d49', hair: '#1c1411', hs: 'wavy', bs: 'short', num: 5 }].forEach((q, i) => LOOK['p' + i] = { name: '', eye: '#33221a', brow: 7, w: .95, b: .92, top: 'kit', c1: '#d3202e', c2: '#fff', slv: '#fbf8f2', pants: '#f6f4ef', shorts: 1, sock: '#d3202e', shoe: '#1b1b22', sleeve: 'short', ...q });

const FACE = P2('M-44,-20 C-46,-60 -26,-72 0,-72 C27,-72 48,-60 46,-18 C46,10 43,32 30,49 C20,60 10,64 3,64 C-8,64 -22,58 -32,46 C-42,32 -43,4 -44,-20Z');
const HAIR = {
  buzz: P2('M-46,-8 C-52,-60 -30,-79 2,-79 C34,-79 51,-60 48,-20 C46,-34 43,-42 38,-46 C20,-53 -10,-51 -27,-45 C-33,-36 -32,-20 -36,-6 C-40,0 -45,0 -46,-8Z'),
  pomp: P2('M-45,-36 C-54,-78 -24,-99 10,-97 C42,-95 57,-72 48,-38 C43,-50 37,-55 27,-53 C6,-48 -14,-53 -30,-44 C-36,-41 -41,-38 -45,-36Z'),
  recede: P2('M-46,-6 C-54,-58 -31,-83 4,-83 C38,-82 53,-58 48,-18 C46,-40 41,-54 27,-61 C10,-66 -8,-64 -23,-57 C-33,-44 -34,-24 -38,-6 C-42,0 -46,0 -46,-6Z'),
  peak: P2('M-46,-12 C-51,-50 -37,-70 -22,-79 C-15,-101 0,-112 11,-107 C24,-101 27,-87 35,-76 C47,-65 51,-44 48,-22 C44,-40 39,-50 30,-55 C10,-61 -12,-59 -26,-51 C-34,-40 -36,-24 -38,-10Z'),
  thin: P2('M-46,0 C-53,-28 -49,-54 -36,-64 C-33,-46 -34,-20 -38,-2Z'),
  wavy: P2('M-46,-10 C-56,-60 -38,-91 -4,-93 C10,-99 34,-95 44,-80 C56,-64 53,-42 48,-20 C46,-36 44,-46 39,-51 C31,-61 22,-61 12,-57 C-4,-51 -18,-58 -28,-48 C-35,-38 -34,-20 -38,-6 C-42,0 -45,-2 -46,-10Z'),
  fade: P2('M-45,-30 C-48,-64 -27,-80 2,-80 C33,-80 50,-63 48,-32 C46,-44 41,-51 33,-55 C14,-61 -10,-59 -27,-52 C-36,-47 -41,-41 -45,-30Z'),
  quiff: P2('M-37,-51 C-45,-70 -32,-86 -12,-88 C2,-97 26,-101 40,-90 C50,-81 50,-62 43,-47 C41,-54 36,-58 29,-60 C12,-65 -8,-62 -22,-56 C-28,-53 -33,-51 -37,-51Z'),
  curly: P2('M-46,-10 C-53,-38 -51,-56 -41,-63 C-41,-75 -25,-82 -13,-77 C-4,-87 14,-87 22,-78 C34,-81 46,-72 45,-61 C52,-51 51,-35 48,-20 C46,-36 43,-45 38,-49 C30,-57 20,-52 11,-55 C0,-50 -8,-55 -17,-50 C-24,-52 -29,-47 -31,-41 C-35,-32 -34,-18 -38,-6 C-42,0 -45,-2 -46,-10Z'),
  spiky: P2('M-41,-42 C-47,-64 -34,-79 -14,-82 C-7,-89 2,-83 9,-88 C16,-83 25,-88 31,-81 C44,-75 50,-57 46,-38 C44,-50 40,-57 33,-62 C25,-55 8,-59 -5,-56 C-17,-63 -28,-58 -34,-48 C-37,-45 -39,-43 -41,-42Z'),
  crew: P2('M-46,-10 C-52,-62 -32,-83 3,-83 C36,-83 52,-62 48,-20 C46,-32 44,-40 41,-45 C30,-48 16,-46 4,-45 C-10,-44 -22,-46 -31,-42 C-35,-32 -34,-18 -37,-6 C-41,0 -45,0 -46,-10Z'),
  tidy: P2('M-44,-28 C-48,-62 -31,-83 -2,-86 C10,-91 30,-88 39,-77 C49,-68 51,-50 48,-32 C46,-44 42,-52 35,-57 C25,-64 14,-60 4,-61 C-8,-59 -20,-58 -30,-50 C-37,-44 -41,-37 -44,-28Z'),
  slick: P2('M-44,-13 C-49,-16 -50,-34 -47,-46 C-41,-66 -24,-79 2,-80 C29,-80 45,-66 49,-47 C52,-34 51,-20 47,-14 C45,-16 45,-22 44,-28 C43,-38 41,-45 37,-51 C27,-57 -13,-58 -30,-51 C-36,-43 -38,-33 -39,-24 C-40,-17 -42,-12 -44,-13Z'),
  crop: P2('M-46,-12 C-54,-64 -31,-86 4,-86 C38,-86 53,-64 48,-24 C46,-38 42,-45 38,-47 C28,-52 10,-46 -6,-45 C-18,-43 -26,-45 -31,-38 C-35,-30 -34,-18 -38,-8Z')
};
HAIR.sweep = P2('M-45,-32 C-52,-58 -39,-78 -15,-84 C-3,-93 22,-91 33,-83 C49,-77 56,-54 48,-29 C45,-33 43,-40 36,-46 C24,-51 10,-53 -4,-52 C-13,-53 -19,-51 -21,-45 C-20,-40 -19,-35 -21,-29 C-26,-36 -31,-40 -35,-36 C-38,-31 -43,-26 -45,-32Z');
HAIR.fringe = P2('M-46,-6 C-54,-56 -36,-82 -2,-86 C34,-88 54,-62 48,-14 C46,-26 44,-34 40,-41 L35,-51 L31,-45 L24,-50 C8,-54 -12,-53 -28,-47 C-35,-41 -38,-28 -39,-8 C-42,-1 -45,0 -46,-6Z');
HAIR.neat = P2('M-46,-6 C-54,-48 -44,-73 -14,-81 C8,-86 33,-81 43,-67 C53,-56 52,-34 47,-8 C47,-20 46,-32 42,-41 C36,-51 22,-56 6,-56 C-10,-56 -26,-52 -35,-42 C-40,-32 -41,-20 -42,-6 C-43,-2 -45,-1 -46,-6Z');
HAIR.brush = P2('M-46,-4 C-54,-44 -50,-72 -30,-83 C-18,-92 4,-93 19,-90 C36,-88 50,-74 50,-54 C51,-36 50,-22 47,-8 C46,-22 45,-34 41,-44 C37,-51 31,-54 24,-55 C8,-55 -12,-50 -33,-42 C-38,-32 -39,-18 -41,-4 C-43,0 -45,0 -46,-4Z');
const GOAT = P2('M-20,38 C-22,28 -13,23 -4,22 C1,19 6,22 8,24 C11,20 18,20 23,24 C31,27 33,34 31,42 C33,56 26,70 10,75 C-6,76 -20,66 -23,54 C-23,48 -19,45 -20,38Z');
const UP = ' C42,12 40,18 35,22 C27,17 18,20 7,21 C-5,20 -14,17 -23,23 C-34,20 -39,12 -44,0Z';
const BEARD = {
  short: P2('M-44,0 C-43,34 -36,58 -15,70 C0,76 18,74 30,62 C43,46 47,22 46,0' + UP),
  full: P2('M-44,-4 C-46,36 -38,64 -15,77 C0,83 18,81 31,68 C44,52 48,24 46,-4' + UP),
  round: P2('M-44,-2 C-45,30 -39,53 -19,66 C-3,74 19,73 31,60 C44,46 47,22 46,-2' + UP),
  trim: P2('M-43,6 C-42,30 -36,49 -21,59 C-7,68 14,68 27,56 C40,42 45,24 45,6' + UP),
  big: P2('M-45,-6 C-51,34 -45,66 -20,80 C0,88 22,86 36,71 C50,56 51,24 46,-6' + UP),
  long: P2('M-44,-2 C-47,32 -46,66 -37,90 C-27,107 -8,112 6,112 C24,112 38,104 42,86 C49,58 49,26 46,-2' + UP)
};
BEARD.boxed = P2('M-45,-6 C-47,26 -44,50 -27,67 C-12,82 25,82 37,65 C48,50 49,26 46,-6 C46,14 43,29 36,40 C32,51 26,58 17,61 C10,63 2,63 -5,61 C-17,58 -27,50 -32,40 C-40,28 -45,12 -45,-6Z');
const STASH = P2('M-13,29 C-9,19 1,18 7,22 C13,18 25,19 28,29 C29,36 27,39 24,36 C20,29 12,28 7,28 C0,28 -6,29 -10,36 C-13,39 -14,35 -13,29Z');
const CHIN = P2('M-9,46 C-2,42 16,42 23,46 C27,60 19,77 8,79 C-5,77 -11,62 -9,46Z');
const BAR = P2('M7,19 C-5,11 -21,19 -26,34 C-29,46 -24,56 -17,53 C-13,41 -4,35 7,33 C19,35 27,40 31,51 C37,54 41,45 38,33 C33,18 18,11 7,19Z');

function fs(c, p, fill, lw = 3.5, stroke = INK) { if (fill) { c.fillStyle = fill; c.fill(p); } if (lw) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(p); } }
function strands(c, path, col, n, len, box, seed, dir = 1) {
  const r = seeded(seed); c.save(); c.clip(path); c.strokeStyle = col; c.lineWidth = 1.3; c.beginPath();
  for (let i = 0; i < n; i++) { const x = box[0] + r() * box[2], y = box[1] + r() * box[3]; c.moveTo(x, y); c.quadraticCurveTo(x + (r() - .5) * 8, y + len * .5 * dir, x + (r() - .5) * 10, y + len * dir); }
  c.stroke(); c.restore();
}
function dots(c, path, col, n, [x0, y0, w, h], seed) { // stubble
  const r = seeded(seed); c.save(); c.clip(path); c.strokeStyle = col; c.lineWidth = 1.15; c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h; c.moveTo(x, y); c.lineTo(x + (r() - .5) * 1.4, y + 1.7); } c.stroke(); c.restore();
}
function eye(c, x, y, L, mood, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, 1);
  if (mood === 'hurt') { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-9, -6); c.lineTo(7, 0); c.lineTo(-9, 6); c.stroke(); c.restore(); return; }
  if (mood === 'kiss') { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, -1); c.quadraticCurveTo(0, 8, 10, -1); c.stroke(); c.restore(); return; }
  if (mood === 'win') { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 5, 9, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); c.restore(); return; }
  const e = P2('M-12,1 C-7,-8 6,-9 12,0 C6,7 -6,7 -12,1Z');
  c.fillStyle = '#fff'; c.fill(e); c.save(); c.clip(e);
  c.fillStyle = L.eye; c.beginPath(); c.arc(2, -1, 6, 0, TAU); c.fill();
  c.fillStyle = '#0c0808'; c.beginPath(); c.arc(2.5, -1, 3, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(4.4, -3.2, 1.6, 0, TAU); c.fill();
  if (L.lid) { c.fillStyle = L.shade; c.fillRect(-14, -10, 28, 4 + L.lid * 8); } if (L.squint) { c.fillStyle = L.skin; c.fillRect(-14, 2.600, 28, 9); }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-13, 1); c.bezierCurveTo(-7, -8 + (L.lid || 0) * 6, 6, -9 + (L.lid || 0) * 6, 13, 0); c.stroke();
  if (L.squint) { c.strokeStyle = 'rgba(60,24,22,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-11, 2.500); c.quadraticCurveTo(0, 4, 11, 1.500); c.stroke(); }
  c.strokeStyle = 'rgba(90,40,30,.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, 10); c.quadraticCurveTo(0, 13, 9, 9); c.stroke();
  c.restore();
}
// Bilal has his own outline: a wide round face, eyes far apart, low ears, a drooping moustache
const BIL = {
  face: P2('M-57,-14 C-59,-44 -36,-65 -2,-66 C24,-66 42,-50 49,-28 C53,-10 54.500,14 53,34 C51,55 43,71 29,81 C16,89 -8,90 -24,84 C-42,77 -54,61 -57,42 C-59,24 -57,4 -57,-14Z'),
  hair: P2('M-59.500,4 C-67,-20 -64,-42 -49,-58 C-42,-66 -34,-73 -26,-75 L-21,-78.500 C-9,-80 8,-78 20,-70.500 C34,-62 46,-48 50.500,-28 C50.500,-23 48.500,-22 47,-25 C43,-37 37,-47 28,-54.500 C22,-58 17,-59 12,-59.500 C-1,-62.500 -14,-62 -23,-59 C-35,-55 -45,-46 -50,-35 C-54,-25 -54.500,-10 -55.500,3 C-56,8 -58.500,8 -59.500,4Z'),
  jaw: P2('M-57,42 C-52,53 -42,58 -31,60 C-25,61 -20,63 -14,65.500 C-4,69 8,70 18,68 C26,66 31,62 35,56 C40,53 48,50 53,36 C51,56 43,71 29,81 C16,89 -8,90 -24,84 C-42,77 -54,61 -57,42Z'),
  side: P2('M-58,8 L-49,14 C-46,28 -40,40 -31,49 L-27,61 L-44,66 L-60,46Z M54,6 L48,14 C47,28 45,40 42,48 L38,58 L50,60 L58,40Z'),
  stash: P2('M9,31 C3,27.500 -8,28 -15,32.500 C-23,37.500 -29,45 -29.500,51.500 C-29,57 -23.500,56.500 -21.500,52 C-18,46 -12,42.500 -5,40 C0,38 5,37 9,37.800 C14,36.800 20,37 25,39 C31,41.500 34,46 34.500,51 C34.500,57 35.500,61 38.500,63 C43,60 45,54 44.500,48 C44,41 40,35 33,31.500 C25,27.500 15,27 9,31Z'),
  tuft: P2('M0,56.500 C6,55 14,55 19.500,56.500 C18,60.500 14.500,64 10,65 C5.500,64 1.500,60.500 0,56.500Z')
};
const lerp3 = (a, b, d, u) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * b + u * u * d;
function bilalHead(c, L, mood, v) {
  const h = L.hair, B = BIL; c.translate(0, -5);
  c.fillStyle = L.skin; c.strokeStyle = INK; c.lineWidth = 3.5; const ear = P2('M-56,8 C-61,1 -70,4 -70,15 C-70,26 -67,38 -61,41 C-57,42 -55,38 -55,32Z'); c.fill(ear); c.stroke(ear); c.strokeStyle = L.shade; c.lineWidth = 2.6; c.stroke(P2('M-58,11 C-64,8 -66,13 -65.500,19 C-65,25 -62,26 -61,30'));
  const g = c.createLinearGradient(-56, 0, 53, 0); g.addColorStop(0, L.shade); g.addColorStop(.3, L.skin); g.addColorStop(.86, L.skin); g.addColorStop(1, '#d59c7e'); fs(c, B.face, g);
  c.save(); c.clip(B.face);
  const soft = (x, y, w, z, rgb, al) => { const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${al})`); q.addColorStop(.45, `rgba(${rgb},${al * .7})`); q.addColorStop(1, `rgba(${rgb},0)`); c.save(); c.translate(x, y); c.scale(w, z); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); };
  soft(3, -42, 40, 20, '255,255,255', .34); soft(-28, 17, 25, 18, '222,92,86', .3); soft(41, 16, 17, 17, '222,92,86', .28); soft(-27, 9, 14, 8, '255,255,255', .22); soft(40, 9, 9, 7, '255,255,255', .18); // forehead, cheeks
  soft(-16, -5, 23, 14, '120,58,58', .3); soft(31, -5, 21, 14, '120,58,58', .3); soft(-4, 2, 9, 16, '120,58,58', .2); soft(25, 4, 8, 14, '120,58,58', .16); // deep-set eyes, sides of the nose
  // stubble on the cheeks that turns into a black beard along the jaw
  const q = c.createLinearGradient(0, 8, 0, 60); q.addColorStop(0, h + '00'); q.addColorStop(.45, h + '3a'); q.addColorStop(1, h + 'e6'); c.fillStyle = q; c.fill(B.side); const e = c.createLinearGradient(0, 14, 0, 56); e.addColorStop(0, h + '00'); e.addColorStop(1, h); c.strokeStyle = e; for (const [w, a] of [[34, .16], [22, .24], [12, .4]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(B.face); } c.globalAlpha = .6; dots(c, B.side, h, 900, [-60, 12, 118, 52], 5);
  c.globalAlpha = 1; c.fillStyle = h; c.fill(B.jaw); c.strokeStyle = h; for (const [w, a] of [[11, .2], [6, .4]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(B.jaw); } c.globalAlpha = 1; const R = seeded(77), hairs = (p, n, x0, y0, w, z, len, col, lw) => { c.save(); c.clip(p); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + R() * w, y = y0 + R() * z, k = (x - 8) / 46 + (R() - .5) * .5; c.moveTo(x, y); c.quadraticCurveTo(x + k * len * .3, y + len * .55, x + k * len * .9, y + len); } c.stroke(); c.restore(); };
  hairs(B.jaw, 150, -56, 42, 110, 44, 6, 'rgba(255,225,205,.12)', .9); c.strokeStyle = h; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 90; i++) { const u = i / 89, x = lerp3(-40, 9, 38, u), y = lerp3(58, 86, 56, u) - 2 + R() * 3; c.moveTo(x, y); c.lineTo(x + (R() - .5) * 2.4, y - 2.5 - R() * 3); } c.stroke(); // hairs along the edge
  c.restore();
  const smile = mood === 'norm';
  if (mood !== 'win') { c.save(); c.clip(B.face); soft(-37, 52, 19, 17, '23,18,15', .62); dots(c, P2('M-48,30 L-30,40 L-20,54 L-24,66 L-52,62Z'), h, 260, [-52, 30, 34, 36], 8); c.restore(); } // stubble between the moustache and the jaw
  // nose: broad with a round tip
  c.strokeStyle = L.shade; c.lineWidth = 3; c.stroke(P2('M-4,14 C-8,18 -7,24 -1,25 M4,25.500 C8,28 13,28 17,25.500 M25,14 C29,18 28,24 22,25')); c.globalAlpha = .55; c.lineWidth = 2.4; c.stroke(P2('M20,-3 C19.500,3 21,8 24,12')); c.globalAlpha = 1; soft(10.500, 10, 10, 11, '255,255,255', .55); soft(9, -8, 6, 16, '255,255,255', .22); c.fillStyle = 'rgba(60,20,15,.62)'; c.beginPath(); c.ellipse(1.500, 23.500, 4, 2.200, .2, 0, TAU); c.ellipse(19.500, 23.500, 3.600, 2.200, -.2, 0, TAU); c.fill();
  // eyes
  if (mood !== 'norm' && mood !== 'yell') { eye(c, -17, -6, L, mood, .96); eye(c, 31, -6, L, mood, mood === 'hurt' ? -.92 : .92); }
  else for (const [x, s] of [[-17, 1], [31, .94]]) { // relaxed eyes, narrowed a little by the smile
    c.save(); c.translate(x, -5.500); c.scale(s, 1); const e = P2('M-12.500,1.500 C-8,-5.500 5,-7 12.500,1 C6,5 -6,5.500 -12.500,1.500Z'); c.fillStyle = '#f6efeb'; c.fill(e); c.save(); c.clip(e); c.fillStyle = '#4b3a2c'; c.beginPath(); c.arc(.6, -.8, 5.500, 0, TAU); c.fill(); c.fillStyle = L.eye; c.beginPath(); c.arc(.6, -.6, 4.500, 0, TAU); c.fill(); c.fillStyle = '#0c0808'; c.beginPath(); c.arc(.6, -.8, 2.500, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(2.300, -2.500, 1.300, 0, TAU); c.fill(); c.fillStyle = 'rgba(60,25,25,.28)'; c.fillRect(-14, -8, 28, 5.200); c.restore();
    c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(P2('M-13.500,2.200 C-8,-5.800 5,-7.300 13,1')); c.strokeStyle = 'rgba(110,55,48,.5)'; c.lineWidth = 1.4; c.stroke(P2('M-10,4.500 C-4,6.600 5,6.500 10,3.800')); c.strokeStyle = L.shade; c.lineWidth = 1.8; c.stroke(P2('M-13,-4 C-8,-11 5,-12 12.500,-5')); c.globalAlpha = .6; c.stroke(P2('M-13,9 C-6,13 5,12.500 11,8.500')); c.restore();
  }
  // brows: thick inside, thin at the tail
  const a = mood === 'yell' ? 4 : mood === 'win' ? -2.5 : mood === 'hurt' ? -4 : 0, bl = c.createLinearGradient(-40, 0, -24, 0); bl.addColorStop(0, h + '55'); bl.addColorStop(1, h + 'ee');
  c.fillStyle = bl; c.fill(P2(`M1.500,${-18.5 + a} C2.500,${-22 + a} 0,${-25 + a} -4,${-25.5 + a} C-12,-28 -20,-29.500 -27,-27.500 C-32,-25.500 -36.500,-22 -39.500,-17.500 C-32,-21.500 -24,-22.500 -16,-21.800 C-9,-21 -4,${-20 + a} 1.500,${-18.5 + a}Z`));
  c.fillStyle = h + 'ee'; c.fill(P2(`M19.500,${-16.5 + a} C19,${-21 + a} 21,${-24.5 + a} 25,${-25.5 + a} C31,-28.500 38,-28.500 43.500,-24.500 C47.500,-21 50.500,-16.500 51,-11.500 C46,-17 41,-20 35,-20.500 C30,-20.500 25,${-18.5 + a} 19.500,${-16.5 + a}Z`));
  // mouth, then the moustache over it
  c.save(); if (mood === 'yell' || mood === 'hurt') { c.translate(1, mood === 'yell' ? 9 : 8); const m = P2(mood === 'yell' ? 'M-9,30 C-2,26 18,26 25,30 C27,45 17,54 8,54 C-1,54 -11,45 -9,30Z' : 'M-7,40 C-2,30 18,30 23,40 C18,48 -2,48 -7,40Z'); fs(c, m, '#5b1218', 3); c.clip(m); c.fillStyle = '#fff'; c.fillRect(-10, 26, 38, 10); c.fillStyle = '#e0626a'; c.beginPath(); c.ellipse(8, 53, 11, 7, 0, 0, TAU); c.fill(); }
  else if (mood === 'win') { const m = P2('M-14,42 C-4,46 22,46 32,41 C28,54 19,59 9,59 C-1,59 -11,54 -14,42Z'); fs(c, m, '#fff', 3); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.4; c.beginPath(); for (const i of [-4, 2, 8, 14, 20, 26]) { c.moveTo(i, 43); c.lineTo(i, 56); } c.stroke(); }
  else { c.fillStyle = '#d07b78'; c.fill(P2('M-11,45 C-2,48.500 20,48.500 29,44.500 C25,51.500 17,54.500 9,54.500 C0,54.500 -7,51.500 -11,45Z')); c.fillStyle = '#b95c60'; c.fill(P2('M-14,44 C-7,40 -1,38 4,38.500 C7,38.500 8,40 9.500,40 C11,40 12.500,38.500 15,38.500 C20,38.500 26,40.500 32,43 C25,47 17,48.200 9,48.200 C0,48.200 -8,47.500 -14,44Z')); c.strokeStyle = '#65262b'; c.lineWidth = 2.200; c.stroke(P2('M-16,42.500 C-7,48.500 23,49 34,41.500')); c.strokeStyle = 'rgba(255,228,220,.4)'; c.lineWidth = 2; c.stroke(P2('M3,51 Q9,52 16,51')); }
  c.restore();
  if (smile) { c.strokeStyle = L.shade; c.lineWidth = 2.4; c.globalAlpha = .85; c.stroke(P2('M-10,23 C-17,27 -23,32 -27,39 M30,22 C36,26 41,30 43,35')); c.globalAlpha = 1; }
  c.fillStyle = h; c.fill(B.stash); c.strokeStyle = h; c.globalAlpha = .3; c.lineWidth = 3.500; c.stroke(B.stash); c.globalAlpha = 1; hairs(B.stash, 70, -30, 26, 76, 34, 6, 'rgba(255,225,205,.16)', .9);
  if (mood !== 'yell') { c.globalAlpha = .55; c.fill(B.tuft); c.globalAlpha = .8; hairs(B.tuft, 60, 0, 54, 20, 8, 5, h, 1.2); c.globalAlpha = 1; }
  // short hair combed over from the side
  fs(c, B.hair, h, 3); c.save(); c.clip(B.hair); for (const [n, w, col, o] of [[6, 3, 'rgba(92,92,112,.3)', 0], [15, 1.100, 'rgba(205,205,224,.24)', .4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const k = (i + o) / n; c.moveTo(-62 + k * 62, -8 - k * 50 - Math.sin(k * 3.1) * 12); c.bezierCurveTo(-60 + k * 52, -44 - k * 24, -34 + k * 50, -72 - k * 4, -4 + k * 52, -76 + k * 22); } c.stroke(); } c.restore();
  if (L.band) { fs(c, P2('M-60,-33 C-32,-47 28,-49 47,-35 L51,-21 C28,-35 -30,-33 -60,-17Z'), L.band, 3); c.strokeStyle = '#fed102'; c.lineWidth = 3; c.stroke(P2('M-59,-25 C-30,-40 28,-42 49,-28')); }
}
function drawHead(c, id, mood = 'norm', v = '') {
  const L = lookOf(id, v); c.save(); c.lineJoin = c.lineCap = 'round'; c.scale(L.w, 1);
  if (v === 'armor' || v === 'slasher') { (v === 'armor' ? drawHelmet : drawMoonMask)(c); c.restore(); return; }
  if (L.own) { bilalHead(c, L, mood, v); c.restore(); return; }
  const eS = L.ears || 1, eY = L.earY || 0, kuf = v === 'kufiya';

  if (kuf) weave(c, P2('M-50,-20 C-68,20 -78,70 -72,116 C-34,128 42,128 70,110 C70,70 62,20 50,-20Z'), 1);
  else if (v !== 'ghutra') {
    // far ear, then near ear
    c.fillStyle = L.shade; c.strokeStyle = INK; c.lineWidth = 3.5;
    c.beginPath(); c.ellipse(47, eY, 6 * eS, 14 * eS, .15, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = L.skin; c.beginPath(); c.ellipse(-47, eY, 10 * eS, 17 * eS, -.15, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = L.shade; c.lineWidth = 3; c.beginPath(); c.arc(-47, eY, 7, 1.6, 5); c.stroke();
  } else {
    fs(c, P2('M-50,-20 C-66,20 -72,70 -66,118 C-30,126 40,126 66,112 C66,70 60,20 50,-20Z'), '#e9e6de');
  }
  if (L.bs === 'faded') fs(c, P2('M-37,34 C-36,50 -31,63 -17,71 C-2,79 18,77 29,66 C37,57 40,46 40,34Z'), L.hair, 3.5); // the part of the beard below the jaw
  if (L.bs === 'strap') fs(c, P2('M-30,46 C-27,56 -20,64 -8,68 C10,72 24,67 32,56 L33,46Z'), L.hair, 3.5); // beard under the jaw
  if (L.bs === 'boxed') fs(c, BEARD.boxed, L.hair, 6.5);
  // face with one light direction (upper right) and a clipped shadow plane
  const g = c.createLinearGradient(-44, 0, 46, 0); g.addColorStop(0, L.shade); g.addColorStop(.38, L.skin); g.addColorStop(1, L.skin);
  fs(c, FACE, g);
  c.save(); c.clip(FACE);
  c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(14, -48, 24, 10, -.1, 0, TAU); c.fill();
  c.fillStyle = L.tired ? 'rgba(214,90,70,.11)' : 'rgba(214,80,70,.17)'; c.beginPath(); c.ellipse(-20, 14, 13, 9, 0, 0, TAU); c.ellipse(35, 13, 9, 9, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(70,25,20,.13)'; c.beginPath(); c.ellipse(-13, -5, 17, 11, 0, 0, TAU); c.ellipse(26, -5, 14, 11, 0, 0, TAU); c.fill();
  if (L.tired) { c.fillStyle = 'rgba(110,60,55,.13)'; c.beginPath(); c.ellipse(-13, 2, 15, 8, .1, 0, TAU); c.ellipse(27, 2, 13, 8, -.1, 0, TAU); c.fill(); }
  c.restore();
  if (L.wrinkle || L.hs === 'recede') { c.strokeStyle = L.shade; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < (L.wrinkle ? 3 : 1); i++) { c.moveTo(-18, -36 + i * 7); c.quadraticCurveTo(8, -41 + i * 7, 33, -35 + i * 7); } c.stroke(); }
  // beard
  const bs = L.bs, B = BEARD[bs];
  if (bs === 'faded') { // skin at the ears, solid black at the chin
    const q = c.createLinearGradient(0, -8, 0, 40); q.addColorStop(0, L.hair + '00'); q.addColorStop(1, L.hair + '55'); c.save(); c.clip(FACE); c.fillStyle = q; c.fill(BEARD.full);
    const v = c.createLinearGradient(0, -6, 0, 34); v.addColorStop(0, L.hair + '00'); v.addColorStop(1, L.hair); c.strokeStyle = v; const jaw = P2('M-46,-8 C-45,28 -39,48 -20,60 C-6,68 16,68 29,54 C43,36 48,14 47,-8'); for (const [w, a] of [[34, .3], [26, .4], [18, .55], [10, .8]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(jaw); } c.restore();
    c.fillStyle = L.hair; c.fill(GOAT); strands(c, GOAT, 'rgba(255,225,200,.17)', 46, 9, [-24, 22, 58, 52], 77);
  } else if (bs === 'strap') { // clean cheeks and chin, beard only along the jaw, thin moustache, a spot under the lip
    c.save(); c.clip(FACE); const v = c.createLinearGradient(0, -4, 0, 34); v.addColorStop(0, L.hair + '00'); v.addColorStop(1, L.hair); c.strokeStyle = v; const jaw = P2('M-46,-8 C-45,28 -39,48 -20,60 C-6,68 16,68 29,54 C43,36 48,14 47,-8'); for (const [w, a] of [[42, .14], [32, .22], [24, .34], [17, .5], [10, .9]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(jaw); }
    c.globalAlpha = .5; c.strokeStyle = L.hair; c.lineWidth = 4.5; c.stroke(P2('M-13,33 C-10,25 -3,23 4,23.5 M11,23.500 C18,23 25,24 29,31')); c.globalAlpha = .22; c.lineWidth = 9; c.stroke(P2('M-13,31 C-6,22 20,22 28,30')); c.globalAlpha = .85; c.fillStyle = L.hair; c.beginPath(); c.ellipse(8, 51, 6, 3.6, 0, 0, TAU); c.fill(); c.restore();
  } else if (bs === 'boxed') { // light on the cheeks, thick along the jaw, moustache parted in the middle, a tuft under the lip
    c.save(); c.clip(FACE); const v = c.createLinearGradient(0, -8, 0, 30); v.addColorStop(0, L.hair + '00'); v.addColorStop(1, L.hair); c.strokeStyle = v; const jaw = P2('M-46,-8 C-45,28 -39,48 -20,60 C-6,68 16,68 29,54 C43,36 48,14 47,-8'); for (const [w, a] of [[40, .12], [30, .2], [22, .3]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(jaw); } c.restore();
    const q = c.createLinearGradient(0, -6, 0, 38); q.addColorStop(0, L.hair + '88'); q.addColorStop(1, L.hair); c.fillStyle = q; c.fill(B); strands(c, B, 'rgba(255,225,200,.13)', 60, 9, [-46, 24, 94, 56], 77);
    c.fillStyle = c.strokeStyle = L.hair; c.fill(P2('M6,24 C-2,21 -11,24 -18,30 C-22,35 -20,40 -16,38 C-10,33 -1,30 6,30Z M12,24 C19,21 27,24 33,30 C37,35 35,40 31,38 C26,33 18,30 12,30Z M2,52 C7,51 12,51 17,52 C16,56 13,59 9.500,60 C6,59 3,56 2,52Z')); c.lineWidth = 4; c.globalAlpha = .75; c.stroke(P2('M33,36 Q35,43 32,50')); c.globalAlpha = .4; c.stroke(P2('M-19,37 Q-22,43 -20,50')); c.globalAlpha = 1;
  } else if (bs === 'soft') { // two weeks of beard: faint on the cheeks, denser along the jaw, thin moustache parted in the middle
    const q = c.createLinearGradient(0, -4, 0, 44), h = L.beard; q.addColorStop(0, h + '00'); q.addColorStop(1, h + '78'); c.save(); c.clip(FACE); c.fillStyle = q; c.fill(BEARD.full); const v = c.createLinearGradient(0, 4, 0, 46); v.addColorStop(0, h + '00'); v.addColorStop(1, h); c.strokeStyle = v; const jaw = P2('M-46,-8 C-45,28 -39,48 -20,60 C-6,68 16,68 29,54 C43,36 48,14 47,-8'); for (const [w, a] of [[42, .16], [31, .22], [21, .3], [11, .4]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(jaw); } c.globalAlpha = .5; c.clip(BEARD.full); c.strokeStyle = L.hair; c.lineWidth = 1.1; c.beginPath(); const r = seeded(5); for (let i = 0; i < 330; i++) { const x = -46 + r() * 94, y = 16 + r() * 52, k = (r() - .5) * 1.6; c.moveTo(x, y); c.lineTo(x + k, y + 1.9); } c.stroke(); c.restore();
    c.fillStyle = c.strokeStyle = L.hair; c.globalAlpha = .86; c.fill(P2('M6,24.500 C-2,22 -11,25 -17,32 C-19,36 -17,38 -14,36 C-8,31 -1,29 6,29Z M12,24.500 C19,22 27,24 32,30 C35,34 33,37 30,35 C25,31 18,29 12,29Z')); c.globalAlpha = .3; c.lineWidth = 4.5; c.stroke(P2('M30.500,36 Q33,42 29,49 M-17,37 Q-21,45 -18,53')); c.globalAlpha = .5; c.beginPath(); c.ellipse(9, 50, 8, 3.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  } else if (bs === 'dusk') { // a short dense beard: soft on the cheeks, dark along the jaw, chin and lip
    const h = L.hair, q = c.createLinearGradient(0, 2, 0, 56); q.addColorStop(0, h + '00'); q.addColorStop(.45, h + '3c'); q.addColorStop(1, h + '96'); c.save(); c.clip(FACE); c.fillStyle = q; c.fill(BEARD.full); const v = c.createLinearGradient(0, -4, 0, 40); v.addColorStop(0, h + '00'); v.addColorStop(1, h); c.strokeStyle = v; const jaw = P2('M-46,-8 C-45,28 -39,48 -20,60 C-6,68 16,68 29,54 C43,36 48,14 47,-8'); for (const [w, a] of [[42, .14], [32, .22], [23, .32], [13, .46]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(jaw); } c.globalAlpha = .6; dots(c, BEARD.full, h, 620, [-46, 8, 94, 64], 5); c.restore();
    c.save(); c.clip(FACE); c.fillStyle = c.strokeStyle = h; c.globalAlpha = .62; c.fill(P2('M6,24 C-3,21 -12,24 -19,31 C-22,37 -19,40 -16,37 C-9,31 -1,29 6,29Z M12,24 C20,21 28,24 34,30 C37,35 34,39 31,36 C26,31 19,29 12,29Z')); c.globalAlpha = .42; c.lineWidth = 6; c.stroke(P2('M32,35 Q35,43 30,51 M-19,36 Q-23,45 -19,54')); c.globalAlpha = .5; c.beginPath(); c.ellipse(9, 52, 10, 4.5, 0, 0, TAU); c.fill(); c.restore();
  } else if (B) {
    fs(c, B, L.beard || L.hair, 3);
    strands(c, B, 'rgba(255,225,200,.17)', 90, 13, [-46, 10, 94, 96], 77);
    strands(c, B, 'rgba(0,0,0,.4)', 60, 13, [-46, 10, 94, 96], 31);
    if (L.grey) strands(c, B, 'rgba(235,230,225,.6)', 34, 12, [-12, 40, 40, 30], 9);
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, 38); c.quadraticCurveTo(-4, 25, 7, 26); c.quadraticCurveTo(20, 25, 27, 38); c.stroke();
  } else if (bs) {
    c.save(); c.clip(FACE); c.globalAlpha = bs === 'goatee' ? .08 : bs === 'shadow' ? .08 : bs === 'chin' ? .33 : bs === 'handlebar' ? .5 : .36; c.fillStyle = L.hair; c.fill(BEARD.full); c.restore();
    c.save(); c.clip(FACE); if (bs !== 'goatee' && bs !== 'shadow') strands(c, BEARD.full, L.hair, bs === 'handlebar' ? 330 : 300, 2.2, [-46, 0, 94, 70], 5); c.restore();
    if (bs === 'shadow') { c.save(); c.clip(FACE); c.fillStyle = L.hair; for (const [x, y, w, h] of [[8, 28, 22, 8], [8, 58, 17, 9], [-28, 42, 14, 20]]) { const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(60,45,45,.24)'); q.addColorStop(1, 'rgba(50,32,26,0)'); c.save(); c.translate(x, y); c.scale(w, h); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); } c.restore(); }
    if (bs === 'goatee' || bs === 'chin') { c.save(); if (bs === 'chin') { c.clip(FACE); c.globalAlpha = .72; } c.fillStyle = L.hair; c.fill(STASH); c.fill(CHIN); c.restore(); if (bs === 'goatee') strands(c, CHIN, 'rgba(255,230,210,.2)', 30, 10, [-10, 44, 34, 30], 3); }
    if (bs === 'stubble') { c.globalAlpha = .3; c.fillStyle = L.hair; c.fill(STASH); c.globalAlpha = 1; }
    if (bs === 'handlebar') { c.fillStyle = L.hair; c.beginPath(); c.ellipse(8, 55, 10, 13, 0, 0, TAU); c.fill(); }
  }
  // mouth
  const lip = '#c0605a';
  if (mood === 'kiss') { fs(c, P2('M12,30 C19,26 28,31 24,37 C29,42 20,49 12,45 C6,42 6,33 12,30Z'), '#d2655f', 2.8); c.strokeStyle = '#6d2a2a'; c.lineWidth = 2.2; c.stroke(P2('M12,38 Q17,36 23,37.500')); }
  else if (mood === 'hurt' || mood === 'yell') { const m = P2(mood === 'yell' ? 'M-8,31 C-2,26 18,26 24,31 C26,46 16,54 8,54 C-1,54 -10,46 -8,31Z' : 'M-7,40 C-2,30 18,30 23,40 C18,48 -2,48 -7,40Z'); fs(c, m, '#5b1218', 3); c.save(); c.clip(m); c.fillStyle = '#fff'; c.fillRect(-10, 26, 36, 9); if (L.gap) { c.fillStyle = '#5b1218'; c.fillRect(6.6, 26, 3.8, 10); } c.fillStyle = '#e0626a'; c.beginPath(); c.ellipse(8, 53, 11, 7, 0, 0, TAU); c.fill(); c.restore(); }
  else if (L.smile === 3) { // wide easy smile: upper teeth and a full lower lip
    c.fillStyle = '#c9705f'; c.fill(P2('M-12,33 C-2,37 20,37 29,32 C27,44 18,51 8.500,51 C-1,51 -9,44 -12,33Z')); const m = P2('M-14,31 C-4,35 20,35 31,30 C28,40 18,45 8.500,45 C-1,45 -11,40 -14,31Z'); fs(c, m, '#5b1a1c', 2.6); c.save(); c.clip(m); c.fillStyle = '#fbf6ec'; c.beginPath(); c.roundRect(-11, 30, 40, 11.5, 4); c.fill(); c.strokeStyle = 'rgba(60,20,20,.24)'; c.lineWidth = 1.3; c.beginPath(); for (const i of [-4, 2, 8, 14, 20]) { c.moveTo(i, 32); c.lineTo(i, 41); } c.stroke(); c.restore();
    c.strokeStyle = L.shade; c.lineWidth = 2.6; c.stroke(P2('M-13,14 Q-23,20 -26,30 M30,13 Q38,19 40,28')); c.lineWidth = 2; c.stroke(P2('M-25,5 Q-13,11 -2,5 M17,5 Q28,11 38,4')); }
  else if (L.smile === 2 && mood === 'norm') { const m = P2('M-12,33 C-3,31 3,32 8,33 C13,31 20,30 28,30 C24,39 17,43 8,43 C-1,43 -8,39 -12,33Z'); fs(c, m, '#8c3a37', 2.8); c.save(); c.clip(m); c.fillStyle = '#fbf6ec'; c.beginPath(); c.roundRect(-9, 32, 34, 7, 3); c.fill(); c.strokeStyle = 'rgba(60,20,20,.25)'; c.lineWidth = 1.3; c.beginPath(); for (const i of [-3, 3, 9, 15, 21]) { c.moveTo(i, 32); c.lineTo(i, 39); } c.stroke(); c.restore(); c.strokeStyle = L.shade; c.lineWidth = 2.6; c.stroke(P2('M-20,22 Q-25,30 -20,37 M35,20 Q39,28 35,35')); c.strokeStyle = 'rgba(190,90,80,.7)'; c.lineWidth = 3; c.stroke(P2('M-1,46 Q8,48 17,45.500')); }
  else if (L.smile === 4 && mood === 'norm') { // closed mouth, one corner up
    c.fillStyle = '#cf7a6e'; c.fill(P2('M-9,38 C-3,33 4,32 8.500,34 C13,31.500 20,31 27,33 C23,42 15,45.500 8,45.500 C0,45.500 -6,43 -9,38Z')); c.strokeStyle = '#6d2a2a'; c.lineWidth = 2.6; c.stroke(P2('M-11,38 C-3,40 14,39.500 25,34.500 Q29,33 31,30')); c.strokeStyle = 'rgba(255,225,215,.45)'; c.lineWidth = 2; c.stroke(P2('M3,42.500 Q9,43.500 15,41.500')); c.strokeStyle = L.shade; c.lineWidth = 2.4; c.stroke(P2('M33,22 Q38,28 36,35 M-19,25 Q-22,31 -19,36')); }
  else if (L.smile || mood === 'win') { const m = P2('M-11,30 C-2,35 18,35 28,29 C25,43 16,48 8,48 C-1,48 -9,42 -11,30Z'); fs(c, m, '#fff', 3); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.4; c.beginPath(); for (const i of L.gap ? [-5, 0, 17, 22] : [-4, 2, 8, 14, 20]) { c.moveTo(i, 32); c.lineTo(i, 45); } c.stroke(); if (L.gap) { c.fillStyle = '#4a1016'; c.fill(P2('M6.6,33 L10.4,33 L9.8,48 L7.2,48Z')); } }
  else if (L.tired) { c.fillStyle = '#b5715c'; c.fill(P2('M-7,39 C-1,34 4,34 8,36 C12,34 17,34 23,38 C18,46 -1,47 -7,39Z')); c.strokeStyle = '#5f2c26'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-10, 39.5); c.quadraticCurveTo(-2, 38, 8, 39.5); c.quadraticCurveTo(18, 38, 26, 38.5); c.stroke(); } // straight face
  else { c.fillStyle = lip; c.fill(P2('M-8,36 C-1,31 4,32 8,34 C12,32 18,31 25,35 C18,43 0,44 -8,36Z')); c.strokeStyle = '#6d2a2a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-9, 36); c.quadraticCurveTo(8, 39, 27, 34); c.stroke(); }
  if (bs === 'handlebar') { fs(c, BAR, L.hair, 2.5); strands(c, BAR, 'rgba(255,225,200,.25)', 44, 12, [-26, 10, 66, 34], 8); }
  // nose
  c.strokeStyle = L.shade; c.lineWidth = 3.4; c.beginPath(); c.moveTo(9, -10); c.quadraticCurveTo(15, 4, 20, 12); c.quadraticCurveTo(20, 20, 9, 19); c.quadraticCurveTo(1, 19, -2, 15); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(13, 8, 4, 5, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(60,20,15,.5)'; c.beginPath(); c.ellipse(4, 18, 3, 1.8, 0, 0, TAU); c.ellipse(15, 18, 2.6, 1.8, 0, 0, TAU); c.fill();
  eye(c, -13, -6, L, mood); eye(c, 27, -6, L, mood, mood === 'hurt' ? -.9 : .9);
  // brows
  const a = mood === 'yell' || L.squint && mood === 'norm' ? 7 : mood === 'win' ? -4 : mood === 'hurt' ? -6 : 2;
  if (L.tired) { c.fillStyle = c.strokeStyle = L.hair; c.lineWidth = 2; const p = P2(`M-31,-14 C-24,-23 -14,-25 -1,${-22 + a} L0,${-15 + a} C-12,-18 -22,-18 -31,-14Z M15,${-22 + a} C26,-25 35,-23 42,-14 C34,-18 25,-18 15,${-15 + a}Z`); c.fill(p); c.stroke(p); } // low and straight
  else { c.strokeStyle = L.hair; c.lineWidth = L.brow; c.beginPath(); c.moveTo(-28, -20); c.quadraticCurveTo(-16, -28, 0, -22 + a); c.moveTo(16, -22 + a); c.quadraticCurveTo(29, -28, 39, -20); c.stroke(); }
  if (L.mole) { c.fillStyle = '#54301f'; c.beginPath(); c.arc(-18, 14, 2.3, 0, TAU); c.fill(); }
  if (v === 'rage') { c.strokeStyle = '#7d120d'; c.lineWidth = 3.4; c.stroke(P2('M24,-40 l6,5 l-5,6 M34,-42 l-3,8 l8,3 M4,-22 l3,7 M12,-22 l-3,7')); }
  // hair
  const H = HAIR[L.hs], hat = v === 'spy' || v === 'hat', cow = v === 'cowboy'; if (hat || cow) { c.save(); c.beginPath(); c.rect(-90, -48, 180, 190); c.clip(); }
  if (L.hs === 'bald') { c.save(); c.clip(FACE); c.fillStyle = 'rgba(60,35,25,.2)'; c.fill(HAIR.thin); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(16, -57, 15, 6, .12, 0, TAU); c.fill(); c.beginPath(); c.arc(35, -48, 3, 0, TAU); c.fill(); c.restore(); }
  else if (H && !kuf) {
    if (L.hs === 'pomp' || L.hs === 'quiff' || L.hs === 'spiky' || L.hs === 'tidy') { c.save(); c.globalAlpha = L.hs === 'pomp' ? .82 : .78; c.fillStyle = L.hair; c.fill(HAIR.buzz); c.restore(); }
    if (L.hs === 'sweep') { const q = c.createLinearGradient(0, -56, 0, -8); q.addColorStop(0, L.hair); q.addColorStop(.45, L.hair + 'a8'); q.addColorStop(1, L.hair + '00'); c.fillStyle = q; c.fill(HAIR.buzz); } // clipped sides
    if (L.hs === 'fade') { c.save(); c.globalAlpha = .34; c.fillStyle = L.hair; c.fill(HAIR.buzz); c.restore(); }
    if (L.hs === 'buzz' || L.hs === 'fade') { c.save(); c.globalAlpha = .86; c.fillStyle = L.hair; c.fill(H); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(P2('M-46,-10 C-52,-60 -30,-79 2,-79 C34,-79 51,-60 48,-22')); strands(c, H, 'rgba(255,230,210,.22)', 150, 5, [-50, -80, 100, 70], 12); }
    else { fs(c, H, L.hair, 3); if (L.hs === 'neat') strands(c, H, 'rgba(255,235,220,.12)', 46, 11, [-50, -70, 104, 60], 21, -1); else if (L.hs !== 'slick' && L.hs !== 'sweep' && L.hs !== 'fringe' && L.hs !== 'brush') strands(c, H, 'rgba(255,235,220,.2)', 60, 16, [-50, -108, 104, 80], 21, -1); }
    if (L.grey) strands(c, H, 'rgba(225,222,220,.6)', 46, 12, [-50, -80, 100, 76], 40, -1);
    if (L.hs === 'curly') { c.save(); c.clip(H); c.strokeStyle = 'rgba(255,220,190,.13)'; c.lineWidth = 2.2; const r = seeded(17); c.beginPath(); for (let i = 0; i < 34; i++) { const x = -46 + r() * 94, y = -84 + r() * 42, q = 3 + r() * 4, s = r() * 6; c.moveTo(x + Math.cos(s) * q, y + Math.sin(s) * q); c.arc(x, y, q, s, s + 3.9); } c.stroke(); c.restore(); }
    if (L.hs === 'brush') { c.save(); c.clip(H); for (const [n, w, col] of [[4, 7, 'rgba(120,104,98,.17)'], [9, 1.4, 'rgba(235,218,205,.17)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const x = -34 + i * 70 / n, k = i % 3; c.moveTo(x, -48 - i * 9 / n); c.bezierCurveTo(x - 5, -62 - k, x + 4, -76 - k * 2, x + 25, -83 + k * 3); } c.stroke(); } c.restore(); }
    if (L.hs === 'quiff') { c.strokeStyle = 'rgba(255,235,190,.4)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(-22 + i * 11, -58 - (i % 2) * 3); c.quadraticCurveTo(-26 + i * 12, -76, -8 + i * 9, -88 - i); } c.stroke(); }
    if (L.hs === 'tidy') { c.strokeStyle = 'rgba(255,232,190,.3)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(-28 + i * 11, -60 - (i % 2) * 3); c.quadraticCurveTo(-28 + i * 11, -72, -20 + i * 9.5, -80 - (i % 3) * 2); } c.stroke(); }
    if (L.hs === 'slick') { c.save(); c.clip(H); c.strokeStyle = 'rgba(225,215,195,.24)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 8; i++) { c.moveTo(-26 + i * 8, -56); c.quadraticCurveTo(-29 + i * 8, -65, -21 + i * 7.5, -75); } c.stroke(); c.restore(); }
    if (L.hs === 'sweep') { // wet waves combed up and over
      c.save(); c.clip(H); for (const [n, w, col] of [[5, 5, 'rgba(96,88,92,.34)'], [9, 1.3, 'rgba(214,214,222,.34)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const x = -26 + i * 66 / n, k = i % 3; c.moveTo(x, -53); c.bezierCurveTo(x - 6, -66 - k, x + 3, -78 - k * 2, x + 24, -79 + k * 3); } c.stroke(); }
      c.strokeStyle = 'rgba(214,214,222,.26)'; c.lineWidth = 1.4; c.stroke(P2('M32,-76 Q47,-64 45,-40 M-24,-54 Q-26,-43 -22,-34 M-33,-62 Q-40,-50 -37,-39 M-38,-58 Q-45,-47 -42,-36')); c.restore();
    }
    if (L.hs === 'fringe') { c.save(); c.clip(H); c.strokeStyle = 'rgba(190,190,205,.2)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(-36 + i * 8, -78 + Math.abs(i - 4) * 2.4); c.quadraticCurveTo(-22 + i * 8, -68, -20 + i * 7.4, -50); } c.stroke(); c.restore(); }
    if (L.hs === 'peak') { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.beginPath(); for (let i = -3; i < 4; i++) { c.moveTo(i * 9 + 2, -58); c.quadraticCurveTo(i * 7 + 4, -78, 8 + i * 3, -101); } c.stroke(); }
    if (L.hs === 'thin') { c.strokeStyle = L.hair; c.lineWidth = 1.8; const r = seeded(4); c.beginPath(); for (let i = 0; i < 26; i++) { const x = -34 + i * 2.7; c.moveTo(x, -62 - Math.sqrt(Math.max(0, 1 - (x / 46) ** 2)) * 6); c.quadraticCurveTo(x + 5 - r() * 10, -84 - r() * 6, x + 8 - r() * 12, -80 - r() * 14); } c.stroke(); }
  }
  if (L.hs === 'shaved' && !kuf) { // clipped to the skin: only a shadow of hair, a clean hairline and a bit of shine
    c.save(); c.clip(FACE); const q = c.createLinearGradient(0, -74, 0, -4); q.addColorStop(0, L.hair + '7a'); q.addColorStop(.5, L.hair + '6e'); q.addColorStop(1, L.hair + '1c'); const H0 = P2('M-50,-4 C-56,-60 -30,-84 2,-84 C34,-84 56,-60 50,-8 L42,-10 C44,-26 42,-38 37,-45 C30,-53 18,-55 6,-54 C-8,-55 -20,-52 -29,-45 C-35,-36 -34,-20 -38,-4Z');
    c.fillStyle = q; c.fill(H0); c.globalAlpha = .55; dots(c, H0, L.hair, 760, [-50, -76, 100, 74], 23); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(16, -61, 17, 5.5, .14, 0, TAU); c.fill(); c.restore();
  }
  if (L.hs === 'cap') {
    // cropped hair at the temples, then a green cap with the brim tipped up so you see its underside
    c.fillStyle = L.hair; c.fill(P2('M-46,-2 C-50,-28 -47,-50 -38,-60 L-27,-54 C-34,-40 -34,-20 -38,-2Z M47,-8 C50,-28 48,-44 42,-54 L36,-50 C41,-38 42,-24 43,-8Z M-36,-46 C-20,-64 28,-66 44,-44 L42,-38 C26,-55 -14,-54 -32,-40Z'));
    fs(c, P2('M-49,-18 C-62,-54 -46,-90 4,-97 C48,-101 68,-62 53,-22 C48,-46 32,-59 8,-60 C-20,-60 -40,-46 -49,-18Z'), '#3f8156', 4);
    const u = c.createLinearGradient(-42, 0, 54, 0); u.addColorStop(0, '#0f1b16'); u.addColorStop(.42, '#16281e'); u.addColorStop(.56, '#2c5f3e'); u.addColorStop(1, '#37744b');
    fs(c, P2('M-43,-40 C-45,-70 -22,-86 7,-89 C42,-91 58,-62 49,-37 C40,-54 26,-60 8,-61 C-16,-61 -33,-53 -43,-40Z'), u, 2.5);
    c.strokeStyle = 'rgba(205,240,205,.5)'; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.stroke(P2('M-50,-38 C-54,-68 -32,-88 6,-93 C46,-96 62,-64 54,-36')); c.setLineDash([]);
  }
  if (L.glasses) {
    for (const [x, w] of [[-13, 36], [28, 31]]) { c.beginPath(); c.roundRect(x - w / 2, -21, w, 31, 7); const q = c.createLinearGradient(x - 15, -20, x + 15, 10); q.addColorStop(0, 'rgba(120,90,230,.5)'); q.addColorStop(1, 'rgba(190,140,190,.14)'); c.fillStyle = q; c.fill(); c.strokeStyle = '#5d5148'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = '#f0e6d2'; c.lineWidth = 3; c.stroke(); }
    c.strokeStyle = '#d6b36a'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(5, -9); c.quadraticCurveTo(8, -13, 12, -9); c.moveTo(-31, -10); c.lineTo(-46, -8); c.stroke();
  }
  if (L.buds) { c.strokeStyle = '#17171c'; c.lineWidth = 5; c.stroke(P2('M-41,-17 C-52,-23 -61,-8 -55,8')); fs(c, P2('M-49,-4 C-42,-9 -35,-3 -36,6 C-37,14 -46,15 -49,9Z'), '#23232b', 2.5); c.fillStyle = '#7f8aa0'; c.beginPath(); c.arc(-42, 2, 2.2, 0, TAU); c.fill(); fs(c, P2('M45,-6 h7 v14 h-7Z'), '#23232b', 2.5); }
  if (L.phones && v !== 'ghutra') {
    for (const [w, col] of [[15, INK], [9, '#efe6d6']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-50, -8); c.bezierCurveTo(-58, -96, 56, -100, 50, -14); c.stroke(); }
    c.lineWidth = 3.5; c.strokeStyle = INK; c.fillStyle = '#d6cab6'; c.beginPath(); c.roundRect(44, -22, 13, 44, 6); c.fill(); c.stroke();
    c.fillStyle = '#f5eee1'; c.beginPath(); c.roundRect(-66, -28, 28, 56, 13); c.fill(); c.stroke();
    c.fillStyle = '#d2a13c'; c.beginPath(); c.arc(-53, 0, 6, 0, TAU); c.fill();
  }
  if (v === 'burst') { // soot, garlic and a slice of pickle after the bang
    c.save(); c.clip(P2('M-50,-90 h104 v174 h-104Z')); c.fillStyle = 'rgba(28,20,24,.5)'; for (const [x, y, rx, ry, a] of [[-26, -28, 17, 10, .3], [30, 14, 15, 11, -.4], [-24, 26, 13, 9, .2], [12, -40, 15, 7, 0]]) { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); } c.restore();
    fs(c, P2('M-34,-2 C-30,-8 -20,-8 -19,0 C-18,6 -22,8 -22,14 C-22,20 -28,20 -28,13 C-28,8 -36,6 -34,-2Z'), '#fff8e8', 2.5); fs(c, P2('M22,-62 a11,9 .2 1 0 22,4 a11,9 .2 1 0 -22,-4Z'), '#7cae3e', 3); c.strokeStyle = '#c9e08a'; c.lineWidth = 2; c.stroke(P2('M27,-61 a6,5 .2 1 0 12,2 a6,5 .2 1 0 -12,-2Z'));
    fs(c, P2('M-38,-66 L-47,-92 L-26,-79 L-20,-106 L-5,-84 L8,-110 L18,-83 L38,-101 L37,-76 L55,-84 L44,-58 C20,-72 -16,-74 -38,-66Z'), L.hair, 3); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.6; c.stroke(P2('M-20,-114 q-6,-8 0,-14 q6,-6 0,-12 M20,-114 q6,-8 0,-14 q-6,-6 0,-12'));
  }
  if (hat) {
    c.restore(); c.strokeStyle = '#111116'; c.lineWidth = 5; c.stroke(P2('M-28,-10 L-47,-7 M4,-9 L15,-9')); fs(c, P2('M-31,-16 L5,-16 C6,2 -2,11 -13,11 C-25,11 -32,2 -31,-16Z M13,-16 L44,-16 C45,2 38,11 28,11 C18,11 12,2 13,-16Z'), '#15151b', 3); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.stroke(P2('M-24,-9 L-14,2 M19,-9 L28,2'));
    fs(c, P2('M-43,-42 C-48,-78 -38,-106 -14,-103 C-4,-95 10,-95 19,-103 C44,-106 50,-76 47,-42Z'), '#5d4838', 4); fs(c, P2('M-45,-62 C-16,-52 20,-52 48,-62 L47,-42 L-43,-42Z'), '#17171c', 2.5); fs(c, P2('M-72,-37 C-58,-55 62,-57 78,-37 C60,-27 40,-34 4,-34 C-34,-34 -54,-25 -72,-37Z'), '#6b5442', 4); c.strokeStyle = lit(.18); c.lineWidth = 3; c.stroke(P2('M22,-92 C34,-90 38,-80 39,-68'));
  }
  if (cow) { // flat-brimmed brown hat pulled low, eyes against the sun, a cigarillo in the corner of the mouth
    c.restore(); c.save(); c.clip(FACE); c.fillStyle = 'rgba(40,14,18,.3)'; c.fill(P2('M-60,-80 H60 V-17 C30,-9 -20,-9 -60,-17Z')); c.restore();
    c.strokeStyle = L.shade; c.lineWidth = 2.4; c.stroke(P2('M-24,3 Q-14,8 -3,4 M17,4 Q27,8 37,2 M-29,-3 L-37,-7 M-29,1 L-38,1 M41,-3 L46,-6 M4,-20 L3,-12 M11,-20 L12,-12'));
    const m = mood === 'yell' ? 9 : 0; c.lineCap = 'round'; for (const [w, q] of [[11, INK], [6.5, '#7a4a28']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(20, 38 + m); c.lineTo(50, 47 + m); c.stroke(); } c.strokeStyle = '#e8e2d8'; c.lineWidth = 6; c.stroke(P2(`M47,${46 + m} L52,${47.500 + m}`)); c.fillStyle = '#ff6a2a'; c.beginPath(); c.arc(54, 48.500 + m, 3.4, 0, TAU); c.fill();
    const g = c.createLinearGradient(-46, 0, 52, 0); g.addColorStop(0, '#4b331f'); g.addColorStop(.55, '#7d5a38'); g.addColorStop(1, '#94704a');
    fs(c, P2('M-45,-42 C-49,-76 -46,-106 -27,-112 C-14,-116 -6,-105 4,-105 C14,-105 22,-116 35,-111 C53,-104 54,-74 50,-42 C20,-34 -18,-34 -45,-42Z'), g, 4); c.strokeStyle = 'rgba(30,14,8,.4)'; c.lineWidth = 3.4; c.stroke(P2('M4,-104 C-1,-92 0,-80 5,-72 M-26,-104 C-33,-92 -34,-80 -32,-70 M36,-102 C42,-90 42,-80 40,-70')); c.strokeStyle = lit(.2); c.lineWidth = 3; c.stroke(P2('M17,-103 C27,-106 36,-103 41,-94'));
    fs(c, P2('M-47,-63 C-18,-54 22,-54 52,-63 L50.500,-46 C20,-38 -18,-38 -45.500,-46Z'), '#2c1a10', 2.6); c.fillStyle = '#d9c79c'; for (let i = 0; i < 6; i++) { const x = -34 + i * 15; c.beginPath(); c.arc(x, -50.500 + ((x - 3) / 48) ** 2 * -6, 2.500, 0, TAU); c.fill(); }
    fs(c, P2('M-84,-63 C-70,-49 -38,-43 4,-43 C46,-43 74,-49 87,-63 C88,-44 58,-27 4,-27 C-52,-27 -85,-44 -84,-63Z'), g, 4); c.strokeStyle = lit(.17); c.lineWidth = 2.6; c.stroke(P2('M-20,-37 C6,-35 48,-36 74,-49')); c.strokeStyle = 'rgba(30,14,8,.35)'; c.lineWidth = 2.4; c.stroke(P2('M-72,-50 C-50,-36 -20,-32 8,-32'));
  }
  if (kuf) { // black and white net keffiyeh, black band, one long end falling in front of the shoulder
    weave(c, P2('M-55,30 C-62,-50 -42,-97 2,-97 C46,-97 62,-54 55,10 C49,-18 45,-38 37,-45 C15,-55 -14,-52 -29,-44 C-37,-24 -34,12 -36,42 C-31,76 -16,104 -12,134 C-34,130 -56,106 -62,80 C-64,62 -58,46 -55,30Z'));
    for (const y of [-57, -67]) { c.strokeStyle = '#0d0d10'; c.lineWidth = 8.5; c.beginPath(); c.moveTo(-51, y + 13); c.quadraticCurveTo(2, y - 17, 52, y + 12); c.stroke(); c.strokeStyle = lit(.18); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-48, y + 10); c.quadraticCurveTo(2, y - 20, 49, y + 9); c.stroke(); }
  }
  if (v === 'ghutra') {
    fs(c, P2('M-54,30 C-60,-50 -40,-94 2,-94 C44,-94 60,-54 54,6 C48,-18 44,-38 36,-45 C14,-55 -14,-52 -29,-44 C-37,-24 -34,10 -40,42 C-46,46 -54,44 -54,30Z'), '#fbf9f3');
    c.strokeStyle = 'rgba(120,110,100,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-46, 30); c.quadraticCurveTo(-50, -20, -34, -52); c.stroke();
    for (const y of [-58, -67]) { c.strokeStyle = '#0d0d10'; c.lineWidth = 8; c.beginPath(); c.moveTo(-49, y + 13); c.quadraticCurveTo(2, y - 17, 50, y + 12); c.stroke(); }
  }
  c.restore();
}
function weave(c, p, back) { // white cotton with a black fishnet pattern
  fs(c, p, back ? '#e2ddd0' : '#faf7ef', 0); c.save(); c.clip(p); c.strokeStyle = back ? 'rgba(26,20,26,.7)' : '#1f1b22'; c.lineWidth = 2.1; c.beginPath(); for (let i = -30; i < 30; i++) { c.moveTo(i * 11 - 140, -140); c.lineTo(i * 11 + 140, 140); c.moveTo(i * 11 + 140, -140); c.lineTo(i * 11 - 140, 140); } c.stroke();
  c.fillStyle = c.strokeStyle; for (let y = -26; y < 26; y++) for (let x = -18; x < 18; x++) if ((x + y) & 1) c.fillRect(x * 5.5 - 1.8, y * 5.5 - 1.8, 3.6, 3.6);
  if (back) { c.fillStyle = 'rgba(15,5,25,.25)'; c.fillRect(-90, -140, 180, 290); } else { c.fillStyle = 'rgba(15,5,25,.16)'; c.fillRect(-90, -140, 47, 290); } c.restore(); fs(c, p, null, 3.5);
}
function drawHelmet(c) {
  const g = c.createLinearGradient(-44, 0, 46, 0); g.addColorStop(0, '#7d1016'); g.addColorStop(.5, '#d0252b'); g.addColorStop(1, '#ef4a3c');
  fs(c, P2('M-50,-10 C-54,-66 -28,-84 2,-84 C36,-84 54,-64 50,-10 C50,30 38,58 20,70 L-14,70 C-38,58 -50,30 -50,-10Z'), g, 4);
  const y = c.createLinearGradient(-20, -50, 40, 60); y.addColorStop(0, '#ffe08a'); y.addColorStop(1, '#c98a1e');
  fs(c, P2('M-28,-36 L-12,-48 L10,-34 L32,-48 L43,-34 L43,8 L32,40 L22,60 L-8,60 L-22,40 L-31,8Z'), y, 3.5);
  c.shadowColor = '#8ff'; c.shadowBlur = 16; c.fillStyle = '#e8ffff'; c.fill(P2('M-22,-12 L2,-6 L-2,1 L-20,-3Z M17,-6 L40,-12 L38,-3 L20,1Z')); c.shadowBlur = 0;
  c.strokeStyle = '#6b430c'; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, 34); c.lineTo(22, 34); c.moveTo(-20, 14); c.lineTo(-8, 46); c.moveTo(36, 14); c.lineTo(24, 46); c.stroke();
}
function drawMoonMask(c) { // Ribal's slasher: ragged hood, two-tone round mask, crescent eyes, stitched grin
  fs(c, P2('M-58,84 L-66,58 L-60,40 C-72,-14 -58,-82 -14,-108 L2,-122 L14,-106 C50,-90 64,-44 58,4 L62,34 L54,52 L52,82 L30,70 L8,86 L-16,72 L-36,88Z'), '#1d1826', 4.5, '#6f5c9e');
  fs(c, P2('M-46,40 C-54,-14 -46,-66 6,-80 C48,-70 58,-24 52,28 C44,54 28,66 8,70 C-16,66 -36,58 -46,40Z'), '#4a2478', 3);
  const m = P2('M-36,-10 C-38,-48 -16,-68 9,-68 C36,-68 51,-46 49,-10 C47,28 32,54 9,58 C-16,54 -34,26 -36,-10Z'), half = P2('M12,-74 L4,-48 L16,-30 L5,-8 L15,10 L6,30 L14,64 L62,64 L62,-74Z');
  fs(c, m, '#ead9b4', 0); c.save(); c.clip(m); c.fillStyle = '#a02238'; c.fill(half); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(half);
  c.fillStyle = 'rgba(40,15,30,.22)'; c.fill(P2('M-40,-70 L-18,-70 C-30,-30 -26,20 -4,62 L-40,62Z'));
  c.fillStyle = '#d9a531'; c.fill(P2('M-14,-54 C-26,-50 -28,-36 -16,-31 C-19,-39 -18,-47 -14,-54Z')); c.restore();
  fs(c, m, null, 4);
  c.fillStyle = INK; c.fill(P2('M-31,-17 C-18,-24 -6,-14 -2,-2 C-12,8 -28,4 -31,-17Z M46,-17 C34,-24 22,-14 18,-2 C28,8 43,4 46,-17Z'));
  c.shadowColor = '#ffb52e'; c.shadowBlur = 16; c.fillStyle = '#ffd257'; c.fill(P2('M-28,-13 C-24,-1 -13,3 -6,-2 C-14,-2 -22,-6 -28,-13Z M43,-13 C39,-1 29,3 22,-2 C30,-2 37,-6 43,-13Z')); c.shadowBlur = 0;
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke(P2('M-22,22 L-14,30 L-6,25 L2,35 L10,28 L18,35 L26,25 L33,30 L39,21')); c.lineWidth = 2.6; c.stroke(P2('M-17,18 L-18,34 M-3,22 L-3,38 M10,22 L10,40 M22,22 L23,38 M34,18 L36,34'));
}
const SPR = {}, SW = 180, SH = 270, SK = 2.4;
function headSprite(id, mood, v) {
  const k = id + mood + v; if (SPR[k]) return SPR[k];
  const o = document.createElement('canvas'); o.width = SW * SK; o.height = SH * SK; const c = o.getContext('2d');
  c.scale(SK, SK); c.translate(SW / 2, 132); drawHead(c, id, mood, v); return SPR[k] = o;
}

/* ---------- bodies ---------- */
const T = 116, L1 = 72, L2 = 70, A1 = 54, A2 = 52;
const pt = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l];
function joints(f) {
  const p = f.pose, s = 46 * (LOOK[f.id].b || 1), g = LOOK[f.id].leg || 1, l1 = L1 * g, l2 = L2 * g; // leg = longer legs, ht = bigger all over (Raafat)
  const h = Math.max(Math.cos(p.lN[0]) * l1 + Math.cos(p.lN[1]) * l2, Math.cos(p.lF[0]) * l1 + Math.cos(p.lF[1]) * l2, 34);
  const hip = Math.max(30, h * Math.abs(Math.cos(p.r)) + 26 * Math.abs(Math.sin(p.r)) + 12 * Math.abs(Math.cos(p.r)));
  const tr = (x, y) => [x * Math.cos(p.l) - y * Math.sin(p.l), x * Math.sin(p.l) + y * Math.cos(p.l)];
  const j = { hip, s, sN: tr(-s + 10, -T + 18), sF: tr(s - 10, -T + 18), head: tr(5, -T - 60) };
  j.eN = pt(j.sN, p.aN[0], A1); j.hN = pt(j.eN, p.aN[1], A2); j.eF = pt(j.sF, p.aF[0], A1); j.hF = pt(j.eF, p.aF[1], A2);
  j.kN = pt([-15, 0], p.lN[0], l1); j.fN = pt(j.kN, p.lN[1], l2); j.kF = pt([15, 0], p.lF[0], l1); j.fF = pt(j.kF, p.lF[1], l2);
  return j;
}
// local body point -> world point
const scale = f => f.sc * (LOOK[f.id].ht || 1);
function world(f, q) { const r = f.pose.r, hip = joints(f).hip, k = scale(f), x = q[0] * Math.cos(r) - q[1] * Math.sin(r), y = q[0] * Math.sin(r) + q[1] * Math.cos(r); return [f.x + f.dir * x * k, GY + f.y + (y - hip) * k]; }
function seg(c, a, b, w, col, w2 = w) {
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 7; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
}
function limb(c, a, b, d, w1, w2, c1, c2) {
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK;
  c.lineWidth = w1 + 7; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.lineWidth = w2 + 7; c.beginPath(); c.moveTo(...b); c.lineTo(...d); c.stroke();
  c.strokeStyle = c2; c.lineWidth = w2; c.beginPath(); c.moveTo(...b); c.lineTo(...d); c.stroke();
  c.strokeStyle = c1; c.lineWidth = w1; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  if (c1 === c2) { c.lineWidth = w2; c.beginPath(); c.moveTo(...b); c.lineTo(...d); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = w2 * .28; c.beginPath(); c.moveTo(a[0] + 5, a[1]); c.lineTo(b[0] + 5, b[1] - 2); c.lineTo(d[0] + 4, d[1] - 2); c.stroke();
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function fist(c, p, col, ang, r = 16) {
  c.save(); c.translate(...p); c.rotate(-ang); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3.5;
  c.beginPath(); c.roundRect(-r, -r * .7, r * 2, r * 1.9, r * .8); c.fill(); c.stroke();
  c.lineWidth = 2; c.beginPath(); for (let i = -1; i < 2; i++) { c.moveTo(i * r * .5, r * .45); c.lineTo(i * r * .5, r * 1.1); } c.stroke(); c.restore();
}
function openHand(c, col, shade) { // pointing up, palm about 60 wide
  c.strokeStyle = INK; c.fillStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
  for (const [x, y, h, a] of [[-21, -26, 42, -.16], [-7, -32, 50, -.04], [8, -31, 48, .06], [21, -24, 38, .18]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-7, -h + 8, 14, h, 7); c.fill(); c.stroke(); c.restore(); }
  c.save(); c.translate(-27, 2); c.rotate(-.9); c.beginPath(); c.roundRect(-7, -36, 15, 40, 7); c.fill(); c.stroke(); c.restore();
  c.beginPath(); c.roundRect(-29, -32, 58, 58, 17); c.fill(); c.stroke();
  c.fillStyle = col; c.fillRect(-23, -36, 46, 14);
  c.strokeStyle = shade; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-20, -8); c.quadraticCurveTo(4, -16, 22, -10); c.moveTo(-18, 4); c.quadraticCurveTo(4, -2, 20, 6); c.moveTo(-12, -14); c.quadraticCurveTo(-4, 8, -12, 20); c.stroke();
}
function foot(c, p, ang, L, t) {
  c.save(); c.translate(...p); c.rotate(ang); c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round';
  if (L.shoe === 'bear') {
    const b = '#a86a3a';
    c.fillStyle = b; c.beginPath(); c.arc(4, -21, 8, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(29, -21, 8, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#e8b98a'; c.beginPath(); c.arc(4, -21, 3.6, 0, TAU); c.arc(29, -21, 3.6, 0, TAU); c.fill();
    fs(c, P2('M-20,-10 C-18,-22 0,-26 16,-24 C38,-22 48,-8 44,5 C42,13 30,13 0,13 C-22,13 -24,4 -20,-10Z'), b, 3.5);
    c.fillStyle = '#f0cda4'; c.beginPath(); c.ellipse(31, 0, 12, 8.5, 0, 0, TAU); c.fill();
    c.fillStyle = INK; c.beginPath(); c.ellipse(34, -4, 4.4, 3, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(14, -9, 2.8, 0, TAU); c.arc(28, -12, 2.8, 0, TAU); c.fill();
  } else if (L.shoe === 'bare') {
    fs(c, P2('M-15,-14 C-6,-16 6,-15 12,-10 C20,-4 36,-3 41,5 C42,10 39,12 34,12 L-15,12 C-20,8 -20,-6 -15,-14Z'), L.skin, 3.5);
    c.strokeStyle = L.shade; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(24 + i * 4, 3 + i); c.lineTo(23 + i * 4, 10); } c.moveTo(-6, -4); c.arc(-9, -4, 3, 0, 4); c.stroke();
  } else {
    fs(c, P2('M-15,-12 C-6,-15 6,-15 11,-11 C18,-5 34,-4 39,5 C40,10 38,12 34,12 L-15,12 C-19,8 -19,-6 -15,-12Z'), L.shoe, 3.5);
    c.fillStyle = L.shoe === '#111' ? '#333' : 'rgba(20,16,30,.28)'; c.fillRect(-15, 8, 52, 4);
    if (L.spur) { c.strokeStyle = '#d8b35a'; c.lineWidth = 3.4; c.stroke(P2('M-15,-7 L-25,-9 M4,-13 Q-6,-5 -16,-5')); c.fillStyle = '#f0cf78'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU, r = i % 2 ? 4 : 8.500; c.lineTo(-29 + Math.cos(g) * r, -9 + Math.sin(g) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); return; }
    c.strokeStyle = L.laces ? '#e8447a' : 'rgba(20,16,30,.55)'; c.lineWidth = L.laces ? 3.4 : 2; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(4 + i * 7, -11 + i * 3); c.lineTo(10 + i * 7, -3 + i * 2); } if (L.laces) { c.moveTo(8, -12); c.bezierCurveTo(-4, -26, -10, -12, 6, -10); c.bezierCurveTo(18, -28, 24, -14, 8, -11); } c.stroke();
  }
  c.restore();
}
const lit = c => 'rgba(255,255,255,' + c + ')';
const upright = (c, f, s, x, y) => { c.save(); c.translate(x, y); c.scale(f.dir < 0 ? -1 : 1, 1); c.fillText(s, 0, 0); c.restore(); }; // words on a shirt read the right way round on both sides
function torso(c, f, L, v) {
  const s = 46 * L.b, w = 35 * L.b, y0 = -T + 8, bl = L.belly || 0;
  const path = P2(`M${-s},${y0 + 6} C${-s - 5},-66 ${-w - 2},-34 ${-w},10 L${w + bl * .5},10 C${w + bl},-28 ${s + 4},-62 ${s},${y0 + 6} C${s - 10},${y0 - 8} 16,${y0 - 14} 3,${y0 - 14} C-12,${y0 - 14} ${-s + 10},${y0 - 8} ${-s},${y0 + 6}Z`);
  // neck
  c.fillStyle = L.shade; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-15, y0 - 34, 34, 42, 8); c.fill(); c.stroke();
  if (v === 'armor') {
    const g = c.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, '#7d1016'); g.addColorStop(.6, '#d0252b'); g.addColorStop(1, '#f2553f'); fs(c, path, g, 4);
    c.save(); c.clip(path); c.fillStyle = '#e6ab36'; c.fill(P2('M-60,-46 L-14,-34 L-14,20 L-60,20Z M66,-46 L22,-34 L22,20 L66,20Z')); c.strokeStyle = '#4d090d'; c.lineWidth = 3; c.stroke(P2('M-50,-52 L4,-36 L58,-52 M4,-36 L4,14 M-40,-98 L-18,-60 M48,-98 L26,-60')); c.restore();
    c.shadowColor = '#7ff'; c.shadowBlur = 22; c.fillStyle = '#e9ffff'; c.beginPath(); c.arc(5, -72, 14, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#7fd8ea'; c.lineWidth = 3; c.stroke(); return;
  }
  if (v === 'ghutra') { fs(c, path, '#faf8f2'); c.strokeStyle = '#c9c2b4'; c.lineWidth = 2.5; c.stroke(P2('M6,-116 L6,8 M-16,-112 Q5,-98 26,-112')); c.fillStyle = '#b9b1a2'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(11, -92 + i * 18, 2.5, 0, TAU); c.fill(); } return; }
  if (v === 'slasher') {
    fs(c, path, '#1d1826', 4, '#6f5c9e'); c.save(); c.clip(path); c.fillStyle = '#4a2478'; c.fill(P2('M-20,-130 L6,-66 L32,-130Z')); c.strokeStyle = '#4b3d6b'; c.lineWidth = 3; c.stroke(P2('M-20,-128 L6,-66 L32,-128 M6,-66 L6,-24 M-34,-96 L-24,-26 M44,-96 L32,-26')); c.restore();
    fs(c, P2('M-42,-20 L48,-20 L47,-8 L-41,-8Z'), '#8f1d3a', 3); fs(c, P2('M-14,-12 L-4,-12 L-8,24 L-18,20Z'), '#8f1d3a', 3); return;
  }
  if (v === 'coat') { // long padded touchline coat
    fs(c, path, '#1c2338', 4); c.save(); c.clip(path); c.strokeStyle = '#3a4666'; c.lineWidth = 3; c.beginPath(); for (let y = -106; y < 14; y += 19) { c.moveTo(-72, y); c.quadraticCurveTo(5, y + 13, 76, y); } c.stroke(); c.fillStyle = 'rgba(15,5,25,.24)'; c.fillRect(-90, -140, 52, 160); c.strokeStyle = '#aab4d0'; c.lineWidth = 3.5; c.stroke(P2('M4,-120 L4,14')); c.restore();
    fs(c, P2(`M-29,${y0 - 2} L-25,${y0 - 36} L32,${y0 - 36} L36,${y0 - 2} L8,${y0 + 10}Z`), '#141a2b', 3.5); return;
  }
  if (v === 'spy') { // belted trench coat, collar up
    fs(c, path, '#c79d66', 4); c.save(); c.clip(path); c.fillStyle = '#f7f3ea'; c.fill(P2('M-16,-132 L6,-66 L28,-132Z')); fs(c, P2('M2,-118 L12,-118 L10,-105 L14,-80 L7,-68 L0,-80 L4,-105Z'), '#17171c', 2); fs(c, P2('M-18,-134 L-40,-98 L-22,-88 L6,-60 L-8,-104Z M32,-134 L52,-98 L35,-88 L6,-60 L22,-104Z'), '#dcb880', 3);
    c.strokeStyle = '#8a6636'; c.lineWidth = 2.5; c.stroke(P2('M6,-60 L6,14 M-44,-92 Q-36,-60 -34,-34')); c.fillStyle = '#4d351b'; for (const [x, y] of [[-10, -50], [22, -50], [-10, 2], [22, 2]]) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } fs(c, P2('M-72,-32 h154 v17 h-154Z'), '#8a6636', 3); c.strokeStyle = '#f2dba9'; c.lineWidth = 3.5; c.strokeRect(-3, -32, 18, 17); c.fillStyle = 'rgba(15,5,25,.22)'; c.fillRect(-90, -140, 52, 160); c.restore();
    fs(c, P2(`M-30,${y0 + 4} L-38,${y0 - 34} L-13,${y0 - 24} L-3,${y0 + 4}Z M37,${y0 + 4} L45,${y0 - 34} L22,${y0 - 24} L12,${y0 + 4}Z`), '#dcb880', 3.5); return;
  }
  if (v === 'cowboy') { poncho(c, f, L, path, s); return; }
  fs(c, path, L.c1); c.save(); c.clip(path);
  const k = L.top;
  if (k === 'atleti') { c.fillStyle = L.c2; for (let x = -66; x < 80; x += 24) c.fillRect(x, -140, 12, 170); c.fillStyle = L.pants; c.fill(P2('M-22,-126 L6,-98 L34,-126 L28,-130 L6,-110 L-16,-130Z')); fs(c, P2('M22,-88 h18 v12 q0,10 -9,14 q-9,-4 -9,-14Z'), '#fff', 2); c.fillStyle = '#23408e'; c.fillRect(24, -86, 14, 6); }
  if (k === 'united') { c.fillStyle = L.c2; c.fill(P2('M-22,-128 L6,-94 L34,-128 L25,-132 L6,-110 L-14,-132Z')); c.fillStyle = 'rgba(80,0,10,.28)'; c.fillRect(-60, -46, 130, 5); c.fillRect(-60, -38, 130, 3); fs(c, P2('M22,-88 h18 v11 q0,10 -9,14 q-9,-4 -9,-14Z'), '#f6cf2e', 2); c.fillStyle = '#d81e2c'; c.beginPath(); c.arc(31, -77, 4, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '700 15px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; upright(c, f, 'KEFRAYA', -4, -52); }
  if (k === 'tee') {
    const r = seeded(9); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 60; i++) { const x = -60 + r() * 110, y = -120 + r() * 130; c.moveTo(x, y); c.lineTo(x + 8 + r() * 12, y); } c.stroke();
    if (L.vneck) { fs(c, P2('M-14,-128 L6,-98 L26,-128Z'), L.skin, 4, L.c2); } else { c.strokeStyle = L.c2; c.lineWidth = 6; c.stroke(P2('M-18,-124 Q5,-100 28,-124')); c.fillStyle = L.skin; c.fill(P2('M-15,-128 Q5,-104 25,-128Z')); }
  }
  if (k === 'soft') { // dark zip jacket with grey-blue piping, high collar open over a grey collar
    fs(c, P2('M-16,-140 L-8,-60 L14,-60 L30,-140Z'), '#3a4152', 3); c.fillStyle = L.skin; c.fill(P2('M-12,-140 L7,-100 L26,-140Z')); fs(c, P2('M-14,-138 L-19,-112 L4,-84 L7,-101Z M29,-138 L33,-112 L11,-84 L7,-101Z'), '#8b99b0', 2.6); c.strokeStyle = '#c4ccd8'; c.lineWidth = 2.2; c.setLineDash([2.5, 2]); c.stroke(P2('M7.500,-88 L8,-60')); c.setLineDash([]);
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke(P2('M4,-62 L6,16')); c.strokeStyle = '#8d94a6'; c.lineWidth = 2.6; c.setLineDash([2.500, 2.500]); c.stroke(P2('M4,-62 L6,16')); c.setLineDash([]);
    c.strokeStyle = L.c2; c.lineWidth = 3.4; c.stroke(P2('M-62,-66 L-40,-74 L-31,-88 L-14,-94 M66,-66 L48,-74 L41,-88 L26,-94')); c.lineWidth = 2.6; c.stroke(P2('M-42,-34 L-28,-14 M50,-34 L38,-14')); c.strokeStyle = lit(.07); c.lineWidth = 5; c.stroke(P2('M-18,-52 Q-24,-22 -18,10 M28,-54 Q32,-24 27,6'));
    fs(c, P2('M-13,-142 L-31,-136 L-36,-110 L-17,-82 L-4,-64 L-15,-104Z M28,-142 L46,-136 L50,-110 L32,-82 L12,-64 L28,-104Z'), '#262839', 3); c.strokeStyle = L.c2; c.lineWidth = 2; c.stroke(P2('M-31,-128 L-32,-111 L-15,-87 M46,-128 L46,-111 L30,-87'));
  }
  if (k === 'hoops') { // yellow basketball jersey with blue binding, name and number
    const skin = P2('M-12,-140 C-14,-112 -4,-101 7,-101 C18,-101 27,-112 26,-140Z M-74,-140 L-33,-140 C-31,-110 -36,-88 -52,-72 L-74,-66Z M78,-140 L46,-140 C44,-110 48,-88 62,-72 L78,-66Z'), edge = P2('M-12,-140 C-14,-112 -4,-101 7,-101 C18,-101 27,-112 26,-140 M-33,-140 C-31,-110 -36,-88 -52,-72 L-74,-66 M46,-140 C44,-110 48,-88 62,-72 L78,-66'); c.fillStyle = L.skin; c.fill(skin); c.strokeStyle = INK; c.lineWidth = 10; c.stroke(edge); c.strokeStyle = L.c2; c.lineWidth = 5.500; c.stroke(edge);
    c.fillStyle = L.c2; c.fill(P2('M-60,-64 L-37,-64 L-33,18 L-60,18Z M72,-64 L51,-64 L46,18 L72,18Z')); c.fillStyle = '#fbfbfd'; c.fill(P2('M-37,-64 L-33.500,-64 L-29.500,18 L-33,18Z M51,-64 L47.500,-64 L42.500,18 L46,18Z')); c.fillStyle = 'rgba(15,5,25,.12)'; c.fillRect(-90, -140, 50, 170);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '800 19px "Barlow Condensed","Arial Narrow",sans-serif'; c.fillStyle = L.c2; upright(c, f, 'BILAL', 8, -80); c.font = '800 54px "Barlow Condensed","Arial Narrow",sans-serif'; c.save(); c.translate(8, -40); c.scale(f.dir < 0 ? -1 : 1, 1); c.strokeStyle = '#fbfbfd'; c.lineWidth = 6; c.strokeText('3', 0, 0); c.fillText('3', 0, 0); c.restore();
  }
  if (k === 'camo') { // army shirt over a brown tee: stars on the shoulders, two pockets, two name tags, web belt
    c.fillStyle = 'rgba(15,5,25,.2)'; c.fillRect(-90, -140, 48, 170); fs(c, P2('M-14,-136 L6,-88 L28,-136Z'), '#4c3024', 3); c.fillStyle = L.skin; c.fill(P2('M-11,-138 Q7,-112 25,-138Z')); c.strokeStyle = '#2f1c14'; c.lineWidth = 2.4; c.stroke(P2('M-12,-134 Q7,-110 26,-134'));
    c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(P2('M6,-90 L8,14')); c.strokeStyle = 'rgba(30,24,30,.55)'; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.stroke(P2('M13,-86 L15,14')); c.setLineDash([]); c.fillStyle = '#2c2a26'; for (const y of [-72, -46, -20]) { c.beginPath(); c.arc(10, y, 2.4, 0, TAU); c.fill(); }
    for (const p of ['M-38,-56 h34 v30 h-34Z', 'M20,-56 h28 v30 h-28Z', 'M-40,-64 h38 v10 l-19,8 l-19,-8Z', 'M18,-64 h32 v10 l-16,8 l-16,-8Z']) fs(c, P2(p), L.c1, 2.4);
    c.textAlign = 'center'; c.textBaseline = 'middle'; fs(c, P2('M-41,-81 h40 v14 h-40Z M17,-81 h34 v14 h-34Z'), '#15151a', 2); c.fillStyle = '#f1ede4'; c.font = '800 12px "Barlow Condensed","Arial Narrow",sans-serif'; upright(c, f, 'KEFRAYA', -21, -73.500); c.font = '800 14px "Segoe UI",Tahoma,Arial,sans-serif'; upright(c, f, 'عمر', 34, -75);
    fs(c, P2('M-20,-139 L-37,-119 L-18,-91 L5,-97 L-10,-136Z M36,-139 L51,-119 L33,-91 L9,-97 L25,-136Z'), L.c1, 3);
    fs(c, P2('M-90,-6 h190 v14 h-190Z'), '#39402f', 2.6); fs(c, P2('M-2,-8 h20 v18 h-20Z'), '#b9a468', 2.6);
    for (const [x, y, a] of [[-39, -109, -.5], [52, -109, .5]]) { c.save(); c.translate(x, y); c.rotate(a); fs(c, P2('M-14,-6 h28 v13 h-28Z'), '#2b3328', 2.4); c.fillStyle = '#f3cf5c'; for (const q of [-6, 6]) { c.beginPath(); for (let i = 0; i < 10; i++) { const g = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 2 : 4.6; c.lineTo(q + Math.cos(g) * r, .5 + Math.sin(g) * r); } c.fill(); } c.restore(); }
  }
  if (k === 'suit' || k === 'blazer') {
    fs(c, P2(k === 'suit' ? 'M-18,-128 L8,-40 L32,-128Z' : 'M-20,-128 L-10,12 L22,12 L32,-128Z'), L.c2, 2.5);
    if (k === 'suit') { fs(c, P2('M2,-112 L14,-112 L11,-100 L17,-58 L8,-42 L0,-58 L5,-100Z'), L.tieC || '#12141b', 2); c.fillStyle = '#c8d0e8'; if (!L.tieC) for (let y = -96; y < -50; y += 7) c.fillRect(6 + (y % 2) * 3, y, 2, 2); fs(c, P2('M-18,-126 L4,-112 L-10,-94Z M32,-126 L12,-112 L25,-94Z'), L.tieC ? '#fff' : '#c4dafb', 2); }
    else { c.fillStyle = L.skin; c.fill(P2('M-8,-128 L6,-98 L22,-128Z')); c.strokeStyle = '#274680'; c.lineWidth = 2.5; c.stroke(P2('M6,-98 L6,12 M-14,-124 L-4,-94 L6,-98 M28,-124 L17,-94 L6,-98')); c.fillStyle = '#e8edf6'; for (const y of [-84, -58, -32]) { c.beginPath(); c.arc(9, y, 2.4, 0, TAU); c.fill(); } }
    c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2.5; c.fillStyle = lit(.07);
    const la = P2(k === 'suit' ? 'M-20,-128 L-34,-88 L-22,-84 L8,-38 L-10,-90Z M34,-128 L44,-90 L34,-86 L8,-38 L25,-92Z' : 'M-22,-128 L-36,-90 L-25,-84 L-10,-20 L-10,-70Z M34,-128 L46,-92 L36,-86 L22,-20 L24,-70Z'); c.fill(la); c.stroke(la);
    if (k === 'suit') { c.fillStyle = L.tieC ? 'rgba(0,0,0,.4)' : '#fff'; c.save(); c.translate(27, -72); c.rotate(-.06); c.fillRect(0, 0, 17, 4); c.restore(); c.fillStyle = '#e7ecf5'; if (!L.tieC) c.fill(P2('M32,-94 l3,-6 l3,4 l3,-4 l2,6Z')); c.stroke(P2('M8,-38 L8,12')); c.beginPath(); c.arc(4, -28, 3.4, 0, TAU); c.fillStyle = '#0b0b10'; c.fill(); }
  }
  if (k === 'zip') { const r = seeded(6); c.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 90; i++) c.fillRect(-60 + r() * 120, -126 + r() * 140, 2.5, 2.5); fs(c, P2('M-24,-134 L4,-86 L-18,-96 L-34,-120Z M36,-134 L8,-86 L30,-96 L44,-120Z'), '#e4d7c4', 2.5); c.fillStyle = L.shade; c.fill(P2('M-16,-134 L6,-94 L28,-134Z')); c.strokeStyle = '#8d7f6b'; c.lineWidth = 3; c.stroke(P2('M6,-90 L6,-46')); fs(c, P2('M2,-50 h8 v15 h-8Z'), '#cfc4b0', 2); c.strokeStyle = L.c2; c.lineWidth = 2; c.stroke(P2('M-60,-76 Q-30,-70 -8,-74 M22,-74 Q40,-70 60,-76')); }
  if (k === 'polo') {
    c.fillStyle = L.skin; c.fill(P2('M-10,-132 L7,-98 L25,-132Z')); fs(c, P2('M7,-98 L-3,-112 L1,-72 L13,-72 L12,-100Z'), '#f3efe6', 2); fs(c, P2('M8,-100 L17,-112 L16,-70 L8,-70Z'), L.c2, 2);
    fs(c, P2('M-20,-136 L-32,-118 L-14,-96 L7,-97 L-9,-134Z M36,-136 L47,-118 L30,-96 L8,-97 L24,-134Z'), L.c2, 3); c.fillStyle = '#fff'; c.beginPath(); c.arc(12, -86, 2.6, 0, TAU); c.fill();
    // printed bird on a branch, and a loose wing print at the far shoulder
    c.fillStyle = '#ccd4e4'; c.fill(P2('M-24,-66 C-17,-74 -6,-71 -4,-62 L4,-58 L-4,-55 C3,-42 0,-26 -7,-14 L-10,0 L-16,-12 C-28,-24 -31,-50 -24,-66Z')); c.fill(P2('M24,-88 L30,-99 L35,-90 L42,-101 L45,-90 L56,-96 L50,-80 L36,-76Z')); c.fillStyle = L.c1; c.beginPath(); c.arc(-13, -63, 2, 0, TAU); c.fill();
    c.strokeStyle = L.c1; c.lineWidth = 2; c.stroke(P2('M-24,-46 Q-14,-40 -6,-46 M-24,-36 Q-14,-30 -4,-36 M-21,-26 Q-13,-20 -5,-26')); c.strokeStyle = '#ccd4e4'; c.lineWidth = 3; c.stroke(P2('M-34,2 Q-10,-8 26,-16 M4,-11 L10,-22 M14,-13 L24,-26 M-20,-3 L-26,-12'));
  }
  if (k === 'plain') { // black polo, one button open
    c.fillStyle = L.skin; c.fill(P2('M-13,-134 L7,-88 L28,-134Z')); fs(c, P2('M1,-96 L14,-96 L15,-56 L2,-56Z'), L.c1, 2.4); c.strokeStyle = lit(.2); c.lineWidth = 2; c.stroke(P2('M4,-92 L5,-60 M-44,-92 Q-34,-60 -40,-16 M50,-92 Q44,-58 52,-14 M-22,-34 Q8,-22 42,-36 M-14,-12 Q10,-4 36,-14')); c.fillStyle = '#b9bdc9'; for (const y of [-86, -68]) { c.beginPath(); c.arc(8.500, y, 2.5, 0, TAU); c.fill(); }
    fs(c, P2('M-20,-137 L-35,-116 L-16,-91 L4,-95 L-10,-134Z M36,-137 L50,-116 L32,-91 L11,-95 L25,-134Z'), L.c2, 3);
  }
  if (k === 'vesp') { // cream tee, a line of text between two thin lines
    c.strokeStyle = 'rgba(150,135,100,.3)'; c.lineWidth = 3; c.stroke(P2('M-34,-40 Q-6,-30 30,-42 M-30,-20 Q8,-8 44,-24 M-20,0 Q10,8 40,-4 M44,-100 Q40,-92 43,-84')); c.strokeStyle = L.c2; c.lineWidth = 7; c.stroke(P2('M-18,-126 Q5,-98 28,-126')); c.fillStyle = L.skin; c.fill(P2('M-15,-132 Q5,-103 25,-132Z')); c.strokeStyle = 'rgba(90,75,50,.45)'; c.lineWidth = 1.6; c.stroke(P2('M-21,-126 Q5,-93.500 31,-126 M-14.500,-128 Q5,-103 24.500,-128'));
    c.strokeStyle = '#3a2436'; c.lineWidth = 2.2; c.stroke(P2('M-80,-88 Q5,-83 90,-88 M-80,-61 Q5,-56 90,-61')); c.save(); c.translate(10, -71.500); c.scale(f.dir < 0 ? -1 : 1, 1); c.font = '700 19px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17131c'; c.fillText('A.VESPUCCI', 0, 0); c.restore();
  }
  if (k === 'race') { // race shirt, running vest and a finisher's medal
    c.fillStyle = L.skin; c.fill(P2('M-16,-134 Q5,-98 27,-134Z')); c.strokeStyle = '#c9ccd0'; c.lineWidth = 3.5; c.stroke(P2('M-18,-128 Q5,-98 29,-128'));
    c.save(); c.translate(5, -22); c.rotate(.3); c.font = '800 25px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1f4a5c'; upright(c, f, 'RUN', -2, -9); c.fillStyle = '#e2571c'; upright(c, f, '42K', 4, 13); c.restore();
    fs(c, P2('M-20,-138 L-54,-128 L-46,-84 L-52,-40 L-46,16 L-24,16 L-27,-34 L-20,-78 L-13,-112Z M34,-138 L66,-128 L56,-84 L58,-40 L54,16 L36,16 L38,-34 L33,-78 L25,-112Z'), '#1d1d24', 3); c.strokeStyle = '#5a5c69'; c.lineWidth = 2; c.stroke(P2('M-40,-104 L-24,-98 M-42,-90 L-24,-86 M-46,-46 L-28,-46 M-46,-46 L-42,8 M46,-104 L32,-98 M50,-90 L34,-86 M54,-46 L40,-46')); fs(c, P2('M-43,-74 h12 v17 h-12Z'), '#ff6a2b', 2);
    fs(c, P2('M-17,-134 L-5,-134 L9,-70 L1,-66Z'), '#1f63a8', 2.5); fs(c, P2('M31,-134 L19,-134 L3,-68 L11,-66Z'), '#5fbf6a', 2.5); c.strokeStyle = '#ffd84a'; c.lineWidth = 2.5; c.stroke(P2('M25,-128 L8,-72'));
    c.fillStyle = '#f6c52e'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(6, -57, 13, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#a8740c'; c.lineWidth = 2; c.beginPath(); c.arc(6, -57, 8, 0, TAU); c.stroke(); c.fillStyle = '#fff3b8'; c.beginPath(); c.arc(9, -61, 3, 0, TAU); c.fill();
  }
  if (k === 'shirt') {
    c.fillStyle = L.skin; c.fill(P2('M-13,-132 L7,-82 L29,-132Z')); c.strokeStyle = L.shade; c.lineWidth = 2.5; c.stroke(P2('M-2,-110 Q6,-102 15,-110'));
    fs(c, P2('M-20,-136 L-33,-116 L-16,-92 L7,-80 L-8,-134Z M36,-136 L48,-116 L31,-92 L7,-80 L24,-134Z'), L.c2, 3); c.strokeStyle = lit(.26); c.lineWidth = 2.5; c.stroke(P2('M7,-80 L7,14 M-40,-96 Q-32,-60 -36,-20 M50,-96 Q42,-60 45,-22')); c.fillStyle = '#efeae2'; for (const y of [-66, -42, -18]) { c.beginPath(); c.arc(11, y, 3.2, 0, TAU); c.fill(); }
  }
  if (k === 'kit') { c.fillStyle = '#fff'; c.fill(P2('M-20,-128 L6,-100 L32,-128 L26,-132 L6,-112 L-14,-132Z')); c.font = '800 44px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; upright(c, f, L.num, 8, -62); }
  if (k === 'leather') {
    const j = P2('M-22,-132 L-14,14 L36,14 L38,-132Z'); fs(c, j, '#3b0f1a', 3); c.save(); c.clip(j); c.fillStyle = '#c92f3e'; c.font = '800 13px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let r = 0; r < 8; r++) for (let i = 0; i < 4; i++) upright(c, f, 'KC', -14 + i * 18 + (r % 2) * 9, -92 + r * 13); c.restore();
    c.fillStyle = L.skin; c.fill(P2('M-6,-130 L8,-106 L22,-130Z')); fs(c, P2('M-18,-134 L-6,-132 L8,-106 L-2,-94 L-18,-112Z M34,-134 L22,-132 L8,-106 L18,-94 L34,-112Z'), '#fff', 2.5); c.strokeStyle = '#d3202e'; c.lineWidth = 2; c.stroke(P2('M-14,-114 L-2,-99 M30,-114 L18,-99'));
    c.fillStyle = '#101014'; c.fillRect(-16, -1, 54, 12); c.strokeStyle = '#d9d9e0'; c.lineWidth = 3; c.strokeRect(4, 0, 13, 9);
    fs(c, P2('M-22,-134 L-50,-118 L-44,-92 L-20,-80 L-15,-104Z M38,-134 L60,-118 L56,-92 L37,-82 L33,-104Z'), '#35343d', 3);
    c.strokeStyle = lit(.32); c.lineWidth = 2.5; c.stroke(P2('M-21,-78 L-16,12 M39,-80 L37,12 M-44,-114 L-40,-95 M55,-114 L52,-95')); c.stroke(P2('M-46,-62 L-26,-58 L-26,-48 L-46,-52Z')); c.fillStyle = lit(.1); c.beginPath(); c.ellipse(-34, -30, 7, 24, .1, 0, TAU); c.fill();
  }
  if (k === 'hoodie') {
    fs(c, P2('M-20,-134 L2,-30 L14,-30 L38,-134Z'), '#1e2545', 3); c.fillStyle = L.skin; c.fill(P2('M-8,-132 L8,-98 L25,-132Z'));
    fs(c, P2('M-22,-134 L-9,-134 L8,-100 L-3,-86 L-23,-112Z M40,-134 L27,-134 L8,-100 L19,-86 L41,-112Z'), '#fff', 2.5); fs(c, P2('M-24,-136 L-52,-122 L-40,-98 L-20,-102Z M42,-136 L70,-122 L58,-98 L38,-102Z'), '#5b5e69', 3);
    const r = seeded(8); c.strokeStyle = lit(.22); c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 46; i++) { const x = -70 + r() * 40 + (i % 2) * 84, y = -110 + r() * 80; c.moveTo(x, y); c.lineTo(x + 5 + r() * 10, y); } c.stroke();
  }
  if (k === 'bare') {
    c.fillStyle = lit(.16); c.beginPath(); c.ellipse(26, -92, 20, 11, .1, 0, TAU); c.ellipse(-16, -92, 18, 10, -.1, 0, TAU); c.fill();
    strands(c, path, 'rgba(27,19,16,.34)', 80, 7, [-22, -106, 58, 36], 15);
    c.strokeStyle = L.shade; c.lineWidth = 3.2; c.stroke(P2('M-40,-86 Q-26,-62 4,-72 M9,-72 Q36,-62 48,-86 M6,-100 L6,-74')); c.lineWidth = 2.4; c.stroke(P2('M7,-64 L7,-22 M-16,-48 Q-6,-44 3,-47 M11,-47 Q20,-44 29,-48 M-15,-32 Q-6,-28 3,-31 M11,-31 Q20,-28 28,-32')); c.beginPath(); c.arc(7, -17, 2.6, 0, TAU); c.stroke();
    c.fillStyle = L.pants; c.fillRect(-70, -9, 150, 24); c.fillStyle = L.trim; c.fillRect(-70, -9, 150, 6); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(P2('M-70,-10 L80,-10')); c.strokeStyle = '#fff6e3'; c.stroke(P2('M7,-3 L2,9 M9,-3 L15,8'));
  }
  if (k === 'denim') { // open denim jacket, black printed tee
    const q = P2('M-19,-134 L-13,14 L31,14 L36,-134Z'); fs(c, q, '#141217', 3); c.save(); c.clip(q); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 16px "Barlow Condensed",sans-serif'; c.fillStyle = '#8f88cf'; upright(c, f, 'KEFRAYA', 9, -90); c.strokeStyle = '#f2f0f3'; c.lineWidth = 2; c.stroke(P2('M-13,-79 l4,-4 l4,4 l4,-4 l4,4 l4,-4 l4,4 l4,-4 l4,4 l4,-4 l4,4 l4,-4 l4,4')); c.fillStyle = '#f2f0f3'; c.fillRect(-11, -76, 41, 38); c.fillStyle = '#141217'; c.beginPath(); c.arc(20, -57, 12, 0, TAU); c.fill(); c.fill(P2('M-5,-72 l9,5 l-3,9 l7,12 l-6,5 l-8,-14Z')); c.fillStyle = '#f2f0f3'; c.beginPath(); c.arc(20, -57, 5, 0, TAU); c.fill(); c.fillRect(-13, -33, 45, 14); c.fillStyle = '#141217'; c.font = '800 12px "Barlow Condensed",sans-serif'; upright(c, f, 'LEBANON', 9, -25.5); c.restore();
    c.fillStyle = L.skin; c.fill(P2('M-11,-136 Q7,-104 26,-136Z')); c.strokeStyle = '#2c2a31'; c.lineWidth = 3.5; c.stroke(P2('M-13,-130 Q7,-103 28,-130'));
    c.fillStyle = 'rgba(160,200,222,.42)'; c.beginPath(); c.ellipse(-36, -88, 12, 22, .1, 0, TAU); c.ellipse(-32, -14, 11, 16, 0, 0, TAU); c.ellipse(50, -84, 9, 22, -.1, 0, TAU); c.ellipse(44, -12, 8, 15, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(214,190,140,.65)'; c.lineWidth = 1.8; c.setLineDash([4, 3]); c.stroke(P2('M-24,-104 L-18,12 M41,-104 L36,12 M-60,-70 L-24,-64 M42,-64 L62,-70')); c.setLineDash([]);
    fs(c, P2('M-20,-138 L-46,-122 L-33,-94 L-15,-110Z M37,-138 L62,-122 L49,-94 L31,-110Z'), '#33586f', 3); c.fillStyle = '#c9b48a'; for (const y of [-80, -52, -24]) { c.beginPath(); c.arc(-20 + (y + 80) * .05, y, 2.8, 0, TAU); c.fill(); }
  }
  if (k === 'puffer') { // open white puffer with a denim lining over a white tee
    const seam = P2('M-80,-92 Q-50,-82 -14,-94 M-80,-64 Q-50,-53 -14,-66 M-80,-36 Q-48,-25 -12,-38 M-80,-8 Q-46,2 -10,-10 M30,-94 Q58,-82 90,-94 M30,-66 Q58,-54 90,-66 M29,-38 Q56,-26 90,-38 M28,-10 Q54,2 90,-10');
    c.strokeStyle = 'rgba(120,116,128,.2)'; c.lineWidth = 11; c.save(); c.translate(0, 5); c.stroke(seam); c.restore(); c.strokeStyle = '#a7a39b'; c.lineWidth = 2.4; c.stroke(seam);
    fs(c, P2('M-27,-138 L-20,-60 L-17,16 L36,16 L40,-60 L44,-138Z'), '#6f8bb0', 3); c.strokeStyle = 'rgba(235,240,250,.6)'; c.lineWidth = 1.7; c.setLineDash([4, 3]); c.stroke(P2('M-21,-128 L-14,-60 L-12,14 M38,-128 L34,-60 L31,14')); c.setLineDash([]);
    fs(c, P2('M-15,-138 L-9,-60 L-6,16 L22,16 L25,-60 L31,-138Z'), '#fdfcf8', 2.5); c.strokeStyle = 'rgba(120,116,128,.35)'; c.lineWidth = 2.4; c.stroke(P2('M-4,-84 L0,-50 M21,-58 L17,-22')); c.fillStyle = L.skin; c.fill(P2('M-13,-138 Q8,-102 29,-138Z')); c.strokeStyle = '#cfcac0'; c.lineWidth = 4; c.stroke(P2('M-14,-132 Q8,-100 30,-132'));
    c.fillStyle = '#c9ced8'; c.strokeStyle = INK; c.lineWidth = 2; for (const y of [-72, -30]) { c.beginPath(); c.arc(32, y, 3.6, 0, TAU); c.fill(); c.stroke(); } c.strokeStyle = '#7b7f88'; c.lineWidth = 3; c.setLineDash([2.5, 2]); c.stroke(P2('M-28,-128 L-21,-60 L-18,16 M45,-128 L41,-60 L37,16')); c.setLineDash([]);
  }
  if (k === 'track') { // zipped jacket with grey piping, collar open over a striped tee
    const tee = P2('M-24,-140 L5,-62 L36,-140Z'); fs(c, tee, '#b7ad9f', 3); c.save(); c.clip(tee); c.strokeStyle = '#4c463f'; c.lineWidth = 3; c.beginPath(); for (let y = -98; y < -56; y += 9) { c.moveTo(-30, y); c.quadraticCurveTo(5, y + 7, 40, y); } c.stroke(); c.fillStyle = L.skin; c.fill(P2('M-15,-140 Q7,-100 30,-140Z')); c.strokeStyle = '#968b7c'; c.lineWidth = 5; c.stroke(P2('M-17,-136 Q7,-98 32,-136')); c.restore();
    c.strokeStyle = '#4a4b59'; c.lineWidth = 6; c.stroke(P2('M5,-62 L6,16')); c.strokeStyle = '#8d90a0'; c.lineWidth = 2.6; c.setLineDash([2.5, 2.5]); c.stroke(P2('M5,-62 L6,16')); c.setLineDash([]); fs(c, P2('M1,-62 h8 l1,14 h-10Z'), '#9b9eac', 2);
    c.strokeStyle = '#8f92a1'; c.lineWidth = 2.8; c.stroke(P2('M-31,-112 C-34,-82 -44,-50 -46,16 M43,-112 C48,-82 54,-50 58,16')); c.strokeStyle = lit(.07); c.lineWidth = 5; c.stroke(P2('M-14,-50 Q-20,-20 -16,10 M26,-54 Q30,-24 26,6'));
    if (v === 'burst') { fs(c, P2('M-22,-66 L-6,-58 L4,-74 L16,-58 L34,-68 L36,-46 L54,-40 L44,-22 L56,-6 L36,-2 L30,14 L-18,14 L-22,-2 L-40,-8 L-28,-26 L-38,-44 L-20,-48Z'), L.skin, 3.5); c.strokeStyle = L.shade; c.lineWidth = 3.4; c.beginPath(); c.arc(8, -14, 4.5, .2, 3); c.moveTo(-14, -34); c.quadraticCurveTo(8, -26, 32, -36); c.stroke(); c.fillStyle = 'rgba(28,20,24,.42)'; for (const [x, y, q] of [[-14, -46, 8], [32, -22, 9], [-22, -10, 7]]) { c.beginPath(); c.ellipse(x, y, q, q * .6, .4, 0, TAU); c.fill(); } fs(c, P2('M14,-52 C22,-58 32,-50 26,-44 C26,-38 20,-38 20,-44 C14,-44 10,-48 14,-52Z'), '#fff8e8', 2); }
  }
  if (k === 'funnel') { c.strokeStyle = lit(.2); c.lineWidth = 2.5; c.stroke(P2('M-44,-108 Q-20,-88 5,-90 Q30,-88 48,-108 M5,-90 L5,12')); }
  // shadow plane on the far-from-light side
  c.fillStyle = 'rgba(15,5,25,.24)'; c.fill(P2(`M${-s - 12},-130 L${-s + 16},-130 C${-s + 6},-70 ${-w + 14},-30 ${-w + 18},14 L${-s - 12},14Z`));
  c.restore();
  if (k === 'puffer') { fs(c, P2(`M-20,${y0 + 14} C-50,${y0 + 8} -56,${y0 - 14} -46,${y0 - 30} C-40,${y0 - 40} -26,${y0 - 38} -22,${y0 - 28} C-26,${y0 - 12} -22,${y0} -14,${y0 + 8}Z M36,${y0 + 14} C60,${y0 + 8} 64,${y0 - 14} 55,${y0 - 28} C49,${y0 - 38} 37,${y0 - 36} 34,${y0 - 28} C38,${y0 - 12} 35,${y0} 28,${y0 + 8}Z`), L.c1, 3.5); c.strokeStyle = '#a7a39b'; c.lineWidth = 2.4; c.stroke(P2(`M-46,${y0 - 12} Q-36,${y0 - 8} -26,${y0 - 14} M-40,${y0 + 4} Q-32,${y0 + 4} -22,${y0 - 3} M54,${y0 - 12} Q46,${y0 - 8} 37,${y0 - 14} M50,${y0 + 4} Q42,${y0 + 4} 34,${y0 - 3}`)); }
  if (k === 'track') { if (f.bel > 1) gut(c, f, L); fs(c, P2(`M-16,${y0 + 10} L-50,${y0 + 2} L-42,${y0 - 34} L-22,${y0 - 26} C-24,${y0 - 6} -14,${y0 + 14} 2,${y0 + 42} L-8,${y0 + 34}Z M34,${y0 + 8} L62,${y0} L53,${y0 - 33} L35,${y0 - 26} C37,${y0 - 6} 26,${y0 + 16} 8,${y0 + 42} L20,${y0 + 32}Z`), L.c2, 3.5); c.strokeStyle = '#787b8a'; c.lineWidth = 2; c.stroke(P2(`M-45,${y0 - 2} L-38,${y0 - 28} M56,${y0 - 3} L49,${y0 - 27}`)); }
  if (L.big) belly(c, f, L);
  if (k === 'funnel') fs(c, P2(`M-24,${y0 - 6} C-24,${y0 - 24} -20,${y0 - 30} -18,${y0 - 32} L24,${y0 - 32} C28,${y0 - 24} 30,${y0 - 14} 30,${y0 - 6} C14,${y0 + 6} -8,${y0 + 6} -24,${y0 - 6}Z`), '#292932');
}
// Wael's poncho. f.open 0..1 = thrown back over the shoulder to free the guns, f.pw = the wind in it
const WOOL = '#e9dfc2', WOOLD = '#4c4524';
function poncho(c, f, L, path, s) {
  const o = f.open || 0, w = f.pw || 0, lx = -s - 22 - o * 6 + w * 3, ly = 2 - o * 50, rx = s + 21 + w * 5, ry = 0, hem = q => `C${lx + 26},${ly + 24 - q + o * 14} ${-6 + w * 4},${27 - q} ${8 + w * 5},${28 - q} C${30 + w * 4},${27 - q} ${rx - 24},${ry + 20 - q} ${rx},${ry - q}`;
  fs(c, path, L.c1); c.save(); c.clip(path); c.fillStyle = 'rgba(15,5,25,.24)'; c.fillRect(-90, -140, 60, 170); fs(c, P2('M-90,-16 h190 v19 h-190Z'), '#5a3318', 3); c.fillStyle = '#e6bd4c'; c.strokeStyle = INK; c.lineWidth = 1.6; for (let x = -52; x < 60; x += 9) { c.beginPath(); c.roundRect(x, -14, 5.500, 14, 2); c.fill(); c.stroke(); } c.restore();
  const p = P2(`M-19,-125 C-34,-120 ${-s - 4},-112 ${-s - 9},-88 C${-s - 15},-60 ${lx - 1},${ly - 34} ${lx},${ly} ${hem(0)} C${rx + 1},-36 ${s + 13},-62 ${s + 8},-88 C${s + 3},-112 38,-120 25,-125 C18,-112 -10,-112 -19,-125Z`); fs(c, p, L.pon, 4);
  c.save(); c.clip(p); // folds, then the woven border and the pattern down the front
  c.strokeStyle = 'rgba(40,30,8,.3)'; c.lineWidth = 5; c.stroke(P2(`M-26,-104 C-40,-70 -46,-40 -44,${ly + 14} M34,-104 C44,-70 50,-40 48,16 M-6,-60 C-12,-30 -14,0 -12,26`)); c.strokeStyle = lit(.09); c.stroke(P2('M26,-96 C34,-66 38,-30 36,22'));
  for (const [q, lw, col] of [[14, 12, WOOL], [14, 2.4, WOOLD], [27, 2.600, WOOL]]) { c.strokeStyle = col; c.lineWidth = lw; if (q === 14 && lw < 5) c.setLineDash([5, 5]); c.stroke(P2(`M${lx},${ly - q} ${hem(q)}`)); c.setLineDash([]); }
  c.save(); c.transform(1, 0, w * .04, 1, 0, 0); c.fillStyle = WOOL; for (const x of [-17, 27]) { c.fillRect(x - 1.500, -128, 3, 150); } c.beginPath(); for (let y = -92; y < 8; y += 21) for (const k of [1, .45]) { c.moveTo(6, y - 9 * k); c.lineTo(6 + 11 * k, y); c.lineTo(6, y + 9 * k); c.lineTo(6 - 11 * k, y); c.closePath(); } c.fill('evenodd'); c.restore();
  c.fillStyle = 'rgba(15,5,25,.22)'; c.fill(P2(`M-110,-130 L-26,-130 C-42,-80 -48,-40 -44,40 L-110,40Z`)); c.restore();
  fs(c, P2('M-20,-138 L-33,-122 L-14,-104 L6,-110 L-8,-134Z M34,-138 L42,-122 L26,-104 L7,-110 L22,-134Z'), L.c1, 3);
}
// the part of it that lies over an arm: s shoulder, e elbow
function drape(c, s, e, L, far) {
  const n = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, u = [(e[0] - s[0]) / n, (e[1] - s[1]) / n], up = [u[1], -u[0]], g = Math.abs(u[0]), at = (k, h, y = 0) => [s[0] + u[0] * k + up[0] * h, s[1] + u[1] * k + up[1] * h + y], q = far ? 15 : 21;
  const a = at(-12, q), b = at(46, q - 2), d = at(50, -q + 1, 22 * g), z = at(-14, -q + 1, 46 * g), m = at(20, -q - 2, 42 * g), p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...at(18, q + 3), ...b); p.quadraticCurveTo(...at(56, 0, 8 * g), ...d); p.quadraticCurveTo(...m, ...z);
  c.fillStyle = L.pon; c.fill(p); c.save(); c.clip(p); for (const [k, w, col] of [[37, 9, WOOL], [37, 2.2, WOOLD], [26, 2.4, WOOL]]) { c.strokeStyle = col; c.lineWidth = w; if (w < 2.3) c.setLineDash([4, 4]); c.beginPath(); c.moveTo(...at(k, q + 4)); c.quadraticCurveTo(...at(k + 7, 0, 8 * g), ...at(k + 3, -q - 4, 26 * g)); c.stroke(); c.setLineDash([]); } c.fillStyle = far ? 'rgba(15,5,25,.3)' : 'rgba(15,5,25,.12)'; if (far) c.fill(p); else { c.beginPath(); c.moveTo(...at(-20, -4)); c.lineTo(...at(60, -4, 6 * g)); c.lineTo(...at(60, -60, 60 * g)); c.lineTo(...at(-20, -60, 60 * g)); c.fill(); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 3.8; c.lineCap = c.lineJoin = 'round'; c.stroke(p);
}
// a long-barrelled revolver pointing right, the hand at 0,0
function revolver(c) {
  c.save(); c.scale(1.18, 1.18); c.lineJoin = c.lineCap = 'round'; const g = c.createLinearGradient(0, -28, 0, -4); g.addColorStop(0, '#dfe5ee'); g.addColorStop(.45, '#8e98a9'); g.addColorStop(1, '#4d5564');
  c.strokeStyle = INK; c.lineWidth = 6.500; c.stroke(P2('M4,-5 C5,7 20,7 21,-5')); c.strokeStyle = '#7d8798'; c.lineWidth = 2.800; c.stroke(P2('M4,-5 C5,7 20,7 21,-5 M12,-5 Q9,0 12,3'));
  fs(c, P2('M-9,-13 C-7,-3 -13,8 -18,21 C-12,28 -2,28 2,22 C1,10 6,3 5,-6Z'), '#9a5b2b', 3.200); c.strokeStyle = 'rgba(60,25,5,.5)'; c.lineWidth = 1.800; c.stroke(P2('M-4,-2 Q-8,10 -12,20'));
  fs(c, P2('M22,-15 h36 v6 h-36Z'), '#6b7485', 2.600); fs(c, P2('M20,-26 L78,-25 L78,-14.500 L20,-14Z'), g, 3.200); fs(c, P2('M70,-25 l2,-6 h4 v6Z'), '#4d5564', 2.200);
  fs(c, P2('M-8,-27 L-15,-37 L-8,-39 L0,-27Z'), '#6b7485', 2.600); fs(c, P2('M-9,-28 L24,-28 L24,-5 L-3,-5 C-9,-9 -11,-18 -9,-28Z'), g, 3.200); fs(c, P2('M1,-26 h20 q3,0 3,3 v14 q0,3 -3,3 h-20 q-3,0 -3,-3 v-14 q0,-3 3,-3Z'), '#aab3c2', 2.800); c.strokeStyle = 'rgba(30,30,45,.6)'; c.lineWidth = 2.200; c.stroke(P2('M3,-20 h15 M3,-13.500 h15')); c.strokeStyle = lit(.6); c.lineWidth = 1.800; c.stroke(P2('M28,-23 H72')); c.restore();
}
// Raghid's belly while he eats: the jacket opens and the striped tee stretches. f.hot = how close it is to going off
function gut(c, f, L) {
  const e = f.bel, w = f.bw || 0, R = 42 + e * .74, x = 14 + e * .5, y = -36 - e * .12, rx = R * (1.02 + w), ry = R * (.94 - w), p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, TAU);
  fs(c, p, '#b7ad9f', 5); c.save(); c.clip(p); c.strokeStyle = '#4c463f'; c.lineWidth = 3 + e * .03; c.beginPath(); for (let i = -5; i < 5; i++) { const q = y + i * ry / 5; c.moveTo(x - rx, q); c.quadraticCurveTo(x + rx * .2, q + ry * .2, x + rx, q - ry * .03); } c.stroke();
  c.fillStyle = L.skin; c.beginPath(); c.ellipse(x + rx * .06, y + ry * 1.1, rx * .95, ry * .56, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(); c.strokeStyle = L.shade; c.lineWidth = 5; c.beginPath(); c.arc(x + rx * .2, y + ry * .78, 6, .3, 2.9); c.stroke();
  if (f.hot) { c.fillStyle = `rgba(255,60,20,${f.hot})`; c.fill(p); } c.fillStyle = 'rgba(255,255,255,.24)'; c.beginPath(); c.ellipse(x + rx * .4, y - ry * .5, rx * .26, ry * .16, .5, 0, TAU); c.fill();
  c.fillStyle = L.c1; c.beginPath(); c.ellipse(x - rx * 1.02, y - ry * .1, rx * .44, ry * 1.08, .1, 0, TAU); c.fill(); c.strokeStyle = '#8d90a0'; c.lineWidth = 5; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]); c.restore();
}
// one chicken tawouk wrap standing up, about 100 high
// Haysam's squirrel from the side. mode: run | bite (x, y = its teeth, h = swing) | fly (h = spin). It looks to dir
const SQ = { fur: '#c2702f', dark: '#8f4a20', cream: '#fbdcab' };
function squirrel(c, x, y, dir, mode, t, h = 0, s = 1.08) {
  const bite = mode === 'bite', fly = mode === 'fly', w = Math.sin(t * (bite ? .8 : .55)), leg = (x, y, a, l) => { const b = [x + Math.sin(a) * l, y + Math.cos(a) * l]; seg(c, [x, y], b, 8, SQ.fur); fs(c, P2(`M${b[0] - 7},${b[1]} a7,5.500 0 1 0 14,0 a7,5.500 0 1 0 -14,0Z`), SQ.cream, 2.6); };
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineJoin = c.lineCap = 'round'; c.rotate(bite ? -Math.PI / 2 - h : h); if (bite) c.translate(-60, 3);
  c.save(); c.translate(-24, 8); c.rotate((fly ? -.5 : bite ? -.25 : 0) + w * .16); fs(c, P2('M4,10 C-24,22 -58,6 -60,-26 C-62,-62 -26,-78 -12,-58 C-4,-44 -16,-32 -26,-38 C-32,-26 -22,-10 6,-10Z'), SQ.dark, 4); c.strokeStyle = '#c98249'; c.lineWidth = 5; c.stroke(P2('M-12,8 C-36,6 -48,-14 -45,-34 C-43,-50 -32,-58 -24,-54')); c.restore();
  const r = mode === 'run' ? Math.sin(t * .75) : w; leg(-14, 14, fly ? -1.1 : bite ? -.3 - r * .9 : r * .95, 19); leg(16, 10, fly ? 1.2 : bite ? .8 + r * .7 : -r * .95, 18);
  fs(c, P2('M-33,4 C-36,-20 -8,-28 16,-23 C31,-19 35,-2 27,10 C18,24 -10,28 -22,22 C-31,18 -33,12 -33,4Z'), SQ.fur, 4); c.fillStyle = SQ.cream; c.fill(P2('M-20,18 C-8,9 14,9 25,5 C20,19 -8,25 -20,18Z'));
  leg(-20, 14, fly ? -.7 : bite ? .5 + r * .9 : -r * .95, 20); leg(10, 11, fly ? .8 : bite ? 1.5 - r * .7 : r * .95, 19);
  fs(c, P2('M34,-36 L41,-58 L49,-35Z'), SQ.dark, 3.5); fs(c, P2('M14,-18 C11,-38 34,-48 49,-38 C57,-32 66,-24 68,-17 C69,-10 61,-6 52,-5 C44,4 22,4 14,-18Z'), SQ.fur, 4); fs(c, P2('M20,-30 L20,-57 L36,-39Z'), SQ.fur, 3.5); c.strokeStyle = SQ.dark; c.lineWidth = 4; c.stroke(P2('M20,-57 l-5,-9 M20,-57 l2,-10 M41,-58 l1,-9'));
  c.fillStyle = SQ.cream; c.fill(P2('M36,-10 C38,-19 54,-20 64,-13 C62,-8 56,-7 51,-7 C46,-2 38,-3 36,-10Z')); fs(c, P2(fly ? 'M42,-8 C44,15 66,13 64,-9 C58,-6 48,-6 42,-8Z' : 'M46,-7 C49,3 60,3 62,-8 C58,-6 50,-6 46,-7Z'), '#5d1420', 3); fs(c, P2(bite ? 'M53,-8 h9 v11 h-9Z' : 'M52,-8 h10 v9 h-10Z'), '#fff', 2.4); c.fillStyle = INK; c.beginPath(); c.arc(67, -17, 4.6, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(45, -26, fly ? 9 : 7.5, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(47.5, -25, 3.4, 0, TAU); c.fill(); if (!fly) { c.lineWidth = 5; c.stroke(P2('M35,-39 L55,-30')); }
  c.restore();
}
// the same squirrel holding on to a face, seen from behind. look = it turns round to grin at you, sit = crouching for the kick
function squirrelBack(c, x, y, a, s, t, look, sit) {
  const w = Math.sin(t * .3), k = look || sit ? 0 : Math.sin(t * .95), arm = (sx, sy, ex, ey) => { seg(c, [sx, sy], [ex, ey], 11, SQ.fur); fs(c, P2(`M${ex - 8},${ey} a8,7 0 1 0 16,0 a8,7 0 1 0 -16,0Z`), SQ.cream, 2.8); };
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s * (1 - sit * .22)); c.lineJoin = c.lineCap = 'round';
  arm(-20, 22, -44, 38 - k * 5); arm(20, 22, 44, 38 + k * 5); arm(-20, -14, -50, -26 + k * 17); arm(20, -14, 50, -26 - k * 17);
  fs(c, P2('M-31,20 C-36,-10 -22,-32 0,-32 C22,-32 36,-10 31,20 C28,42 -28,42 -31,20Z'), SQ.fur, 4); c.strokeStyle = 'rgba(80,38,14,.5)'; c.lineWidth = 7; c.stroke(P2('M0,-20 C2,-4 2,8 0,20'));
  c.save(); c.translate(0, 34); c.rotate(w * .28); fs(c, P2('M-11,-8 C-14,10 -40,18 -44,44 C-46,72 -10,82 0,62 C6,46 -8,38 -16,46 C-14,34 8,26 12,-6 C6,-14 -6,-14 -11,-8Z'), SQ.dark, 4); c.strokeStyle = '#d9925a'; c.lineWidth = 5; c.stroke(P2('M-4,8 C-10,22 -32,28 -32,48 C-32,60 -22,66 -12,64')); c.restore();
  c.save(); c.translate(0, -30); c.rotate(look ? .12 : k * .13); for (const m of [-1, 1]) { c.save(); c.scale(m, 1); fs(c, P2('M8,-22 L20,-50 L27,-14Z'), SQ.fur, 3.5); c.strokeStyle = SQ.dark; c.lineWidth = 4; c.stroke(P2('M20,-50 l-2,-10 M20,-50 l5,-8')); c.restore(); }
  fs(c, P2('M-27,-6 C-28,-36 28,-36 27,-6 C26,16 -26,16 -27,-6Z'), SQ.fur, 4);
  if (look) { c.fillStyle = SQ.cream; c.fill(P2('M-17,2 C-14,-8 14,-8 17,2 C15,14 -15,14 -17,2Z')); for (const m of [-1, 1]) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(m * 11, -11, 7.5, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(m * 9.5, -10, 3.4, 0, TAU); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(m * 20, -24); c.lineTo(m * 4, -17); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 3; c.stroke(P2('M-13,2 C-6,9 6,9 13,2')); fs(c, P2('M-6,4 h12 v11 h-12Z'), '#fff', 2.4); c.lineWidth = 2; c.stroke(P2('M0,4 V15')); c.fillStyle = INK; c.beginPath(); c.arc(0, -2, 4.5, 0, TAU); c.fill(); }
  c.restore(); c.restore();
}
function wrapShape(c, s = 1) {
  c.save(); c.scale(s, s); for (const [x, y, r, col] of [[-9, -42, 9, '#d8873a'], [8, -45, 10, '#e29a48'], [0, -50, 8, '#c8742c']]) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); } fs(c, P2('M10,-46 l5,-18 l6,2 l-4,18Z M-14,-46 l-6,-14 l6,-3 l5,15Z'), '#f4d264', 2.5); fs(c, P2('M-4,-44 a8,5 0 1 0 16,0 a8,5 0 1 0 -16,0Z'), '#7cae3e', 2.5); c.fillStyle = '#fff8e8'; c.beginPath(); c.ellipse(-8, -37, 8, 5, .2, 0, TAU); c.fill();
  fs(c, P2('M-19,-38 C-14,-31 14,-31 19,-38 L16,44 C10,51 -10,51 -16,44Z'), '#ecc384', 4); c.strokeStyle = '#a56b2c'; c.lineWidth = 3.4; c.stroke(P2('M-12,-24 L12,-16 M-12,-12 L12,-4')); fs(c, P2('M-20,-2 L-10,-10 L0,-2 L10,-10 L20,-2 L16,46 C10,53 -10,53 -16,46Z'), '#fffdf6', 3.5); c.fillStyle = '#d3262b'; c.fill(P2('M-18.500,10 h37 l-1.500,20 h-34Z')); c.fillStyle = '#fff'; c.font = '800 13px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TAWOUK', 0, 21); c.restore();
}
// Shado's belly. f.bel is how much the super has added, f.bw is the wobble
function belly(c, f, L) {
  const e = f.bel || 0, w = f.bw || 0, R = 50 + e * .66, x = 20 + e * .5, y = -34 - e * .12, rx = R * (1.02 + w), ry = R * (.92 - w), p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (e < 14) { // zipped hoodie over the belly: outline only the front edge so it joins the chest
    c.fillStyle = L.c1; c.fill(p); c.save(); c.clip(p); c.fillStyle = 'rgba(15,5,25,.17)'; c.beginPath(); c.ellipse(x - 34, y + 14, 34, ry, 0, 0, TAU); c.fill(); c.fillStyle = lit(.22); c.beginPath(); c.ellipse(x + 22, y - 18, 16, 13, .3, 0, TAU); c.fill(); c.strokeStyle = '#62656f'; c.lineWidth = 3; c.stroke(P2(`M9,-82 Q${x + 12},${y} ${x - 4},${y + ry}`)); c.strokeStyle = L.c2; c.lineWidth = 3; c.stroke(P2(`M${x - 38},${y + 32} Q${x - 26},${y + 6} ${x - 8},${y + 8} M${x + 14},${y + 8} Q${x + 34},${y + 10} ${x + 40},${y + 26}`)); c.restore();
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, rx, ry, 0, -1.15, 2.75); c.stroke(); return;
  }
  fs(c, p, '#26305c', 5); c.save(); c.clip(p);
  c.fillStyle = L.skin; c.beginPath(); c.ellipse(x + rx * .08, y + ry * 1.12, rx * .98, ry * .62, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = L.shade; c.lineWidth = 5; c.beginPath(); c.arc(x + rx * .22, y + ry * .74, 6, .3, 2.9); c.stroke();
  c.strokeStyle = '#46529a'; c.lineWidth = 3.5; c.stroke(P2(`M${x - rx * .5},${y - ry * .55} Q${x + rx * .1},${y - ry * .28} ${x + rx * .75},${y - ry * .5} M${x - rx * .7},${y} Q${x + rx * .1},${y + ry * .3} ${x + rx * .9},${y - ry * .02}`));
  c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(x + rx * .42, y - ry * .5, rx * .26, ry * .17, .5, 0, TAU); c.fill(); c.fillStyle = 'rgba(15,5,25,.22)'; c.beginPath(); c.ellipse(x - rx * .8, y, rx * .45, ry * 1.1, 0, 0, TAU); c.fill();
  c.fillStyle = L.c1; c.beginPath(); c.ellipse(x - rx * 1.05, y - ry * .1, rx * .42, ry * 1.05, .1, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(); c.restore();
}
function drawFighter(c, f, time) {
  if (f.gone) return;
  const L = lookOf(f.id, f.v), p = f.pose, v = f.v || '', j = joints(f), K = scale(f);
  // floor shadow
  const sh = 1 / (1 + Math.abs(f.y) / 220); c.fillStyle = 'rgba(8,2,16,.42)'; c.beginPath(); c.ellipse(f.x, GY + 14, 78 * sh * K, 13 * sh * K, 0, 0, TAU); c.fill();
  c.save(); c.translate(f.x + (f.shk ? (Math.random() - .5) * 9 : 0), GY + f.y); c.scale(f.dir * K * (f.sq ? 1.3 - f.sq * .3 : 1), K * (f.sq || 1)); c.translate(0, -j.hip); c.rotate(p.r); c.lineJoin = 'round';
  const arm = v === 'armor', sk = arm ? '#e6ab36' : L.skin, b = L.b;
  const rb = v === 'ghutra' ? ['#faf8f2', '#d3ccbe', INK] : v === 'slasher' ? ['#1d1826', '#4b3d6b', '#6f5c9e'] : v === 'coat' ? ['#1c2338', '#3a4666', INK] : v === 'spy' ? ['#c79d66', '#8a6636', INK] : null, slv = arm ? '#c5232a' : rb ? rb[0] : L.c1, pan = arm ? '#c5232a' : L.pants, fl = { ...L }; if (arm) { fl.shoe = '#a4161c'; fl.laces = 0; }
  const drawArm = (s, e, h, a, far) => {
    if (f.hide === 'A' || f.hide === (far ? 'F' : 'N')) return; // A = both arms, the super draws its own
    const c1 = slv, c2 = L.sleeve === 'long' || rb || arm ? (arm ? '#e6ab36' : slv) : sk;
    if (c2 === sk && !arm) { limb(c, s, e, h, 23 * b, 19 * b, sk, sk); if (L.sleeve !== 'none') seg(c, s, mix(s, e, L.slen || .55), 28 * b, L.top === 'atleti' ? (far ? '#d5202f' : '#fff') : L.slv || c1); if (L.top === 'camo' && !far) { const m = mix(s, e, .5); c.save(); c.translate(...m); c.rotate(-Math.atan2(e[0] - s[0], e[1] - s[1])); if (e[1] < s[1] - 20) c.rotate(Math.PI); c.fillStyle = INK; c.fillRect(-13.500, -9.500, 27, 19); lebFlag(c, 23, 15); c.restore(); } if (L.top === 'atleti') { c.strokeStyle = '#d5202f'; c.lineWidth = 9; c.beginPath(); c.moveTo(...s); c.lineTo(...mix(s, e, .6)); c.stroke(); } }
    else { limb(c, s, e, h, 27 * b, 23 * b, c1, c2); if (!arm) seg(c, mix(e, h, .82), mix(e, h, .86), 17, v === 'slasher' ? '#4a2478' : v === 'spy' ? '#8a6636' : L.c2); }
    if (L.top === 'puffer') { c.strokeStyle = 'rgba(120,116,128,.6)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); for (const [p0, p1, q, w] of [[s, e, .3, 14], [s, e, .72, 13], [e, h, .2, 12], [e, h, .5, 11]]) { const m = mix(p0, p1, q), n = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, u = [(p1[0] - p0[0]) / n, (p1[1] - p0[1]) / n], z = w * b; c.moveTo(m[0] - u[1] * z, m[1] + u[0] * z); c.quadraticCurveTo(m[0] + u[0] * 6, m[1] + u[1] * 6, m[0] + u[1] * z, m[1] - u[0] * z); } c.stroke(); } // quilted sleeves
    if (L.band) seg(c, mix(e, h, .6), mix(e, h, .76), 21 * b, L.band);
    if (L.cuff) seg(c, mix(s, e, .55), mix(s, e, .6), 27 * b, L.c2);
    if (L.watch && !far) { seg(c, mix(e, h, .72), mix(e, h, .78), 21, L.watch === 1 ? '#17171c' : L.watch); if (L.watch !== 1) { const m = mix(e, h, .75); c.fillStyle = '#15161c'; c.strokeStyle = '#eef1f6'; c.lineWidth = 3; c.beginPath(); c.arc(m[0], m[1], 8, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(m[0], m[1] - 4.5); c.lineTo(m[0], m[1]); c.lineTo(m[0] + 3.5, m[1] + 1); c.stroke(); } }
    if (far) { c.strokeStyle = 'rgba(15,5,25,.22)'; c.lineWidth = 27 * b; c.beginPath(); c.moveTo(...s); c.lineTo(...e); c.lineTo(...h); c.stroke(); }
    fist(c, h, arm ? '#c5232a' : v === 'slasher' ? '#8f1d3a' : sk, a);
  };
  const drawLeg = (o, k, q, a, far) => {
    if (L.shorts) { limb(c, o, k, q, 30 * b, 23 * b, sk, sk); if (L.sock) seg(c, mix(k, q, .35), q, 24 * b, L.sock); seg(c, o, mix(o, k, L.slong || .78), 38 * b, pan); if (L.trim) { c.strokeStyle = L.trim; c.lineWidth = 8; c.beginPath(); c.moveTo(...mix(o, k, .1)); c.lineTo(...mix(o, k, .86)); c.stroke(); } }
    else limb(c, o, k, q, 37 * b, 28 * b, pan, arm ? '#e6ab36' : pan); if (L.boot) seg(c, mix(k, q, .66), q, 26 * b, L.boot);
    if (far) { c.strokeStyle = 'rgba(15,5,25,.25)'; c.lineWidth = 34 * b; c.beginPath(); c.moveTo(...o); c.lineTo(...k); c.lineTo(...q); c.stroke(); }
    foot(c, [q[0], q[1] + 2], Math.abs(p.r) > .4 ? 0 : -Math.max(0, Math.abs(a) > .75 ? a : 0), fl, time);
  };
  drawArm(j.sF, j.eF, j.hF, p.aF[1], 1); if (L.pon) drape(c, j.sF, j.eF, L, 1);
  drawLeg([15, 0], j.kF, j.fF, p.lF[1], 1); drawLeg([-15, 0], j.kN, j.fN, p.lN[1], 0);
  if (L.pon) { c.save(); c.translate(-20, 2); c.rotate(-p.lN[0]); if (!f.guns) { c.save(); c.beginPath(); c.rect(-50, -40, 100, 66); c.clip(); c.translate(-18, 14); c.rotate(1.5); c.scale(.9, .9); revolver(c); c.restore(); } fs(c, P2('M-17,20 L17,18 L14,58 L6,76 L-5,76 L-13,58Z'), '#7a4724', 3.5); c.strokeStyle = '#e2b36a'; c.lineWidth = 1.800; c.setLineDash([4, 3]); c.stroke(P2('M-12,25 L-9,57 L-3,71 M12,24 L10,57 L4,71')); c.setLineDash([]); fs(c, P2('M-19,34 L18,32 L18,40 L-18,42Z'), '#4d2b14', 2.4); c.restore(); } // holster on the thigh
  if (rb) { const long = v === 'coat' || v === 'spy', sp = long ? 9 : 24, lo = Math.min(j.fN[0], j.kN[0]) - sp, hi = Math.max(j.fF[0], j.kF[0]) + sp, y = Math.max(j.fN[1], j.fF[1]) - (long ? 27 : 14); let hem = `Q${(lo + hi) / 2},${y + 14} ${hi},${y}`; if (v === 'slasher') { hem = ''; for (let i = 1; i <= 8; i++) hem += `L${lo + (hi - lo) * i / 8},${i === 8 ? y : y + (i % 2 ? -14 : 9)} `; } const r = P2(`M-40,-14 C-46,30 ${lo},${y - 40} ${lo},${y} ${hem} C${hi},${y - 40} 46,30 40,-14Z`); fs(c, r, rb[0], v === 'slasher' ? 4 : 3.5, rb[2]); if (v === 'coat') { c.save(); c.clip(r); c.strokeStyle = rb[1]; c.lineWidth = 3; c.beginPath(); for (let q = 6; q < y; q += 19) { c.moveTo(lo - 9, q); c.quadraticCurveTo((lo + hi) / 2, q + 13, hi + 9, q); } c.stroke(); c.strokeStyle = '#aab4d0'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(4, -14); c.lineTo((lo + hi) / 2, y + 14); c.stroke(); c.restore(); } c.strokeStyle = rb[1]; c.lineWidth = 2.5; if (v !== 'coat') c.stroke(P2(`M-12,10 L${lo + 20},${y - 6} M14,10 L${hi - 24},${y - 6} M3,0 L${(lo + hi) / 2},${y}`)); }
  c.save(); c.rotate(p.l); torso(c, f, L, v); c.restore();
  // head
  c.save(); c.translate(...j.head); c.rotate(p.l * .5 + p.h); if (f.big) c.scale(f.big, f.big); c.drawImage(headSprite(f.id, f.mood, v), -SW / 2, -132, SW, SH); c.restore();
  drawArm(j.sN, j.eN, j.hN, p.aN[1], 0); if (L.pon) drape(c, j.sN, j.eN, L, 0);
  if (f.stain) { c.globalAlpha = .55; c.fillStyle = f.stain; for (const [x, y, r] of [[-14, -70, 13], [18, -46, 9], [6, -98, 7], [-6, 30, 9], [12, -170, 8], [-18, -200, 6]]) { c.beginPath(); c.ellipse(x, y, r, r * 1.5, .2, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  c.restore();
}

/* ---------- helpers for the Kefraya maps ---------- */
// leaves inside an ellipse, from the dark ones behind to the sunny ones on top
function foliage(c, R, x, y, rx, ry, n, cols, s = 10) {
  for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()), k = i / n; c.fillStyle = cols[k * cols.length | 0]; c.beginPath(); c.ellipse(x + Math.cos(a) * rx * r * (1 - k * .12), y + Math.sin(a) * ry * r * (1 - k * .12) - k * ry * .16, s * (.7 + R() * .8), s * (.34 + R() * .3), R() * TAU, 0, TAU); c.fill(); }
}
function shrub(c, R, x, y, rx, ry, cols, s = 10) { // solid heart so nothing shows through, then leaves
  c.fillStyle = cols[0]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.beginPath(); c.ellipse(x + Math.cos(a) * rx * .5, y + Math.sin(a) * ry * .5, rx * .46, ry * .46, 0, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(x, y, rx * .7, ry * .7, 0, 0, TAU); c.fill(); foliage(c, R, x, y, rx, ry, rx * ry / (s * 3.4) | 0, cols, s);
}
function trunk(c, x, y, w, h, lean, cols) { // tapered, forked at the top, lit from the right
  const X = k => x + lean * k, p = P2(`M${x - w * .7},${y} C${x - w * .45},${y - h * .2} ${X(.5) - w * .4},${y - h * .5} ${X(1) - w * .3},${y - h} L${X(1) + w * .3},${y - h} C${X(.5) + w * .42},${y - h * .5} ${x + w * .5},${y - h * .2} ${x + w * .8},${y}Z`);
  c.strokeStyle = cols[0]; c.lineCap = 'round'; for (const [s, q] of [[-1, .62], [1, .7], [-.6, .84]]) { c.lineWidth = w * .34; c.beginPath(); c.moveTo(X(q), y - h * q); c.quadraticCurveTo(X(q) + s * w * 1.1, y - h * (q + .12), X(1) + s * w * 2.6, y - h * 1.12); c.stroke(); }
  c.fillStyle = cols[0]; c.fill(p); c.save(); c.clip(p); c.fillStyle = cols[1]; c.fill(P2(`M${x + w * .15},${y} L${X(1) + w * .02},${y - h} L${X(1) + w},${y - h} L${x + w * 1.4},${y}Z`)); c.strokeStyle = 'rgba(30,15,15,.3)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 1; i < 9; i++) { const k = i / 9; c.moveTo(X(k) - w * .4, y - h * k); c.quadraticCurveTo(X(k), y - h * k + 7, X(k) + w * .2, y - h * k - 2); } c.stroke(); c.restore();
}

function stones(c, R, p, [x0, y0, x1, y1], s, cols, gap) { // rough dry stone wall inside a path
  const j = () => (R() - .5) * s * .24, h = s * .74; c.save(); c.clip(p); c.fillStyle = gap; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0; y < y1; y += h) for (let x = x0 - R() * s; x < x1;) { const w = s * (.7 + R() * .9); c.fillStyle = cols[R() * cols.length | 0]; c.beginPath(); c.moveTo(x + 2 + j(), y + 3 + j()); c.lineTo(x + w * .5, y + 1 + j()); c.lineTo(x + w - 2 + j(), y + 3 + j()); c.lineTo(x + w - 1 + j(), y + h - 2 + j()); c.lineTo(x + w * .45, y + h + j() * .4); c.lineTo(x + 2 + j(), y + h - 2 + j()); c.fill(); c.fillStyle = 'rgba(255,250,230,.2)'; c.fillRect(x + w * .2, y + 4, w * .5, 3); x += w; } c.restore();
}
function pylon(c, x, y, h, w, col, dk) { // lattice steel pole
  const at = (k, s) => [x + s * w * (1 - k * .5), y - h * k], n = Math.round(h / (w * 1.8)); c.lineCap = 'round'; for (const [q, o, lw] of [[dk, 3, w * .3 + 2], [col, 0, w * .3]]) { c.save(); c.translate(-o, 0); c.strokeStyle = q; c.lineWidth = lw; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(...at(0, s)); c.lineTo(...at(1, s)); } c.stroke(); c.lineWidth = lw * .55; c.beginPath(); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; c.moveTo(...at(i / n, s)); c.lineTo(...at((i + 1) / n, -s)); c.moveTo(...at(i / n, -1)); c.lineTo(...at(i / n, 1)); } c.stroke(); c.restore(); }
}
function palm(c, R, x, y, h, r) {
  const X = k => x + Math.sin(k * 1.6) * h * .07; for (let i = 0; i < 16; i++) { const k = i / 16; c.fillStyle = i % 2 ? '#8b6b4a' : '#6f5338'; c.beginPath(); c.ellipse(X(k), y - h * k, 17 - k * 5, h / 20, 0, 0, TAU); c.fill(); }
  c.lineCap = 'round'; for (let i = 0; i < 23; i++) { const a = -Math.PI * 1.16 + (i * 7 % 23) / 22 * Math.PI * 1.32, l = r * (.82 + R() * .32), ex = Math.cos(a) * l, ey = Math.sin(a) * l * .72 + l * .42, qx = Math.cos(a) * l * .62, qy = Math.sin(a) * l * .88 - l * .06; c.save(); c.translate(X(1), y - h); c.strokeStyle = ['#35522b', '#4c6e36', '#739349'][i / 23 * 3 | 0]; c.lineWidth = 3.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(qx, qy, ex, ey); c.stroke(); c.lineWidth = 2.3; c.beginPath();
    for (let s = 3; s < 20; s++) { const k = s / 20, bx = 2 * k * (1 - k) * qx + k * k * ex, by = 2 * k * (1 - k) * qy + k * k * ey, dx = (1 - k) * qx + k * (ex - qx), dy = (1 - k) * qy + k * (ey - qy), n = Math.hypot(dx, dy) || 1, z = r * .22 * (1.1 - k * .7); for (const q of [-1, 1]) { c.moveTo(bx, by); c.lineTo(bx + (dx / n * .8 - q * dy / n * .7) * z, by + (dy / n * .8 + q * dx / n * .7) * z + z * .35); } } c.stroke(); c.restore(); }
}
function sedan(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(20,12,30,.35)'; c.beginPath(); c.ellipse(0, 17, 124, 9, 0, 0, TAU); c.fill(); fs(c, P2('M-115,-16 C-115,-38 -97,-42 -75,-45 L-47,-72 C-39,-80 31,-80 43,-72 L71,-45 C97,-42 115,-34 115,-12 L111,2 L-111,2Z'), col, 4, '#14141c'); c.fillStyle = '#a9c6cd'; c.fill(P2('M-63,-46 L-41,-66 L-5,-68 L-5,-46Z M3,-46 L3,-68 L33,-66 L55,-46Z')); c.fillStyle = '#ffe9a8'; c.fillRect(-115, -32, 12, 10); c.fillStyle = '#d8372c'; c.fillRect(105, -32, 10, 10); for (const q of [-71, 69]) { c.fillStyle = '#17171c'; c.beginPath(); c.arc(q, 0, 18, 0, TAU); c.fill(); c.fillStyle = '#b9bdc4'; c.beginPath(); c.arc(q, 0, 9, 0, TAU); c.fill(); } c.restore(); }
function arabic(c, s, x, y, px, col) { c.font = `700 ${px}px "Segoe UI",Tahoma,Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }

/* ---------- arenas: 1600x900, world x -160..1440, y -180..720 ---------- */
const ARENAS = [
  { name: 'Kefraya stadium', sky: '#c3d3dc', draw(c, R) { // the village court under the big trees, with its two water tanks
    const dark = ['#14241b', '#1d3524', '#2b492c', '#3f6636', '#5f8a46'], far = ['#3c5a3a', '#54784a', '#7a9c5c', '#a3bd7a'], box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    let g = c.createLinearGradient(0, -180, 0, 340); g.addColorStop(0, '#c3d3dc'); g.addColorStop(.6, '#e9eeeb'); g.addColorStop(1, '#fbf6e8'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    // behind the fence
    for (const [x, y, rx, ry] of [[1010, 232, 96, 60], [1140, 196, 120, 84], [1290, 226, 120, 66], [1420, 196, 100, 90]]) shrub(c, R, x, y, rx, ry, far, 10);
    fs(c, P2('M990,262 L1052,226 L1330,218 L1392,256 L1392,276 L990,280Z'), '#c9ced2', 3, 'rgba(60,60,70,.6)'); c.strokeStyle = 'rgba(90,95,105,.5)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 17; i++) { c.moveTo(1056 + i * 17, 227 - i * .5); c.lineTo(1000 + i * 24.4, 276); } c.stroke();
    box('#77705f', 800, 262, 640, 84); c.lineWidth = 3; for (let x = 800; x < 1440; x += 5) { c.strokeStyle = ['#5d5749', '#8b836f', '#6c6555', '#9a927d'][R() * 4 | 0]; c.beginPath(); c.moveTo(x, 258 + R() * 8); c.lineTo(x + R() * 4 - 2, 346); c.stroke(); } c.strokeStyle = '#c3c2ba'; c.lineWidth = 5; c.stroke(P2('M800,268 H1440 M800,326 H1440'));
    // concrete wall and its kerb
    g = c.createLinearGradient(0, 340, 0, 460); g.addColorStop(0, '#b0aaa0'); g.addColorStop(1, '#928c84'); c.fillStyle = g; c.fillRect(-160, 340, 1600, 122); box('#cbc5b9', -160, 336, 1600, 9); for (let i = 0; i < 60; i++) { c.fillStyle = R() > .5 ? 'rgba(255,250,238,.1)' : 'rgba(60,50,48,.1)'; c.beginPath(); c.ellipse(-160 + R() * 1600, 350 + R() * 104, 14 + R() * 60, 6 + R() * 22, 0, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(60,50,48,.35)'; c.lineWidth = 3; c.stroke(P2('M930,346 l8,40 l-10,30 l6,44 M1300,346 l-8,60 l10,54'));
    box('#a49c8e', -160, 456, 1600, 56); box('#d2cabb', -160, 452, 1600, 10); c.strokeStyle = 'rgba(60,50,48,.4)'; c.beginPath(); for (let x = -110; x < 1440; x += 190) { c.moveTo(x, 462); c.lineTo(x, 512); } c.stroke();
    box('#a9c3d0', 1122, 214, 20, 246); box('#7ba2b8', 1122, 214, 7, 246); for (let i = 0; i < 12; i++) box('#e8ecea', 1124 + R() * 10, 220 + R() * 220, 3 + R() * 6, 6 + R() * 16); shrub(c, R, 1118, 462, 34, 16, dark.slice(1), 7); shrub(c, R, 922, 436, 54, 34, dark.slice(1), 8); shrub(c, R, 1330, 440, 62, 34, dark.slice(1), 8);
    // the big trees
    box(dark[0], -160, 220, 960, 118); for (const [x, w, h, l] of [[20, 26, 330, 40], [230, 30, 340, -26], [360, 20, 300, 30]]) trunk(c, x, 466, w, h, l, ['#2a201c', '#4d3d33']);
    for (const [x, y, rx, ry] of [[-100, 100, 170, 210], [80, 50, 200, 200], [290, 70, 210, 210], [490, 50, 210, 200], [680, 90, 180, 190], [810, 170, 120, 130], [-70, 270, 150, 96], [130, 276, 190, 84], [350, 270, 180, 80], [560, 262, 180, 76], [740, 270, 130, 70]]) shrub(c, R, x, y, rx, ry, dark, 12); foliage(c, R, 420, 10, 330, 130, 150, ['#5f8a46', '#7fa858'], 12); foliage(c, R, 760, 110, 130, 130, 60, ['#7fa858', '#a5c274'], 10); foliage(c, R, 862, 236, 62, 40, 46, ['#8a3a34', '#b4524a', '#5f8a46'], 8);
    // court: shade of the trees, faded paint, white lines, a sunny corner
    g = c.createLinearGradient(0, 508, 0, 720); g.addColorStop(0, '#86848c'); g.addColorStop(1, '#a29da1'); c.fillStyle = g; c.fillRect(-160, 508, 1600, 212); c.fillStyle = 'rgba(168,92,88,.26)'; c.fill(P2('M-160,540 L240,528 L1440,646 L1440,692 L700,664 L-160,566Z')); c.fill(P2('M700,524 L1440,520 L1440,584Z')); for (let i = 0; i < 90; i++) { c.fillStyle = R() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(40,30,50,.06)'; c.beginPath(); c.ellipse(-160 + R() * 1600, 520 + R() * 170, 20 + R() * 90, 3 + R() * 9, .1, 0, TAU); c.fill(); }
    c.fillStyle = '#ddc9b6'; c.fill(P2('M-160,590 C20,602 220,622 420,652 C560,672 680,700 740,720 L-160,720Z')); c.fillStyle = 'rgba(217,132,112,.5)'; c.fill(P2('M-160,590 C20,602 220,622 420,652 L300,668 L-160,672Z')); c.fillStyle = 'rgba(110,100,112,.55)'; c.fill(P2('M-160,628 C-60,630 60,650 190,684 C120,684 -40,664 -160,652Z'));
    c.strokeStyle = 'rgba(248,245,238,.8)'; c.lineWidth = 5; c.stroke(P2('M-160,532 L980,720 M240,526 L1440,668 M760,522 L1440,582')); c.lineWidth = 4; c.stroke(P2('M-160,524 L700,520 L1440,519 M700,680 L1440,644')); c.strokeStyle = 'rgba(232,190,70,.7)'; c.stroke(P2('M-160,676 L320,668'));
    for (let i = 0; i < 90; i++) { c.fillStyle = ['#3a2f2a', '#5a4634', '#2b3a26'][R() * 3 | 0]; c.beginPath(); c.ellipse(120 + R() * 800, 514 + R() * R() * 60, 2 + R() * 4, 1.6, R() * 3, 0, TAU); c.fill(); }
    // the tanks
    const tank = (x, w, h, l) => { const y = 520, p = P2(`M${x + l},${y - h + 10} Q${x + l + 4},${y - h} ${x + l + 20},${y - h} L${x + l + w - 18},${y - h + 4} Q${x + l + w},${y - h + 6} ${x + l + w},${y - h + 22} L${x + w},${y - 10} Q${x + w * .6},${y + 12} ${x},${y - 8}Z`); c.fillStyle = 'rgba(20,14,28,.4)'; c.beginPath(); c.ellipse(x + w * .46, y + 2, w * .62, 13, 0, 0, TAU); c.fill();
      fs(c, P2(`M${x + l + 26},${y - h + 6} L${x + l + 40},${y - h - 26} L${x + l + w - 50},${y - h - 24} L${x + l + w - 14},${y - h + 10}Z`), '#8299a8', 4); fs(c, P2(`M${x + l + 84},${y - h + 2} L${x + l + 96},${y - h - 18} L${x + l + w - 84},${y - h - 17} L${x + l + w - 66},${y - h + 4}Z`), '#4b5d6b', 3);
      g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#3f4f5b'); g.addColorStop(.35, '#607685'); g.addColorStop(.8, '#7d95a4'); g.addColorStop(1, '#6b8291'); fs(c, p, g, 4.5); c.save(); c.clip(p); for (let i = 1; i < 6; i++) { const q = y - h + 14 + i * h / 6.2, d = P2(`M${x - 40},${q - 6} Q${x + w * .55},${q + 11} ${x + w + 60},${q - 2}`); c.strokeStyle = 'rgba(24,32,42,.75)'; c.lineWidth = 4.5; c.stroke(d); c.save(); c.translate(0, 5); c.strokeStyle = 'rgba(205,224,234,.45)'; c.lineWidth = 3; c.stroke(d); c.restore(); } g = c.createLinearGradient(0, y - h, 0, y - h + 120); g.addColorStop(0, 'rgba(14,22,20,.5)'); g.addColorStop(1, 'rgba(14,22,20,0)'); c.fillStyle = g; c.fillRect(x - 60, y - h, w + 120, 120); c.restore();
      c.fillStyle = INK; c.beginPath(); c.arc(x + w * .72, y - 16, 8, 0, TAU); c.fill(); c.fillStyle = '#9fb4c0'; c.beginPath(); c.arc(x + w * .72, y - 16, 4, 0, TAU); c.fill(); };
    tank(400, 214, 254, 18); tank(650, 214, 250, 12); for (const [x, y, n] of [[452, 262, 46], [560, 256, 34], [700, 250, 30]]) foliage(c, R, x, y, 66, 26, n, dark.slice(1), 11);
    // paving in front of the court
    c.fillStyle = '#d2c8b6'; c.fill(P2('M-160,700 L1440,676 L1440,720 L-160,720Z')); c.strokeStyle = 'rgba(110,95,80,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 74; i++) { const x = -160 + i * 22; c.moveTo(x, 700 - i * .33); c.lineTo(x - 12, 720); } c.moveTo(-160, 709); c.lineTo(1440, 688); c.stroke(); c.strokeStyle = '#5a5054'; c.lineWidth = 4; c.stroke(P2('M-160,700 L300,694 L320,690 L1440,676'));
  } },
  { name: 'Vienna Coffee', sky: '#1d201b', draw(c, R) { // the long table under the green sign
    const box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }; box('#1d201b', -160, -180, 1600, 900);
    let g = c.createRadialGradient(150, 20, 10, 150, 20, 190); g.addColorStop(0, 'rgba(190,205,235,.5)'); g.addColorStop(1, 'rgba(190,205,235,0)'); c.fillStyle = g; c.fillRect(-160, -178, 540, 400); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 6; c.stroke(P2('M-160,-40 L420,-10 M-160,-110 L700,-70 L1440,-140'));
    // the lit wall
    g = c.createLinearGradient(370, 0, 1360, 0); g.addColorStop(0, '#a8977f'); g.addColorStop(.35, '#c9b9a1'); g.addColorStop(1, '#b3a78a'); c.fillStyle = g; c.fill(P2('M370,40 L1340,-46 L1340,500 L370,500Z')); c.strokeStyle = '#0f110e'; c.lineWidth = 20; c.stroke(P2('M360,34 L1350,-54')); c.lineWidth = 8; c.strokeStyle = '#33372e'; c.stroke(P2('M360,16 L1350,-74')); box('#141612', 1340, -60, 22, 570); g = c.createLinearGradient(1362, 0, 1440, 0); g.addColorStop(0, '#8f8a5c'); g.addColorStop(1, '#6d6b48'); c.fillStyle = g; c.fillRect(1362, -40, 78, 540); box('#1a1c17', 370, 478, 970, 18); fs(c, P2('M1296,-12 h40 v14 q-20,16 -40,0Z'), '#d9d6ca', 3);
    // dark side with the glowing windows
    g = c.createLinearGradient(-160, 0, 290, 0); g.addColorStop(0, '#121411'); g.addColorStop(1, '#262a24'); c.fillStyle = g; c.fillRect(-160, 90, 450, 410);
    [[-108, '#f08a72', '#ffd9c6'], [2, '#ef8d78', '#ffe0cf'], [106, '#5f8b7c', '#cfe6d6'], [216, '#ef7d66', '#ffe6d6']].forEach(([x, col, li]) => { g = c.createRadialGradient(x, 236, 40, x, 236, 150); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - 150, 90, 300, 300); c.fillStyle = '#0c0d0b'; c.beginPath(); c.roundRect(x - 47, 128, 94, 218, 47); c.fill(); const p = new Path2D(); p.roundRect(x - 37, 138, 74, 198, 37); g = c.createLinearGradient(0, 138, 0, 336); g.addColorStop(0, col); g.addColorStop(.55, li); g.addColorStop(1, col); c.fillStyle = g; c.fill(p); c.save(); c.clip(p); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x - 26 + i * 18 + (k % 2) * 9, 160 + k * 14, 9, Math.PI, 0); c.stroke(); } c.stroke(P2(`M${x - 37},258 q14,-26 28,-6 q14,-34 30,-4 q10,-14 18,4 M${x - 37},288 h74 M${x - 24},288 v-20 a10,10 0 0 1 20,0 v20 M${x + 6},288 v-34 l8,-14 l8,14 v34 M${x - 37},306 l12,-12 l12,12 l12,-12 l12,12 l12,-12 l14,12 M${x - 30},318 h60`)); c.restore(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 47, 128, 94, 218, 47); c.stroke(); });
    g = c.createLinearGradient(286, 0, 372, 0); g.addColorStop(0, '#8f7d60'); g.addColorStop(.7, '#bfa983'); g.addColorStop(1, '#d6c29d'); c.fillStyle = g; c.fill(P2('M286,60 L372,40 L372,506 L286,500Z')); c.strokeStyle = 'rgba(30,24,16,.5)'; c.lineWidth = 3; c.stroke(P2('M286,60 V500 M372,40 V506'));
    // copper lamp
    box('#2c2f29', 470, -128, 86, 14); g = c.createLinearGradient(478, 0, 548, 0); g.addColorStop(0, '#6e4433'); g.addColorStop(.5, '#dba183'); g.addColorStop(1, '#8a5741'); c.fillStyle = g; c.fill(P2('M480,-114 H546 V56 H480Z M480,56 L460,92 H566 L546,56Z')); c.strokeStyle = 'rgba(60,28,18,.5)'; c.lineWidth = 3; c.stroke(P2('M480,-60 H546 M480,-4 H546 M480,42 H546')); c.fillStyle = '#ffe9cf'; c.beginPath(); c.ellipse(513, 92, 53, 13, 0, 0, TAU); c.fill(); c.strokeStyle = '#b87a5c'; c.lineWidth = 4; for (const k of [1, .66, .33]) { c.beginPath(); c.ellipse(513, 92, 53 * k, 13 * k, 0, 0, TAU); c.stroke(); } g = c.createLinearGradient(0, 96, 0, 400); g.addColorStop(0, 'rgba(255,232,200,.28)'); g.addColorStop(1, 'rgba(255,232,200,0)'); c.fillStyle = g; c.fill(P2('M462,98 H564 L660,400 H380Z'));
    // the sign
    const X = 740, Y = 250; g = c.createRadialGradient(X, Y, 110, X, Y, 270); g.addColorStop(0, 'rgba(190,240,95,.75)'); g.addColorStop(1, 'rgba(190,240,95,0)'); c.fillStyle = g; c.fillRect(X - 270, Y - 270, 540, 540); const disc = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); }; disc(139, '#7da83c'); disc(134, '#a9d655'); disc(118, '#f0fbcf'); disc(112, '#22261f'); disc(62, '#e6dfcd');
    c.fillStyle = '#f4efdf'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 31px "Bowlby One","Arial Black",sans-serif'; const ring = (s, a0, a1, up) => [...s].forEach((ch, i) => { const a = a0 + (a1 - a0) * (i + .5) / s.length; c.save(); c.translate(X + Math.cos(a) * 87, Y + Math.sin(a) * 87); c.rotate(a + (up ? 1 : -1) * Math.PI / 2); c.scale(.82, 1); c.fillText(ch, 0, 0); c.restore(); }); ring('VIENNA 1683', -2.86, -.28, 1); ring('COFFEE HOUSE', 2.78, .36, 0); for (const s of [-1, 1]) { c.save(); c.translate(X + s * 87, Y + 5); c.fill(P2('M0,-11 L3,-3 L11,0 L3,3 L0,11 L-3,3 L-11,0 L-3,-3Z')); c.restore(); }
    c.fillStyle = '#22261f'; c.fill(P2(`M${X - 32},${Y - 8} H${X + 24} C${X + 24},${Y + 22} ${X + 10},${Y + 32} ${X - 4},${Y + 32} C${X - 18},${Y + 32} ${X - 32},${Y + 22} ${X - 32},${Y - 8}Z M${X - 38},${Y + 36} H${X + 30} V${Y + 42} H${X - 38}Z`)); c.strokeStyle = '#22261f'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(P2(`M${X + 24},${Y} q18,0 16,12 q-2,10 -20,10 M${X - 18},${Y - 20} q-6,-8 0,-15 q6,-7 0,-14 M${X},${Y - 20} q-6,-8 0,-15 q6,-7 0,-14`));
    // floor
    g = c.createLinearGradient(0, 496, 0, 720); g.addColorStop(0, '#57564a'); g.addColorStop(.35, '#7b7868'); g.addColorStop(1, '#8f8a77'); c.fillStyle = g; c.fillRect(-160, 496, 1600, 224); for (let i = 0; i < 70; i++) { c.fillStyle = R() > .5 ? 'rgba(255,250,225,.06)' : 'rgba(20,20,14,.08)'; c.beginPath(); c.ellipse(-160 + R() * 1600, 510 + R() * 200, 30 + R() * 110, 5 + R() * 14, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(180,230,90,.1)'; c.beginPath(); c.ellipse(760, 560, 340, 44, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(12,12,8,.34)'; c.beginPath(); c.ellipse(640, 540, 760, 26, 0, 0, TAU); c.fill();
    // table on steel feet
    for (const x of [-60, 230, 690, 1190]) { g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, '#474b52'); g.addColorStop(.6, '#8f96a0'); g.addColorStop(1, '#5d626b'); fs(c, P2(`M${x - 12},440 H${x + 12} V522 C${x + 16},548 ${x + 46},552 ${x + 64},562 Q${x},580 ${x - 64},562 C${x - 46},552 ${x - 16},548 ${x - 12},522Z`), g, 3.5); }
    const wood = (x, y, w, h, a, b) => { g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); const p = new Path2D(); p.rect(x, y, w, h); fs(c, p, g, 3.5); c.save(); c.clip(p); c.lineWidth = 2; for (let i = 0; i < w / 26; i++) { c.strokeStyle = R() > .5 ? 'rgba(70,34,12,.32)' : 'rgba(255,214,160,.25)'; const q = x + R() * w, z = y + 3 + R() * h; c.beginPath(); c.moveTo(q, z); c.bezierCurveTo(q + 40, z - 5, q + 80, z + 5, q + 130, z); c.stroke(); } c.restore(); };
    for (const [x, w] of [[-160, 480], [320, 420], [740, 600]]) wood(x, 392, w, 34, '#a8693c', '#8a5029'); for (const [x, w] of [[-160, 440], [280, 500], [780, 660]]) { wood(x, 426, w, 13, '#d49a61', '#c08449'); wood(x, 439, w, 30, '#a4663a', '#7c4623'); } for (const x of [250, 610, 1236]) { fs(c, P2(`M${x},398 h58 v24 h-58Z`), '#f2efe6', 3); for (const q of [17, 41]) { c.fillStyle = '#cfcabd'; c.beginPath(); c.arc(x + q, 410, 8, 0, TAU); c.fill(); c.fillStyle = '#22261f'; c.beginPath(); c.arc(x + q - 3, 410, 1.8, 0, TAU); c.arc(x + q + 3, 410, 1.8, 0, TAU); c.fill(); } }
    for (const x of [180, 420, 1010]) { fs(c, P2(`M${x - 26},392 L${x - 4},352 L${x + 6},352 L${x + 26},392Z`), '#f7f3e8', 3); c.strokeStyle = 'rgba(80,70,50,.35)'; c.lineWidth = 2; c.stroke(P2(`M${x + 2},354 L${x - 6},390 M${x + 2},354 L${x + 12},390`)); }
    fs(c, P2('M566,358 h52 l-6,34 h-40Z'), '#6b6a60', 3.5); shrub(c, R, 592, 350, 44, 20, ['#54715a', '#7d9a7c', '#b4c8ae'], 8); c.strokeStyle = '#6a8a4e'; c.lineWidth = 4; c.stroke(P2('M592,346 C586,310 600,290 590,262')); foliage(c, R, 594, 284, 24, 32, 34, ['#e6d9a8', '#f7f0d2', '#fffbe9'], 9);
    // chairs
    const chair = (x, y, col, dk) => { c.save(); c.translate(x, y); c.fillStyle = 'rgba(12,12,8,.3)'; c.beginPath(); c.ellipse(0, 2, 86, 9, 0, 0, TAU); c.fill(); for (const [w, q] of [[13, INK], [7, '#8a919b']]) { c.strokeStyle = q; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(P2('M-44,-46 V-16 M44,-46 V-16')); } fs(c, P2('M-62,-64 Q0,-84 62,-64 Q70,-44 50,-38 Q0,-30 -50,-38 Q-70,-44 -62,-64Z'), dk, 4); fs(c, P2('M-78,-142 Q0,-164 78,-142 Q92,-108 68,-84 Q0,-68 -68,-84 Q-92,-108 -78,-142Z'), col, 4); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(P2('M-66,-138 Q0,-156 66,-138 Q60,-126 0,-134 Q-60,-126 -66,-138Z')); for (const [w, q] of [[13, INK], [7, '#a2a9b3']]) { c.strokeStyle = q; c.lineWidth = w; c.stroke(P2('M-40,-92 H-74 V0 M40,-92 H74 V0')); } c.restore(); };
    chair(60, 592, '#8c8674', '#6a6556'); chair(400, 596, '#2f3f2d', '#53604a'); chair(1000, 596, '#8c8674', '#6a6556'); chair(1330, 592, '#2f3f2d', '#53604a');
  } },
  { name: 'Dekken', sky: '#7c9cba', draw(c, R) { // the little white shop behind the stone wall
    const box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, lime = ['#3a5c1c', '#548022', '#74a62c', '#96c63c', '#bbdf58'], wild = ['#24371f', '#35502a', '#4e7036', '#75964a', '#9db465'], rock = ['#f2ece0', '#e6dfd0', '#faf6ec', '#ded5c3', '#efe8da', '#c98c42', '#f5f0e4', '#e9e2d3', '#b67830'];
    let g = c.createLinearGradient(0, -180, 0, 400); g.addColorStop(0, '#7c9cba'); g.addColorStop(.6, '#aec2cd'); g.addColorStop(1, '#dfe2d8'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    // hillside and garden behind
    c.fillStyle = '#6c8a56'; c.fill(P2('M90,404 C260,372 400,350 520,322 C700,250 900,280 1000,240 C1160,180 1300,190 1440,160 L1440,510 L90,510Z')); trunk(c, 664, 300, 16, 150, 0, ['#4d3b30', '#74594a']); shrub(c, R, 664, 122, 86, 50, wild, 10); shrub(c, R, 520, 210, 70, 60, wild, 10); foliage(c, R, 1030, 230, 110, 60, 80, ['#8a78b4', '#a897cc', '#c3b6dd'], 9); for (const [x, y, rx, ry] of [[900, 300, 90, 70], [1010, 330, 110, 56], [1220, 270, 170, 120], [1400, 220, 130, 170], [880, 370, 70, 50]]) shrub(c, R, x, y, rx, ry, wild, 11);
    // date palms, green on top, dry below
    const dry = (x, y, r, n) => { c.lineCap = 'round'; for (let i = 0; i < n; i++) { const s = i / (n - 1) * 2 - 1, ex = x + s * r * (.62 + R() * .3), ey = y + r * (.72 + R() * .4) * (1.15 - Math.abs(s) * .4), qx = x + s * r * .6, qy = y + r * .02; c.strokeStyle = ['#a88f58', '#c9b27a', '#8f7a48'][i % 3]; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(qx, qy, ex, ey); c.stroke(); c.lineWidth = 2.2; c.beginPath(); for (let k = .4; k < 1; k += .06) { const u = 1 - k, bx = u * u * x + 2 * u * k * qx + k * k * ex, by = u * u * y + 2 * u * k * qy + k * k * ey; for (const q of [-1, 1]) { c.moveTo(bx, by); c.lineTo(bx + q * (7 + R() * 5), by + 16 + R() * 14); } } c.stroke(); } };
    palm(c, R, 1010, 404, 250, 176); dry(1020, 160, 120, 7); palm(c, R, 1226, 420, 300, 226); dry(1240, 126, 180, 11);
    // house on the left
    g = c.createLinearGradient(-160, 0, 130, 0); g.addColorStop(0, '#a79d8c'); g.addColorStop(1, '#c6bcaa'); c.fillStyle = g; c.fill(P2('M-160,-30 L60,14 L60,52 L128,66 L128,470 L-160,470Z')); c.strokeStyle = 'rgba(70,58,46,.5)'; c.lineWidth = 4; c.stroke(P2('M-160,-30 L60,14 L60,52 L128,66 V430 M60,52 V430')); c.strokeStyle = 'rgba(70,58,46,.18)'; c.lineWidth = 2.5; c.beginPath(); for (let y = 40; y < 440; y += 26) { c.moveTo(-160, y); c.lineTo(128, y + 10); } c.stroke(); for (const [x, y, w, h] of [[-70, 96, 66, 74], [-46, 270, 70, 66], [78, 128, 32, 40], [76, 262, 34, 122]]) fs(c, P2(`M${x},${y} h${w} v${h} h-${w}Z`), '#4c4640', 4); fs(c, P2('M66,96 L122,110 L122,122 L62,110Z'), '#d8713a', 3); box('#d9d4c8', 80, 186, 34, 26);
    c.fillStyle = '#eef1f2'; c.beginPath(); c.roundRect(-160, 374, 168, 78, [0, 40, 12, 0]); c.fill(); box('#5a6a74', -150, 384, 110, 30); c.fillStyle = '#1b1b20'; c.beginPath(); c.arc(-24, 452, 26, 0, TAU); c.fill(); shrub(c, R, 90, 430, 56, 44, wild.slice(1), 9); foliage(c, R, 88, 420, 50, 36, 40, ['#f7d9dc', '#ffffff', '#fff6f2'], 8);
    // orange tree, wooden pole, bins
    trunk(c, 262, 470, 26, 230, 10, ['#3a2b22', '#66503f']); for (const [x, y, rx, ry] of [[186, 400, 80, 62], [340, 384, 116, 80], [476, 400, 70, 66]]) shrub(c, R, x, y, rx, ry, wild, 10);
    g = c.createLinearGradient(334, 0, 356, 0); g.addColorStop(0, '#4d3a2c'); g.addColorStop(1, '#8a6c50'); c.fillStyle = g; c.fillRect(334, -150, 22, 650); box('#5c4636', 300, -132, 90, 12); c.strokeStyle = 'rgba(40,40,52,.8)'; c.lineWidth = 3; c.stroke(P2('M384,-130 C430,40 480,130 548,188 M304,-130 C180,-70 40,-60 -160,-90 M390,-126 C700,-60 1100,-80 1440,-130'));
    for (const [x, y, rx, ry] of [[270, 40, 90, 80], [190, 130, 110, 100], [370, 120, 110, 100], [280, 170, 160, 130], [160, 230, 90, 70], [400, 220, 90, 76], [280, 270, 130, 60]]) shrub(c, R, x, y, rx, ry, lime, 11); foliage(c, R, 300, 110, 150, 110, 110, ['#a9d24a', '#d0ee78'], 11);
    for (const x of [176, 372]) { fs(c, P2(`M${x},398 h92 l-8,108 h-76Z`), '#4c8068', 4); box('rgba(10,30,24,.22)', x + 6, 402, 20, 100); c.strokeStyle = 'rgba(12,40,30,.4)'; c.lineWidth = 3; c.stroke(P2(`M${x + 34},410 l2,90 M${x + 60},410 l-2,90`)); fs(c, P2(`M${x - 8},380 h108 l-4,20 h-100Z`), x > 300 ? '#a9bfb6' : '#5b8f78', 4); }
    // the shop
    box('#c9c3b5', 520, 240, 72, 270); c.fillStyle = 'rgba(50,44,40,.2)'; c.fillRect(520, 240, 72, 270); g = c.createLinearGradient(588, 0, 862, 0); g.addColorStop(0, '#f3eee2'); g.addColorStop(1, '#ddd6c6'); fs(c, P2('M588,232 L862,238 L862,512 L588,512Z'), g, 4, 'rgba(60,48,40,.8)'); c.fillStyle = 'rgba(70,60,66,.24)'; c.fill(P2('M588,232 L862,238 L862,262 L700,266 L588,300Z')); c.fill(P2('M588,300 L640,284 L604,512 L588,512Z'));
    box('#e9e5da', 524, 250, 52, 46); c.strokeStyle = '#77726a'; c.lineWidth = 3; c.strokeRect(524, 250, 52, 46); c.beginPath(); c.arc(548, 273, 16, 0, TAU); c.stroke(); box('#6b4a35', 528, 318, 40, 76); fs(c, P2('M478,398 H588 V512 H478Z'), '#cfc8ba', 3.5, 'rgba(60,48,40,.8)'); fs(c, P2('M470,384 H592 V400 H470Z'), '#8f8678', 3); c.strokeStyle = '#4a4540'; c.lineWidth = 3; c.stroke(P2('M578,300 V470 q0,16 -14,16'));
    fs(c, P2('M668,280 H730 V510 H668Z'), '#f6f2e7', 3.5, '#8a7550'); fs(c, P2('M732,276 H790 V510 H732Z'), '#2a2624', 4); box('#4a423d', 740, 292, 42, 210); box('#c8d4dc', 746, 300, 26, 18); box('#8fb0c4', 744, 326, 20, 30); box('#e8ded0', 766, 330, 14, 20); g = c.createLinearGradient(0, 360, 0, 500); g.addColorStop(0, 'rgba(255,240,215,.05)'); g.addColorStop(1, 'rgba(255,240,215,.35)'); c.fillStyle = g; c.fillRect(740, 360, 42, 142); fs(c, P2('M792,276 L852,268 L852,518 L792,510Z'), '#4f4b4c', 4); c.strokeStyle = '#6f6a6a'; c.lineWidth = 3; c.stroke(P2('M800,286 L844,280 V392 L800,392Z M800,402 L844,404 V506 L800,500Z')); arabic(c, 'دكان', 822, 336, 26, '#e9e3d6');
    const roof = P2('M494,232 L606,164 L716,160 L912,236 L910,252 L700,246 L508,248Z'); fs(c, roof, '#e0702e', 4.5); c.save(); c.clip(roof); for (let r = 0; r < 6; r++) { const y = 172 + r * 15; c.strokeStyle = 'rgba(120,44,12,.65)'; c.lineWidth = 3; c.beginPath(); for (let x = 480 + (r % 2) * 9; x < 920; x += 18) { c.moveTo(x, y); c.arc(x + 9, y, 9, Math.PI, 0, true); } c.stroke(); c.strokeStyle = 'rgba(255,196,140,.5)'; c.lineWidth = 2.4; c.beginPath(); for (let x = 480 + (r % 2) * 9; x < 920; x += 18) { c.moveTo(x + 5, y - 6); c.lineTo(x + 5, y + 2); } c.stroke(); } c.restore(); c.strokeStyle = '#f29a5c'; c.lineWidth = 9; c.stroke(P2('M606,165 L716,161')); c.lineWidth = 6; c.stroke(P2('M500,230 L606,166 M716,162 L906,236')); box('rgba(60,30,16,.4)', 592, 250, 266, 7); fs(c, P2('M702,254 h22 l-4,16 h-14Z'), '#3b3733', 2.5);
    shrub(c, R, 884, 420, 44, 78, wild, 9);
    // lane and the long wall on the right
    g = c.createLinearGradient(0, 470, 0, 720); g.addColorStop(0, '#c6baa4'); g.addColorStop(.35, '#b1a798'); g.addColorStop(1, '#9d968c'); c.fillStyle = g; c.fill(P2('M-160,500 L860,500 L930,452 L1440,470 L1440,720 L-160,720Z')); const far = P2('M906,376 L1440,392 L1440,524 L1180,516 C1080,506 980,480 906,458Z'); stones(c, R, far, [900, 370, 1440, 530], 40, rock, '#9c8f78'); c.fillStyle = 'rgba(60,50,56,.16)'; for (const x of [960, 1080, 1210, 1340]) c.fill(P2(`M${x},380 L${x + 50},380 L${x + 20},520 L${x - 30},520Z`)); fs(c, far, null, 3.5, 'rgba(70,54,40,.7)'); for (const [x, y] of [[950, 474], [1050, 500], [1130, 512], [1260, 522], [1390, 526]]) foliage(c, R, x, y, 34, 14, 26, ['#5d7a34', '#8fa04a', '#c2b05c'], 7);
    // parking sign, leaning like the real one
    c.save(); c.translate(1150, 530); c.rotate(.07); box('#6f7478', -6, -300, 12, 300); box('rgba(255,255,255,.25)', 1, -300, 4, 300); c.fillStyle = '#1f5fae'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.roundRect(-42, -330, 84, 96, 7); c.stroke(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(-37, -325, 74, 86, 5); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 46px "Bowlby One","Arial Black",sans-serif'; c.fillText('P', 0, -292); arabic(c, 'موقف', 0, -256, 20, '#fff'); c.restore();
    // gate pillar with its lantern and railing
    c.strokeStyle = '#3a3634'; c.lineWidth = 5; c.beginPath(); c.moveTo(-160, 420); c.lineTo(70, 420); for (let x = -150; x < 70; x += 22) { c.moveTo(x, 408); c.lineTo(x, 498); } c.stroke(); box('#d6c8ac', -160, 494, 240, 92); box('#c2b294', -160, 494, 240, 8); fs(c, P2('M66,400 H124 V588 H66Z'), '#dccfb4', 4, 'rgba(70,54,40,.8)'); fs(c, P2('M56,386 H134 V404 H56Z'), '#eadfc6', 3.5); fs(c, P2('M80,386 L76,348 H114 L110,386Z'), '#ffe9a6', 4); fs(c, P2('M70,348 L95,326 L120,348Z'), '#2a2828', 3);
    // road and the curved wall in front
    g = c.createLinearGradient(0, 570, 0, 720); g.addColorStop(0, '#9b948b'); g.addColorStop(1, '#857f79'); c.fillStyle = g; c.fill(P2('M-160,604 C300,612 700,604 960,570 L1440,548 L1440,720 L-160,720Z')); for (let i = 0; i < 800; i++) { c.fillStyle = R() > .5 ? 'rgba(255,250,240,.15)' : 'rgba(30,20,30,.13)'; c.fillRect(-160 + R() * 1600, 606 + R() * 112, 3 + R() * 5, 2); } c.fillStyle = 'rgba(40,30,40,.22)'; c.beginPath(); c.ellipse(1260, 640, 90, 9, .05, 0, TAU); c.ellipse(1060, 662, 60, 6, 0, 0, TAU); c.fill(); fs(c, P2('M968,556 L1050,548 L1096,566 L1010,576Z'), '#5a4a42', 3.5); c.strokeStyle = '#7d6a5e'; c.lineWidth = 2.5; c.stroke(P2('M986,555 L1030,573 M1004,553 L1050,571 M1024,551 L1072,568'));
    const front = P2('M100,494 L850,474 C900,474 916,486 914,504 L912,556 C880,578 760,590 600,596 L100,604Z'); c.fillStyle = 'rgba(30,20,30,.28)'; c.beginPath(); c.ellipse(500, 602, 420, 11, 0, 0, TAU); c.fill(); stones(c, R, front, [90, 464, 920, 610], 50, rock, '#a3967f'); fs(c, front, null, 4.5, 'rgba(60,44,32,.85)'); c.strokeStyle = '#d9cdb6'; c.lineWidth = 10; c.stroke(P2('M100,494 L850,474 C892,474 908,482 912,496')); c.lineWidth = 2.6; for (let i = 0; i < 70; i++) { const x = 110 + R() * 780, y = 602 - Math.max(0, x - 600) * .1, h = 8 + R() * 16; c.strokeStyle = ['#7f8a3c', '#b9a552', '#5d7a38'][R() * 3 | 0]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .5, x + R() * 14 - 7, y - h); c.stroke(); }
  } },
  { name: 'Kefraya clock', sky: '#5c9bd0', draw(c, R) {
    const pine = ['#1d3a24', '#28502d', '#3a6a36', '#5a8a42', '#86a955'];
    let g = c.createLinearGradient(0, -180, 0, 470); g.addColorStop(0, '#5c9bd0'); g.addColorStop(.6, '#a4cde8'); g.addColorStop(1, '#e8f0e4'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    c.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, y, w] of [[-20, -30, 130], [300, -90, 170], [1010, -40, 150], [1280, 60, 120]]) { c.beginPath(); c.ellipse(x, y, w, 20, 0, 0, TAU); c.ellipse(x + w * .3, y - 14, w * .5, 20, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#9db6ac'; c.fill(P2('M-160,400 C100,320 330,350 560,380 C800,330 1080,320 1440,370 L1440,520 L-160,520Z')); c.fillStyle = '#7f9f7a'; c.fill(P2('M-160,440 C200,380 500,430 760,420 C1000,390 1250,400 1440,420 L1440,540 L-160,540Z'));
    // house with a tiled roof down the road
    c.fillStyle = '#efe0c4'; c.fillRect(1218, 330, 222, 170); c.fillStyle = '#d6c3a2'; c.fillRect(1218, 330, 26, 170); c.fillStyle = '#c9653a'; c.fill(P2('M1196,336 L1262,262 L1440,262 L1440,336Z')); c.strokeStyle = 'rgba(90,30,15,.35)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(1272 + i * 22, 264); c.lineTo(1226 + i * 26, 334); } c.stroke(); for (const x of [1270, 1360]) { c.fillStyle = '#3d5a78'; c.fillRect(x, 368, 48, 58); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(x, 368, 48, 58); c.beginPath(); c.moveTo(x + 24, 368); c.lineTo(x + 24, 426); c.stroke(); }
    // pines behind the clock
    for (const [x, h, w] of [[-90, 330, 26], [150, 360, 30], [340, 330, 24], [960, 350, 28], [1130, 280, 22]]) trunk(c, x, 500, w, h, 14, ['#5a3f33', '#87634b']);
    for (const [x, y, rx, ry] of [[-110, 190, 150, 170], [60, 110, 170, 160], [230, 200, 170, 170], [390, 130, 150, 150], [520, 250, 110, 150], [820, 200, 130, 160], [960, 130, 160, 150], [1110, 230, 140, 130], [690, 290, 150, 120]]) shrub(c, R, x, y, rx, ry, pine, 11);
    // the monument: a concrete frame around a sculpted figure that holds the clock
    c.save(); c.translate(640 - 460 * .47, 26); c.scale(.47, .47); c.lineJoin = 'round';
    c.fillStyle = 'rgba(20,35,25,.55)'; c.fillRect(262, 220, 396, 1040); shrub(c, R, 460, 1010, 190, 210, pine.slice(0, 4), 22); shrub(c, R, 520, 320, 140, 120, pine.slice(0, 3), 22);
    c.fillStyle = '#8e8a78'; c.fill(P2('M262,236 L300,268 L300,1260 L272,1260Z M262,236 L648,206 L640,246 L300,268Z'));
    const frame = P2('M165,165 L750,128 L764,1260 L168,1260Z M262,236 L272,1260 L662,1260 L648,206Z'); g = c.createLinearGradient(165, 0, 764, 0); g.addColorStop(0, '#b9b5a2'); g.addColorStop(.2, '#d8d4c3'); g.addColorStop(1, '#ece8d9'); c.fillStyle = g; c.fill(frame, 'evenodd'); c.strokeStyle = '#6d6857'; c.lineWidth = 6; c.stroke(frame); c.strokeStyle = 'rgba(80,75,60,.4)'; c.lineWidth = 4; c.stroke(P2('M166,480 L268,476 M167,800 L270,798 M656,470 L755,464 M658,800 L759,798 M205,170 L210,1250 M706,140 L720,1250'));
    const man = P2('M412,328 L637,316 L637,540 C632,622 588,674 520,690 C484,699 450,697 426,691 L426,800 L628,800 L628,1012 L562,1012 L562,872 L456,872 C492,940 513,1020 513,1110 L500,1262 L428,1262 L428,1110 C420,1002 372,930 331,868 C299,806 296,700 304,600 C308,530 325,480 346,456 L388,454 C370,492 372,540 390,570 C412,610 456,628 500,622 C560,612 598,570 600,520 L600,364 L412,380Z');
    c.save(); c.translate(-13, 9); c.fillStyle = '#93573c'; c.fill(man); c.restore(); fs(c, P2('M274,1108 L432,1108 L432,1148 L274,1148Z'), '#c98f6c', 5, '#7a4a34'); g = c.createLinearGradient(300, 300, 640, 1200); g.addColorStop(0, '#efc3a0'); g.addColorStop(.5, '#dba27c'); g.addColorStop(1, '#c98a64'); fs(c, man, g, 6, '#7a4a34'); c.strokeStyle = 'rgba(255,240,220,.55)'; c.lineWidth = 7; c.stroke(P2('M420,336 L629,325 M434,808 L620,808 M318,640 C312,730 326,800 346,850'));
    g = c.createRadialGradient(520, 470, 10, 487, 510, 110); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c6dfd3'); c.fillStyle = g; c.beginPath(); c.arc(487, 510, 104, 0, TAU); c.fill(); c.strokeStyle = '#4a524f'; c.lineWidth = 15; c.stroke();
    c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 82 : 76; c.lineWidth = i % 3 ? 6 : 10; c.beginPath(); c.moveTo(487 + Math.sin(a) * r, 510 - Math.cos(a) * r); c.lineTo(487 + Math.sin(a) * 91, 510 - Math.cos(a) * 91); c.stroke(); }
    const now = new Date(), mi = now.getMinutes() / 60, hr = (now.getHours() % 12 + mi) / 12; for (const [a, l, w] of [[hr * TAU, 48, 17], [mi * TAU, 74, 11]]) { c.strokeStyle = '#1d2624'; c.lineWidth = w; c.beginPath(); c.moveTo(487 - Math.sin(a) * 14, 510 + Math.cos(a) * 14); c.lineTo(487 + Math.sin(a) * l, 510 - Math.cos(a) * l); c.stroke(); } c.fillStyle = '#1d2624'; c.beginPath(); c.arc(487, 510, 12, 0, TAU); c.fill(); c.restore();
    // bushes, flowers and dry grass at its feet
    shrub(c, R, 772, 452, 62, 96, ['#21452b', '#2f6236', '#4a8443', '#73a552'], 9); shrub(c, R, 858, 480, 60, 58, ['#28502d', '#3f7239', '#6b9a4a'], 9); shrub(c, R, 446, 452, 92, 72, ['#264a2c', '#3c6d38', '#649247', '#93b45a'], 10); shrub(c, R, 40, 470, 170, 64, ['#264a2c', '#3c6d38', '#649247'], 11); shrub(c, R, 1060, 480, 130, 54, ['#28502d', '#44763b', '#7ba34e'], 10);
    for (let i = 0; i < 46; i++) { const x = i < 28 ? 366 + R() * 160 : -90 + R() * 260, y = 400 + R() * 90; c.fillStyle = i % 4 ? '#fff' : '#ffd9e4'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.57) * 4, y + Math.sin(k * 1.57) * 4, 3.4, 0, TAU); c.fill(); } }
    g = c.createLinearGradient(0, 500, 0, 562); g.addColorStop(0, '#a8a04e'); g.addColorStop(1, '#d3bc6c'); c.fillStyle = g; c.fill(P2('M-160,520 C200,490 460,512 700,506 C1000,500 1200,516 1440,508 L1440,562 L-160,562Z')); c.lineWidth = 2.4; for (let i = 0; i < 620; i++) { const x = -160 + R() * 1600, y = 516 + R() * 44, h = 16 + R() * 26; c.strokeStyle = ['#8d8a3c', '#c9b45c', '#e6d489', '#6f8a3e'][R() * 4 | 0]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + R() * 6 - 3, y - h * .6, x + R() * 18 - 9, y - h); c.stroke(); }
    // road sign, kerb and road
    c.fillStyle = '#7d858c'; c.fillRect(1000, 380, 9, 170); c.fillRect(1120, 380, 9, 170); c.fillStyle = '#1f57a8'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.roundRect(972, 318, 184, 78, 8); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 34px "Barlow Condensed",sans-serif'; c.fillText('Kefraya', 1064, 377); c.font = '700 28px "Segoe UI",Tahoma,Arial,sans-serif'; c.fillText('كفريا', 1064, 341);
    c.fillStyle = '#9d978a'; c.fillRect(-160, 556, 1600, 23); for (let i = 0; i < 27; i++) { c.fillStyle = i % 2 ? '#e6e1d4' : '#cfc8b8'; c.fillRect(-160 + i * 60, 556, 58, 18); } c.fillStyle = 'rgba(40,30,40,.35)'; c.fillRect(-160, 572, 1600, 6);
    g = c.createLinearGradient(0, 576, 0, 720); g.addColorStop(0, '#77757a'); g.addColorStop(1, '#9a9796'); c.fillStyle = g; c.fillRect(-160, 577, 1600, 143); for (let i = 0; i < 700; i++) { c.fillStyle = R() > .5 ? 'rgba(255,255,255,.12)' : 'rgba(20,15,30,.14)'; c.fillRect(-160 + R() * 1600, 580 + R() * 140, 3 + R() * 5, 2); } c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 9; i++) c.fill(P2(`M${-150 + i * 190},684 h104 l-6,12 h-108Z`));
  } },
  { name: 'Merhi station', sky: '#5b98cc', draw(c, R) {
    const Y = '#ffcd1c', B = '#2b3f9e', text = (s, x, y, f, col) => { c.font = f; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }, box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, BC = '"Barlow Condensed",sans-serif';
    let g = c.createLinearGradient(0, -180, 0, 480); g.addColorStop(0, '#5b98cc'); g.addColorStop(.7, '#abcfe5'); g.addColorStop(1, '#e0eae4'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    c.fillStyle = 'rgba(255,255,255,.4)'; for (const [x, y, w] of [[60, 30, 150], [420, -40, 190], [900, 20, 130]]) { c.beginPath(); c.ellipse(x, y, w, 16, 0, 0, TAU); c.ellipse(x - w * .2, y - 11, w * .5, 16, 0, 0, TAU); c.fill(); }
    // trees on the left
    for (const [x, y, rx, ry] of [[-110, 330, 130, 150], [40, 300, 150, 150], [190, 370, 120, 120], [-30, 430, 200, 80]]) shrub(c, R, x, y, rx, ry, ['#2f4c2b', '#42682f', '#5f8538', '#8da850', '#b3bf72'], 10);
    c.strokeStyle = 'rgba(35,35,55,.6)'; c.lineWidth = 3; c.stroke(P2('M-160,40 C200,120 640,132 1440,50 M-160,-40 C300,60 800,76 1440,-20'));
    // flats with red balconies, open ground floor, a parked car
    box('#ddd3bd', 1160, -180, 280, 690); box('#c2b69c', 1160, -180, 30, 690); for (let i = 0; i < 4; i++) { const y = -166 + i * 138; box('#39434f', 1206, y, 222, 68); c.fillStyle = 'rgba(190,220,240,.38)'; c.fill(P2(`M1216,${y + 62} L1246,${y + 6} L1276,${y + 6} L1246,${y + 62}Z M1330,${y + 62} L1360,${y + 6} L1380,${y + 6} L1350,${y + 62}Z`)); for (let x = 1206; x < 1440; x += 55) box('#efe8d8', x, y, 6, 68); box('#efe8d8', 1192, y + 66, 248, 9); box('#bf4636', 1192, y + 75, 248, 48); box('rgba(60,10,10,.25)', 1192, y + 113, 248, 10); }
    box('#453f3b', 1172, 386, 268, 124); for (const x of [1172, 1262, 1352, 1430]) { box('#ddd3bd', x, 386, 24, 124); box('rgba(0,0,0,.16)', x, 386, 8, 124); }
    fs(c, P2('M1200,484 C1200,462 1218,458 1240,455 L1268,428 C1276,420 1346,420 1358,428 L1386,455 C1412,458 1430,466 1430,488 L1426,500 L1204,500Z'), '#2f5350', 4, '#15211f'); c.fillStyle = '#a9c6cd'; c.fill(P2('M1252,454 L1274,434 L1310,432 L1310,454Z M1318,454 L1318,432 L1348,434 L1370,454Z')); box('#ffe9a8', 1200, 466, 12, 10); box('#d8372c', 1420, 466, 10, 10); for (const x of [1244, 1384]) { c.fillStyle = '#17171c'; c.beginPath(); c.arc(x, 500, 18, 0, TAU); c.fill(); c.fillStyle = '#b9bdc4'; c.beginPath(); c.arc(x, 500, 9, 0, TAU); c.fill(); }
    // wash bay and shop
    box('#ece8dc', 262, 262, 760, 248); box('#26252c', 292, 318, 266, 192); box('#3a3a45', 308, 332, 234, 112); box('#8f9bab', 462, 346, 58, 56); box('rgba(255,255,255,.35)', 462, 346, 58, 8); for (let i = 0; i < 3; i++) { c.fillStyle = '#17171c'; c.beginPath(); c.ellipse(500, 496 - i * 19, 34, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#4a4a55'; c.beginPath(); c.ellipse(500, 493 - i * 19, 15, 5, 0, 0, TAU); c.fill(); }
    box(B, 262, 438, 30, 72); box(B, 558, 438, 464, 72); const cur = P2('M292,318 L336,318 C326,380 344,430 330,506 L294,506Z'); c.save(); c.clip(cur); box('#eef1f4', 280, 300, 80, 220); c.strokeStyle = 'rgba(43,63,158,.6)'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 16; i++) { c.moveTo(280, 322 + i * 13); c.lineTo(350, 322 + i * 13); } for (let i = 0; i < 5; i++) { c.moveTo(298 + i * 11, 316); c.lineTo(298 + i * 11, 510); } c.stroke(); c.restore();
    box(Y, 292, 274, 266, 44); text('WASH TUB', 425, 298, '800 41px ' + BC, B); text('MERHI STATION', 800, 297, '800 40px ' + BC, '#22305f');
    box('#7c8590', 628, 332, 74, 178); box('#b4c0ca', 638, 344, 54, 72); box('#e8c84a', 686, 424, 8, 16); box('#2f3c4a', 806, 326, 156, 98); c.strokeStyle = '#eef1f4'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(806 + i * 19.5, 326); c.lineTo(806 + i * 19.5, 424); } c.moveTo(806, 358); c.lineTo(962, 358); c.moveTo(806, 392); c.lineTo(962, 392); c.stroke();
    // lower canopy, then the tall yellow one with the sign
    c.fillStyle = '#bdbdb8'; c.fill(P2('M232,250 H560 V272 H262Z')); box(Y, 222, 204, 330, 50); box(B, 222, 244, 330, 11); box('rgba(255,255,255,.4)', 222, 204, 330, 6);
    c.fillStyle = '#dfe1de'; c.fill(P2('M482,228 H1064 L1022,274 H536Z')); c.strokeStyle = 'rgba(70,75,90,.25)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 24; i++) { c.moveTo(492 + i * 24.5, 230); c.lineTo(540 + i * 20.5, 272); } c.stroke(); for (const x of [650, 890]) { c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(x, 252, 34, 6, 0, 0, TAU); c.fill(); }
    box(Y, 474, 132, 596, 88); box(B, 474, 216, 596, 14); box('rgba(255,255,255,.42)', 474, 132, 596, 8); box(B, 560, 130, 196, 88); box('rgba(255,255,255,.2)', 560, 130, 196, 6); text('IPT', 658, 183, '400 66px "Bowlby One","Arial Black",sans-serif', '#fff');
    for (const x of [530, 986]) { box('#f7f5ee', x, 230, 32, 280); box('rgba(20,20,40,.16)', x, 230, 10, 280); box('#e0ad14', x, 384, 32, 46); }
    const pump = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); box(B, -58, -10, 116, 16); box('#e9e5d8', -58, -14, 116, 5); c.strokeStyle = '#17171c'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(P2('M34,-140 C74,-126 70,-40 46,-34 C38,-34 40,-64 42,-84')); c.fillStyle = '#f7f5ee'; c.strokeStyle = '#2a2c3a'; c.lineWidth = 4; c.beginPath(); c.roundRect(-36, -182, 72, 170, 7); c.fill(); c.stroke(); box('#20242f', -26, -170, 52, 36); text('88.8', 0, -151, '800 22px ' + BC, '#ffd257'); box(B, -34, -118, 68, 42); text('IPT', 0, -96, '400 21px "Bowlby One",sans-serif', '#fff'); box(Y, -34, -76, 68, 10); box('#3f9d4b', -34, -36, 68, 20); box('#c9c5b8', -22, -58, 44, 12); c.restore(); };
    // the small pump island on the left
    for (const x of [-84, 118]) { box('#f7f5ee', x, 268, 16, 242); box('rgba(20,20,40,.18)', x, 268, 5, 242); } box(Y, -108, 238, 266, 34); box(B, -108, 266, 266, 8); box('rgba(255,255,255,.42)', -108, 238, 266, 5); pump(24, 508, .98); pump(758, 512, 1);
    // price sign
    box('#c4c8d0', 1096, -180, 24, 690); box('rgba(20,20,40,.18)', 1096, -180, 8, 690); box(Y, 1046, -120, 124, 210); for (let i = 0; i < 4; i++) { box('#20242f', 1058, -106 + i * 46, 100, 34); text(['95', '98', 'D', 'GAS'][i], 1080, -88 + i * 46, '800 24px ' + BC, '#fff'); text('88.8', 1130, -88 + i * 46, '800 26px ' + BC, '#ffd257'); } box(B, 1046, 90, 124, 38);
    // forecourt
    g = c.createLinearGradient(0, 508, 0, 720); g.addColorStop(0, '#8b8781'); g.addColorStop(.45, '#a39d92'); g.addColorStop(1, '#c4b99f'); c.fillStyle = g; c.fillRect(-160, 508, 1600, 212); c.fillStyle = 'rgba(30,22,40,.26)'; c.fill(P2('M470,508 H1070 L1140,566 H380Z')); c.strokeStyle = 'rgba(50,42,48,.2)'; c.lineWidth = 2; c.beginPath(); for (let r = 0; r < 7; r++) { const y = 516 + r * 10 + r * r * .7; c.moveTo(-160, y); c.lineTo(1440, y); for (let x = -160 + (r % 2) * 14; x < 1440; x += 28) { c.moveTo(x, y); c.lineTo(x + (x - 640) * .01, y + 11 + r); } } c.stroke();
    c.fillStyle = 'rgba(222,208,172,.75)'; c.fill(P2('M-160,612 C120,584 360,618 640,600 C900,584 1180,614 1440,592 L1440,720 L-160,720Z')); for (let i = 0; i < 420; i++) { c.fillStyle = R() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(70,50,40,.16)'; c.fillRect(-160 + R() * 1600, 612 + R() * 108, 3 + R() * 7, 2.5); } c.strokeStyle = 'rgba(80,62,50,.35)'; c.lineWidth = 3; c.stroke(P2('M60,720 L110,676 L96,640 L150,612 M930,720 L900,684 L950,650 L936,616 M1240,720 L1270,690 L1250,664'));
    // flower drums by the road
    for (const [x, s] of [[1052, 1], [1172, .9]]) { c.save(); c.translate(x, 534); c.scale(s, s); c.fillStyle = 'rgba(20,12,30,.3)'; c.beginPath(); c.ellipse(4, 0, 46, 9, 0, 0, TAU); c.fill(); fs(c, P2('M-36,-72 L36,-72 L30,0 L-30,0Z'), '#f4f1e8', 4, '#6d675c'); box('rgba(20,20,40,.13)', -33, -70, 16, 68); c.fillStyle = '#d9d3c4'; c.beginPath(); c.ellipse(0, -72, 37, 9, 0, 0, TAU); c.fill(); shrub(c, R, 0, -112, 33, 44, ['#3c6428', '#5f8d2f', '#97b83c', '#d5d957'], 7); for (let i = 0; i < 7; i++) { c.fillStyle = '#e8577c'; c.beginPath(); c.arc(-28 + i * 9, -74 + R() * 10, 4.5, 0, TAU); c.fill(); } c.restore(); }
  } },
  { name: 'Kefraya forest', sky: '#7fb0e2', draw(c, R) {
    const dark = ['#1c3d28', '#26502f', '#336638', '#4a8040'], sun = ['#4c7f38', '#6d9e40', '#94bb4c', '#c3d667'], bark = ['#5b3d34', '#93694f'];
    let g = c.createLinearGradient(0, -180, 0, 440); g.addColorStop(0, '#7fb0e2'); g.addColorStop(.6, '#cfe4ee'); g.addColorStop(1, '#f4f2cf'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    // bright haze between the trees, so the fighters stand out
    for (let i = 0; i < 30; i++) { c.fillStyle = ['#b9cf94', '#a7c284', '#c9d9a2'][i % 3]; c.beginPath(); c.ellipse(-170 + i * 57, 350 + R() * 46, 66 + R() * 30, 70 + R() * 40, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#86a967' : '#93b571'; c.beginPath(); c.ellipse(-170 + i * 72, 414 + R() * 22, 60 + R() * 26, 34 + R() * 22, 0, 0, TAU); c.fill(); }
    // straw ground
    g = c.createLinearGradient(0, 446, 0, 720); g.addColorStop(0, '#b9994f'); g.addColorStop(.35, '#d5b267'); g.addColorStop(1, '#e6c987'); c.fillStyle = g; c.fill(P2('M-160,456 C200,438 600,452 900,446 C1150,442 1300,452 1440,448 L1440,720 L-160,720Z'));
    // low stone wall
    c.fillStyle = '#7d6b57'; c.fillRect(800, 410, 640, 56); for (let r = 0; r < 3; r++) for (let x = 800 - (r % 2) * 18; x < 1440;) { const w = 26 + R() * 30; c.fillStyle = ['#cbb99b', '#b8a588', '#dccbad', '#a8967b'][R() * 4 | 0]; c.beginPath(); c.roundRect(x + 1.5, 410 + r * 19 + 1.5, w - 3, 16, 6); c.fill(); x += w; } c.fillStyle = 'rgba(40,25,20,.25)'; c.fillRect(800, 464, 640, 6);
    // trees, small ones further away
    for (const [x, y, w, h, l] of [[-60, 472, 18, 250, 16], [90, 466, 15, 240, -10], [250, 478, 22, 270, 8], [372, 468, 15, 240, 14], [560, 472, 18, 260, -12], [742, 466, 14, 240, 10], [880, 480, 21, 270, 16], [1030, 470, 15, 240, -8], [1190, 476, 19, 260, 12]]) trunk(c, x, y, w, h, l, bark);
    for (const [x, y, rx, ry] of [[200, 90, 200, 150], [400, 60, 210, 160], [600, 100, 200, 140], [800, 60, 220, 160], [1010, 90, 210, 150], [1200, 70, 220, 170], [1380, 110, 170, 180], [330, 190, 130, 80], [700, 196, 140, 74], [980, 196, 130, 76]]) shrub(c, R, x, y, rx, ry, dark, 12); for (const [x, y] of [[300, 150], [520, 176], [760, 158], [930, 150], [1120, 170]]) foliage(c, R, x, y, 90, 44, 90, sun, 10); foliage(c, R, 640, 210, 330, 40, 60, ['#e0b83a', '#f0cf55'], 9);
    // the pale willow on the left
    trunk(c, -112, 500, 30, 420, 30, bark); shrub(c, R, -80, 60, 210, 170, sun, 11); c.lineWidth = 3; for (let i = 0; i < 90; i++) { const x = -170 + R() * 330, y = 90 + R() * 120, l = 110 + R() * 190; c.strokeStyle = sun[1 + R() * 3 | 0]; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 16, y + l * .3, x + 22, y + l * .7, x + 14 + R() * 14, y + l); c.stroke(); for (let k = 2; k < 9; k++) { const q = k / 9; c.fillStyle = c.strokeStyle; c.beginPath(); c.ellipse(x + 18 * q + (k % 2 ? 7 : -7), y + l * q, 11, 3, k % 2 ? .9 : 2.2, 0, TAU); c.fill(); } }
    // shade and patches of sun on the straw
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(78,52,34,.2)' : 'rgba(255,240,180,.42)'; const y = 480 + R() * 220; c.beginPath(); c.ellipse(-160 + R() * 1600, y, 70 + R() * 120, 6 + (y - 470) * .07, 0, 0, TAU); c.fill(); }
    c.lineWidth = 2; for (let i = 0; i < 1500; i++) { const y = 470 + R() * R() * 250, x = -160 + R() * 1600, l = 7 + (y - 460) * .1; c.strokeStyle = ['#a8823c', '#f3dfa4', '#c89f52', '#8c6a34'][R() * 4 | 0]; const a = (R() - .5) * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * .5); c.stroke(); }
    // cut branches, fallen leaves
    for (const [x, y, rx] of [[330, 520, 86], [470, 508, 60], [905, 512, 76], [70, 530, 70]]) { c.strokeStyle = '#6b4a35'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - rx, y + 8); c.lineTo(x + rx * 1.2, y - 6); c.stroke(); foliage(c, R, x, y, rx, 17, 80, ['#2c5a2f', '#44803a', '#6ba545'], 9); } foliage(c, R, 640, 610, 780, 96, 90, ['#d9a431', '#f0c94f', '#b9822c'], 7);
    // the big leaning tree on the right
    c.fillStyle = 'rgba(60,38,28,.3)'; c.beginPath(); c.ellipse(1240, 556, 190, 20, 0, 0, TAU); c.fill(); trunk(c, 1330, 560, 58, 470, -110, ['#54362f', '#8a5d48']); c.strokeStyle = '#54362f'; c.lineWidth = 32; c.lineCap = 'round'; c.stroke(P2('M1296,360 C1330,260 1390,200 1420,60')); c.strokeStyle = '#8a5d48'; c.lineWidth = 11; c.stroke(P2('M1305,350 C1338,258 1398,196 1428,70')); shrub(c, R, 1250, 30, 260, 130, dark, 13); foliage(c, R, 1230, 90, 180, 60, 120, sun, 11);
  } },
  { name: 'Koo3 3ar3ar', sky: '#86b9ca', draw(c, R) { // the bend below the mosque
    const tree = ['#1f3c26', '#2c5230', '#43713a', '#64934a', '#90b660'], box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, arch = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + w / 2); c.arc(x, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y + h); c.fill(); };
    let g = c.createLinearGradient(0, -180, 0, 470); g.addColorStop(0, '#86b9ca'); g.addColorStop(.55, '#b9d9dd'); g.addColorStop(1, '#eef0df'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    g = c.createRadialGradient(700, 200, 20, 700, 200, 375); g.addColorStop(0, 'rgba(255,255,240,.6)'); g.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = g; c.fillRect(100, -180, 1200, 640); c.fillStyle = '#b0c6ae'; c.fill(P2('M-160,400 C200,350 500,380 800,366 C1100,350 1300,370 1440,350 L1440,520 L-160,520Z'));
    // minaret
    const X = 890, shaft = (y0, y1, w) => { const q = c.createLinearGradient(X - w / 2, 0, X + w / 2, 0); q.addColorStop(0, '#ada188'); q.addColorStop(.5, '#e4dcc8'); q.addColorStop(1, '#f7f2e6'); c.fillStyle = q; c.fillRect(X - w / 2, y0, w, y1 - y0); c.strokeStyle = 'rgba(85,72,58,.75)'; c.lineWidth = 3; c.strokeRect(X - w / 2, y0, w, y1 - y0); };
    const balcony = (y, w, s) => { fs(c, P2(`M${X - w / 2},${y} L${X + w / 2},${y} L${X + s / 2},${y + 26} L${X - s / 2},${y + 26}Z`), '#c9bda3', 3, 'rgba(85,72,58,.75)'); c.strokeStyle = '#f8f4e9'; c.lineWidth = 4; c.beginPath(); for (let x = -w / 2; x <= w / 2 + 1; x += w / 12) { c.moveTo(X + x, y - 26); c.lineTo(X + x, y); } c.stroke(); box('#f8f4e9', X - w / 2 - 4, y - 30, w + 8, 6); box('#f8f4e9', X - w / 2 - 4, y - 4, w + 8, 7); };
    shaft(330, 500, 72); shaft(246, 330, 62); shaft(166, 246, 56); arch(X - 8, 276, 15, 34, '#5a5b60'); arch(X - 8, 196, 14, 30, '#5a5b60'); arch(X - 8, 372, 16, 38, '#5a5b60'); box('#f8f4e9', X + 14, 200, 7, 30); box('#f8f4e9', X + 16, 280, 7, 34); shaft(96, 166, 52); for (const x of [-17, 0, 17]) arch(X + x, 102, 12, 40, '#454f58'); balcony(330, 122, 72); balcony(246, 112, 62); balcony(166, 106, 56);
    fs(c, P2(`M${X - 33},96 L${X + 33},96 L${X + 20},78 L${X - 20},78Z`), '#dfe6dd', 3, 'rgba(85,72,58,.75)'); fs(c, P2(`M${X - 12},78 C${X - 26},60 ${X - 10},50 ${X},34 C${X + 10},50 ${X + 26},60 ${X + 12},78Z`), '#dbe8df', 3, 'rgba(85,72,58,.75)'); c.strokeStyle = '#6b7a6d'; c.lineWidth = 4; c.stroke(P2(`M${X},34 V6`)); c.beginPath(); c.arc(X, -2, 8, -.9, 4.1); c.stroke();
    // prayer hall with the pale dome
    fs(c, P2('M448,340 L962,330 L962,510 L448,510Z'), '#ece6d6', 3, 'rgba(85,72,58,.6)'); box('#d3cab4', 800, 334, 162, 176); c.strokeStyle = 'rgba(110,98,78,.3)'; c.lineWidth = 2.5; c.beginPath(); for (let y = 350; y < 500; y += 15) { c.moveTo(802, y); c.lineTo(960, y); } c.stroke(); for (let x = 452; x < 956; x += 25) fs(c, P2(`M${x},${341 - (x - 448) * .02} l10,-15 l10,15Z`), '#f6f1e4', 2, 'rgba(85,72,58,.45)'); box('rgba(110,98,78,.3)', 448, 356, 352, 4);
    fs(c, P2('M536,338 L542,312 L690,312 L696,338Z'), '#e2dac6', 3, 'rgba(85,72,58,.6)'); g = c.createLinearGradient(530, 0, 700, 0); g.addColorStop(0, '#9fbab0'); g.addColorStop(.6, '#e6f0ea'); g.addColorStop(1, '#fbfdf9'); const dome = P2('M544,314 C516,252 560,204 616,196 C672,204 716,252 688,314Z'); c.fillStyle = g; c.fill(dome); c.save(); c.clip(dome); for (let x = 540; x < 700; x += 21) { c.fillStyle = '#4e8a6b'; c.beginPath(); c.arc(x, 314, 13, 0, TAU); c.fill(); c.fillStyle = '#86b89c'; c.beginPath(); c.arc(x + 10, 296, 6, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(90,120,108,.25)'; c.lineWidth = 2.5; c.stroke(P2('M616,196 C590,230 578,270 578,314 M616,196 C642,230 654,270 654,314')); c.restore(); fs(c, dome, null, 3.5, 'rgba(70,82,76,.8)'); fs(c, P2('M608,198 C600,184 610,178 616,164 C622,178 632,184 624,198Z'), '#5f9676', 2.5); c.strokeStyle = '#5e6b62'; c.lineWidth = 3.5; c.stroke(P2('M616,164 V134')); c.beginPath(); c.arc(616, 127, 7, -.9, 4.1); c.stroke();
    for (const x of [494, 574, 654, 744]) { arch(x, 372, 48, 84, '#cbbfa5'); arch(x, 381, 32, 66, '#46535d'); c.strokeStyle = 'rgba(240,235,220,.7)'; c.lineWidth = 3; c.stroke(P2(`M${x},382 V446 M${x - 16},414 H${x + 16}`)); }
    // greenery round it, palm, block wall, the small pole with the street lamp
    shrub(c, R, 476, 452, 78, 62, tree.slice(1), 9); shrub(c, R, 696, 466, 56, 34, tree.slice(1), 8); shrub(c, R, 1052, 452, 104, 84, tree.slice(0, 3), 11); palm(c, R, 1040, 470, 190, 176); fs(c, P2('M850,452 L978,446 L978,508 L850,500Z'), '#d2bf94', 3, 'rgba(85,65,40,.7)'); c.strokeStyle = 'rgba(100,75,45,.35)'; c.lineWidth = 2; c.stroke(P2('M850,468 L978,464 M850,484 L978,484 M882,452 V468 M918,450 V466 M950,448 V464 M900,468 V484 M936,466 V484'));
    pylon(c, 812, 496, 280, 13, '#cfae63', '#7d6334'); c.strokeStyle = '#8d97a0'; c.lineWidth = 5; c.stroke(P2('M810,262 C790,238 772,226 752,224')); fs(c, P2('M728,218 C740,210 758,214 762,226 C750,234 734,232 728,218Z'), '#99a4ad', 3);
    // flat-roofed house on the right
    box('#c7ad86', 1140, 84, 300, 430); box('#a88c68', 1140, 84, 34, 430); fs(c, P2('M1118,92 L1142,42 L1440,42 L1440,92Z'), '#6f4334', 3.5); box('rgba(60,30,20,.22)', 1140, 92, 300, 12); box('#b59a72', 1140, 292, 300, 14); box('rgba(60,30,20,.2)', 1140, 306, 300, 6); fs(c, P2('M1130,150 h58 v136 h-58Z'), '#d5dfe4', 3.5); c.strokeStyle = '#8496a3'; c.lineWidth = 3; c.stroke(P2('M1149,150 V286 M1168,150 V286 M1130,218 H1188')); fs(c, P2('M1226,150 h112 v96 h-112Z'), '#8b4634', 4); c.strokeStyle = 'rgba(40,14,8,.4)'; c.lineWidth = 3; c.beginPath(); for (let y = 160; y < 244; y += 11) { c.moveTo(1230, y); c.lineTo(1334, y); } c.stroke(); fs(c, P2('M1240,348 h106 v92 h-106Z'), '#5a4a44', 4); c.strokeStyle = '#efe9da'; c.lineWidth = 5; c.beginPath(); for (let x = 1252; x < 1346; x += 14) { c.moveTo(x, 350); c.lineTo(x, 438); } c.stroke(); box('#8b4634', 1218, 344, 20, 100); box('#8b4634', 1348, 344, 20, 100);
    // road over the rise, verge
    g = c.createLinearGradient(0, 440, 0, 720); g.addColorStop(0, '#a29c94'); g.addColorStop(.4, '#8d8780'); g.addColorStop(1, '#a49b8f'); c.fillStyle = g; c.fill(P2('M-160,575 C0,536 180,498 316,474 C390,456 460,448 530,446 L770,446 C880,456 1000,488 1130,510 L1440,512 L1440,720 L-160,720Z')); c.fillStyle = 'rgba(40,30,45,.2)'; c.fill(P2('M560,520 C760,500 1000,520 1440,540 L1440,606 C1180,612 900,574 560,520Z')); c.fill(P2('M-160,590 C40,560 200,560 330,584 C200,630 20,650 -160,650Z'));
    c.strokeStyle = 'rgba(60,50,55,.28)'; c.lineWidth = 3; c.stroke(P2('M610,448 C600,500 560,560 420,720 M900,560 L960,590 L940,630 L1010,680 M180,640 L250,660 L240,700')); for (let i = 0; i < 900; i++) { const y = 470 + R() * 250; c.fillStyle = R() > .5 ? 'rgba(255,250,240,.16)' : 'rgba(30,20,30,.13)'; c.fillRect(-160 + R() * 1600, y, 3 + R() * 5, 2); } sedan(c, 566, 462, .62, '#3d4150');
    // trees over the old wall
    trunk(c, 60, 420, 30, 300, 20, ['#54392c', '#83624a']); trunk(c, 268, 430, 20, 230, -16, ['#54392c', '#83624a']); for (const [x, y, rx, ry] of [[-90, 60, 170, 200], [70, 10, 180, 170], [220, 110, 150, 160], [-40, 240, 170, 110], [150, 270, 150, 110], [296, 262, 92, 110], [310, 372, 60, 56]]) shrub(c, R, x, y, rx, ry, tree, 12); foliage(c, R, 200, 160, 160, 120, 90, ['#8fb556', '#b4cd6c'], 11);
    const w = P2('M-160,262 C0,304 180,362 322,410 L322,474 C180,500 0,540 -160,582Z'); stones(c, R, w, [-160, 250, 330, 590], 38, ['#d9c9a0', '#c6b184', '#eadcb8', '#b39c70', '#cdb98c', '#a98a5c'], '#7f6a4b'); c.strokeStyle = '#f0e4c4'; c.lineWidth = 7; c.stroke(P2('M-160,262 C0,304 180,362 322,410')); fs(c, w, null, 3, 'rgba(60,42,28,.6)'); c.lineWidth = 2.6; for (let i = 0; i < 230; i++) { const k = R(), x = -160 + k * 480, y = 584 - k * 106, h = 12 + R() * 24; c.strokeStyle = ['#7f8a3c', '#b9a552', '#5d7a38', '#d8c87a'][R() * 4 | 0]; c.beginPath(); c.moveTo(x, y + R() * 10); c.quadraticCurveTo(x, y - h * .5, x + R() * 18 - 9, y - h); c.stroke(); }
    // big steel pole, cables, bin
    pylon(c, 196, 516, 640, 27, '#d3b566', '#7c6233'); fs(c, P2('M130,-94 h132 v11 h-132Z'), '#6b5a3c', 3); c.strokeStyle = 'rgba(35,35,50,.75)'; c.lineWidth = 3; c.stroke(P2('M250,-90 C420,60 640,190 806,226 M210,-84 C520,70 900,60 1142,70 M140,-88 C40,-60 -60,-60 -160,-90 M818,222 C900,210 1020,170 1132,150'));
    c.fillStyle = 'rgba(20,12,30,.3)'; c.beginPath(); c.ellipse(64, 566, 74, 11, 0, 0, TAU); c.fill(); fs(c, P2('M4,448 L122,448 L112,562 L14,562Z'), '#4a8a68', 4); box('rgba(10,30,20,.2)', 8, 452, 26, 106); c.strokeStyle = 'rgba(15,40,28,.4)'; c.lineWidth = 3; c.stroke(P2('M46,460 L49,556 M80,460 L78,556')); fs(c, P2('M-6,430 L132,430 L128,450 L-2,450Z'), '#69a585', 4);
    // the sign
    c.fillStyle = '#8c949b'; for (const x of [330, 484]) { c.fillRect(x, 200, 11, 300); c.fillStyle = 'rgba(20,20,30,.25)'; c.fillRect(x, 200, 4, 300); c.fillStyle = '#8c949b'; } c.fillStyle = '#1d57a6'; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.roundRect(284, 108, 252, 122, 10); c.stroke(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.roundRect(289, 113, 242, 112, 7); c.stroke(); arabic(c, 'كوع عرعر', 434, 152, 46, '#fff'); c.font = '800 30px "Barlow Condensed",sans-serif'; c.fillText('Koo3 3ar3ar', 434, 200); c.strokeStyle = '#ffd23a'; c.lineWidth = 9; c.lineCap = 'butt'; c.stroke(P2('M308,206 L308,176 C308,156 334,166 334,144')); c.fillStyle = '#ffd23a'; c.fill(P2('M320,147 L334,126 L348,147Z')); c.lineCap = 'round';
  } },
  { name: 'Bednayel', sky: '#9dbdd0', draw(c, R) { // the way into the village, with the capital's own stone
    const olive = ['#2f4327', '#465c31', '#66793b', '#8c9849', '#b4b468'], rock = ['#d8cfbb', '#c4b9a2', '#e8e0cd', '#afa38c', '#cfc4ad'], box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    let g = c.createLinearGradient(0, -180, 0, 420); g.addColorStop(0, '#9dbdd0'); g.addColorStop(.6, '#cbdadb'); g.addColorStop(1, '#efecd9'); c.fillStyle = g; c.fillRect(-160, -180, 1600, 900);
    // hill with houses and terraces
    c.fillStyle = '#7f9560'; c.fill(P2('M-160,150 C40,96 260,110 460,190 L620,260 L620,420 L-160,420Z')); for (const [x, y, rx, ry] of [[-120, 130, 90, 60], [20, 104, 90, 54], [150, 96, 80, 50], [420, 170, 90, 70]]) shrub(c, R, x, y, rx, ry, olive, 10);
    box('#d5cdb9', 170, 122, 210, 74); box('#b9af98', 170, 122, 30, 74); box('#ece5d3', 160, 112, 230, 13); for (const x of [222, 286, 340]) box('#5a6570', x, 142, 30, 34); stones(c, R, P2('M120,204 L470,196 L470,240 L120,250Z'), [120, 190, 470, 250], 26, rock, '#8b7f68'); shrub(c, R, 60, 212, 80, 44, olive, 9); shrub(c, R, 424, 250, 90, 56, olive, 9);
    // tan houses at the roadside
    box('#c2a987', -160, 210, 176, 220); box('#8f8172', -70, 268, 66, 84); c.strokeStyle = '#d8d2c6'; c.lineWidth = 4; c.beginPath(); for (let x = -62; x < -6; x += 12) { c.moveTo(x, 270); c.lineTo(x, 350); } c.stroke(); box('#a58a6b', 16, 196, 46, 230); box('#cdb28d', 62, 200, 128, 218); box('#e6d8bb', -160, 200, 176, 12); box('#e6d8bb', 10, 188, 186, 13); fs(c, P2('M96,268 h56 v70 h-56Z'), '#e9edf0', 4); box('#c3ccd2', 100, 272, 48, 8); box('#b8ab95', 190, 262, 176, 142); box('#ddd2bb', 186, 254, 186, 10); box('#e2b235', 194, 268, 54, 126); for (const x of [276, 326]) { fs(c, P2(`M${x},304 h28 v44 h-28Z`), '#5c4a3f', 3); box('#efe8d8', x + 12, 304, 4, 44); } box('rgba(40,25,15,.16)', -160, 212, 18, 218);
    // trees behind the corner plot
    for (const [x, y, w, h, l] of [[620, 420, 20, 260, 10], [806, 424, 24, 300, -14], [1160, 424, 22, 280, 12], [1310, 430, 30, 330, -20]]) trunk(c, x, y, w, h, l, ['#5d463a', '#8f7058']); for (const [x, y, rx, ry] of [[560, 180, 120, 150], [690, 90, 150, 150], [840, 130, 150, 150], [1000, 90, 150, 140], [1150, 130, 150, 150], [1330, 80, 170, 180], [600, 320, 100, 80], [760, 320, 120, 74], [1120, 320, 110, 80], [1280, 320, 150, 90], [960, 320, 120, 60]]) shrub(c, R, x, y, rx, ry, olive, 12); foliage(c, R, 1240, 170, 180, 130, 110, ['#a8743a', '#c4934e', '#8f9a4a'], 11); foliage(c, R, 720, 150, 180, 110, 80, ['#a9b45c', '#c8c878'], 10);
    // dry plot, then the road that climbs into the village
    g = c.createLinearGradient(0, 360, 0, 560); g.addColorStop(0, '#b9ab7c'); g.addColorStop(1, '#d8c79a'); c.fillStyle = g; c.fill(P2('M340,470 C360,410 460,372 580,364 L1440,352 L1440,580 L420,560Z')); c.lineWidth = 2.6; for (let i = 0; i < 560; i++) { const x = 480 + R() * 960, y = 380 + R() * 128, h = 16 + R() * 34; c.strokeStyle = ['#8d8a48', '#c9b867', '#e4d596', '#6f7f3c', '#a99a55'][R() * 5 | 0]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + R() * 6 - 3, y - h * .6, x + R() * 20 - 10, y - h); c.stroke(); }
    g = c.createLinearGradient(0, 340, 0, 720); g.addColorStop(0, '#b5b0a6'); g.addColorStop(.5, '#97928a'); g.addColorStop(1, '#a9a196'); c.fillStyle = g; c.fill(P2('M-160,436 C100,428 330,392 500,334 L580,336 C440,372 322,408 312,452 C312,500 420,540 560,560 L1440,574 L1440,720 L-160,720Z'));
    stones(c, R, P2('M-160,398 L190,386 L190,418 L-160,436Z M214,390 C320,374 420,346 512,306 L512,328 C420,368 320,398 214,414Z'), [-160, 300, 520, 440], 24, rock, '#8b7f68'); c.fillStyle = 'rgba(40,30,45,.18)'; c.fill(P2('M-160,470 C40,450 180,450 330,440 C300,470 180,492 -160,500Z')); for (let i = 0; i < 700; i++) { c.fillStyle = R() > .5 ? 'rgba(255,250,240,.16)' : 'rgba(30,20,30,.13)'; c.fillRect(-160 + R() * 1600, 588 + R() * 130, 3 + R() * 5, 2); }
    // orange back of the road mirror
    box('#7e858b', 470, -20, 11, 520); box('rgba(20,20,30,.3)', 470, -20, 4, 520); c.save(); c.translate(446, 128); c.rotate(-.05); fs(c, P2('M22,-70 C-14,-66 -34,-30 -34,2 C-34,36 -14,68 22,70Z'), '#e2683c', 4); c.strokeStyle = '#a8401f'; c.lineWidth = 3; c.stroke(P2('M22,-54 C-4,-50 -20,-24 -20,2 C-20,28 -4,50 22,54 M22,-36 C6,-34 -6,-16 -6,2 C-6,20 6,34 22,36 M22,-18 C14,-16 8,-8 8,2 C8,10 14,18 22,18')); c.restore();
    // village sign
    for (const x of [590, 728]) { box('#6d3f2c', x, 380, 13, 140); box('rgba(20,10,10,.3)', x, 380, 5, 140); } c.save(); c.translate(560, 126); c.transform(1, -.1, 0, 1, 0, 0); c.fillStyle = '#e9ebee'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.rect(0, 0, 212, 304); c.stroke(); c.fill(); const N = '#1f57a8', K = '#22242c';
    [['بدنايل ترحب بكم', N], ['وسط البلدة', 0, 'l'], ['قاعة المسجد', '#7a2f22', 'l'], ['مبنى البلدية', 0, 'l'], ['كفرحاتا المجدل', 0, 'u'], ['كفريا', N, 'r'], ['', 0], ['', 0]].forEach(([s, bg, d], i) => { const y = i ? 48 + (i - 1) * 36.6 : 0, h = i ? 36.6 : 48; box(bg || '#eef0f2', 0, y, 212, h); box('#3a3d48', 0, y + h - 2, 212, 3); const col = bg ? '#fff' : K; if (s) arabic(c, s, d === 'l' ? 122 : d ? 90 : 106, y + h / 2 - 1, i ? 25 : 28, col); if (d) { c.save(); c.translate(d === 'l' ? 22 : 190, y + h / 2); c.rotate(d === 'l' ? Math.PI : d === 'u' ? -.8 : 0); c.strokeStyle = col; c.lineWidth = 4; c.stroke(P2('M-11,0 H10 M2,-8 L11,0 L2,8')); c.restore(); } }); c.restore();
    // the stone
    c.fillStyle = 'rgba(30,20,25,.3)'; c.beginPath(); c.ellipse(990, 516, 170, 14, 0, 0, TAU); c.fill(); fs(c, P2('M1122,126 L1142,138 L1148,520 L1128,524Z'), '#e6dfcf', 4); const slab = P2('M846,146 L870,116 L1098,104 L1124,128 L1130,524 L840,518Z'); g = c.createLinearGradient(840, 104, 1130, 524); g.addColorStop(0, '#cbc4b7'); g.addColorStop(.5, '#b5ada0'); g.addColorStop(1, '#a39a8d'); fs(c, slab, g, 5); c.save(); c.clip(slab); for (let i = 0; i < 420; i++) { c.fillStyle = R() > .5 ? 'rgba(255,252,240,.2)' : 'rgba(70,55,50,.16)'; c.beginPath(); c.arc(840 + R() * 290, 104 + R() * 420, 1 + R() * 3, 0, TAU); c.fill(); } c.fillStyle = 'rgba(90,78,70,.12)'; for (const [x, y, rx, ry] of [[900, 420, 60, 90], [1060, 380, 50, 110], [980, 480, 120, 30]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); } c.strokeStyle = '#ded7c9'; c.lineWidth = 6; c.stroke(P2('M850,150 L874,121 L1098,109')); c.restore();
    for (const [o, col] of [[2.5, 'rgba(255,253,244,.75)'], [0, '#2b2526']]) { arabic(c, 'العاصمة', 986 + o, 176 + o, 68, col); arabic(c, 'بدنايل', 986 + o, 262 + o, 84, col); } c.strokeStyle = 'rgba(60,48,46,.5)'; c.lineWidth = 3; c.stroke(P2('M900,330 H1072')); c.lineWidth = 2; c.stroke(P2('M930,342 H1042'));
    // the curved wall in front of it all
    const front = P2('M310,452 C312,494 420,524 560,532 L1440,540 L1440,590 L560,582 C410,570 306,532 306,492Z'); stones(c, R, front, [300, 440, 1440, 594], 34, rock, '#857860'); c.fillStyle = 'rgba(40,28,30,.2)'; c.fill(front); const cap = P2('M546,352 C420,382 316,416 310,452 C312,494 420,524 560,532 L1440,540 L1440,520 L566,512 C450,504 344,482 342,452 C346,426 440,390 546,364Z'); stones(c, R, cap, [300, 340, 1440, 546], 26, ['#ece5d4', '#ddd4c0', '#f5efe0', '#cfc5af'], '#a09378'); fs(c, front, null, 3, 'rgba(60,45,35,.6)');
    c.lineWidth = 2.6; for (let i = 0; i < 330; i++) { const x = 420 + R() * 1020, y = 584 + R() * 8, h = 9 + R() * 22; c.strokeStyle = ['#7f8a3c', '#b9a552', '#5d7a38', '#d8c87a'][R() * 4 | 0]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .5, x + R() * 16 - 8, y - h); c.stroke(); }
  } }
];
const BGC = [];
function arenaCanvas(i) { if (BGC[i]) return BGC[i]; const o = document.createElement('canvas'); o.width = 2000; o.height = 1125; const c = o.getContext('2d'); c.scale(1.25, 1.25); c.translate(160, 180); ARENAS[i].draw(c, seeded(42 + i)); return BGC[i] = o; }
