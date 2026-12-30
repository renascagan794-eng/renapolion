// Reno Dive günün sıralaması. Dereceler oyunu yapanın Google E-Tablosunda durur (kurulum kodu oyunu yapandadır).
// SIRALAMA_URL boşken sıralama tamamen kapalıdır: hiçbir şey gönderilmez, hiçbir şey görünmez.
const SIRALAMA_URL = 'https://script.google.com/macros/s/AKfycbxRd22y768NdKpObgMhfPh5UMjCnTfb6kojOc9_w4RsBJ2wZBuHV1NPh7jPqrewAmQ/exec';
const SIRALAMA = (() => {
  const oku = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), sure = () => { const c = new AbortController(); setTimeout(() => c.abort(), 12000); return c.signal; };
  let url = SIRALAMA_URL;
  const api = {
    get acik() { return !!url; }, get ad() { return oku('renapolion-ad') || ''; }, adKoy(a) { koy('renapolion-ad', String(a).slice(0, 60)); }, dene(u) { url = u; },
    bak(x, bicim) { // adı RC'30 listesinde arar, düzgün yazılmış halini döner
      const son = 'RC’30’dan bir öğrenci yaz.'; for (let kat = 0; kat < KARTLAR.length; kat++) { const i = KARTLAR[kat].findIndex(c => c.k === 7 && c.q.endsWith(son)); if (i >= 0) { const c = bul(kat, i, x); if (c) return sade(x).includes(' ') ? c.ad : bicim(x); break; } }
      for (let kat = 0; kat < KARTLAR.length; kat++) for (let i = 0; i < KARTLAR[kat].length; i++) { const c = KARTLAR[kat][i], b = c.k === 7 && /karambol|JV|L9-F/.test(c.q) && bul(kat, i, x); if (b) return b.ad; } return null; // yalnız özel sorularda geçenler
    },
    async gonder(S) { // biten kazı bir kez gönderilir, olmazsa ekran bir daha açılınca yeniden denenir
      if (!url || S.iptal || !api.ad || oku('renodive-gitti') === S.gun) return; try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ gun: S.gun, ad: api.ad, metre: S.metre }), signal: sure() }); if ((await r.json()).tamam) koy('renodive-gitti', S.gun); } catch {}
    },
    async yaz(e, gun) { // günün listesini verilen kutuya çizer
      if (!url || !e) return; if (!e.innerHTML) e.innerHTML = '<p class="not">Sıralama yükleniyor…</p>'; let l; try { l = (await (await fetch(url + '?gun=' + gun, { signal: sure() })).json()).liste; } catch {} if (!e.isConnected) return;
      if (!Array.isArray(l)) return e.innerHTML = '<p class="not">Sıralama şu an açılamadı.</p>'; const ben = api.ad; let sira = 0;
      e.innerHTML = `<h3>Bugün kazanlar</h3>${l.length ? `<ol class="dsira">${l.map((k, i) => { if (!i || l[i - 1].metre !== k.metre) sira = i + 1; return `<li class="${k.ad === ben ? 'ben' : ''}"><i>${sira}.</i><span>${esc(k.ad)}</span><b>${Number(k.metre).toLocaleString('tr-TR')} m</b></li>`; }).join('')}</ol>` : '<p class="not">Bugün henüz kimse kazmadı. İlk sen ol.</p>'}`;
    },
  };
  return api;
})();
