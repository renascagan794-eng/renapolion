// Ben de Katilime Aşıktım: tokat düellosunun ekranı. Üstte canlar ve soru, altta yandan görünen iki tokatçı ve arkalarında koçları. Karakterler karakterler3d.js'te çizilir.
const TOKATLA = (() => {
  if (typeof document === 'undefined') return {};
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rnd = (a, b) => a + Math.random() * (b - a);
  const TIP = { bos: 'Boşlukları doldur', normal: 'Nadir cevap daha çok can götürür' };
  document.head.insertAdjacentHTML('beforeend', `<style>
#tokat{position:fixed;inset:0;z-index:60;overflow:hidden auto;color:#fff;background:#0b0a10;box-shadow:0 0 0 60px #0b0a10;transition:opacity .35s}#tokat[hidden]{display:none}#tokat.git{opacity:0;pointer-events:none}
#tokat .tarka{position:fixed;inset:0;background:radial-gradient(60% 55% at 12% 100%,#a8202c99,#0000 70%),radial-gradient(60% 55% at 88% 100%,#1d4f9c99,#0000 70%),linear-gradient(#14121c,#1f1a26 60%,#2c2027)}
#tokat .kala{position:fixed;left:0;right:0;bottom:23vh;height:22vh;width:100%}#tokat .yer{position:fixed;left:0;right:0;bottom:0;height:24vh;background:linear-gradient(#6b4a35,#33211a);border-top:4px solid #d8b04a}
#tokat canvas:not(.dogafon){position:fixed;left:0;bottom:0;width:100%;height:64vh;pointer-events:none}#tokat canvas.trib{inset:0;height:100%}#tokat canvas.toz{inset:0;height:100%}
#tokat .tust{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:start;padding:max(12px,env(safe-area-inset-top)) clamp(12px,3vw,40px) 0}
#tokat .kose{min-width:0}#tokat .kose:last-child{text-align:right}#tokat .kose b{display:block;font-size:clamp(16px,2.4vw,24px);line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tokat .can{display:inline-grid;grid-template-columns:repeat(4,auto);gap:3px;margin-top:4px}#tokat .can svg{width:clamp(15px,2vw,24px);fill:#ff4553}#tokat .can svg.yok{fill:#ffffff26}#tokat .can svg.gitti{animation:tcan .6s}@keyframes tcan{0%{fill:#fff;transform:scale(1.9)}60%{fill:#ff4553;transform:scale(.7)}}
#tokat .torta{text-align:center;font-weight:800;font-size:15px}#tokat .tsure{display:block;font:400 clamp(30px,5vw,54px)/1 var(--baslik);font-variant-numeric:tabular-nums;min-height:1em}#tokat .tsure.late{color:#ff6a5c}
#tokat .tsoru{position:relative;display:grid;justify-items:center;gap:10px;width:min(100%,760px);margin:clamp(6px,1.6vh,18px) auto 0;padding:0 14px;text-align:center}
#tokat .ttip{background:#fff;color:#15131a;font-weight:800;font-size:15px;padding:4px 12px}
#tokat .tq{margin:0;font-weight:800;font-size:clamp(19px,2.7vw,30px);line-height:1.2;text-shadow:0 2px 6px #000;text-wrap:balance}
#tokat .tk{display:flex;flex-wrap:wrap;justify-content:center;gap:8px clamp(12px,2.4vw,28px);margin:0}#tokat .tk>span{display:flex;gap:clamp(3px,.4vw,6px)}
#tokat .tk i{font-style:normal;display:grid;place-items:center;width:min(var(--en),46px);height:calc(min(var(--en),46px)*1.22);font:800 calc(min(var(--en),46px)*.66)/1 var(--baslik),sans-serif;background:#f3f1ec;color:#15131a}#tokat .tk i.bos{background:#000a;color:#ffd23f;box-shadow:inset 0 0 0 2px #ffd23f}
#tokat form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;width:min(100%,560px)}#tokat .tnot{margin:0;font-weight:800;text-shadow:0 2px 5px #000;min-height:1.4em}#tokat .tnot.kotu{color:#ffb3a8}
#tokat .tbas{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,560px)}#tokat .tbas button{min-height:56px;overflow-wrap:anywhere;background:#a8202c;color:#fff}#tokat .tbas button:last-child{background:#1d4f9c}
#tokat .tbuyuk{margin:0;text-transform:uppercase;font:400 clamp(34px,7.4vw,86px)/1.02 var(--baslik);color:#ffd23f;text-shadow:.045em .045em 0 #7a121c,0 0 .5em #000;overflow-wrap:anywhere}#tokat .talt{margin:0;font-weight:800;font-size:clamp(17px,2.3vw,24px);text-shadow:0 2px 6px #000}
#tokat .tarka::after{content:"";position:absolute;inset:0;background:radial-gradient(60% 55% at 12% 100%,#a8202cb0,#0000 70%),radial-gradient(60% 55% at 88% 100%,#1d4f9cb0,#0000 70%),linear-gradient(#0b0a10a0,#0b0a1030 60%)}
#tokat .sak{position:fixed;left:50%;top:50%;font:400 clamp(70px,19vw,220px)/1 var(--baslik);color:#fff;-webkit-text-stroke:.03em #c21e2c;text-shadow:.05em .05em 0 #c21e2c;pointer-events:none;transform:translate(-50%,-50%) rotate(-7deg)}
#tokat .tdur{position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));width:48px;height:48px;padding:0;display:grid;place-items:center;background:#000a;color:#fff;border:2px solid #ffffff55;box-shadow:none}#tokat .tdur svg{width:24px}
@media(max-height:560px){#tokat .tsoru{gap:6px}#tokat .tq{font-size:18px}}
</style>`);
  const el = document.createElement('div'); el.id = 'tokat'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Tokat düellosu');
  const KALP = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21L2.500 11.500A5.800 5.800 0 0 1 12 4.500a5.800 5.800 0 0 1 9.500 7z"/></svg>', $ = q => el.querySelector(q);
  const KALABALIK = `<svg class="kala" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[[60, '#17141f', 40, 1.05], [105, '#100e17', 44, 1.25]].map(([y, c, n, b], s) => `<g fill="${c}">${Array.from({ length: n }, (_, i) => { const x = -20 + i * 1240 / n + (i * 37 % 11), Y = y + (i * 53 % 17); return `<circle cx="${x}" cy="${Y}" r="${12 * b}"/><path d="M${x - 22 * b} 200V${Y + 32 * b}q${22 * b} ${-26 * b} ${44 * b} 0V200z"/>${i % 4 === s ? `<path d="M${x - 18 * b} ${Y + 34 * b}l${-9 * b} ${-52 * b} ${8 * b} -2 ${10 * b} ${46 * b}z"/>` : ''}`; }).join('')}</g>`).join('')}</svg>`;
  let o = null, acik = false, cer = 0, imza = '', soruImza = '', v0 = 0, s0 = 0, vurdu = true, toz = [], once = 0, sonN = 0, W = 0, H = 0;
  function kapat() { if (!acik) return; acik = false; o = null; imza = soruImza = ''; cancelAnimationFrame(cer); el.classList.add('git'); setTimeout(() => { if (!acik) { el.hidden = true; el.innerHTML = ''; toz = []; } }, 370); }
  const canlar = (n, giden) => `<span class="can" role="img" aria-label="${n} can">${Array.from({ length: CAN }, (_, i) => KALP.replace('<svg', `<svg class="${i < n ? '' : 'yok'}${giden && i >= n && i < n + giden ? ' gitti' : ''}"`)).join('')}</span>`;
  function canYaz(indi) { ['a', 'b'].forEach((k, i) => { const x = o[k], vurulan = o.evre === 'tokatvur' && o.vuran === 1 - i; $('.k' + k).innerHTML = `<b>${esc(x.ad)}</b>${canlar(x.can + (vurulan && !indi ? o.giden : 0), vurulan && indi ? o.giden : 0)}`; }); }
  // Tribün: UC'nin çizdiği seyirci ve araba resimleri. Her karede bir resim takımı hazırlanır, arabalar hazır olunca gelir.
  const seyir = [], oto = []; let cos = 0, tz = 0, gel = 0, kornaVar = false;
  function hazirla() { if (typeof UC === 'undefined' || !UC) return false; if (oto.length < 2) oto.push(UC.arabaResim(oto.length)); else if (seyir.length < UC.SEYIRCI) seyir.push(UC.seyirciResim(seyir.length)); else if (oto.length < UC.ARABA) oto.push(UC.arabaResim(oto.length)); else return true; return false; }
  function tribun(z, dt) {
    const hazir = hazirla(), c = $('canvas.trib'), or = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(W * or), h = Math.round(H * or); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(or, 0, 0, or, 0, 0); x.clearRect(0, 0, W, H); if (!seyir.length) return;
    const an = typeof UC !== 'undefined' && UC ? UC.TOKAT_AN : .95, vur = o.evre === 'tokatvur' && o.vuran !== null && (z - v0) / 1000 > an, hedef = o.evre === 'tokatson' || vur ? 1 : o.evre === 'tokatgir' ? .7 : .3; cos += (hedef - cos) * Math.min(1, dt * 4); if (!sakin) tz += dt * (2.2 + 5.5 * cos); if (hazir && seyir.length === UC.SEYIRCI) gel += sakin ? 9 : dt;
    const B = Math.min(H * (W > H ? .27 : .185), W * .4) / 3.2, Y = H * .765, ara = B * 1.75, n = Math.ceil(W / ara) + 1, zip = i => sakin ? 0 : Math.abs(Math.sin(tz * .9 + i * 1.9)) * B * (.06 + .5 * cos);
    const kisi = (j, X, y, b, ek = 0) => { const l = seyir[j % UC.SEYIRCI]; if (!l) return; const s = l[Math.floor(tz + j * 2.3) % l.length], g = s.width / 100 * b, u = s.height / 100 * b; x.save(); x.translate(X, y - zip(j) - ek); if (X > W / 2) x.scale(-1, 1); x.drawImage(s, -g / 2, -u, g, u); x.restore(); };
    const araba = (l, X, y, b, yon, yol, binen) => { const s = l[Math.floor(Math.abs(yol) / b / .125) % l.length], g = s.width / 100 * b, u = s.height / 100 * b, hop = sakin || yol ? 0 : Math.max(0, Math.sin(tz * .75 + X)) * b * (.05 + .22 * cos); x.save(); x.translate(X, y); x.scale(yon, 1); x.fillStyle = '#0007'; x.beginPath(); x.ellipse(0, -b * .04, b * 3, b * .14, 0, 0, 7); x.fill();
      x.translate(-b * 1.7, 0); x.rotate(-hop / (b * 5)); x.translate(b * 1.7, 0); (l.kapali ? [[-.6, 2.0]] : [[-1.0, .1], [.2, .1]]).forEach(([a, d], i) => { const q = seyir[(binen + i * 3) % UC.SEYIRCI], f = q[Math.floor(tz * .8 + i * 3) % q.length], e = b * .72; x.drawImage(f, 0, 0, f.width, f.height * .66, a * b - f.width / 200 * e, -(d + (l.kapali ? 2.92 : 3.6)) * e, f.width / 100 * e, f.height / 100 * e * .66); });
      x.drawImage(s, -g / 2, -u + b * .1, g, u); if (cos > .8 && Math.sin(tz * 3) > 0) { const r = x.createRadialGradient(b * 2.9, -b * .8, 0, b * 2.9, -b * .8, b * 1.3); r.addColorStop(0, '#fff6cfcc'); r.addColorStop(1, '#fff6cf00'); x.fillStyle = r; x.fillRect(b * 1.6, -b * 2.1, b * 2.6, b * 2.6); } x.restore(); };
    const yol = x.createLinearGradient(0, Y - B * 1.3, 0, Y); yol.addColorStop(0, '#2a263200'); yol.addColorStop(.35, '#2f2a38'); yol.addColorStop(1, '#1b1822'); x.fillStyle = yol; x.fillRect(0, Y - B * 1.3, W, B * 1.6);
    for (let i = 0; i < n; i++) kisi(i * 5 + 3, (i + .1) * ara, Y - B * .95, B * .84);
    if (oto.length > 2 && !sakin) { const T = 15, u = gel > 5 ? ((gel - 5) % T) / T : 1, L = W + B * 7; if (u < .6) araba(oto[2], u / .6 * L - B * 3.5, Y - B * .5, B * .85, 1, u / .6 * L + 1, 4); }
    for (let i = 0; i < n; i++) kisi(i * 3, (i - .35) * ara, Y + B * .1, B);
    if (gel > 0) [[0, 1], [1, -1]].forEach(([k, yon], i) => { const p = 1 - Math.pow(1 - Math.min(1, Math.max(0, gel - i * .7) / 2.2), 3), yer = W * (W > H ? .15 : .1), X = (i ? W - yer : yer) - yon * (1 - p) * (yer + B * 3.4); araba(oto[k], X, Y + B * .06, B * .95, yon, p < 1 ? p * B * 9 + .01 : 0, i * 2); });
    if (gel > .3 && !kornaVar) { kornaVar = true; SES.cal('korna'); }
  }
  const adim = (x, y) => `<p class="tbuyuk">${x}</p>${y ? `<p class="talt">${y}</p>` : ''}`;
  function orta() { // ortadaki yazı: soru, sonuç ya da giriş
    const z = $('.tsoru'), ku = o.kalip && o.kalip.split(' '), kim = o.vuran === 0 ? o.a : o.b, obur = o.vuran === 0 ? o.b : o.a;
    if (o.evre === 'tokatgir') { z.innerHTML = adim('Ben de Katilime Aşıktım', `${esc(o.a.ad)} ile ${esc(o.b.ad)} tokat olimpiyatlarında. Soruyu ilk bilen vurur, ${CAN} canı ilk biten kaybeder!`); if (!sakin) $('.tbuyuk').animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.95)', opacity: 1, offset: .75 }, { transform: 'none' }], 520); }
    else if (o.evre === 'tokatvur') z.innerHTML = o.vuran === null ? adim('Kimse bilemedi', o.cevap ? `Cevap: ${esc(o.cevap)}` : 'Bu soruda tokat yok.') : adim(`${esc(kim.ad)} bildi!`, `Cevap: ${esc(o.cevap)}<br>${o.dus ? 'Bu düelloda söylenmişti, yarısı' : KADEMELER[o.t - 1]}: ${o.giden} can gitti`);
    else if (o.evre === 'tokatson') z.innerHTML = o.kazanan === null ? adim('Berabere', 'Kimse kıpırdamıyor.') : adim(`${esc((o.kazanan ? o.b : o.a).ad)} kazandı!`, `${esc((o.kazanan ? o.b : o.a).ad)} 3 adım ileri, ${esc((o.kazanan ? o.a : o.b).ad)} 3 adım geri.`);
    else {
      const uzun = ku ? Math.max(...ku.map(w => w.length), 6) : 0;
      z.innerHTML = `<span class="ttip ${o.tip}">${TIP[o.tip]}</span><p class="tq" id="tq">${esc(o.soru)}</p>${ku ? `<p class="tk" aria-label="Cevap: ${esc(o.kalip.replace(/_/g, 'boş '))}" style="--en:calc((min(100vw,760px) - 28px)/${uzun} - 5px)">${ku.map(w => `<span aria-hidden="true">${[...w].map(h => h === '_' ? '<i class="bos"></i>' : `<i>${esc(h)}</i>`).join('')}</span>`).join('')}</p>` : ''}`
        + (o.bas ? `<div class="tbas"><button data-b="${o.a.no}">${esc(o.a.ad)} biliyor</button><button data-b="${o.b.no}">${esc(o.b.ad)} biliyor</button></div><p class="tnot">Bilen kendi düğmesine bassın.</p>`
          : o.bende ? `<form autocomplete="off" aria-labelledby="tq"><input type="text" id="tyaz" aria-label="${o.yazan ? esc(o.yazan) + ' yazıyor' : 'Cevabın'}" placeholder="${o.yazan ? esc(o.yazan) + ', cevabını yaz' : ku ? 'Tamamı ya da eksik harfler' : 'Cevabın'}" maxlength="60" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go">Vur</button></form><p class="tnot" role="status">${o.yazan ? `Sıra: ${esc(o.yazan)}` : 'İlk bilen vurur. İstediğin kadar dene.'}</p>` : `<p class="tnot">${esc(o.a.ad)} ve ${esc(o.b.ad)} yarışıyor. İlk bilen vurur.</p>`);
      const g = $('#tyaz'), f = $('form'); if (g) { g.focus({ preventScroll: true }); if (ku) g.oninput = () => PATLA.harfDoldur([...el.querySelectorAll('.tk i')], g.value, o.kalip); f.onsubmit = e => { e.preventDefault(); if (g.value.trim()) o.gonder(g.value.trim()); g.focus(); g.select(); }; }
      if ($('.tbas')) $('.tbas').onclick = e => { const b = e.target.closest('button'); if (b) o.basildi(+b.dataset.b); };
    }
  }
  function notYaz() { const s = o.son, n = $('.tnot'); if (!s || !n || !o.bende || s.n === sonN) return; sonN = s.n; n.classList.toggle('kotu', s.ne !== 'bak');
    n.textContent = { bak: `“${s.x}” internetten kontrol ediliyor.`, yanlis: `“${s.x}” yanlış. Tekrar dene.` }[s.ne]; if (s.ne !== 'bak' && !sakin) $('form')?.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 260); }
  function vurus(yer) { // tokat indi: pudra bulutu, ŞAK yazısı, ses
    vurdu = true; canYaz(true); SES.cal('tokat'); SES.cal('tezahurat', 2.6); const c = $('canvas.sah'), r = c.getBoundingClientRect(), X = yer ? r.left + yer.x * r.width : W / 2, Y = yer ? r.top + yer.y * r.height : H * .6, y = o.vuran === 0 ? 1 : -1, B = Math.min(W, H);
    if (sakin) return; for (let i = 0; i < 90; i++) { const a = rnd(-1.25, 1.25), q = rnd(.1, 1) * B * .75; toz.push({ x: X, y: Y, vx: Math.cos(a) * q * y * (i % 5 ? 1 : -.6), vy: Math.sin(a) * q - B * .06, r: rnd(.01, .055) * B, o: 0, m: rnd(.7, 2) }); }
    const s = document.createElement('div'); s.className = 'sak'; s.textContent = 'ŞAK!'; s.setAttribute('aria-hidden', 'true'); s.style.left = Math.min(W * .72, Math.max(W * .28, X)) + 'px'; s.style.top = Math.max(H * .36, Y - B * .2) + 'px'; el.append(s); s.animate([{ scale: .3, opacity: 0 }, { scale: 1.15, opacity: 1, offset: .12 }, { scale: 1, opacity: 1, offset: .55 }, { scale: 1.1, opacity: 0 }], 1100).onfinish = () => s.remove(); setTimeout(() => s.remove(), 1300);
    el.animate(Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${rnd(-14, 14) * (1 - i / 8)}px,${rnd(-10, 10) * (1 - i / 8)}px)` })), 380); if (navigator.vibrate) try { navigator.vibrate(60); } catch {}
  }
  function ciz(z) {
    if (!acik) return; cer = requestAnimationFrame(ciz); if (z - once < 24) return; const dt = Math.min(.06, (z - once) / 1000); once = z; if (innerWidth !== W || innerHeight !== H) { W = innerWidth; H = innerHeight; const c = $('.toz'); c.width = W; c.height = H; }
    const an = typeof UC !== 'undefined' && UC ? UC.TOKAT_AN : .95, vur = o.evre === 'tokatvur' && o.vuran !== null, v = vur ? sakin ? 1.2 : (z - v0) / 1000 : -1; let yer = null;
    if (typeof UC !== 'undefined' && UC) yer = UC.tokat($('canvas.sah'), { a: o.a.kisi, b: o.b.kisi, tur: o.tur, vuran: vur ? o.vuran : null, v, yedi: [o.a, o.b].map(x => Math.ceil((CAN - x.can) * 5 / CAN)), bitti: o.evre === 'tokatson' ? o.kazanan ?? -1 : null, s: sakin ? 2 : (z - s0) / 1000 }, sakin ? 0 : z / 1000);
    tribun(z, dt); if (vur && !vurdu && v >= an) { if (v < an + .7) vurus(yer); else { vurdu = true; canYaz(true); } }
    const x = $('.toz').getContext('2d'); x.clearRect(0, 0, W, H); toz = toz.filter(p => { p.o += dt; if (p.o > p.m) return false; const s = 1 - 3.2 * dt; p.vx *= s; p.vy = p.vy * s + H * .05 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = p.o / p.m, r = p.r * (1 + q * 2.2), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(255,255,255,${.5 * (1 - q)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); return true; });
  }
  // y: null ya da { evre, a, b: { ad, kisi, can, no }, no, tip, soru, kalip, tur, vuran, giden, t, dus, cevap, kazanan, bende, yazan, bas, son, gonder, basildi, durdur }
  function koy(y) {
    if (!y) return kapat(); o = y; const im = [o.evre, o.no].join();
    if (!acik) { acik = true; if (!el.isConnected) document.body.append(el); el.hidden = false; el.classList.remove('git'); W = H = 0; toz = []; cos = gel = 0; kornaVar = false;
      el.innerHTML = `<div class="tarka"></div>${KALABALIK}<canvas class="trib" aria-hidden="true"></canvas><div class="yer"></div><canvas class="sah" aria-hidden="true"></canvas><canvas class="toz" aria-hidden="true"></canvas><div class="tust"><div class="kose ka"></div><div class="torta"><span class="tsure" role="timer"></span><span class="tno"></span></div><div class="kose kb"></div></div><div class="tsoru" aria-live="polite"></div>${o.durdur ? '<button type="button" class="tdur" aria-label="Oyunu durdur, türü değiştir" title="Oyunu durdur, türü değiştir"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button>' : ''}`; if (typeof DOGA !== 'undefined') DOGA.fon($('.tarka'), DOGA.tur, 'filter:brightness(.5) saturate(1.1);');
      if (o.durdur) $('.tdur').onclick = () => o.durdur(); cancelAnimationFrame(cer); once = 0; cer = requestAnimationFrame(ciz); }
    if (im !== imza) { imza = im; if (o.evre === 'tokatvur') { v0 = performance.now(); vurdu = o.vuran === null; } if (o.evre === 'tokatson') s0 = performance.now(); if (o.evre === 'tokatgir' || o.evre === 'tokatson') SES.cal('tezahurat', 4.5); canYaz(false); $('.tno').textContent = o.no ? `Soru ${o.no}` : ''; if (o.evre !== 'tokat') sure(null); }
    const si = [im, o.bende, o.yazan, o.bas].join(); if (si !== soruImza) { soruImza = si; sonN = 0; orta(); } if (o.evre === 'tokat') notYaz();
  }
  function sure(ms) { const s = $('.tsure'); if (!s) return; s.textContent = ms === null ? '' : Math.ceil(ms / 1000); s.classList.toggle('late', ms !== null && ms <= 5000); }
  return { koy, sure, el, hazirla };
})();
