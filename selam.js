// Giriş töreni: kapıda adını yazan oyuncuyu ilk karakter kameraya yürüyüp sesle karşılar (giris-ses.js). Yaklaşık 6 saniye sürer, geçilebilir.
const SELAM = (() => {
  if (typeof document === 'undefined') return {};
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, KISI = 'sokak.0', BASLA = .85; // BASLA: konuşmanın başladığı saniye
  document.head.insertAdjacentHTML('beforeend', `<style>
#selam{position:fixed;inset:0;z-index:70;overflow:hidden;background:#07080d;color:#fff;transition:opacity .45s}#selam[hidden]{display:none}#selam.git{opacity:0;pointer-events:none}
#selam .arka{position:absolute;inset:-4%;filter:blur(3px) brightness(.72)}#selam .arka svg{position:absolute;inset:0;width:100%;height:100%}
#selam canvas:not(.dogafon){position:absolute;inset:0;width:100%;height:100%}
#selam .perde{position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(transparent,#07080dd9 62%,#07080d);pointer-events:none}
#selam .syazi{position:absolute;left:0;right:0;bottom:max(76px,11vh);padding:0 20px;text-align:center;pointer-events:none}
#selam .syazi b{display:block;font:400 clamp(28px,6vw,68px)/1.05 var(--baslik),sans-serif;overflow-wrap:anywhere;text-shadow:0 .06em 0 #b01c30,0 .12em .3em #000}
#selam .syazi p{margin:12px auto 0;max-width:34em;min-height:2.7em;font-weight:700;font-size:clamp(17px,2.1vw,24px);line-height:1.35;text-wrap:balance}
#selam .syazi i{font-style:normal;opacity:.28;transition:opacity .12s}#selam .syazi i.soylendi{opacity:1}
#selam button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom))}
</style>`);
  const el = document.createElement('div'); el.id = 'selam'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Karşılama');
  let acik = false, o = null, soz = null, t0 = 0, cer = 0, caldi = false, son = 0;
  function yukle() { if (yukle.b) return; const s = yukle.b = document.createElement('script'); s.src = 'giris-ses.js?v=1'; s.onerror = () => { yukle.b = null; s.remove(); }; document.head.append(s); }
  const YEDEK = { yazi: 'Hoş geldin Renapolion genci! Bugün en nadir cevabı arıyoruz!', sure: 4.6, agiz: '' }; // ses inmediyse sadece yazı
  function sec() { if (typeof GIRIS_SOZ === 'undefined') return { ...YEDEK, k: '' }; const l = Object.keys(GIRIS_SOZ); let e = ''; try { e = localStorage.getItem('renapolion-selam') || ''; } catch {} const k = l[(l.indexOf(e) + 1) % l.length]; try { localStorage.setItem('renapolion-selam', k); } catch {} return { ...GIRIS_SOZ[k], k }; }
  const agiz = t => { if (t < 0 || t > soz.sure) return 0; if (!soz.agiz) return .5 + .5 * Math.sin(t * 17); const x = t * 20, i = Math.floor(x), v = n => +(soz.agiz[n] || 0) / 9; return v(i) + (v(i + 1) - v(i)) * (x - i); };
  function kare(z) {
    if (!acik) return; cer = requestAnimationFrame(kare); if (!t0) { if (typeof UC !== 'undefined' && UC) UC.selam(el.querySelector('canvas:not(.dogafon)'), KISI, sakin ? 3 : 0, 0); t0 = performance.now(); return; } /* ilk çizim yavaş olabilir, saat ondan sonra başlar */ const t = Math.max(0, z - t0) / 1000, s = t - BASLA;
    if (!caldi && s >= 0) { caldi = true; if (soz.k) SES.girisSoz(soz.k); }
    if (z - son >= 30) { son = z; if (typeof UC !== 'undefined' && UC) UC.selam(el.querySelector('canvas:not(.dogafon)'), KISI, sakin ? 3 : t, agiz(s)); const l = el.querySelectorAll('.syazi i'), n = s < 0 ? 0 : Math.ceil(l.length * Math.min(1, s / (soz.sure * .93))); l.forEach((e, i) => e.classList.toggle('soylendi', i < n)); }
    if (s > soz.sure + .35) bitir();
  }
  function bitir() { if (!acik) return; acik = false; cancelAnimationFrame(cer); document.removeEventListener('keydown', tus, true); SES.girisSoz(''); el.classList.add('git'); o?.bitince?.(); setTimeout(() => { if (!acik) { el.hidden = true; el.innerHTML = ''; } }, 460); }
  const tus = e => { if (e.key === 'Escape') { e.preventDefault(); bitir(); } else if (e.key.startsWith('Arrow')) e.stopPropagation(); };
  // a: { ad, arka: sahne resmi, bitince }
  function ac(a) {
    o = a; acik = true; caldi = false; soz = sec(); if (!el.isConnected) document.body.append(el); el.hidden = false; el.classList.remove('git');
    el.innerHTML = `<div class="arka" aria-hidden="true">${a.arka || ''}</div><canvas aria-hidden="true"></canvas><div class="perde"></div><div class="syazi"><b></b><p></p></div><button type="button" class="quiet">Geç</button>`; if (typeof DOGA !== 'undefined' && DOGA.hazir) { el.querySelector('.arka').innerHTML = ''; DOGA.fon(el.querySelector('.arka'), 6); }
    el.querySelector('b').textContent = a.ad; el.querySelector('p').innerHTML = soz.yazi.split(' ').map(w => `<i>${w}</i>`).join(' ');
    const b = el.querySelector('button'); b.onclick = bitir; b.focus({ preventScroll: true }); document.addEventListener('keydown', tus, true);
    if (!sakin) { for (const e of el.querySelectorAll('.arka,canvas:not(.dogafon)')) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); el.querySelector('b').animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 700, fill: 'backwards' }); }
    SES.kis(true); t0 = 0; son = 0; cer = requestAnimationFrame(kare);
  }
  return { ac, yukle, bitir, get acik() { return acik; }, el };
})();
