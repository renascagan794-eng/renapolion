// Hile takibi: soru ekrandayken sayfadan çıkma ve cevap kutusuna yapıştırma. Kararı oyuncular oylamayla verir (kural motor.js'te), Reno Dive ise kendisi iptal eder (dive.js).
const HILE = (() => {
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, KUTU = ['cevap', 'tyaz', 'pyaz', 'dcevap'], mobil = matchMedia('(pointer:coarse)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  document.head.insertAdjacentHTML('beforeend', `<style>
#hbuyuk,#hbant{border:0;margin:0;padding:0;pointer-events:none;color:#fff}
#hbuyuk{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#0a0a0cf2;place-items:center;place-content:center;gap:clamp(10px,2vh,22px);text-align:center;display:none}
#hbuyuk:popover-open,#hbuyuk.ac{display:grid}
#hbuyuk b{font:400 clamp(38px,11vw,150px)/.98 var(--baslik);color:#ffd21f;text-shadow:.04em .04em 0 #7a1200;max-width:94vw;overflow-wrap:break-word;text-wrap:balance}
#hbuyuk span{font-weight:800;font-size:clamp(17px,2.4vw,28px);max-width:min(88vw,720px);text-wrap:balance}
#hbuyuk i{position:absolute;left:-10vw;width:120vw;height:clamp(34px,6.500vh,64px);background:repeating-linear-gradient(-45deg,#ffd21f 0 28px,#111 28px 56px)}
#hbuyuk i:first-of-type{top:9vh;rotate:-3deg}#hbuyuk i:last-of-type{bottom:9vh;rotate:3deg}
#hbuyuk.paket{background:#1a0305f5;gap:clamp(44px,10vh,96px)}#hbuyuk.paket i{display:none}
#hbuyuk.paket b{color:#ff3b46;text-shadow:none;border:.09em solid #ff3b46;border-radius:.12em;padding:.12em .28em .08em;rotate:-7deg;font-size:clamp(46px,14vw,190px)}
#hbant{position:fixed;inset:max(12px,env(safe-area-inset-top)) 0 auto;width:fit-content;max-width:min(92vw,560px);margin:0 auto;background:#ffd21f;color:#141210;font-weight:800;font-size:16px;line-height:1.3;padding:10px 16px;border-radius:12px}
#hoy{width:min(460px,calc(100vw - 24px));max-width:none;border:0;border-radius:16px;padding:20px;background:#17181c;color:#fff;box-shadow:0 18px 50px #000a}#hoy::backdrop{background:#000b}
#hoy h2{margin:0 0 8px;font:400 clamp(26px,7vw,36px)/1.05 var(--baslik)}#hoy p{margin:0 0 12px;line-height:1.45;overflow-wrap:anywhere}
#hoy .hsure{height:8px;border-radius:9px;background:#ffffff26;overflow:hidden;margin:0 0 14px}#hoy .hsure b{display:block;height:100%;width:100%;background:#ffd21f}
#hoy .hdug{display:grid;grid-template-columns:1fr 1fr;gap:10px}#hoy .hdug button{min-height:54px;padding:8px;font-size:17px;color:#fff;box-shadow:none;background:#3a3d46;border:2px solid transparent}#hoy .hdug button:first-child{background:#c2202c}#hoy .hdug button[aria-pressed=true]{border-color:#fff}#hoy .hdug button:disabled{opacity:.5}#hoy .hdug button[aria-pressed=true]:disabled{opacity:1}
#hoy .hsay{margin:12px 0 0;color:#c9ccd6;font-size:15px}
</style>`);
  const yap = (ad, id) => { const e = document.createElement(ad); e.id = id; document.body.append(e); return e; };
  const B = yap('div', 'hbuyuk'), T = yap('div', 'hbant'), O = yap('dialog', 'hoy'); B.popover = T.popover = 'manual'; B.setAttribute('role', 'alert'); T.setAttribute('role', 'status'); O.setAttribute('aria-labelledby', 'hoyb'); O.addEventListener('cancel', e => e.preventDefault());
  const ac = e => { if (e.showPopover) { if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); } else e.classList.add('ac'); }, kapa = e => { if (e.hidePopover) { if (e.matches(':popover-open')) e.hidePopover(); } else e.classList.remove('ac'); };
  let bz = 0, tz = 0, ek = {}, git = 0, soru = null, an = 0, sonYap = 0, oyIm = '', bantNo = null;
  if (!B.showPopover) T.hidden = true;

  // ---------- Ekranlar ----------
  function uyari(baslik, alt, paket = false, sure = 2800) { // bütün ekranı kaplar, kart penceresinin de üstünde durur
    clearTimeout(bz); B.getAnimations().forEach(x => x.cancel()); B.className = paket ? 'paket' : ''; B.innerHTML = `<i></i><b>${esc(baslik.toLocaleUpperCase('tr'))}</b><span>${esc(alt)}</span><i></i>`; ac(B); bz = setTimeout(() => kapa(B), sure); if (sakin) return;
    const [i1, i2] = B.querySelectorAll('i'), b = B.querySelector('b'), s = B.querySelector('span'); B.animate([{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: sure, fill: 'forwards' });
    if (paket) b.animate([{ transform: 'scale(5)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: .55, easing: 'ease-out' }, { transform: 'scale(1.04)', offset: .75 }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.6,0,.9,.5)' });
    else { i1.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '317px 0' }], { duration: 1400, iterations: 3 }); i2.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '-317px 0' }], { duration: 1400, iterations: 3 });
      b.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .16 }, ...Array.from({ length: 8 }, (_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * (14 - i * 1.6)}px,0) rotate(${(i % 2 ? 1 : -1) * (1.6 - i * .18)}deg)`, offset: .2 + i * .045 })), { transform: 'none', offset: .62 }, { transform: 'none' }], 1500); }
    s.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], 700);
  }
  function bant(yazi) { clearTimeout(tz); T.hidden = false; T.textContent = yazi; ac(T); tz = setTimeout(() => { kapa(T); T.hidden = true; }, 4500); if (!sakin) T.animate([{ transform: 'translateY(-90px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); }
  // o: null ya da { ad, sn, yap, cevap, benim, yerel, oyum, verilen, toplam, ver }
  function oylama(o) {
    if (!o) { oyIm = ''; if (O.open) O.close(); return; } const im = JSON.stringify({ ...o, ver: 0 }); if (im === oyIm && O.open) return; oyIm = im;
    const ne = [o.sn ? `soru ekrandayken ${o.sn} saniye sayfadan çıktı` : '', o.yap ? 'cevabı yapıştırmaya çalıştı' : ''].filter(Boolean).join(' ve '), ver = o.oyum !== undefined, son = O.querySelector('.hsure b')?.style.width || '100%';
    O.innerHTML = `<h2 id="hoyb">${o.benim ? 'Hakkında oylama var' : 'Hile yaptı mı?'}</h2><div class="hsure" aria-hidden="true"><b style="width:${son}"></b></div><p><b>${esc(o.ad)}</b> ${ne}.${o.cevap ? ` Cevabı: <b>${esc(o.cevap)}</b>.` : ''}</p>${o.benim ? '<p>Çoğunluk “hile” derse 5 adım geri gidersin.</p>' : o.toplam || o.yerel ? `<div class="hdug"><button type="button" data-o="1" aria-pressed="${o.oyum === true}"${ver ? ' disabled' : ''}>Hile yaptı</button><button type="button" data-o="0" aria-pressed="${o.oyum === false}"${ver ? ' disabled' : ''}>Yapmadı</button></div>` : ''}<p class="hsay" role="status">${o.yerel ? 'Masadakiler birlikte karar versin, tek dokunuş yeter.' : `${o.verilen}/${o.toplam} oy verildi.`}</p>`;
    O.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => o.ver(b.dataset.o === '1'); }); if (!O.open) O.showModal();
  }

  // ---------- Takip ----------
  const rapor = (t0, t1) => { const sn = Math.round((t1 - t0) / 1000); if (sn >= 1) ek.cikti?.(sn); };
  const gitti = () => { if (git) return; git = Date.now(); if (DIVE.acik) DIVE.gitti(); };
  const geldi = () => { if (!git) return; const t = git; git = 0; if (DIVE.acik) return DIVE.geldi(); if (soru) rapor(Math.max(t, an), Date.now()); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) gitti(); else setTimeout(() => { if (!document.hidden && (mobil || document.hasFocus())) geldi(); }, 150); });
  addEventListener('pagehide', gitti); addEventListener('blur', () => gitti()); addEventListener('focus', () => geldi());
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, geldi, { capture: true, passive: true }); // odak olayı gelmeyen tarayıcılar için
  const yapisti = e => { // yazı kutuya hiç girmez
    if (!KUTU.includes(e.target?.id)) return; e.preventDefault(); if (Date.now() - sonYap < 700) return; sonYap = Date.now(); if (DIVE.acik) DIVE.iptal('yapistir'); else ek.yapisti?.(); };
  for (const e of ['paste', 'drop']) document.addEventListener(e, yapisti, true);
  document.addEventListener('beforeinput', e => { if (/^insertFrom(Paste|Drop|Yank)/.test(e.inputType)) yapisti(e); }, true);
  for (const e of ['copy', 'cut']) document.addEventListener(e, () => { if (DIVE.acik) DIVE.iptal('kopya'); }, true);
  return {
    kur(e) { ek = e; }, uyari, bant, oylama,
    soru(id) { if (id === soru) return; if (soru && git) rapor(Math.max(git, an), Date.now()); soru = id; an = Date.now(); }, // ekrandaki sorunun kimliği; soru yoksa null
    yeniBant(b) { const n = b?.n || 0, ilk = bantNo === null; if (n === bantNo) return false; bantNo = n; return n > 0 && !ilk; },
    sifirla() { bantNo = null; }, kapat() { kapa(B); }, sure(k) { const b = O.querySelector('.hsure b'); if (b && O.open) b.style.width = Math.min(100, k * 100) + '%'; },
  };
})();
