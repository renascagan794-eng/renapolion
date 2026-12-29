// Kazanma töreni: havai fişekler patlar, uzun boylu adam yürüyüp kazanana üstünde RENAPOLION yazan kupayı verir. Bitince sonuç penceresi açılır.
const KAZAN = (() => {
  if (typeof document === 'undefined') return {};
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, SURE = 11.5, KUPA = 4.6; // KUPA: kupanın havaya kalktığı saniye
  document.head.insertAdjacentHTML('beforeend', `<style>
#kazan{position:fixed;inset:0;z-index:60;overflow:hidden;background:radial-gradient(120% 70% at 50% 100%,#2b1420,#0a0c18 62%,#05060b);color:#fff;transition:opacity .45s;box-shadow:0 0 0 60px #05060b}#kazan[hidden]{display:none}#kazan.git{opacity:0;pointer-events:none}
#kazan .kfon{position:absolute;inset:0}#kazan canvas:not(.dogafon){position:absolute;inset:0;width:100%;height:100%}
#kazan .zemin{position:absolute;left:50%;bottom:-9vh;width:min(150vw,1500px);height:27vh;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,#5a4320,#2a1c12 55%,transparent)}
#kazan .kyazi{position:absolute;left:0;right:0;top:max(18px,4vh);padding:0 16px;text-align:center;pointer-events:none}
#kazan .kyazi span{display:block;font-weight:800;font-size:clamp(15px,2.2vw,22px);color:#ffd873}
#kazan .kyazi b{display:block;font:400 clamp(32px,7.4vw,84px)/1.05 var(--baslik),sans-serif;overflow-wrap:anywhere;text-shadow:0 .06em 0 #a8721a,0 .12em .3em #000}
#kazan button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom))}
</style>`);
  const el = document.createElement('div'); el.id = 'kazan'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Kazanan');
  let acik = false, o = null, x = null, y = null, W = 0, H = 0, t0 = 0, once = 0, cer = 0, F = [], P = [], K = [], sira = 0, kupada = false;
  const rnd = (a, b) => a + Math.random() * (b - a), RENK = ['255,210,90', '255,90,90', '110,200,255', '150,255,140', '255,140,230', '255,255,255', '190,140,255'];
  function firlat(ust = rnd(.12, .42), a = rnd(.08, .92)) { F.push({ x: a * W, y: H, hx: (a + rnd(-.05, .05)) * W, hy: ust * H, u: 0, s: rnd(.75, 1.05), r: RENK[Math.random() * RENK.length | 0] }); }
  function patla(f) {
    const n = W < 600 ? 110 : 190, g = Math.min(W, H) * rnd(.42, .7), tur = Math.random(), r2 = RENK[Math.random() * RENK.length | 0]; SES.cal('havai');
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.05, .05), v = tur < .3 ? g : g * Math.sqrt(Math.random()); P.push({ x: f.hx, y: f.hy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, o: 0, m: rnd(1.4, 2.5) * (tur > .75 ? 1.4 : 1), r: i % 3 ? f.r : r2, dus: tur > .75 ? .5 : .25 }); }
    P.push({ x: f.hx, y: f.hy, vx: 0, vy: 0, o: 0, m: .28, r: '255,250,230', isik: g * .55, dus: 0 });
  }
  const konfeti = n => { for (let i = 0; i < n; i++) K.push({ x: rnd(0, W), y: rnd(-H * .7, -10), vy: rnd(.16, .34) * H, s: rnd(5, 11), a: rnd(0, 6), va: rnd(-5, 5), f: rnd(0, 6), r: RENK[Math.random() * RENK.length | 0] }); };
  function ciz(z) {
    if (!acik) return; cer = requestAnimationFrame(ciz); const dt = Math.min(.05, (z - once) / 1000 || .016), t = (z - t0) / 1000; once = z;
    if (el.clientWidth !== W || el.clientHeight !== H) { W = el.clientWidth; H = el.clientHeight; for (const c of [x.canvas, y.canvas]) { c.width = W; c.height = H; } }
    if (!sakin) { sira -= dt; if (sira <= 0 && t < SURE - .8) { firlat(); if (t > KUPA && Math.random() < .55) firlat(); sira = t > KUPA ? rnd(.14, .34) : rnd(.3, .6); } }
    if (!kupada && t > KUPA) { kupada = true; SES.cal('kazan'); if (!sakin) { for (const a of [.12, .3, .5, .7, .88]) firlat(rnd(.14, .34), a); konfeti(W < 600 ? 90 : 170); } }
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    F = F.filter(f => { f.u += dt / f.s; if (f.u >= 1) { patla(f); return false; } const e = 1 - (1 - f.u) ** 2, X = f.x + (f.hx - f.x) * e, Y = f.y + (f.hy - f.y) * e; x.strokeStyle = `rgba(${f.r},.85)`; x.lineWidth = 3; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - (f.hx - f.x) * .05, Y + (1 - f.u) * H * .09 + 4); x.stroke(); return true; });
    P = P.filter(p => { p.o += dt; if (p.o > p.m) return false; const q = p.o / p.m; if (p.isik) { const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.isik); g.addColorStop(0, `rgba(${p.r},${.75 * (1 - q)})`); g.addColorStop(1, `rgba(${p.r},0)`); x.fillStyle = g; x.fillRect(p.x - p.isik, p.y - p.isik, p.isik * 2, p.isik * 2); return true; }
      const s = 1 - 2.1 * dt; p.vx *= s; p.vy = p.vy * s + H * p.dus * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.strokeStyle = `rgba(${p.r},${(1 - q) * (q > .6 ? .5 + Math.random() * .5 : 1)})`; x.lineWidth = (W < 600 ? 2.6 : 3.8) * (1 - q * .5); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .1, p.y - p.vy * .1 - 1); x.stroke(); return true; });
    y.clearRect(0, 0, W, H); K = K.filter(k => { k.y += k.vy * dt; k.x += Math.sin(t * 2 + k.f) * 30 * dt; k.a += k.va * dt; if (k.y > H + 20) return false; y.save(); y.translate(k.x, k.y); y.rotate(k.a); y.scale(1, Math.abs(Math.cos(k.a * 1.7)) + .15); y.fillStyle = `rgb(${k.r})`; y.fillRect(-k.s / 2, -k.s / 3, k.s, k.s * .66); y.restore(); return true; });
    if (typeof UC !== 'undefined' && UC) UC.toren(el.querySelector('.sahne'), o.kisi, o.tur, sakin ? KUPA + 2 : t);
    if (t > SURE) bitir();
  }
  function bitir() { const f = o?.bitince; kapat(); f?.(); }
  function kapat() { if (!acik) return; acik = false; cancelAnimationFrame(cer); document.removeEventListener('keydown', tus, true); el.classList.add('git'); setTimeout(() => { if (!acik) { el.hidden = true; el.innerHTML = ''; F = []; P = []; K = []; } }, 460); }
  const tus = e => { if (e.key === 'Escape') { e.preventDefault(); bitir(); } };
  // o: { ad, kisi: 'sokak.0', tur, bitince }
  function ac(a) {
    o = a; acik = true; kupada = false; W = H = 0; F = []; P = []; K = []; sira = .3; if (!el.isConnected) document.body.append(el); el.hidden = false; el.classList.remove('git');
    el.innerHTML = '<div class="kfon" aria-hidden="true"></div><canvas></canvas><div class="zemin"></div><canvas class="sahne" aria-hidden="true"></canvas><canvas></canvas><div class="kyazi"><span>Renapolion şampiyonu</span><b></b></div><button type="button" class="quiet">Sonuçları göster</button>'; if (typeof DOGA !== 'undefined') DOGA.fon(el.firstChild, 0, 'filter:brightness(.8);');
    el.querySelector('b').textContent = a.ad; const C = el.querySelectorAll('canvas:not(.dogafon)'); x = C[0].getContext('2d'); y = C[2].getContext('2d'); const b = el.querySelector('button'); b.onclick = bitir; b.focus({ preventScroll: true }); document.addEventListener('keydown', tus, true);
    if (!sakin) el.querySelector('.kyazi').animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 250, fill: 'backwards' });
    t0 = once = performance.now(); cer = requestAnimationFrame(ciz);
  }
  return { ac, kapat, get acik() { return acik; }, el };
})();
