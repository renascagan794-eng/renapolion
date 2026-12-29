// Patlama sahnesi: gece şehrinde bir bina havaya uçar, parçaları ekrana savrulur ve birleşip tam bir soruyla harfleri eksik bir cevap olur. Cevap kutusu da buradadır.
const PATLA = (() => {
  if (typeof document === 'undefined') return {};
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), BOM = 1.35; // saniye: patlama anı
  document.head.insertAdjacentHTML('beforeend', `<style>
#patlama{position:fixed;inset:0;z-index:60;box-shadow:0 0 0 60px #07080d;overflow:hidden;background:#07080d;color:#fff;transition:opacity .4s}#patlama[hidden]{display:none}#patlama.git{opacity:0;pointer-events:none}
#patlama canvas{position:absolute;inset:0;width:100%;height:100%}
#patlama .pust{position:relative;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:max(14px,2.4vh) clamp(16px,4vw,48px) 0;font-weight:800;text-shadow:0 2px 6px #000}#patlama .pust .num{font-size:clamp(24px,4.4vw,46px);color:#ffb35c}
#patlama .psure{font-size:clamp(28px,5vw,54px);min-width:2ch;text-align:right;font-variant-numeric:tabular-nums}#patlama .psure.late{color:#ff5a4a}
#patlama .orta_{position:relative;display:grid;gap:clamp(14px,3.4vh,34px);justify-items:center;padding:clamp(10px,5vh,60px) clamp(12px,4vw,60px) 20px}
#patlama .psoru,#patlama .pcevap{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(5px,.8vw,10px);max-width:1180px;margin:0}
#patlama .psoru span{padding:.28em .5em;font:800 clamp(18px,3vw,38px)/1.15 inherit;font-weight:800;font-size:clamp(18px,3vw,38px);color:#17130f}
#patlama .tas{background:linear-gradient(150deg,#e9dfd0,#b9ab98 55%,#8f8271);box-shadow:inset 0 0 0 2px #ffffff40,inset -3px -4px 0 #0003,0 8px 18px #000a;clip-path:polygon(0 5%,6% 0,46% 2%,97% 0,100% 12%,98% 60%,100% 96%,90% 100%,52% 97%,4% 100%,0 88%,2% 45%)}
#patlama .pcevap{gap:clamp(12px,2.6vw,34px)}#patlama .pcevap>span{display:flex;gap:clamp(3px,.5vw,7px)}
#patlama .pcevap i{font-style:normal;display:grid;place-items:center;width:min(var(--en),64px);height:calc(min(var(--en),64px)*1.24);font:800 calc(min(var(--en),64px)*.68)/1 var(--baslik),sans-serif;color:#17130f}
#patlama .pcevap i.bos{background:#0009;color:#ffd9a0;box-shadow:inset 0 0 0 2px #ffb35c,0 6px 14px #0008;clip-path:none}#patlama .pcevap.sars{animation:psars .38s}@keyframes psars{20%{transform:translateX(-12px)}50%{transform:translateX(10px)}80%{transform:translateX(-5px)}}
#patlama form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 10px;width:min(100%,620px)}#patlama form label{grid-column:1/3;font-weight:800;text-shadow:0 2px 5px #000}
#patlama .pnot{margin:0;font-weight:800;text-align:center;text-shadow:0 2px 6px #000;min-height:1.4em}#patlama .pnot.yanlis{color:#ffb0a0}
</style>`);
  const el = document.createElement('div'); el.id = 'patlama'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Patlama');
  let acik = '', x = null, W = 0, H = 0, t0 = 0, once = 0, cerceve = 0, P = [], A = [], bina = null, patladi = false, B = {}, imza = '', deneme = 0;
  const $ = q => el.querySelector(q), rnd = (a, b) => a + Math.random() * (b - a);
  function binaCiz() { // binanın kendisi ayrı bir tuvale çizilir, patlayınca kare kare parçalanır
    const w = Math.min(W * .34, H * .36, 330), h = Math.min(H * .7, w * 2.1), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, w, 0);
    d.addColorStop(0, '#6d5a4e'); d.addColorStop(.7, '#8d7767'); d.addColorStop(1, '#4a3c35'); g.fillStyle = d; g.fillRect(0, h * .04, w, h); g.fillStyle = '#b39c88'; g.fillRect(-2, h * .035, w + 4, h * .018); g.fillStyle = '#54453c'; g.fillRect(w * .6, 0, w * .2, h * .04);
    const kat = 10, su = 5, kw = w / su, kh = h * .84 / kat; for (let i = 0; i < kat; i++) { g.fillStyle = '#0003'; g.fillRect(0, h * .08 + i * kh + kh * .86, w, 2); for (let j = 0; j < su; j++) { const X = j * kw + kw * .22, Y = h * .08 + i * kh + kh * .16; g.fillStyle = '#3a2f29'; g.fillRect(X - 2, Y - 2, kw * .56 + 4, kh * .6 + 4); g.fillStyle = Math.random() < .62 ? ['#ffd98c', '#ffc35c', '#ffe7b8'][Math.floor(Math.random() * 3)] : '#1b2130'; g.fillRect(X, Y, kw * .56, kh * .6); g.fillStyle = '#0004'; g.fillRect(X + kw * .27, Y, 2, kh * .6); } }
    g.fillStyle = '#2a211c'; g.fillRect(w * .4, h * .935, w * .2, h * .065); B = { x: (W - w) / 2, y: H * .9 - h, w, h, cx: W / 2, cy: H * .9 - h * .45 }; return c;
  }
  const SEHIR = Array.from({ length: 26 }, (_, i) => [i / 26, .02 + Math.random() * .03, .16 + Math.random() * .3, Math.random()]);
  function arka(k) { // k: patlamadan sonra göğün kızıllığı
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k ? `rgb(${20 + 30 * k},${12 + 8 * k},18)` : '#0a0d18'); g.addColorStop(.75, k ? `rgb(${40 + 120 * k},${28 + 32 * k},${34 - 14 * k})` : '#232a45'); g.addColorStop(1, '#0a0808'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (const [a, w, h, r] of SEHIR) { const X = a * W, Y = H * (.9 - h); x.fillStyle = r > .5 ? '#0d101b' : '#121625'; x.fillRect(X, Y, W * (w + .012), H * h); x.fillStyle = '#ffd08a55'; for (let y = Y + 8; y < H * .88; y += 15) for (let q = X + 5; q < X + W * w; q += 11) if ((q * 7 + y * 13 + r * 90 | 0) % 7 < 2) x.fillRect(q, y, 4, 6); }
    x.fillStyle = '#0c0a0c'; x.fillRect(0, H * .9, W, H * .1);
  }
  function patlat() { // parçalar her yöne, çoğu ekrana doğru
    patladi = true; const sx = 7, sy = 14, w = B.w / sx, h = B.h / sy; P = []; A = [];
    for (let i = 0; i < sx; i++) for (let j = 0; j < sy; j++) { const X = B.x + (i + .5) * w - B.cx, Y = B.y + (j + .5) * h - B.cy, a = Math.atan2(Y, X) + rnd(-.5, .5), v = rnd(.18, .95) * Math.max(W, H * .8); P.push({ i, j, w, h, x: X, y: Y, z: 0, vx: Math.cos(a) * v * .55, vy: Math.sin(a) * v * .5 - H * rnd(.1, .45), vz: rnd(-.2, 1.5), a: 0, va: rnd(-7, 7) }); }
    for (let i = 0; i < 90; i++) { const a = rnd(0, 6.3), v = rnd(.05, .62) * Math.min(W, H); A.push({ x: B.cx + rnd(-B.w, B.w) * .35, y: B.cy + rnd(-B.h, B.h) * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - H * .06, r: rnd(.05, .15) * Math.min(W, H * .9), o: -rnd(0, .16), omur: rnd(.8, 2.3), d: i % 3 === 0 }); }
    for (let i = 0; i < 110; i++) { const a = rnd(0, 6.3), v = rnd(.3, 1.3) * Math.max(W, H) * .6; A.push({ x: B.cx, y: B.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - H * .2, r: rnd(1.5, 4), o: 0, omur: rnd(.6, 2.2), k: 1 }); }
    if (!sakin) { const kare = Array.from({ length: 20 }, (_, i) => { const a = 26 * (1 - i / 19); return { transform: `translate(${rnd(-a, a)}px,${rnd(-a, a)}px)` }; }); el.animate(kare, 1000); }
  }
  const leke = {}; function lekeAl(r, g, b, a) { const k = [r, g, b, a].join(); if (leke[k]) return leke[k]; const c = document.createElement('canvas'); c.width = c.height = 64; const y = c.getContext('2d'), d = y.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, `rgba(${r},${g},${b},${a})`); d.addColorStop(.5, `rgba(${r},${g},${b},${a * .45})`); d.addColorStop(1, `rgba(${r},${g},${b},0)`); y.fillStyle = d; y.fillRect(0, 0, 64, 64); return leke[k] = c; }
  function ciz(z) {
    if (!acik) return; cerceve = requestAnimationFrame(ciz); const dt = Math.min(.05, (z - once) / 1000 || .016), s = (z - t0) / 1000; once = z;
    if (el.clientWidth !== W || el.clientHeight !== H) { const c = $('canvas'); W = el.clientWidth; H = el.clientHeight; c.width = W; c.height = H; bina = binaCiz(); }
    const u = s - BOM, k = patladi ? Math.max(.35, 1 - u * .22) : 0; arka(k);
    if (!patladi) { const q = Math.max(0, (s - .55) / .8), tx = q ? rnd(-3, 3) * q : 0; x.drawImage(bina, B.x + tx, B.y); if (q) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, q); const r = B.w * (.5 + q * .5); x.drawImage(lekeAl(255, 140, 40, .8), B.cx - r, B.cy + B.h * .22 - r, r * 2, r * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } if (u >= 0) patlat(); return; }
    x.fillStyle = '#16100f'; x.beginPath(); x.moveTo(B.x - B.w * .35, H * .9); for (let i = 0; i <= 12; i++) x.lineTo(B.x - B.w * .35 + i * B.w * 1.7 / 12, H * .9 - B.h * (.05 + (i * 37 % 11) / 90)); x.lineTo(B.x + B.w * 1.35, H * .9); x.fill();
    for (const p of A) { p.o += dt; const f = 1 - 1.5 * dt; p.vx *= f; p.vy = p.vy * f + (p.k ? H * .55 * dt : -H * .03 * dt); p.x += p.vx * dt; p.y += p.vy * dt; }
    A = A.filter(p => p.o < p.omur); if (A.length < 34) A.push({ x: rnd(0, W), y: H + 6, vx: rnd(-20, 20), vy: -rnd(.12, .4) * H, r: rnd(1, 3), o: 0, omur: rnd(1, 2.6), k: 2 });
    for (const p of A) if (!p.k && p.d && p.o > 0) { const q = p.o / p.omur, r = p.r * (1.2 + q * 2.4); x.globalAlpha = .6 * (1 - q); x.drawImage(lekeAl(46, 36, 34, .9), p.x - r, p.y - r - q * 60, r * 2, r * 2); }
    x.globalCompositeOperation = 'lighter'; for (const p of A) if (p.o > 0 && !(p.d && !p.k)) { const q = p.o / p.omur, r = p.k ? p.r * 2.2 : p.r * (1 + q * 1.5); x.globalAlpha = (1 - q) * (p.k ? 1 : .85); x.drawImage(p.k ? lekeAl(255, 190, 90, 1) : q < .25 ? lekeAl(255, 225, 150, .9) : q < .55 ? lekeAl(255, 130, 30, .8) : lekeAl(170, 40, 10, .7), p.x - r, p.y - r, r * 2, r * 2); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const f = 1.15; for (const p of P) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy += H * .75 * dt; p.a += p.va * dt; } P = P.filter(p => p.z < f - .1 && p.y < H * 1.4);
    for (const p of [...P].sort((a, b) => a.z - b.z)) { const o = f / (f - p.z); x.save(); x.translate(B.cx + p.x * o, B.cy + p.y * o); x.rotate(p.a); x.scale(o, o * Math.max(.25, Math.abs(Math.cos(p.a * .7)))); x.globalAlpha = Math.min(1, (f - p.z) * 2.4); x.drawImage(bina, p.i * p.w, p.j * p.h, p.w, p.h, -p.w / 2, -p.h / 2, p.w, p.h); x.restore(); } x.globalAlpha = 1;
    if (u < .5) { x.globalAlpha = Math.max(0, 1 - u / .5); x.fillStyle = '#fff4d8'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; const r = u * Math.max(W, H) * 1.9; x.strokeStyle = `rgba(255,220,160,${.8 - u * 1.6})`; x.lineWidth = 22 * (1 - u * 2) + 2; x.beginPath(); x.arc(B.cx, B.cy, r, 0, 7); x.stroke(); }
  }
  function kapat() { if (!acik) return; acik = ''; imza = ''; cancelAnimationFrame(cerceve); el.classList.add('git'); setTimeout(() => { if (!acik) { el.hidden = true; el.innerHTML = ''; P = []; A = []; } }, 420); }
  const kutular = () => [...el.querySelectorAll('.pcevap i')];
  function harfDoldur(kutu, metin, kalip) { // yazılan harfler boş yerlerde görünür: tam cevap da olur, sadece eksik harfler de
    const K = [...kalip].filter(h => h !== ' '), Y = [...metin.toLocaleUpperCase('tr')].filter(h => /\p{L}/u.test(h)), tam = Y.every((h, i) => K[i] === '_' || K[i] === undefined || sade(K[i]) === sade(h)); let n = 0; kutu.forEach((i, z) => { if (K[z] !== '_') return; i.textContent = (tam ? Y[z] : Y[n++]) || ''; });
  }
  const onizle = (metin, kalip) => harfDoldur(kutular(), metin, kalip);
  // evre: 'giris' (patlama) | 'soru' | ''. o: { soru, kalip, kim, bende, yanlis, deneme, gonder }
  function koy(evre, o = {}) {
    if (!evre) return kapat(); const im = [evre, o.soru, o.kalip, o.bende].join('|');
    if (im !== imza) {
      const yeni = !acik || imza.split('|').slice(1, 3).join() !== im.split('|').slice(1, 3).join(); imza = im; acik = evre; el.classList.remove('git'); if (!el.isConnected) document.body.append(el); el.hidden = false; deneme = o.deneme || 0;
      if (yeni) {
        const uzun = Math.max(...o.kalip.split(' ').map(w => w.length)); el.innerHTML = `<canvas></canvas><div class="pust"><span class="num">Patlama</span><span class="psure" role="timer"></span></div><div class="orta_"><p class="psoru" aria-label="${esc(o.soru)}">${o.soru.split(' ').map(w => `<span class="tas" aria-hidden="true">${esc(w)}</span>`).join('')}</p><p class="pcevap" aria-label="Cevap: ${esc(o.kalip.replace(/_/g, 'boş '))}" style="--en:calc((100vw - 40px)/${Math.max(uzun, 5)} - 5px)">${o.kalip.split(' ').map(w => `<span aria-hidden="true">${[...w].map(h => h === '_' ? '<i class="bos"></i>' : `<i class="tas">${esc(h)}</i>`).join('')}</span>`).join('')}</p><div class="palt"></div></div>`;
        x = $('canvas').getContext('2d'); W = H = 0; P = []; A = []; patladi = evre === 'soru' || sakin; t0 = once = performance.now() - (patladi ? 9e3 : 0); cancelAnimationFrame(cerceve); ciz(performance.now());
        if (evre === 'giris' && !sakin) ucur();
      }
      if (evre === 'soru' && !yeni) { if (!patladi) { patladi = true; t0 = performance.now() - 9e3; P = []; A = []; } el.getAnimations({ subtree: true }).forEach(a => a.finish()); } // sahne geride kaldıysa (arka plandaki sekme) sona atla
      const alt = $('.palt'); alt.style.width = 'min(100%,620px)';
      if (evre !== 'soru') alt.innerHTML = '';
      else if (o.bende) { alt.innerHTML = `<form autocomplete="off"><label for="pyaz">Cevabın tamamını ya da sadece eksik harflerini yaz</label><input type="text" id="pyaz" maxlength="60" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go">Gönder</button></form><p class="pnot" role="status" style="margin-top:10px">Bilirsen 3 adım ileri, bilemezsen 2 adım geri. İstediğin kadar dene.</p>`; const g = $('#pyaz'); g.focus({ preventScroll: true }); g.oninput = () => onizle(g.value, o.kalip); $('form').onsubmit = e => { e.preventDefault(); if (g.value.trim()) o.gonder(g.value.trim()); g.focus(); }; }
      else alt.innerHTML = `<p class="pnot" role="status">${esc(o.kim)} harfleri tamamlıyor.</p>`;
    }
    if (evre === 'soru' && (o.deneme || 0) !== deneme) { deneme = o.deneme || 0; const n = $('.pnot'), c = $('.pcevap'); if (n) { n.textContent = `“${o.yanlis}” değil. ${o.bende ? 'Tekrar dene.' : ''}`; n.classList.add('yanlis'); } c.classList.remove('sars'); void c.offsetWidth; c.classList.add('sars'); if (o.bende) $('#pyaz')?.select(); }
  }
  function ucur() { // soru ve cevap taşları binadan kopar, ekrana büyüyerek gelir, yerine oturur
    const cx = innerWidth / 2, cy = innerHeight * .58, hepsi = [...el.querySelectorAll('.psoru span'), ...kutular()], n = hepsi.length;
    hepsi.forEach((e, i) => { const r = e.getBoundingClientRect(), dx = cx - (r.left + r.width / 2) + rnd(-60, 60), dy = cy - (r.top + r.height / 2) + rnd(-110, 90), yon = rnd(-1, 1), gec = BOM * 1000 + 60 + i * Math.min(70, 1500 / n), kx = rnd(-.32, .32) * innerWidth, ky = rnd(-.1, .3) * innerHeight;
      e.animate([{ opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.1)`, easing: 'ease-out' }, { opacity: 1, transform: `translate(${dx * .55 + kx}px,${dy * .6 + ky}px) rotate(${yon * 380}deg) scale(1.9)`, offset: .3, easing: 'ease-in-out' }, { opacity: 1, transform: `translate(${kx * .5}px,${ky * .5}px) rotate(${yon * 90}deg) scale(1.35)`, offset: .62, easing: 'cubic-bezier(.5,0,.8,.5)' }, { opacity: 1, transform: 'none', offset: .88 }, { opacity: 1, transform: 'scale(1.07)', offset: .93 }, { opacity: 1, transform: 'none' }], { duration: 3300, delay: gec, fill: 'backwards' }); });
    $('.pust').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: BOM * 1000 + 500, fill: 'backwards' });
  }
  function sure(ms) { const s = $('.psure'); if (!s) return; s.textContent = ms === null ? '' : Math.ceil(ms / 1000); s.classList.toggle('late', ms !== null && ms <= 5000); }
  return { koy, sure, el, harfDoldur };
})();
