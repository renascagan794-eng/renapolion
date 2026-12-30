// Yedek yol: iki cihaz birbirine doğrudan bağlanamazsa (mobil veri, okul interneti) mesajlar herkese açık bir aktarma sunucusundan (MQTT) geçer.
// Mesajlar oda kodundan üretilen anahtarla şifrelenir (AES-GCM), sunucu içeriği okuyamaz. Birkaç sunucu aynı anda denenir, biri yeter.
const AKTARMA = (() => {
  const SUNUCU = ['wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://public.cloud.shiftr.io/'];
  // Okul gibi ağlar 8081, 8084, 8884 kapılarını kapatır; shiftr.io'nun herkese açık sunucusu normal web kapısından (443) çalışır ve herkes için ortak olan public/public ile açılır.
  const HERKESE = { 'wss://public.cloud.shiftr.io/': 'public' };
  const yaz = new TextEncoder(), oku = new TextDecoder(), hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(''), rasgele = n => crypto.getRandomValues(new Uint8Array(n));
  const metin = s => { const b = yaz.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  function paket(bas, govde) { const u = []; let n = govde.length; do { u.push(n % 128 | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n); const p = new Uint8Array(1 + u.length + govde.length); p[0] = bas; p.set(u, 1); p.set(govde, 1 + u.length); return p; }
  // Tek sunucuya bağlantı: konu dinler, koparsa kendisi yeniden bağlanır.
  function hatAc(adres, konu, hazir, gelen, koptu) {
    let w = null, son = 0, bitti = false, acik = false, tampon = new Uint8Array(0), bekle = 0;
    const dusur = () => { if (!w) return; const e = w; w = null; e.onopen = e.onmessage = e.onclose = e.onerror = null; try { e.close(); } catch {} if (acik) { acik = false; koptu(); } if (!bitti) { clearTimeout(bekle); bekle = setTimeout(baglan, 2500); } };
    function baglan() {
      clearTimeout(bekle); if (bitti || w) return; tampon = new Uint8Array(0); son = Date.now();
      try { w = new WebSocket(adres, 'mqtt'); } catch { return; }
      w.binaryType = 'arraybuffer'; w.onclose = w.onerror = dusur;
      w.onopen = () => { son = Date.now(); const h = HERKESE[adres]; w.send(paket(0x10, [...metin('MQTT'), 4, h ? 0xC2 : 2, 0, 40, ...metin('rnl' + hex(rasgele(8))), ...(h ? [...metin(h), ...metin(h)] : [])])); };
      w.onmessage = e => {
        son = Date.now(); const y = new Uint8Array(e.data), t = new Uint8Array(tampon.length + y.length); t.set(tampon); t.set(y, tampon.length); tampon = t;
        for (;;) {
          let i = 1, n = 0, k = 1, b; do { if (i >= tampon.length) return; b = tampon[i++]; n += (b & 127) * k; k *= 128; } while (b & 128);
          if (tampon.length < i + n) return; const tur = tampon[0] >> 4, g = tampon.slice(i, i + n); tampon = tampon.slice(i + n);
          if (tur === 2) { if (g[1]) return dusur(); w.send(paket(0x82, [0, 1, ...metin(konu), 0])); }
          else if (tur === 9) { if (g[2] === 128) return dusur(); acik = true; hazir(); }
          else if (tur === 3) gelen(g.slice(2 + (g[0] << 8 | g[1])));
          if (!w) return;
        }
      };
    }
    const nabiz = setInterval(() => { if (!w) return; if (Date.now() - son > 25000) return dusur(); if (acik) w.send(paket(0xC0, [])); }, 10000);
    baglan();
    return {
      yolla(k, v) { if (!acik || w.readyState !== 1) return; const b = metin(k), g = new Uint8Array(b.length + v.length); g.set(b); g.set(v, b.length); w.send(paket(0x30, g)); },
      uyan() { if (!w) return baglan(); if (!acik) return; const t = Date.now(); try { w.send(paket(0xC0, [])); } catch {} setTimeout(() => { if (son < t) dusur(); }, 3000); }, // telefon uykudan dönünce ölü bağlantıyı bekleme
      kapat() { bitti = true; clearInterval(nabiz); clearTimeout(bekle); dusur(); },
    };
  }
  const kasalar = {};
  const kasa = kod => kasalar[kod] ??= (async () => {
    const h = await crypto.subtle.importKey('raw', yaz.encode(kod), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: yaz.encode('renalion-oda-1'), iterations: 250000 }, h, 512));
    const a = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return {
      konu: 'rnl/' + hex(b.slice(32, 52)),
      async kilitle(m) { const iv = rasgele(12), s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, a, yaz.encode(JSON.stringify(m)))), t = new Uint8Array(12 + s.length); t.set(iv); t.set(s, 12); return t; },
      async ac(v) { try { return JSON.parse(oku.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.slice(0, 12) }, a, v.slice(12)))); } catch { return null; } },
    };
  })();
  const sirali = () => { let s = Promise.resolve(); return f => { s = s.then(f).catch(() => {}); }; }; // şifreleme beklerken mesajların sırası bozulmasın
  function kur(kod, adla, hazir, gelen, koptu) {
    let bitti = false; const hatlar = []; if (!globalThis.crypto?.subtle || typeof WebSocket === 'undefined') return { hatlar, kapat() {}, uyan() {} };
    kasa(kod).then(k => { if (bitti) return; for (const s of SUNUCU) {
      const cik = sirali(), gir = sirali(), o = { yolla: (hedef, m) => cik(async () => h.yolla(k.konu + hedef, await k.kilitle(m))) };
      const h = hatAc(s, k.konu + adla, () => hazir(o), v => gir(async () => { const m = await k.ac(v); if (m && !bitti) gelen(o, m); }), () => koptu(o)); o.h = h; hatlar.push(o);
    } }).catch(() => {});
    return { hatlar, kapat(kalan) { if (!kalan) bitti = true; for (const o of hatlar) if (o !== kalan) o.h.kapat(); }, uyan() { hatlar.forEach(o => o.h.uyan()); } };
  }
  return {
    // Odayı kuran: her yeni oyuncu için yeni(hat) çağrılır. hat, PeerJS bağlantısı gibi davranır.
    oda(kod, hazir, yeni) {
      const bag = new Map(), ad = (o, c) => a.hatlar.indexOf(o) + c;
      const a = kur(kod, '/o', hazir, (o, z) => {
        if (typeof z.c !== 'string' || !/^[0-9a-f]{16}$/.test(z.c)) return; const k = ad(o, z.c); let b = bag.get(k);
        if (z.m?.t === 'git') { if (b) { b.close(); b.bitti?.(); } return; }
        if (!b) { const yolla = m => o.yolla('/' + z.c, m); if (z.m?.t !== 'katil') return yolla({ t: 'yeniden' }); b = { open: true, aktarma: true, send: yolla, close() { b.open = false; bag.delete(k); } }; bag.set(k, b); yeni(b); }
        b.veri?.(z.m);
      }, () => {});
      return { kod, kapat: () => a.kapat(), uyan: a.uyan };
    },
    // Katılan: sunucu hazır olunca hazir(hat), odadan mesaj gelince veri(hat, mesaj)
    gir(kod, hazir, veri) {
      const c = hex(rasgele(8)), h = new Map(), hat = o => { if (!h.has(o)) h.set(o, { o, aktarma: true, open: false, send: m => o.yolla('/o', { c, m }), close() { this.open = false; } }); return h.get(o); };
      const a = kur(kod, '/' + c, o => { const x = hat(o); x.open = true; hazir(x); }, (o, m) => veri(hat(o), m), o => { hat(o).open = false; });
      return { kod, sec: x => a.kapat(x.o), uyan: a.uyan, kapat() { for (const x of h.values()) if (x.open) x.send({ t: 'git' }); setTimeout(() => a.kapat(), 400); } };
    },
  };
})();
