// Reno Dive: tek kişilik günlük kazı. Online oyundan bağımsızdır; sadece soruları (KARTLAR), cevap kontrolünü (bul, teyitEt) ve karakteri (UC) ortak kullanır.
// Her gün herkese aynı 8 soru gelir. Doğru cevap nadirliğine göre 100-600 metre kazdırır.
const DIVE = { CIKMA: 10, SORU: 8, SURE: 25, METRE: 100, TURLER: [0, 1, 2, 3, 4, 5, 6, 7] };
const diveZar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const diveKar = (l, R) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Gün Türkiye saatiyle gece yarısı değişir.
const diveGun = (d = new Date()) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day) / 864e5; };
const diveSira = {}; // tür -> o türün bütün kartları sabit karışık sırada; her gün sıradaki gelir, tür bitmeden soru tekrar etmez
function diveListe(tur) { return diveSira[tur] ||= diveKar(KARTLAR.flatMap((l, kat) => l.map((c, i) => c.k === tur ? [kat, i] : null).filter(Boolean)), diveZar(1907 + tur * 131)); }
function diveSorular(gun) { // her daldan bir soru
  gun -= 20813; // 26 Aralık 2026: ilk kazı
  const mod = (a, b) => (a % b + b) % b, s = DIVE.TURLER.map(t => { const l = diveListe(t); return l[mod(gun, l.length)]; });
  return diveKar(s, diveZar(gun * 7919));
}
// Kazının durumu. S: { gun, sorular, n (kaçıncı soru), evre: hazir | soru | sonuc | bitti, metre, liste: [{ t, ad }], yanlis, son (sürenin biteceği an) }
class Kazi {
  constructor(S, degisti) { this.degisti = degisti; const gun = diveGun(); this.S = S && S.gun === gun && S.sorular?.length === DIVE.SORU && S.sorular.every(([a, b]) => KARTLAR[a]?.[b]) ? S : { gun, sorular: diveSorular(gun), n: 0, evre: 'hazir', metre: 0, liste: [], yanlis: [], son: 0 }; delete this.S.bak; }
  get kart() { const [a, b] = this.S.sorular[this.S.n]; return KARTLAR[a][b]; }
  kalan() { return this.S.bak ? this.S.bak.kalan : Math.max(0, this.S.son - Date.now()); }
  sor() { const S = this.S; if (!['hazir', 'sonuc'].includes(S.evre)) return; if (S.evre === 'sonuc') { if (S.n + 1 >= DIVE.SORU) { S.evre = 'bitti'; return this.degisti(); } S.n++; } S.evre = 'soru'; S.yanlis = []; S.ayni = 0; S.son = Date.now() + DIVE.SURE * 1000; this.degisti(); }
  // Hile: soru ekrandayken 10 saniyeden uzun çıkan ya da bir şey kopyalayıp yapıştıranın kazısı iptal olur. cik: sayfadan çıktığı an (kayıtta durur, sayfayı kapatmak da çıkmaktır).
  gitti() { const S = this.S; if (S.evre !== 'soru' || S.cik) return; S.cik = Date.now(); return true; }
  geldi() { const S = this.S; if (!S.cik) return; if (S.evre === 'soru' && Date.now() - S.cik > DIVE.CIKMA * 1000) return this.iptal('sekme'); delete S.cik; }
  iptal(ne) { const S = this.S; if (!['soru', 'sonuc'].includes(S.evre)) return; S.iptal = ne; S.evre = 'bitti'; delete S.bak; delete S.cik; this.degisti(); }
  tik() { if (this.S.cik && Date.now() - this.S.cik > DIVE.CIKMA * 1000) return this.geldi(); if (this.S.evre === 'soru' && !this.S.bak && Date.now() >= this.S.son) this.yaz('', null); }
  cevapla(x) {
    const S = this.S, k = sade(x = String(x || '').slice(0, 60)); if (S.evre !== 'soru' || S.bak || !k) return; const [a, b] = S.sorular[S.n], c = bul(a, b, x); if (c) return this.yaz(x, c);
    if (S.yanlis.some(y => sade(y) === k)) { S.ayni++; return this.degisti(); }
    if (typeof teyitEt !== 'function' || !teyitVar(this.kart)) return this.olmadi(x);
    const im = S.bak = { x, kalan: this.kalan() }; this.degisti(); // internetten bakılırken süre durur
    return teyitEt(this.kart, x).then(c => { if (S.bak !== im) return; S.son = Date.now() + Math.max(im.kalan, 1500); delete S.bak; if (c) this.yaz(x, cevaplar(a, b).get(sade(c.ad)) || c); else this.olmadi(x); });
  }
  olmadi(x) { const S = this.S; S.ayni = 0; S.yanlis.push(x); if (S.yanlis.length >= HAK) this.yaz(x, null); else this.degisti(); }
  yaz(x, c) { const S = this.S; delete S.cik; S.liste.push({ t: c ? c.t : 0, ad: c ? c.ad : x }); S.metre += (c ? c.t : 0) * DIVE.METRE; S.evre = 'sonuc'; this.degisti(); }
}
if (typeof document !== 'undefined') Object.defineProperties(DIVE, Object.getOwnPropertyDescriptors((() => {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), m_ = n => n.toLocaleString('tr-TR') + ' m';
  const oku = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, RENK = ['#7b7f8a', '#8f93a0', '#a3707a', '#b03a4c', '#d01f3a', '#ff2d4d', '#d9980f'];
  // Toprak katmanları: [başladığı metre, ad, renk, taş rengi]
  const KATMAN = [[0, 'Bahçe toprağı', [74, 47, 28], [104, 72, 46]], [350, 'Kil', [122, 66, 38], [150, 88, 54]], [900, 'Kumtaşı', [150, 104, 60], [180, 134, 84]], [1500, 'Kömür', [40, 38, 43], [20, 19, 23]], [2100, 'Granit', [74, 77, 88], [104, 108, 120]], [2800, 'Altın damarı', [88, 64, 38], [116, 88, 54]], [3500, 'Kristal mağarası', [54, 38, 82], [80, 58, 116]], [4200, 'Magma', [62, 20, 18], [34, 14, 16]]];
  const PX = .9; // bir metre kaç piksel
  let ek = {}, K = null, acikMi = false, W = 0, H = 0, D = 1, g = 0, hedef = 0, hiz = 0, fy = 0, cx = 0, sar = 0, parca = [], tas = {}, sac = 0, once = 0, sonImza = '', gost = 0, cikis = 0, bekle = 0;
  const kutup = (y0, y1, v) => Math.min(1, Math.max(0, (v - y0) / (y1 - y0))), katman = m => KATMAN.reduce((a, k) => m >= k[0] ? k : a), kuyu = () => W < 760 ? 118 : 168;

  // ---------- Toprağın kesiti ----------
  const renkAt = (m, i) => { let a = 0; while (a < KATMAN.length - 1 && m >= KATMAN[a + 1][0]) a++; return KATMAN[a][i]; }, rgb = (c, k = 1, o = 1) => `rgba(${c.map(x => Math.round(Math.min(255, x * k))).join()},${o})`;
  const dalga = (x, s) => Math.sin(x * .011 + s) * 16 + Math.sin(x * .031 + s * 2.3) * 7;
  const ESYA = { // her katmanda gömülü duran şeyler
    kok(c, R) { c.strokeStyle = '#8a6440'; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.lineWidth = 5 - i; c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(R() * 40 - 20, 0, R() * 80 - 40, 20, R() * 120 - 60, 40 + R() * 30); c.stroke(); } },
    solucan(c) { c.strokeStyle = '#d98a8a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, 4); c.bezierCurveTo(-10, -16, 6, 18, 22, -2); c.stroke(); c.strokeStyle = '#b96c6c'; c.lineWidth = 7.5; c.beginPath(); c.moveTo(-3, 1); c.lineTo(1, 4); c.stroke(); },
    kemik(c) { c.fillStyle = '#e9e0cc'; c.fillRect(-22, -4, 44, 8); for (const x of [-24, 24]) for (const y of [-5, 5]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } },
    testi(c) { c.fillStyle = '#c96f3f'; c.beginPath(); c.ellipse(0, 6, 20, 25, 0, 0, 7); c.fill(); c.fillRect(-7, -32, 14, 18); c.fillRect(-11, -35, 22, 5); c.strokeStyle = '#c96f3f'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -26); c.quadraticCurveTo(s * 24, -26, s * 16, -8); c.stroke(); } c.strokeStyle = '#6e2f17'; c.lineWidth = 3; c.beginPath(); c.moveTo(-19, 2); c.lineTo(19, 2); c.moveTo(-18, 12); c.lineTo(18, 12); c.stroke(); },
    fosil(c) { c.strokeStyle = '#ead9b4'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 2 + a * 1.75; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); },
    kafatasi(c) { c.fillStyle = '#e6dcc4'; c.beginPath(); c.moveTo(-34, 4); c.quadraticCurveTo(-30, -24, -4, -24); c.quadraticCurveTo(12, -24, 18, -10); c.lineTo(42, -4); c.lineTo(42, 6); c.lineTo(8, 10); c.lineTo(40, 14); c.lineTo(36, 21); c.lineTo(-6, 19); c.closePath(); c.fill(); c.fillStyle = '#4a3520'; c.beginPath(); c.arc(-8, -8, 6, 0, 7); c.arc(24, -5, 2.5, 0, 7); c.fill(); c.fillStyle = '#e6dcc4'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(12 + i * 6, 5); c.lineTo(15 + i * 6, 12); c.lineTo(18 + i * 6, 5); c.fill(); } },
    komur(c, R) { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#0c0c10' : '#17171d'; const x = R() * 60 - 30, y = R() * 40 - 20, r = 10 + R() * 12; c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(x + Math.cos(a * 1.05) * r * (.7 + R() * .4), y + Math.sin(a * 1.05) * r * (.7 + R() * .4)); c.fill(); c.strokeStyle = '#5c5c6a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - r * .4, y - r * .3); c.lineTo(x + r * .2, y - r * .5); c.stroke(); } },
    damar(c, R, r) { c.strokeStyle = r || '#c9ccd6'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); let x = -60, y = R() * 30 - 15; c.moveTo(x, y); while (x < 60) { x += 12 + R() * 14; y += R() * 26 - 13; c.lineTo(x, y); } c.stroke(); },
    altin(c, R) { ESYA.damar(c, R, '#d99a22'); for (let i = 0; i < 6; i++) { const x = R() * 90 - 45, y = R() * 34 - 17, r = 5 + R() * 7; c.fillStyle = '#f6c53a'; c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(x + Math.cos(a * 1.05) * r, y + Math.sin(a * 1.05) * r * .8); c.fill(); c.fillStyle = '#fff0b0'; c.fillRect(x - r * .4, y - r * .4, r * .5, r * .3); } },
    sandik(c) { c.fillStyle = '#6b3f1f'; c.fillRect(-30, -4, 60, 28); c.fillStyle = '#7f4d27'; c.beginPath(); c.moveTo(-30, -6); c.quadraticCurveTo(-28, -28, 0, -28); c.quadraticCurveTo(28, -28, 30, -6); c.fill(); c.fillStyle = '#f0bd35'; for (const x of [-22, 16]) c.fillRect(x, -26, 6, 50); c.fillRect(-30, -7, 60, 4); c.fillRect(-6, -10, 12, 13); },
    kristal(c, R, r) { const l = r || [['#b48cff', '#e6d6ff'], ['#7fd4ff', '#dff4ff'], ['#ff8fd0', '#ffe0f3']][Math.floor(R() * 3)]; for (let i = 0; i < 5; i++) { c.save(); c.rotate((i - 2) * .38 + R() * .1); const h = 34 + R() * 34, w = 7 + R() * 5; c.fillStyle = l[0]; c.beginPath(); c.moveTo(-w, 18); c.lineTo(-w, -h * .6); c.lineTo(0, -h); c.lineTo(w, -h * .6); c.lineTo(w, 18); c.fill(); c.fillStyle = l[1]; c.globalAlpha = .6; c.beginPath(); c.moveTo(-w, 18); c.lineTo(-w, -h * .6); c.lineTo(0, -h); c.lineTo(-w * .2, 18); c.fill(); c.restore(); } },
    lav(c, R) { c.shadowColor = '#ff5a1c'; c.shadowBlur = 22; ESYA.damar(c, R, '#ff7a2a'); c.lineWidth = 1.6; c.strokeStyle = '#ffe07a'; c.stroke(); c.shadowBlur = 0; },
    golcuk(c) { c.shadowColor = '#ff4a10'; c.shadowBlur = 30; c.fillStyle = '#ff6a1f'; c.beginPath(); c.ellipse(0, 0, 44, 17, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#ffd05a'; c.beginPath(); c.ellipse(-4, -3, 26, 8, 0, 0, 7); c.fill(); },
  };
  const DOLU = [['kok', 'solucan', 'solucan', 'kok'], ['testi', 'kemik', 'solucan', 'kemik'], ['fosil', 'kafatasi', 'fosil', 'kemik'], ['komur', 'komur', 'fosil'], ['damar', 'damar', 'kristal'], ['altin', 'altin', 'sandik', 'altin'], ['kristal', 'kristal', 'kristal'], ['lav', 'lav', 'golcuk']];
  const DILIM = 360;
  function dilim(n) { // toprağın DILIM piksellik bir parçası, bir kez çizilip saklanır
    if (tas[n]) return tas[n]; const d = Math.min(D, 1.5), c = document.createElement('canvas'); c.width = W * d; c.height = DILIM * d; const x = c.getContext('2d'); x.scale(d, d); x.translate(0, -n * DILIM);
    const y0 = n * DILIM, y1 = y0 + DILIM; x.fillStyle = rgb(renkAt((y0 - 40) / PX, 2)); x.fillRect(0, y0, W, DILIM);
    KATMAN.forEach((k, i) => { const y = k[0] * PX; if (y > y1 + 40 || (KATMAN[i + 1]?.[0] ?? 1e6) * PX < y0 - 40) return; x.fillStyle = rgb(k[2]); x.beginPath(); x.moveTo(0, Math.max(y1, y) + 60); for (let a = 0; a <= W + 20; a += 20) x.lineTo(a, i ? y + dalga(a, i * 5) : -30); x.lineTo(W + 20, y1 + 60); x.fill(); if (i) { x.strokeStyle = rgb(k[2], .55); x.lineWidth = 5; x.beginPath(); for (let a = 0; a <= W + 20; a += 20) x.lineTo(a, y + dalga(a, i * 5)); x.stroke(); } });
    const say = Math.max(3, Math.round(W / 46)); for (let s = n * 5 - 1; s <= n * 5 + 5; s++) { const R = diveZar(s * 977 + 3); for (let i = 0; i < say; i++) { const px = R() * W, py = (s + R()) * DILIM / 5, r = 3 + R() ** 3 * 22, m = py / PX, r2 = R(); if (m < 6) continue; x.fillStyle = rgb(renkAt(m, r2 > .4 ? 3 : 2), r2 > .4 ? .82 + r2 * .3 : .72, .85); x.beginPath(); for (let a = 0; a < 7; a++) { const q = r * (.72 + R() * .4); x.lineTo(px + Math.cos(a * .9) * q * 1.25, py + Math.sin(a * .9) * q); } x.fill(); } }
    for (let s = n * 2 - 1; s <= n * 2 + 2; s++) { if (s < 0) continue; const R = diveZar(s * 3313 + 11), e = W < 760 ? 2 : 4; for (let i = 0; i < e; i++) { const yan = i % 2 ? 1 : -1, bos = yan > 0 ? W - cx - kuyu() / 2 - 50 : cx - kuyu() / 2 - 50, u = R(), py = (s + .15 + R() * .7) * DILIM / 2, a = (R() - .5) * 1.1, bk = .8 + R() * .5, sec = R(); if (bos < 16) continue; const px = cx + yan * (kuyu() / 2 + 44 + u * bos), m = py / PX; if (m < 30) continue; const l = DOLU[KATMAN.indexOf(katman(m))]; x.save(); x.translate(px, py); x.rotate(a); x.scale(bk, bk); ESYA[l[Math.floor(sec * l.length)]](x, R); x.restore(); } }
    return tas[n] = c;
  }
  const kenarX = (y, s) => s * (kuyu() / 2 + Math.sin(y * .045 + s) * 4 + Math.sin(y * .13 + s * 4) * 3);
  let gokyuzu = null;
  function gok() { // yeryüzü: gece, ay ve şehir
    if (gokyuzu) return gokyuzu; if (typeof DOGA !== 'undefined' && DOGA.hazir) { const r = DOGA.resim(6, W, 900); if (r) return gokyuzu = r; } const h = 900, c = document.createElement('canvas'); c.width = W; c.height = h; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#07080c'); q.addColorStop(.7, '#1c1420'); q.addColorStop(1, '#5a1a26'); x.fillStyle = q; x.fillRect(0, 0, W, h); const R = diveZar(5);
    x.fillStyle = '#fff'; for (let i = 0; i < W / 9; i++) { x.globalAlpha = .2 + R() * .6; x.fillRect(R() * W, R() * h * .85, 1.6, 1.6); } x.globalAlpha = 1; x.fillStyle = '#f1e9dc'; x.beginPath(); x.arc(W * .16, h - 330, 34, 0, 7); x.fill(); x.fillStyle = '#d9cfbf'; for (const [a, b, r] of [[-10, -8, 7], [9, 6, 9], [12, -14, 4]]) { x.beginPath(); x.arc(W * .16 + a, h - 330 + b, r, 0, 7); x.fill(); }
    for (const [renk, en, bo] of [['#241722', 58, 210], ['#120e14', 44, 130]]) for (let a = -20; a < W;) { const w = en * (.6 + R() * .8), b = bo * (.45 + R() * .75); x.fillStyle = renk; x.fillRect(a, h - b, w, b); x.fillStyle = '#e8a94a'; for (let i = 0; i < b / 13; i++) if (R() < .5) { x.globalAlpha = .35 + R() * .5; x.fillRect(a + 6 + Math.floor(R() * (w - 14) / 9) * 9, h - b + 8 + Math.floor(R() * (b - 12) / 12) * 12, 4, 6); } x.globalAlpha = 1; a += w + 3; }
    x.fillStyle = '#2f5a2c'; x.beginPath(); x.moveTo(0, h); for (let a = 0; a <= W; a += 7) x.lineTo(a, h - 5 - R() * 9); x.lineTo(W, h); x.fill(); return gokyuzu = c;
  }
  function ciz(z, dt) {
    const x = $('dtoprak').getContext('2d'), ay = g * PX, ust = ay - fy, s = sar > 0 ? sar * 7 : 0, ox = (Math.random() - .5) * s, oy = (Math.random() - .5) * s; x.setTransform(D, 0, 0, D, ox * D, oy * D);
    if (ust < 0) x.drawImage(gok(), 0, -ust - 900); const n0 = Math.max(0, Math.floor(ust / DILIM)), n1 = Math.floor((ust + H) / DILIM); for (let n = n0; n <= n1; n++) x.drawImage(dilim(n), 0, n * DILIM - ust, W, DILIM + .6); for (const n in tas) if (n < n0 - 2 || n > n1 + 3) delete tas[n];
    // kuyu
    const a0 = Math.max(0, ust - 20), a1 = ay; if (a1 > a0) { x.save(); x.beginPath(); for (let y = a0; y < a1; y += 12) x.lineTo(cx + kenarX(y, -1), y - ust); x.lineTo(cx + kenarX(a1, -1) + 6, a1 - ust); x.quadraticCurveTo(cx, a1 - ust + 12, cx + kenarX(a1, 1) - 6, a1 - ust); for (let y = a1; y > a0; y -= 12) x.lineTo(cx + kenarX(y, 1), y - ust); x.lineTo(cx + kenarX(a0, 1), a0 - ust); x.closePath(); x.fillStyle = '#0a0708b8'; x.fill(); x.strokeStyle = '#0006'; x.lineWidth = 7; x.stroke(); x.clip();
      const mx = cx - kuyu() / 2 + 20; x.strokeStyle = '#9c7a4a'; x.lineWidth = 3; x.beginPath(); x.moveTo(mx, a0 - ust); x.lineTo(mx, a1 - ust - 24); x.moveTo(mx + 20, a0 - ust); x.lineTo(mx + 20, a1 - ust - 24); for (let y = Math.ceil(a0 / 20) * 20; y < a1 - 24; y += 20) { x.moveTo(mx, y - ust); x.lineTo(mx + 20, y - ust); } x.stroke();
      for (let y = 200; y < a1 - 160; y += 260) if (y > ust - 80 && y < ust + H + 80) { const lx = cx + kuyu() / 2 - 17, ly = y - ust, q = x.createRadialGradient(lx, ly, 2, lx, ly, 74); q.addColorStop(0, '#ffc65cb0'); q.addColorStop(1, '#ffc65c00'); x.fillStyle = q; x.fillRect(lx - 80, ly - 80, 160, 160); x.fillStyle = '#2a2320'; x.fillRect(lx - 5, ly - 12, 10, 4); x.fillStyle = '#ffe3a0'; x.fillRect(lx - 4, ly - 8, 8, 12); } x.restore(); }
    // karanlık ve baret lambası
    const kara = Math.min(.72, g / 1600 * .6), ly = fy - (W < 760 ? 95 : 140); if (kara > .02) { const q = x.createRadialGradient(cx, ly, 40, cx, ly, Math.max(260, Math.min(W, H) * .8)); q.addColorStop(0, '#0000'); q.addColorStop(.35, `rgba(4,2,4,${kara * .25})`); q.addColorStop(1, `rgba(4,2,4,${kara})`); x.fillStyle = q; x.fillRect(-20, Math.max(-20, -ust), W + 40, H + 40); }
    // derinlik cetveli
    x.font = '800 13px Nunito, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; for (let m = Math.max(0, Math.floor(ust / PX / 100) * 100); m * PX < ust + H; m += 100) { const y = m * PX - ust, bs = m % 500 === 0; x.fillStyle = bs ? '#fff' : '#ffffff8c'; x.fillRect(0, y - 1, bs ? 18 : 9, 2); if (m && y > 84 && (bs || W > 760)) { x.strokeStyle = '#000a'; x.lineWidth = 3; x.strokeText(m, bs ? 23 : 14, y); x.fillText(m, bs ? 23 : 14, y); } }
    // her cevabın kazdığı yere tabela
    let top = 0; K.S.liste.forEach((l, i) => { top += l.t * DIVE.METRE; if (!l.t || top > g + 1 || i === K.S.liste.length - 1 && g < hedef) return; const y = top * PX - ust - 14; if (y < -30 || y > H + 30) return; const tx = cx + kuyu() / 2 + 6; x.fillStyle = '#3a2413'; x.fillRect(tx - 8, y + 4, 14, 4); x.fillStyle = RENK[l.t - 1]; x.fillRect(tx + 4, y - 7, 66, 24); x.fillStyle = l.t > 1 && l.t !== 2 ? '#fff' : '#101114'; x.fillText(`${i + 1}. +${l.t * 100}`, tx + 10, y + 5.500); });
    // toprak parçaları, karakterin önünde
    const p = $('donde').getContext('2d'); p.setTransform(D, 0, 0, D, ox * D, oy * D); p.clearRect(-20, -20, W + 40, H + 40); const kk = renkAt(g, 2), kt = renkAt(g, 3), yig = kuyu() / 2 - 8; if (g > 1) { p.fillStyle = rgb(kk, 1.08); p.beginPath(); p.moveTo(cx - yig, fy + 9); for (let i = 0; i <= 10; i++) p.lineTo(cx - yig + yig * 2 * i / 10, fy - 3 - Math.abs(Math.sin(i * 2.1 + Math.floor(g / 25))) * 8); p.lineTo(cx + yig, fy + 9); p.quadraticCurveTo(cx, fy + 18, cx - yig, fy + 9); p.fill(); }
    parca = parca.filter(a => (a.o -= dt) > 0); for (const a of parca) { if (a.toz) { a.x += a.vx * dt; a.y += a.vy * dt; a.r += 46 * dt; p.globalAlpha = Math.min(1, a.o * 1.3); const q = p.createRadialGradient(cx + a.x, fy + a.y, 0, cx + a.x, fy + a.y, a.r); q.addColorStop(0, rgb(kt, a.k, .42)); q.addColorStop(1, rgb(kt, a.k, 0)); p.fillStyle = q; p.beginPath(); p.arc(cx + a.x, fy + a.y, a.r, 0, 7); p.fill(); p.globalAlpha = 1; continue; } a.vy += 900 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.a += a.d * dt; p.save(); p.translate(cx + a.x, fy + a.y); p.rotate(a.a); p.globalAlpha = Math.min(1, a.o * 3); p.fillStyle = a.kiv ? '#ffd76a' : rgb(a.t ? kt : kk, a.k); if (a.r > 5) { p.beginPath(); for (let i = 0; i < 6; i++) p.lineTo(Math.cos(i * 1.05) * a.r * (i % 2 ? .8 : 1.1), Math.sin(i * 1.05) * a.r * (i % 3 ? .75 : .95)); p.fill(); } else p.fillRect(-a.r, -a.r * .7, a.r * 2, a.r * 1.4); p.restore(); }
  }
  function olcu() { // ekran boyu, klavye açılınca da
    const v = window.visualViewport, d = $('dive'), h = Math.round(v ? v.height : innerHeight), w = innerWidth; d.style.height = h + 'px'; d.style.top = (v ? v.offsetTop : 0) + 'px'; const y = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || y !== D) { if (w !== W) { tas = {}; gokyuzu = null; } W = w; H = h; D = y; for (const id of ['dtoprak', 'donde']) { $(id).width = W * D; $(id).height = H * D; } }
    const p = $('dpanel').getBoundingClientRect(), dar = W < 760, yeni = dar ? W / 2 : Math.round((W - p.width - 32) / 2); if (yeni !== cx) { cx = yeni; tas = {}; } return dar ? Math.max(120, p.top - d.getBoundingClientRect().top - 22) : H * .74;
  }
  function dongu(z) {
    if (!acikMi) return; requestAnimationFrame(dongu); const gecen = once ? Math.min(.3, (z - once) / 1000) : .016, dt = Math.min(.05, gecen); once = z; K.tik(); saat(); if (!acikMi) return;
    const fh = olcu(); fy = fy ? fy + (fh - fy) * Math.min(1, dt * 9) : fh; bekle = Math.max(0, bekle - gecen); const kaz = g < hedef && !bekle; if (kaz) { g = Math.min(hedef, g + hiz * gecen); if (g >= hedef) vardi(); } sar = Math.max(0, sar - dt * 2.2);
    const c = $('dkisi').firstElementChild; if (c) { const mod = kaz ? 'kaz' : 'bekle'; if (c.dataset.mod !== mod) { c.dataset.mod = mod; delete c.dataset.cizildi; } c.dataset.zor = Math.min(1, g / 3600).toFixed(2); } $('dkisi').style.transform = `translate(${cx}px,${fy}px)`;
    if (kaz) { const zr = Math.min(1, g / 3600); SES.makine(zr); if (!sakin) { sar = Math.max(sar, .16 + .2 * zr); sac = Math.min(.3, sac + gecen); const en = kuyu() / 2, ucx = W < 760 ? 26 : 38; // kırıcının ucu
      while (sac > .012 && parca.length < 340) { sac -= .012; const r = Math.random; parca.push({ x: ucx + r() * 14 - 7, y: -4, vx: r() * 560 - 310, vy: -200 - r() * 520, r: 2 + r() ** 2 * 9, a: r() * 3, d: r() * 16 - 8, o: 1.1, t: r() < .5, k: .8 + r() * .6 });
        if (r() < .22) parca.push({ x: ucx + r() * 40 - 20, y: -2, vx: r() * 190 - 105, vy: -25 - r() * 95, r: 7 + r() * 12, a: 0, d: 0, o: .9, toz: 1, k: 1.35 });
        if (r() < .3) parca.push({ x: (r() * 2 - 1) * en * .92, y: -Math.min(fy, 420) * (.7 + r() * .3), vx: r() * 40 - 20, vy: 60 + r() * 160, r: 2 + r() ** 2 * 9, a: r() * 3, d: r() * 10 - 5, o: 1.3, t: r() < .6, k: .8 + r() * .5 }); // kuyunun duvarından dökülen taş
        if (g > 900 && r() < .35) parca.push({ x: ucx, y: -6, vx: r() * 700 - 380, vy: -120 - r() * 420, r: 1.6 + r() * 1.6, a: r() * 3, d: 0, o: .4, kiv: 1, k: 1 }); } } } else sac = 0;
    if (gost !== Math.round(g)) { gost = Math.round(g); $('dmetre').textContent = m_(gost); $('dkat').textContent = gost ? katman(gost).at(1) : 'Yeryüzü'; }
    ciz(z, dt);
  }
  function vardi() { const b = $('dileri'); if (b) { b.disabled = false; b.focus({ preventScroll: true }); } if (K.S.liste.at(-1)?.t) SES.cal('adim'); }

  // ---------- Soru paneli ----------
  const nokta = () => Array.from({ length: DIVE.SORU }, (_, i) => { const l = K.S.liste[i]; return `<i class="${i === K.S.n && K.S.evre !== 'bitti' ? 'su' : ''}" style="${l ? `background:${l.t ? RENK[l.t - 1] : '#000'}` : ''}"></i>`; }).join('');
  function saat() {
    if (K.S.evre === 'bitti' && $('dyarin')) { const s = Math.max(0, Math.ceil(((K.S.gun + 1) * 864e5 - 3 * 36e5 - Date.now()) / 1000)), y = [s / 3600, s / 60 % 60, s % 60].map(a => String(Math.floor(a)).padStart(2, '0')).join(':'); if ($('dyarin').textContent !== y) { $('dyarin').textContent = y; if (!s) { K = new Kazi(null, degisti); g = hedef = 0; degisti(); } } return; }
    if (K.S.evre !== 'soru' || !$('dsure')) return; const k = K.kalan(), b = $('dsure'); b.querySelector('b').style.width = k / DIVE.SURE / 10 + '%'; b.querySelector('span').textContent = Math.ceil(k / 1000); b.classList.toggle('late', k < 5000);
    const c = $('dcevap'); if (k < 250 && !K.S.bak && c && c.value.trim() && !c.dataset.son) { c.dataset.son = 1; K.cevapla(c.value); } // süre biterken yarım kalan yazı da sayılır
  }
  function gecmis() { // en iyi derece ve üst üste kaç gün
    const e = oku('renodive-gecmis') || { en: 0, seri: 0, son: 0 }; if (e.son !== K.S.gun) { e.seri = e.son === K.S.gun - 1 ? e.seri + 1 : 1; e.son = K.S.gun; e.en = Math.max(e.en, K.S.metre); koy('renodive-gecmis', e); } return e;
  }
  const tarih = () => new Date(K.S.gun * 864e5).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  async function paylas(b) {
    const kare = ['⬛', '⬜', '🟨', '🟧', '🟫', '🟪', '🟥'], t = `Reno Dive, ${tarih()}\n${m_(K.S.metre)} derine indim\n${K.S.liste.map(l => kare[l.t]).join('')}\n${location.origin}`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); b.textContent = 'Kopyalandı'; } catch (e) { if (e.name !== 'AbortError') b.textContent = 'Kopyalanamadı'; }
  }
  function degisti() {
    const S = K.S; if (S.evre !== 'hazir') koy('renodive', { ...S, bak: undefined }); const yeni = hedef !== S.metre && S.evre === 'sonuc'; hedef = S.metre; if (yeni) { hiz = (hedef - g) / (sakin ? .01 : 1 + (hedef - g) / 400); } const im = S.evre + S.n; const ilk = im !== sonImza; sonImza = im; cikis = 0;
    $('dnokta').innerHTML = nokta(); $('dno').textContent = S.evre === 'bitti' ? tarih() : `Soru ${Math.min(S.n + 1, DIVE.SORU)}/${DIVE.SORU}`; const p = $('dpanel');
    if (S.evre === 'hazir') {
      p.innerHTML = `<h2>Reno Dive</h2><p>Bugünün 8 sorusu herkese aynı gelir. Cevapların ne kadar nadirse kırıcıyla o kadar derine inersin.</p><div class="dtablo">${KADEMELER.map((k, i) => `<span style="--c:${RENK[i]}">${k}</span><b>${(i + 1) * 100} m</b>`).join('')}</div><p class="not">Her soruda ${DIVE.SURE} saniyen ve ${HAK} hakkın var. Bilemezsen yerinde kalırsın. Günde bir kez oynanır.</p><p class="not"><b>Hile kuralı:</b> Soru ekrandayken ${DIVE.CIKMA} saniyeden uzun sayfadan çıkarsan ya da bir şey kopyalar, yapıştırırsan kazın iptal olur.</p>${SIRALAMA.acik && !SIRALAMA.ad ? `<form id="dadform" autocomplete="off"><label for="dad">Günün sıralamasına girmek için kendi adını yaz</label><input type="text" id="dad" maxlength="60" autocapitalize="words" autocorrect="off" spellcheck="false"><p class="not" id="dadnot">Adını ve dereceni herkes görür. Boş bırakırsan listeye girmezsin.</p></form>` : ''}<button class="go" id="dbasla">Kazmaya başla</button><div id="dsirala"></div>`; SIRALAMA.yaz($('dsirala'), S.gun);
      const b = $('dbasla'), bas = Date.now(), bak = () => { if (!b.isConnected) return; const h = typeof NADIR !== 'undefined' || Date.now() - bas > 20000; b.disabled = !h; b.textContent = h ? 'Kazmaya başla' : 'Cevap listesi iniyor…'; if (!h) setTimeout(bak, 250); }; bak(); b.onclick = () => { const a = $('dad'), v = a?.value.trim(); if (v) { const ad = SIRALAMA.bak(v, ek.adBicim); if (!ad) { $('dadnot').className = 'hak yanlis'; $('dadnot').textContent = 'Bu ad listede yok. Tekrar dene ya da boş bırak.'; return a.select(); } SIRALAMA.adKoy(ad); } K.sor(); }; if ($('dadform')) $('dadform').onsubmit = e => { e.preventDefault(); b.click(); }; return;
    }
    if (S.evre === 'soru') {
      const n = S.yanlis.length, not = S.bak ? `<p class="hak bak">“${esc(S.bak.x)}” internetten kontrol ediliyor. Süren durdu.</p>` : `<p class="hak${n ? ' yanlis' : ''}">${S.ayni ? 'Bunu zaten denedin. ' : n ? `“${esc(S.yanlis.at(-1))}” yanlış. ` : ''}${HAK - n} hakkın ${n ? 'kaldı' : 'var'}.</p>`;
      if (ilk) { p.innerHTML = `<div id="dsure" role="timer" aria-label="Kalan süre"><i><b></b></i><span></span></div><div><span class="dal">${dalAdi(K.kart)}</span><p id="dsoru">${esc(K.kart.q)}</p></div><form id="dform" autocomplete="off"><label for="dcevap">Cevabın</label><input type="text" id="dcevap" maxlength="60" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go">Kaz</button></form><div id="dnot" role="status"></div>`; $('dform').onsubmit = e => { e.preventDefault(); K.cevapla($('dcevap').value); }; $('dcevap').focus({ preventScroll: true }); }
      $('dnot').innerHTML = not; const c = $('dcevap'); c.readOnly = !!S.bak; $('dform').querySelector('button').disabled = !!S.bak; if (!S.bak && n) { delete c.dataset.son; c.select(); } if (!S.bak && (n || S.ayni) && !ilk) SES.cal('yanlis'); return;
    }
    if (S.evre === 'sonuc') {
      const l = S.liste.at(-1), son = S.n + 1 >= DIVE.SORU;
      p.innerHTML = `<div><span class="dal">${dalAdi(K.kart)}</span><p id="dsoru">${esc(K.kart.q)}</p></div><div class="dson" style="--c:${l.t ? RENK[l.t - 1] : '#2a2c33'}"><b class="num">${l.t ? KADEMELER[l.t - 1] : l.ad ? 'Olmadı' : 'Süre bitti'}</b>${l.ad ? `<span>${esc(l.ad)}</span>` : ''}<strong class="num">${l.t ? `+${l.t * 100} metre` : 'Yerinde kaldın'}</strong></div><button class="go" id="dileri">${son ? 'Sonucu gör' : 'Sonraki soru'}</button>`;
      const b = $('dileri'); b.onclick = () => K.sor(); b.disabled = g < hedef; if (!b.disabled) b.focus({ preventScroll: true }); if (yeni) { if (l.t >= 6) { ek.renalionAni?.(l.t); bekle = 2.1; } else { SES.cal('dogru', l.t); bekle = .25; } SES.tepki(l.t, l.t >= 6 ? .55 : .2); } else if (ilk && once) SES.cal('yanlis'); return;
    }
    if (S.iptal) {
      const ne = { yapistir: ['Cevabı yapıştırdın!', 'Cevap kutusuna yapıştırdığın için bugünkü kazın iptal oldu.'], kopya: ['Kopyaladın!', 'Kazı sırasında bir şey kopyaladığın için bugünkü kazın iptal oldu.'], sekme: ['Sayfadan çıktın!', `Soru ekrandayken ${DIVE.CIKMA} saniyeden uzun sayfadan çıktığın için bugünkü kazın iptal oldu.`] }[S.iptal];
      p.innerHTML = `<h2>Kazı iptal</h2><p>${ne[1]} Derecen sıralamaya girmez.</p><p class="not">Yeni kazıya kalan: <b id="dyarin"></b></p><div id="dsirala"></div>`; SIRALAMA.yaz($('dsirala'), S.gun); if (ilk && once) { HILE.uyari(ne[0], 'Reno Dive iptal edildi.'); SES.cal('yanlis'); } return;
    }
    SIRALAMA.gonder(S).then(() => K?.S === S && SIRALAMA.yaz($('dsirala'), S.gun)); const e = gecmis(), en = Math.max(...S.liste.map(l => l.t)); p.innerHTML = `<p class="not">${tarih()} kazısı bitti</p><strong class="num dbuyuk">${m_(S.metre)}</strong><p>${S.metre ? `${katman(S.metre)[1]} katmanına ulaştın. En nadir cevabın: <b>${KADEMELER[en - 1]}</b>.` : 'Bugün toprak sert çıktı.'}</p><div id="dsirala"></div><button class="go" id="dpaylas">Sonucu paylaş</button><p class="not">Yeni kazıya kalan: <b id="dyarin"></b></p><ol class="dliste">${S.liste.map((l, i) => `<li><span>${esc(KARTLAR[S.sorular[i][0]][S.sorular[i][1]].q)}<b>${l.t ? esc(l.ad) : l.ad ? `${esc(l.ad)}, yanlış` : 'Boş'}</b></span><em style="--c:${l.t ? RENK[l.t - 1] : '#2a2c33'}${l.t === 1 || l.t === 2 ? ';color:#101114' : ''}">${l.t * 100} m</em></li>`).join('')}</ol><div class="row"><div class="dkutu"><b class="num">${m_(e.en)}</b><span>En derin kazın</span></div><div class="dkutu"><b class="num">${e.seri} gün</b><span>Üst üste</span></div></div>`;
    $('dpaylas').onclick = e => paylas(e.currentTarget); if (ilk && once) SES.cal('kazan');
  }
  function ac() {
    if (acikMi) return; acikMi = true; try { sessionStorage.setItem('dive', '1'); } catch {} ek.nadirYukle?.(); if (typeof TEPKI === 'undefined' && !document.getElementById('tepkijs')) document.head.append(Object.assign(document.createElement('script'), { id: 'tepkijs', src: 'tepki.js?v=1', onerror() { this.remove(); } })); document.documentElement.classList.add('dived'); const d = $('dive'); d.hidden = false; sonImza = ''; once = 0; W = H = 0; fy = 0; bekle = 0; gost = -1; parca = [];
    d.innerHTML = `<canvas id="dtoprak" aria-hidden="true"></canvas><div id="dkisi" aria-hidden="true">${typeof UC !== 'undefined' && UC ? '<canvas class="uc" data-k="sokak.0" data-giysi="isci" data-mod="bekle"></canvas>' : `<svg viewBox="0 0 100 100">${TEMALAR.sokak.kisiler[0].svg}</svg>`}</div><canvas id="donde" aria-hidden="true"></canvas>
      <div id="dust"><div><strong class="num" id="dmetre">0 m</strong><span id="dkat"></span></div><div class="dsag"><span id="dno"></span><div id="dnokta" aria-hidden="true"></div></div><button class="quiet" id="dkapat" aria-label="Reno Dive’dan çık">✕</button></div><section id="dpanel" aria-label="Reno Dive"></section>`;
    $('dkapat').onclick = () => { if (K.S.evre === 'soru' && !cikis) { cikis = 1; $('dnot').innerHTML = `<p class="hak yanlis">Çıkıp ${DIVE.CIKMA} saniyeden geç dönersen kazın iptal olur. Çıkmak için bir daha bas.</p>`; return; } kapat(); };
    K = new Kazi(oku('renodive'), degisti); K.geldi(); g = hedef = K.S.metre; SES.menu(false); degisti(); requestAnimationFrame(dongu); if (typeof DOGA !== 'undefined' && !DOGA.hazir) DOGA.yukle(() => { gokyuzu = null; });
  }
  function kapat() { if (K.gitti()) koy('renodive', K.S); acikMi = false; try { sessionStorage.removeItem('dive'); } catch {} document.documentElement.classList.remove('dived'); $('dive').hidden = true; $('dive').innerHTML = ''; tas = {}; gokyuzu = null; SES.menu(true); scrollTo(0, 0); }
  return { ac, kapat, gitti() { if (K.gitti()) koy('renodive', { ...K.S, bak: undefined }); }, geldi() { if (!K.S.cik) return; K.geldi(); if (K.S.evre === 'soru') koy('renodive', { ...K.S, bak: undefined }); }, iptal(ne) { K.iptal(ne); }, kur(e) { ek = e; }, get kazi() { return K; }, get acik() { return acikMi; } };
})()));
