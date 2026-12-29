// Oyun sesleri. Efektler tarayıcıda üretilir. Kantarlı Hood Trap: Ozan Kantarlı. Ali Memo House: Ali Mehmet Öztürk.
const SES = (() => {
  let c = null, cikis = null, acik = true; try { acik = localStorage.getItem('renalion-ses') !== '0'; } catch {}
  const gurultu = {}; // her ses bağlamı için bir kez üretilen hışırtı
  function hisir(x, cik, t, sure, guc, f1, f2, tip = 'bandpass', q = 1) {
    const b = gurultu[x.sampleRate] ||= (() => { const n = x.sampleRate, b = x.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; })();
    const k = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); k.buffer = b; k.loop = true; f.type = tip; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + sure);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + Math.min(.03, sure * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + sure); k.connect(f).connect(g).connect(cik); k.start(t, Math.random() * .5); k.stop(t + sure + .02);
  }
  function nota(x, cik, t, sure, guc, f1, f2 = f1, tip = 'sine', giris = .004) {
    const o = x.createOscillator(), g = x.createGain(); o.type = tip; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + giris); g.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(g).connect(cik); o.start(t); o.stop(t + sure + .02);
  }
  const L = {
    kart(x, o, t) { hisir(x, o, t, .32, .3, 700, 3800); hisir(x, o, t + .5, .16, .34, 2600, 900); nota(x, o, t + .78, .5, .11, 392, 392, 'triangle'); nota(x, o, t + .87, .7, .1, 587, 587, 'triangle'); hisir(x, o, t + .76, .1, .35, 320, 120, 'lowpass'); },
    zar(x, o, t) { let a = 0, d = .055; for (let i = 0; i < 11; i++) { const v = .5 * (1 - i * .055); hisir(x, o, t + a, .05, v, 1500 + Math.random() * 1500, 700, 'bandpass', 3); nota(x, o, t + a, .06, v * .5, 420 + Math.random() * 260, 190, 'triangle', .001); a += d + Math.random() * .03; d *= 1.13; } },
    // Son zar: başta hızlı takırtı, sonra ağır çekim uğultusu ve gittikçe hızlanan kalp atışı. s: kaç saniye sürecek
    sonzar(x, o, t, s = 7.8) { for (let a = 0, d = .06; a < 1; a += d, d *= 1.12) { hisir(x, o, t + a, .05, .35, 2200, 700, 'bandpass', 3); } nota(x, o, t + .5, s - .5, .2, 42, 74, 'sawtooth', s * .7); hisir(x, o, t + .8, s - .8, .1, 180, 1300, 'lowpass'); for (let a = 1.2, d = .95; a < s - .25; a += d, d = Math.max(.32, d * .88)) { nota(x, o, t + a, .2, .75, 78, 40); nota(x, o, t + a + .15, .22, .5, 66, 36); } hisir(x, o, t + s - .04, .16, .8, 900, 200, 'lowpass'); nota(x, o, t + s - .04, .35, .9, 130, 36); },
    adim(x, o, t) { hisir(x, o, t, .07, .7, 900, 300, 'lowpass'); nota(x, o, t, .08, .4, 260, 150, 'triangle', .001); },
    kaz(x, o, t) { hisir(x, o, t, .16, .5, 1500, 300, 'lowpass'); hisir(x, o, t + .03, .22, .22, 3200, 900); nota(x, o, t, .07, .12, 1900, 1500, 'triangle', .001); },
    dogru(x, o, t, k = 1) { const f = 330 * 2 ** (k / 6); nota(x, o, t, .22, .2, f, f, 'triangle'); nota(x, o, t + .09, .4, .2, f * 1.5, f * 1.5, 'triangle'); },
    yanlis(x, o, t) { nota(x, o, t, .3, .35, 165, 92, 'sawtooth'); hisir(x, o, t, .12, .15, 500, 160, 'lowpass'); },
    duello(x, o, t) { hisir(x, o, t, .5, .3, 5200, 1800, 'highpass'); [1240, 1873, 2710].forEach((f, i) => nota(x, o, t, .8 - i * .15, .09, f, f * .995, 'square', .001)); nota(x, o, t, .6, .5, 110, 45); },
    renalion(x, o, t) { nota(x, o, t, 1.5, .75, 120, 32); hisir(x, o, t, .9, .5, 900, 70, 'lowpass'); hisir(x, o, t + .02, .4, .25, 6000, 900, 'highpass'); [146.8, 220, 293.7, 349.2, 440].forEach((f, i) => { nota(x, o, t + .12 + i * .07, 2 - i * .1, .1, f, f, 'sawtooth', .03); nota(x, o, t + .12 + i * .07, 2, .09, f * 2.004, f * 2.004, 'triangle', .03); }); nota(x, o, t + .55, .9, .35, 90, 36); },
    ring(x, o, t) { [0, .34, .68].forEach(d => { [622, 1244, 1871, 2790].forEach((f, i) => nota(x, o, t + d, 1.5 - i * .3, .2 / (i + 1), f, f * .998, i ? 'sine' : 'triangle', .001)); hisir(x, o, t + d, .03, .4, 5000, 3000); }); hisir(x, o, t + .3, 3.4, .16, 500, 950, 'bandpass', .6); },
    tokat(x, o, t) { hisir(x, o, t, .05, 1, 5200, 1500, 'bandpass', .6); hisir(x, o, t, .13, .95, 2600, 420, 'lowpass'); nota(x, o, t, .16, .8, 210, 62, 'triangle', .001); hisir(x, o, t + .03, .45, .22, 1900, 700); hisir(x, o, t + .12, 1.5, .3, 480, 800, 'bandpass', .7); [196, 233, 262, 311].forEach((f, i) => nota(x, o, t + .14 + i * .02, .9, .05, f, f * .8, 'sawtooth', .12)); },
    // Tokat düellosunun tribünü: uğultu, ritimli alkış ve 'hey' sesleri. korna: gelen arabalar
    tezahurat(x, o, t, s = 4) { hisir(x, o, t, s, .13, 520, 900, 'bandpass', .6); hisir(x, o, t + .2, s - .2, .06, 1500, 1100, 'bandpass', .8); for (let a = .3, i = 0; a < s - .4; a += .42, i++) { if (i % 4 === 3) continue; for (let j = 0; j < 4; j++) hisir(x, o, t + a + Math.random() * .03, .05, .13, 1300 + Math.random() * 900, 800, 'bandpass', 1.2); if (i % 4 === 2) [165, 196, 220, 262, 330].forEach(f => nota(x, o, t + a + Math.random() * .03, .3, .035, f * 1.06, f * .94, 'sawtooth', .04)); } },
    korna(x, o, t) { [0, .24].forEach((d, i) => [370, 466].forEach(f => nota(x, o, t + d, i ? .5 : .17, .05, f, f, 'square', .015))); },
    patlama(x, o, t) { hisir(x, o, t, 1.35, .35, 90, 420, 'lowpass'); nota(x, o, t, 1.35, .3, 38, 62, 'sawtooth', 1.1); const b = t + 1.35; nota(x, o, b, 2.4, 1, 105, 24); hisir(x, o, b, 1.9, 1, 1500, 55, 'lowpass'); hisir(x, o, b, .35, .7, 7000, 900, 'highpass'); hisir(x, o, b + .15, 3.2, .35, 420, 70, 'lowpass'); for (let i = 0; i < 26; i++) hisir(x, o, b + .4 + Math.random() * 3, .06, .12 + Math.random() * .22, 600 + Math.random() * 2600, 300, 'bandpass', 3); },
    havai(x, o, t) { const g = .35 + Math.random() * .4; nota(x, o, t, .5, g, 130, 34); hisir(x, o, t, .7, g, 1300, 90, 'lowpass'); for (let i = 0; i < 7; i++) hisir(x, o, t + .15 + Math.random() * .7, .035, g * .3, 3000 + Math.random() * 3000, 1800, 'bandpass', 3); },
    kazan(x, o, t) { [293.7, 349.2, 440, 587.3, 698.5].forEach((f, i) => nota(x, o, t + i * .13, 1.1, .16, f, f, 'triangle', .01)); nota(x, o, t, 1.2, .4, 73, 73); },
  };
  function hazirla() { const A = window.AudioContext || window.webkitAudioContext; if (!A || !acik) return; if (!c) { c = new A(); cikis = c.createDynamicsCompressor(); const g = c.createGain(); g.gain.value = .8; cikis.connect(g).connect(c.destination); } if (c.state !== 'running') c.resume(); }
  // Müzik: oyuncu tür seçme ekranında iki başlığın altındaki parçalardan birini seçer. Parçaların adı yazmaz.
  // MUZIK: başlık -> [seçim anahtarı, dosya adı]. Seçtiği parça ana ekranda çalar, oyun başlayınca durmaz, biraz, kazanma töreninde bayağı kısılır.
  // iPhone sayfanın ses ayarını dinlemez, orada parçanın kısık kaydına (-kisik) aynı saniyeden geçilir.
  const MUZIK = { 'Kantarlı Hood Trap': [['hood', 'kantarli-hood-trap']], 'Ali Memo House': [['memo', 'ali-memo-house'], ['house2', 'house-2'], ['house3', 'house-3']] }, DOSYA = Object.fromEntries(Object.values(MUZIK).flat()), KISIK = [1, .5, .1], EK = ['', '-kisik', '-cokkisik'], sabit = (() => { const a = new Audio(); a.volume = .5; return a.volume !== .5; })();
  let secili = 'hood', m = null, calan = '', parca = '', basladi = false, kisik = 0, ozel = false, kis = 0, dene = 0; try { const k = localStorage.getItem('monopalion-muzik'); if (DOSYA[k]) secili = k; } catch {}
  function muzikAyar() {
    clearInterval(kis); if (!basladi) return; if (!acik || document.hidden) return void m?.pause();
    const kd = ozel ? 2 : kisik, ad = DOSYA[secili] + (sabit ? EK[kd] : '') + '.m4a?v=2', hedef = sabit ? 1 : KISIK[kd]; if (!m) { m = Object.assign(new Audio(), { loop: true, preload: 'auto' }); m.addEventListener('error', () => { calan = ''; clearTimeout(dene); dene = setTimeout(muzikAyar, 1500); }); } // yükleme takılırsa kendisi yeniden dener
    if (ad !== calan) { const z = parca === secili ? m.currentTime : 0; calan = ad; parca = secili; m.src = ad; m.volume = hedef; if (z) m.addEventListener('loadedmetadata', () => { if (calan === ad) m.currentTime = z; }, { once: true }); }
    else if (m.volume !== hedef) kis = setInterval(() => { const f = hedef - m.volume; m.volume = Math.abs(f) < .04 ? hedef : m.volume + Math.sign(f) * .04; if (m.volume === hedef) clearInterval(kis); }, 60);
    if (m.paused) m.play().catch(() => {}); // ilk dokunuştan önce tarayıcı izin vermez, dokununca yeniden denenir
  }
  document.addEventListener('visibilitychange', muzikAyar);
  for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, () => { if (m?.paused || m?.error) muzikAyar(); }, { capture: true, passive: true });
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, hazirla, { capture: true, passive: true }); // tarayıcı ilk dokunuştan önce ses çaldırmaz
  let mk = null, sonTepki = '', konusan = null, giris = null, girisNo = 0; const tamponlar = {};
  const S = { liste: L, son: [], get acik() { return acik; }, ac(a) { acik = a; try { localStorage.setItem('renalion-ses', a ? '1' : '0'); } catch {} if (a) hazirla(); muzikAyar(); },
    menu(a, bitti) { const y = a ? 0 : bitti ? 2 : 1; if (basladi && kisik === y) return; basladi = true; kisik = y; muzikAyar(); }, MUZIK, get secili() { return secili; }, sec(k) { secili = k; try { localStorage.setItem('monopalion-muzik', k); } catch {} muzikAyar(); }, get muzik() { return m; },
    // Kırıcının sesi. z: 0 yüzey, 1 en dip; derinleştikçe motor boğulur, vuruşlar ağırlaşır. Her karede çağrılır, çağrılmayınca kendisi susar.
    makine(z) {
      if (!acik || !c || c.state !== 'running') return; const t = c.currentTime;
      if (!mk) { const os = (tip, f) => { const o = c.createOscillator(); o.type = tip; o.frequency.value = f; o.start(); return o; }, gn = v => { const g = c.createGain(); g.gain.value = v; return g; }, son = gn(0), suz = c.createBiquadFilter(), vur = gn(.45), lfo = os('square', 22), ld = gn(.45), m1 = os('sawtooth', 84), m2 = os('square', 42), g1 = gn(.5), g2 = gn(.3), b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const n = c.createBufferSource(), nf = c.createBiquadFilter(), ng = gn(.55); n.buffer = b; n.loop = true; n.start(); nf.type = 'bandpass'; nf.frequency.value = 1700; nf.Q.value = .7; suz.type = 'lowpass'; suz.frequency.value = 1500; m1.connect(g1).connect(suz); m2.connect(g2).connect(suz); n.connect(nf).connect(ng).connect(vur); lfo.connect(ld).connect(vur.gain); suz.connect(vur); vur.connect(son).connect(cikis); mk = { son, suz, lfo, m1, m2, nf }; }
      const bog = z * (.5 + .5 * Math.sin(t * 5.3) * Math.sin(t * 1.9)), h = 1 - .28 * z - .3 * bog, a = (p, v, k = .05) => p.setTargetAtTime(v, t, k); a(mk.m1.frequency, 88 * h); a(mk.m2.frequency, 44 * h); a(mk.lfo.frequency, 24 * h - 5 * z); a(mk.suz.frequency, 1500 - 700 * z + 500 * bog); a(mk.nf.frequency, 1900 - 1100 * z);
      const g = mk.son.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.1 + .09 * z, t, .04); g.setTargetAtTime(0, t + .3, .06);
    },
    // Reno Dive'daki tepki sesi (tepki.js): kademe yükseldikçe daha çok bağırır. Aynı söz üst üste gelmez.
    tepki(t, gec = 0) {
      if (!acik || !c || typeof TEPKI === 'undefined') return; const l = Object.keys(TEPKI).filter(k => +k[0] === t && k !== sonTepki), k = l[Math.floor(Math.random() * l.length)] || sonTepki; if (!k || +k[0] !== t) return; sonTepki = k; S.son.push('tepki-' + k);
      const cal = b => { if (!acik) return; const s = c.createBufferSource(), g = c.createGain(); g.gain.value = 1.15; s.buffer = b; s.connect(g).connect(cikis); s.start(c.currentTime + gec); };
      if (tamponlar[k]) return cal(tamponlar[k]); c.decodeAudioData(Uint8Array.from(atob(TEPKI[k]), x => x.charCodeAt(0)).buffer, b => cal(tamponlar[k] = b), () => {});
    },
    // Giriş töreninde müzik kısılır, konuşma bitince eski haline döner.
    kis(a) { ozel = a; muzikAyar(); },
    girisSoz(k) {
      giris?.stop(); giris = null; if (!k) { girisNo++; return S.kis(false); } if (!acik || !c || typeof GIRISSES === 'undefined') return; S.son.push('giris-' + k); const no = ++girisNo, bas = performance.now();
      c.decodeAudioData(Uint8Array.from(atob(GIRISSES[k]), x => x.charCodeAt(0)).buffer, b => { if (!acik || no !== girisNo) return; const s = giris = c.createBufferSource(), g = c.createGain(); g.gain.value = 1.2; s.buffer = b; s.connect(g).connect(cikis); s.start(0, Math.min(b.duration, (performance.now() - bas) / 1000)); }, () => {});
    },
    // Son kader zarının sesi (zar-ses.js): g dönerken, c çift, t tek gelince.
    zarSoz(h) {
      if (!acik || !c || typeof ZARSES === 'undefined') return; const l = Object.keys(ZARSES).filter(k => k[0] === h), k = l[Math.floor(Math.random() * l.length)]; S.son.push('zar-' + k); konusan?.stop(); konusan = null;
      const cal = b => { if (!acik) return; const s = konusan = c.createBufferSource(), g = c.createGain(); g.gain.value = 1.2; s.buffer = b; s.connect(g).connect(cikis); s.onended = () => { if (konusan === s) konusan = null; }; s.start(); };
      if (tamponlar[k]) return cal(tamponlar[k]); c.decodeAudioData(Uint8Array.from(atob(ZARSES[k]), x => x.charCodeAt(0)).buffer, b => cal(tamponlar[k] = b), () => {});
    },
    cal(ad, ek) { S.son.push(ad); if (S.son.length > 60) S.son.shift(); if (acik && c && c.state === 'running') L[ad](c, cikis, c.currentTime + .01, ek); } };
  return S;
})();
