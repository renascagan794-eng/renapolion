// Oyunun kuralları. Ekranı ve ağı bilmez: odayı kuran kişinin tarayıcısında (ya da tek ekranda) çalışır.
const TUR = 24, YANLIS = -2; // yanlış cevabın cezası
const ADIM = [1, 2, 3, 4, 5, 6, 7]; // cevabın nadirlik kademesine göre kaç adım ilerlenir: herkesin bildiği 1, Renapolion 6, Godalion 7
const PUAN = [1, 2, 4, 7, 12, 20, 30]; // düelloda her doğru cevabın puanı; tek nadir cevap birkaç bilineni geçsin diye hızla artar
const HAK = 3; // bir kartta kaç kez cevap denenebilir
const SURE = { at: 40, kart: 20, tokatgir: 5, tokatvur: 4.8, tokatson: 6.5, patlama: 7.4, patla: 35, sonuc: 6, kare: 3.5, duelsec: 30, duelhazir: 4, duel: 30, duelson: 12, oylama: 10, oyson: 4.6 }; // saniye

const HILE_CEZA = -5; // çoğunluk hile derse
const TOKAT_YAZ = 12000; // tek ekranda "Biliyorum"a basanın yazma süresi (ms)
// 0-23 arası kareler (7'ye 7 tahta). Tuzak oyuncuyu hep Güvenli Bölge'ye kaydırır, çünkü kayılan kare çalışmaz.
// Tokat düellosu: 8 can, birinin canı bitene kadar sürer. bos: harfleri eksik cevap, normal: açık soru; sırayla döner. Soruyu ilk bilen tokadı atar.
// HASAR: cevabın kademesine göre tokadın götürdüğü can. TOKAT_KURU: üst üste bu kadar soruyu kimse bilemezse canı çok olan kazanır, oyun takılmaz.
const CAN = 8, HASAR = [1, 2, 3, 4, 4, 5, 5], TOKAT = ['bos', 'normal', 'normal'], TOKAT_SURE = { bos: 30, normal: 20 }, TOKAT_KURU = 5;
const ROTA = ['baslangic', 'guvenli', 'duello', 'guvenli', 'patlama', 'tuzak', 'guvenli', 'duello', 'guvenli', 'tokat', 'kader', 'patlama', 'guvenli', 'duello', 'guvenli', 'delik', 'guvenli', 'tokat', 'tuzak', 'guvenli', 'patlama', 'kader', 'guvenli', 'duello'];

// ---------- Cevap kontrolü ----------
const sade = s => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/œ/g, 'oe').replace(/^c\+\+$/, 'cpp').replace(/^([cfq])#$/, '$1sharp').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/w/g, 'v').replace(/[^a-z0-9]/g, '');
const thesiz = s => String(s).replace(/^\s*the\s+/i, '');
// Yabancı adların okunduğu gibi yazılışını da tanımak için: sh/s, ch/c, ph/f, x/ks, q/k ve çift harfler aynı sayılır.
const gevsek = k => k.replace(/sh/g, 's').replace(/ch/g, 'c').replace(/ph/g, 'f').replace(/x/g, 'ks').replace(/q/g, 'k').replace(/ck/g, 'k').replace(/y/g, 'i').replace(/(\D)\1+/g, '$1');
// Hayvan adı isteyen sorular daha sıkıdır: uzun bir adın tek parçası ("Laos", "Deniz") ve benzeyen kısa kelimeler sayılmaz. "Laos kaya faresi" için "Laos faresi" ya da "kaya faresi" yeter.
const canliMi = kart => kart.canli ??= kart.k === 1 && /hayvan|kuş|balı[kğ]|balina|böce[kğ]|memeli|sürüngen|kedigil|yılan|maymun|ayı |kemirgen|canlısı/i.test(kart.q) && !/ırk|bir ağaç|çiçek|bitki|ot yaz|mantar|bölüm| ürün|sesi|mesle|yer yaz|alınan|yavrusunun|karakter|insanlarda/i.test(kart.q);
const SIFAT = /^(kucuk|buyuk|dev|cuce|yavru|beyaz|ak|siyah|kara|kirmizi|kizil|mavi|yesil|sari|gri|boz|pembe|mor|turuncu|kahverengi|altin|gumus|deniz|orman|col|dag|su|kuzey|guney|dogu|bati|benekli|cizgili|bayagi|yabani|yaban|evcil)$/;
// Kısa ve çok nadir Latince cins adları (Luna, Lara, Nok) rastgele yazılınca tutmasın diye sayılmaz; kısa ama gerçekten bilinenler burada.
// Yer adı ya da sıfat tek başına hayvan sayılmaz: Afrika, Bengal, Orman.
let yerler = null; const yerMi = k => SIFAT.test(k) || /^(bengal|malta|ege|sibirya|laos|himalaya|norvec|iskoc|sahra|afrika|asya|avrupa|amerika|avustralya|antarktika)$/.test(k) || (yerler ||= new Set(KARTLAR.flatMap((l, a) => l.flatMap((c, b) => c.k === 4 && !c.paket ? [...cevaplar(a, b).keys()] : [])))).has(k);
const KISA_CANLI = new Set('akya anoa boa bongo bonito channa conga conger galah galgo garra jabiru jerboa junko kivi koel kolugo krikri kudu kulan kuzgun lamini langur loon lori lory lutung lycaon marabu mako mola motmot osprey palila petrat pitta remora robin sagui skink skua sumru tanuki tarpon tayra tetrax trogon trex turnix uakari vanga varan vervet vireo valabi vultur zebu iskete moa moho emu gnu kakapo okapi kuoka anhima coati koati kea'.split(' '));
const sozluk = {};
function cevaplar(kat, i) {
  const anahtar = kat + '.' + i; if (sozluk[anahtar]) return sozluk[anahtar];
  const m = new Map(), kart = KARTLAR[kat][i], soyad = [];
  kart.a.forEach((liste, t) => liste.split(', ').forEach(c => {
    const yazilis = c.split('/'), bilgi = { t: t + 1, ad: yazilis[0] };
    yazilis.forEach(y => [y, thesiz(y)].forEach(z => { const k = sade(z); if (k && !m.has(k)) m.set(k, bilgi); }));
    if (kart.p) for (const y of yazilis) { const ks = y.split(' '); for (const son of [ks.pop(), ks.length > 1 && y.split(' ').slice(-2).join(' ')]) if (son && sade(son).length > 2) soyad.push([sade(son), bilgi]); } // "Messi", "Van Dijk"
  }));
  soyad.forEach(([k, b]) => { if (!m.has(k)) m.set(k, b); });
  m.gevsek = new Map(); for (const [k, b] of m) { const g = gevsek(k); if (g.length > (kart.p ? 2 : 3) && !m.gevsek.has(g)) m.gevsek.set(g, b); }
  // Kısa yazım da yeter: "Süleymaniye", "Zoro", "LeBron", "Harry Potter". Ülke sorularında kapalı. En çok 2 adım getirir.
  m.parca = new Map();
  const sarki = /şarkısı yaz/.test(kart.q);
  if ((kart.paket && kart.k !== 0 || sarki) && !/bir ülke yaz/.test(kart.q)) {
    const say = new Map(), soru = sade(kart.q), kar = /karakter/.test(kart.q), ekle = (w, b, bol) => { const o = say.get(w); if (!o) say.set(w, { n: 1, b, bol }); else { o.n++; o.bol ||= bol; } };
    kart.a.forEach((liste, t) => liste.split(', ').forEach(c => {
      const yaz = c.split('/'), b = { t: canliMi(kart) ? t + 1 : Math.min(t + 1, 2), ad: yaz[0] }, bu = new Map();
      if (kart.p) { const w = sade(yaz[0].split(' ')[0]); if (t < 4 && w.length >= 3 && yaz[0].includes(' ')) bu.set(w, t < 2); }
      else if (sarki) for (const ad of yaz) { const ks = ad.split(/\s+/); for (let i = 2; i < ks.length; i++) { const on = sade(ks.slice(0, i).join('')); if (on.length >= 7) bu.set(on, true); } } // uzun şarkı adının başı yeter
      else if (canliMi(kart)) for (const ad of yaz) { const ks = ad.split(/\s+/).filter(Boolean), n = ks.length; if (n > 2) { const bas = sade(ks[0]), uc = sade(ks[0] + ks[n - 1]), arka = sade(ks.slice(1).join('')); if (!SIFAT.test(bas)) bu.set(uc, false); bu.set(arka, false); } }
      else if (kart.k === 1 && /ırk/.test(kart.q)) for (const ad of yaz) { const ks = ad.split(/\s+/), x = sade(ks[0]); if (ks.length === 2 && x.length > 3 && !SIFAT.test(x) && /^(kedisi|köpeği|kurdu|çobanı|keçisi|koyunu|atı|sığırı|terrier)$/.test(kucult(ks[1]))) bu.set(x, false); }
      else for (const ad of yaz) { const ks = ad.split(/[\s:–-]+/).filter(Boolean); if (ks.length > 1) ks.forEach((w, i) => { const x = sade(w); if (x.length >= (kar ? 3 : 5) && !bu.has(x) && !(kart.k === 1 && SIFAT.test(x))) bu.set(x, kart.k === 2 && !i && x.length >= 6 && !/^(kucuk|buyuk|benim|birinci|ikinci|american|amerikan)$/.test(x)); if (i && i < ks.length - 1) { const on = sade(ks.slice(0, i + 1).join('')); if (on.length >= 6) bu.set(on, true); } }); }
      bu.forEach((bol, w) => ekle(w, b, bol));
    }));
    // Tek kelime ikiden fazla cevapta geçiyorsa (nehir, büyük) sayılmaz; baştan birkaç kelime (Harry Potter) ve bilinen kişinin adı sayılır.
    for (const [w, o] of say) if ((o.bol || o.n <= (kart.p ? 1 : 2)) && !soru.includes(w)) m.parca.set(w, o.b);
  }
  return sozluk[anahtar] = m;
}
function uzaklik(a, b) { // Levenshtein
  let once = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const s = [i]; for (let j = 1; j <= b.length; j++) s[j] = Math.min(once[j] + 1, s[j - 1] + 1, once[j - 1] + (a[i - 1] !== b[j - 1])); once = s; }
  return once[b.length];
}
// ---------- Nadir cevaplar (nadir.js) ----------
// Kartın kendi listesinde olmayan ama doğru olan cevaplar. NADIR: blok adı -> satırlar "/anahtar/anahtar/|Görünen ad|kademe|.sınıf.sınıf."; ~ ile başlayan anahtar soyadıdır, sadece dar sorularda (bir takım, bir film) geçer.
// NADIR_KART: soru -> [blok, sınıf ('' hepsi, ! ile başlarsa o sınıfta olmayanlar), harf, 'k' kelime başı da olur, en düşük kademe, dar mı]
const ilkHarf = s => { const c = String(s).trim().replace(/^[^\p{L}\d]+/u, '').charAt(0).toLocaleUpperCase('tr'); return 'ÇĞİÖŞÜ'.includes(c) ? c : c.normalize('NFD').charAt(0); };
const ayniHarf = (a, h) => a === h || 'Iİ'.includes(h) && 'Iİ'.includes(a) && !!a;
function nadirUygun(satir, x, metin, [, sinif, harf, kelime, , , desen]) {
  if (desen && !new RegExp(desen, 'u').test(metin.trim().toLocaleLowerCase('tr'))) return null;
  const [, ad, t, siniflar] = satir.split('|');
  if (sinif) for (const s of sinif.split('+')) if (s[0] === '!' ? siniflar.includes(`.${s.slice(1)}.`) : !s.split(',').some(y => siniflar.includes(`.${y}.`))) return null;
  if (harf) { // yazılan ad görünen adın kendisiyse onun harfine, başka bir yazılışıysa yazılanın harfine bakılır
    const y = [sade(ad), sade(thesiz(ad))].includes(x) ? ad : metin, k = kelime ? y.split(/[\s-]+/) : [y, thesiz(y)];
    if (![...harf].some(h => k.some(w => ayniHarf(ilkHarf(w), h)))) return null;
  }
  return { ad, t: +t };
}
const satirAl = (B, i) => B.slice(B.lastIndexOf('\n', i) + 1, B.indexOf('\n', i));
// Anahtarın başındaki işaret dilidir: işaretsiz Türkçe, "=" yalnız İngilizce, ":" ikisinde de aynı. Dili sorulmayan kartlarda (marka, film, kişi) hepsi geçer.
const DILLER = { tr: ['', ':'], '': ['', ':', '='] }, dilOnek = kart => DILLER[kart.dil || ''], isaretsiz = y => /^[=:]/.test(y) ? y.slice(1) : y;
function nadirBul(kat, i, metin, yaklasik = false) {
  if (typeof NADIR === 'undefined') return null; // dosya daha inmediyse
  const kart = KARTLAR[kat][i], L = NADIR_KART[kart.q]; if (!L) return null;
  let iyi = null; const m = cevaplar(kat, i), siki = canliMi(kart), par = siki ? metin.trim().split(/\s+/).map(sade) : [];
  const dene = (satir, x, l) => {
    const b = nadirUygun(satir, x, metin, l); if (!b) return;
    if (siki && x.length < 7 && Math.abs(b.t) > 4 && !m.has(sade(b.ad)) && !KISA_CANLI.has(x) && !satir.includes('.cj.')) return;
    for (const y of [sade(b.ad), ...satir.slice(1, satir.indexOf('/|')).split('/').map(isaretsiz)]) if (m.has(y)) { iyi = m.get(y); return true; } // kartta başka yazılışıyla varsa onun kademesi geçer
    b.t = b.t < 0 ? -b.t : Math.max(b.t, l[4]); if (!iyi || b.t < iyi.t) iyi = b; // eksi kademe: elle verilmiş, kesin
  };
  const sekil = [...new Set([metin, thesiz(metin), metin.replace(/(^|\s)(and|ve|und|&)(?=\s)/gi, ' '), metin.replace(/\s*[(\[].*$/, '')].map(sade))].filter(Boolean);
  const onek = dilOnek(kart);
  for (const l of L) {
    const B = NADIR[l[0]]; if (!B) continue;
    if (!yaklasik) for (const x of sekil) for (const a of onek.flatMap(o => l[5] ? ['/' + o + x + '/', '/~' + o + x + '/'] : ['/' + o + x + '/'])) for (let j = B.indexOf(a); j >= 0; j = B.indexOf(a, j + 1)) if (dene(satirAl(B, j), x, l)) return iyi;
    if (yaklasik && par.length === 2 && par[0].length > 3 && par[1].length > 3 && !SIFAT.test(par[0])) // "Laos faresi": uzun adın başı ve sonu
      for (const o of onek) for (let j = B.indexOf('/' + o + par[0]); j >= 0; j = B.indexOf('/' + o + par[0], j + 1)) { const y = B.slice(j + 1 + o.length, B.indexOf('/', j + 1)); if (y.length > par[0].length + par[1].length + 2 && y.endsWith(par[1]) && dene(satirAl(B, j), y, l)) return iyi; }
    if (yaklasik) { // tek harf hatası: anahtarın ilk ya da son yarısı doğru yazılmıştır
      const x = sekil[0] || '', h = x.length >> 1, rakam = z => z.replace(/\D/g, ''); if (x.length < 7) continue;
      for (const [a, son] of [...onek.map(o => ['/' + o + x.slice(0, h), false]), [x.slice(h) + '/', true], [x.slice(h + 1) + '/', true]]) for (let j = B.indexOf(a), n = 0; j >= 0 && n < 3000; j = B.indexOf(a, j + 1), n++) {
        const b = son ? B.lastIndexOf('/', j) + 1 : j + 1, ham = B.slice(b, B.indexOf('/', son ? j : j + 1)), y = isaretsiz(ham);
        if (onek.includes(ham === y ? '' : ham[0]) && y[0] !== '~' && Math.abs(y.length - x.length) < 2 && rakam(y) === rakam(x) && uzaklik(x, y) < 2 && dene(satirAl(B, b), y, l)) return iyi;
      }
    }
  }
  return iyi;
}
// Robert Koleji: adlar dosyada yazmaz, kartlarda sadece öğrenci numaraları var. RC_GIZLI: ad + soyadın özeti -> [numara, kademe].
const ozet = s => { let a = 0xdeadbeef ^ 30, b = 0x41c6ce57 ^ 30; for (let t = 0; t < 400; t++) for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i) + t; a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); a ^= b >>> 15; b ^= a >>> 13; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const adBicim = s => String(s).trim().split(/\s+/).map(w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr')).join(' ');
// RC_GODA: Godalion olan öğrenci. Uyduğu her soruda 7 kare ilerletir.
const godaNo = () => typeof RC_GODA === 'undefined' ? -1 : RC_GODA;
const rcT = (no, t) => no === godaNo() ? 7 : t;
function rcBul(kart, metin) {
  if (typeof RC_GIZLI === 'undefined') return null; const k = sade(metin), H = 'abcdefghijklmnoprstuvyz'; let g = RC_GIZLI[ozet(k)];
  if (!g && k.length > 7) dis: for (let i = 0; i <= k.length; i++) { // tek harf hatası affedilir
    const a = k.slice(0, i), b = k.slice(i + 1); if (i < k.length && (g = RC_GIZLI[ozet(a + b)])) break;
    if (i < k.length - 1 && (g = RC_GIZLI[ozet(a + k[i + 1] + k[i] + k.slice(i + 2))])) break;
    for (const h of H) { if (g = RC_GIZLI[ozet(a + h + k.slice(i))] || i < k.length && RC_GIZLI[ozet(a + h + b)]) break dis; }
  }
  const kademe = n => kart.a.findIndex(l => l.split(', ').includes(String(n))) + 1, cevabi = n => kademe(n) > 0; // kademe karttaki sıradan gelir, çünkü bazı soruların kendi listesi var
  if (/soyad/.test(kart.q)) { // soru soyadını soruyorsa sadece ön ad yetmez
    const s = g && sade(RC_LISTE()[g[0]]?.s || ''); return s && cevabi(g[0]) && k.length > s.length + 1 && (k.endsWith(s) || s.length > 3 && [-1, 0, 1].some(f => uzaklik(k.slice(-s.length - f), s) < 2)) ? { t: rcT(g[0], kademe(g[0])), ad: adBicim(metin), no: g[0] } : null;
  }
  return g && cevabi(g[0]) ? { t: rcT(g[0], kademe(g[0])), ad: adBicim(metin), no: g[0] } : rcTek(kart, metin, k, H, kademe);
}
// Sadece ön ad yazılınca ("Ali") o adı taşıyanların en bilineni sayılır. RC_TEK: ön adın özeti -> [numara, kademe, numara, kademe…], bilinenden nadire.
// "Adı Ali olan" sorularında ad zaten soruda olduğu için soyadı da gerekir.
function rcTek(kart, metin, k, H, kademe) {
  if (typeof RC_TEK === 'undefined' || /\s/.test(String(metin).trim()) || / adı \S+ olan /.test(kart.q)) return null; let l = RC_TEK[ozet(k)];
  if (!l && k.length > 5) dis: for (let i = 0; i <= k.length; i++) { const a = k.slice(0, i), b = k.slice(i + 1); if (i < k.length && (l = RC_TEK[ozet(a + b)])) break; for (const h of H) if (l = RC_TEK[ozet(a + h + k.slice(i))] || i < k.length && RC_TEK[ozet(a + h + b)]) break dis; }
  let iyi = null; for (let i = 0; l && i < l.length; i += 2) if (kademe(l[i])) { const t = rcT(l[i], kademe(l[i])); if (!iyi || t < iyi.t) iyi = { t, ad: adBicim(metin), no: l[i] }; }
  return iyi;
}
let hepsi = null; // elle yazılan kartların bütün cevapları (büyük paketteki on binlerce ad katılırsa sıradan yazım hataları da "başka cevap" sanılır)
const baskaCevap = k => (hepsi ||= new Set(KARTLAR.flatMap((l, a) => l.flatMap((c, b) => c.paket ? [] : [...cevaplar(a, b).keys()])))).has(k);
// Godalion: her türde tek bir kelime 7 kare ilerletir. Kelimeler burada açık yazmaz, sadece özetleri durur. RC’30’da gizli kelime yok, Godalion bir öğrenci (RC_GODA).
const GODALION = {"0":"19zb2in8x0rar","2":"1m5wgga9iry2q","3":"zajwp4729osb","4":"1el3n27a8360z","5":"k3iuynaxbtyr","1":"1xyqodd1ntu0qt","6":"6dlfqv14xd9oc"};
const godaMi = (ad, g) => ozet(sade(ad)) === g || / /.test(ad) && ozet(sade(ad.split(' ').pop())) === g; // “Carlos …” diye tam adı yazılsa da olur
function bul(kat, i, metin) {
  const kart = KARTLAR[kat][i], g = GODALION[kart.k];
  const b = bulHam(kat, i, metin); return b && !rcMi(kart) && godaMi(b.ad, g) ? { t: 7, ad: b.ad } : b;
}
// Cevabı Türkçe olması gereken soruda (dil: 'tr') İngilizce kelime mi yazılmış? "Hunter", "apple".
function dilDisi(kart, metin) {
  if (typeof ING_SOZ === 'undefined' || kart.dil !== 'tr' || /[çğşöüı]/.test(metin.toLocaleLowerCase('tr').replace(/ı/g, /I/.test(metin) ? 'i' : 'ı'))) return false;
  const k = sade(metin), W = metin.trim().split(/[\s-]+/).map(sade).filter(Boolean);
  return [k, k.replace(/s$/, ''), k.replace(/es$/, ''), k.replace(/ies$/, 'y')].some(x => ING_SOZ.has(x)) || W.length > 1 && W.every(w => ING_SOZ.has(w));
}
// İngilizce cevabın çoğulu ve başındaki a/an/the da olur: "dogs", "a dog".
const TEKIL = { mice: 'mouse', geese: 'goose', feet: 'foot', teeth: 'tooth', men: 'man', women: 'woman' };
const ingSekil = metin => { const y = metin.trim().replace(/^(?:an?|the|some)\s+/i, ''); return [...new Set([metin, y, y.replace(/\w+$/, w => TEKIL[w.toLowerCase()] || w.replace(/men$/, 'man')), y.replace(/ves$/i, 'f'), y.replace(/ves$/i, 'fe'), y.replace(/ies$/i, 'y'), y.replace(/es$/i, ''), y.replace(/s$/i, ''), y + 's'])]; };
// Bulunursa { t: kademe 1-6, ad }, yoksa null. Küçük yazım hatalarını affeder.
function bulHam(kat, i, metin) {
  const kart = KARTLAR[kat][i], b = kart.iki && typeof ING_TR !== 'undefined' && !cevaplar(kat, i).has(sade(metin)) && cevir(kat, i, metin) || bulTek(kat, i, metin);
  return b && kart.dil && sade(b.ad) !== sade(metin) && dilDisi(kart, metin) ? null : b; // "Belgium" yazınca Belçika sayılmasın
}
function cevir(kat, i, metin) {
  const S = ingSekil(metin).map(sade); for (const y of S) for (const t of ING_TR.get(y) || []) { const b = bulTek(kat, i, t); if (b) return b; }
  const kart = KARTLAR[kat][i], E = ING_EK[kart.q]; if (!E) return null;
  kart.ek ||= new Map(E.flatMap((l, t) => l.split('|').filter(Boolean).flatMap(c => c.split('/').map(y => [sade(y), { t: t + 1, ad: c.split('/')[0] }]))));
  for (const y of S) if (kart.ek.has(y)) return kart.ek.get(y); return null;
}
function bulTek(kat, i, metin) {
  const k = sade(metin); if (!k) return null; if (rcMi(KARTLAR[kat][i])) return rcBul(KARTLAR[kat][i], metin);
  const m = cevaplar(kat, i); if (canliMi(KARTLAR[kat][i]) && yerMi(k) && !(m.has(k) && sade(m.get(k).ad) === k && k !== 'bengal')) return null;
  for (const x of [k, sade(thesiz(metin))]) if (m.has(x)) return m.get(x);
  const tam = nadirBul(kat, i, metin); if (tam) return tam;
  if (dilDisi(KARTLAR[kat][i], metin)) return null;
  if (m.parca.has(k)) return m.parca.get(k);
  if (baskaCevap(k)) return null; // yazım hatası değil, başka bir şey: İzlanda, İrlanda sayılmasın
  if (m.gevsek.has(gevsek(k))) return m.gevsek.get(gevsek(k));
  const siki = canliMi(KARTLAR[kat][i]); let iyi = null, en = k.length >= 11 ? 2 : k.length >= (siki ? 5 : 4) ? 1 : 0; const rakam = x => x.replace(/\D/g, '');
  if (en) for (const [y, b] of m) { if (y.length < 5 || Math.abs(y.length - k.length) > en || rakam(y) !== rakam(k) || siki && k.length < 6 && y.length === k.length) continue; const u = uzaklik(k, y); if (u <= en) { iyi = b; en = u - 1; if (en < 0) break; } }
  return iyi || nadirBul(kat, i, metin, true);
}
const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dalAdi = kart => DALLAR[kart.k];
const kucult = s => String(s).toLocaleLowerCase('tr');
const kelimeler = s => kucult(s).split(/[^\p{L}\p{N}&]+/u).filter(Boolean);
const RC_LISTE = () => RC_LISTE.l ||= typeof RC_ADLAR === 'undefined' ? [] : new TextDecoder().decode(Uint8Array.from(atob(RC_ADLAR), c => c.charCodeAt(0) ^ 30)).split('\n').map(l => { const [o, s, t] = l.split('|'); return { ad: (o + ' ' + s).trim(), a: kelimeler(o), s: kucult(s).replace(/\s/g, ''), t: +t }; });

// ---------- Patlama ----------
// Binanın parçalarından tam bir soru ve harflerinin çoğu eksik bir cevap oluşur. Cevabın tamamı sadece odayı kuranda durur (motor.gizli), öbürlerine kalıbı gider.
const patSoru = q => q.replace(/ yaz\.$/, ''), PAT_UYGUN = c => rcMi(c) || / yaz\.$/.test(c.q) && !/[ıiuü]n[ıiuü] yaz\.$|sesi yaz|^Şu |harf|kelimeden|Adında|\?/.test(c.q);
const patCevap = c => { const f = patAdlar(c, 1); return f.length >= 6 ? f : patAdlar(c, 2); }; // en bilinen cevaplar
const patAdlar = (c, n) => (rcMi(c) ? c.a.slice(0, 4).flatMap(l => l.split(', ').filter(Boolean)).map(n => RC_LISTE()[+n]?.ad || '') : c.a.slice(0, n).flatMap(l => l.split(', ')).map(y => y.split('/')[0])).filter(y => /^[A-Za-zÇĞİÖŞÜçğıöşüâî ]+$/.test(y) && y.replace(/ /g, '').length >= 5 && y.length <= 20 && y.split(' ').length <= 3 && !/basket|voleybol/i.test(y));
const patKalip = c => { const y = [...c.toLocaleUpperCase('tr')], i = karistir(y.map((_, i) => i).filter(i => y[i] !== ' ')), acik = new Set(i.slice(0, Math.max(2, Math.floor(i.length * .38)))); return y.map((h, i) => h === ' ' || acik.has(i) ? h : '_').join(''); };
const patUyar = (kalip, x) => { const a = [...kalip].filter(h => h !== ' '), b = [...x.toLocaleUpperCase('tr')].filter(h => /\p{L}/u.test(h)); return a.length === b.length && a.every((h, i) => h === '_' || sade(h) === sade(b[i])); };
const zarAt = () => 1 + Math.floor(Math.random() * 6);

// ---------- Oyun ----------
// S herkesin gördüğü durumdur. evre: at, cek, kart, sonuc, yuru, kare, duelsec, duelhazir, duel, duelson, tokatgir, tokat, tokatvur, tokatson, oylama, oyson, bitti. d: o evrenin bilgisi. oyuncular[i].at: odadan atıldı; sıralar kaymasın diye listede kalır ama hiçbir işe karışmaz.
// adlar: bu oyunda söylenen cevaplar (bütün yazılışlarıyla). dur: odayı kuran oyunu durdurdu.
// tur: seçilen tür (GENEL ise hepsi). g: aynı odada kazanılan oyun sayısı. ist: maç sonu ödülleri için. deste: tekrar oynarken kalan kartlardan devam edilir.
// GORULEN: bu cihazda sorulmuş sorular. O türün bütün soruları bitene kadar, yeni oyunlarda bile aynı soru gelmez.
const GORULEN = new Set((() => { try { return JSON.parse(localStorage.getItem('gorulen')) || []; } catch { return []; } })());
const gorulduYaz = () => { try { localStorage.setItem('gorulen', JSON.stringify([...GORULEN])); } catch {} };
// Robert Koleji soruları Genel'de daha sık gelir: kartların RC_SANS kadarı onlardandır.
const RC_SANS = .19; function rcMi(c) { return c.k === RC; }
const rcTazele = deste => { // yeni oyuna az Robert Koleji sorusuyla girilmesin
  if (deste.reduce((n, l, z) => n + l.filter(i => rcMi(KARTLAR[z][i])).length, 0) >= 14) return deste;
  KARTLAR.flat().filter(rcMi).forEach(c => GORULEN.delete(c.q)); gorulduYaz();
  return deste.map((l, z) => karistir([...new Set([...l, ...KARTLAR[z].map((_, i) => i).filter(i => rcMi(KARTLAR[z][i]))])]));
};
// Genel'de içinde İngilizce ad geçen sorular gelmez (Drake şarkısı, Prison Break karakteri, oyun şirketleri); kendi türlerinde gelirler.
// siki: harfleri eksik cevaplarda yabancı film, şarkıcı ve oyuncu soruları da elenir, ekrana İngilizce kelime düşmez.
const YABANCI = /ABD$|İngiltere|K-pop|(Lil Baby|Travis Scott|Shakira|Ariana Grande|Adele|Katy Perry|Beyoncé|Rihanna|Ed Sheeran|Justin Bieber|LP|Britney Spears|Miley Cyrus|Dua Lipa|BTS|Eminem|The Weeknd|Billie Eilish|Lady Gaga|Central Cee|Blackpink|Bruno Mars|Nicki Minaj|Drake|Michael Jackson|Coldplay|Inna|Kanye West|One Direction|50 Cent|The Beatles|Metallica|Baby Gang|Snoop Dogg|Sia|Akon|Kendrick Lamar|Dave|Dr\. Dre|Lil Wayne|Chris Brown) şarkısı/i;
const YABANCI_YAPIM = /Netflix|Oscar|Hollywood|Marvel|James Bond|Star Wars|Game of Thrones|Stranger Things|Breaking Bad|anime|oynadığı bir film|yönettiği bir film|^Şu (oyuncunun|yönetmenin|stüdyonun|filmde|dizide|yapımdan)|^Şurada|ABD$/i, YABANCI_OYUN = /yabancı|^Şu (şirketin bir oyununu|oyundan bir karakter|türde bir video)|^Şurada oynanabilen/i;
const genelMi = (c, siki = false) => siki && c.k !== 3 && /yabancı/i.test(c.q) ? false : c.k === 0 ? !YABANCI.test(c.q) : c.k === 2 ? !YABANCI_YAPIM.test(c.q) || /Türk|yerli/i.test(c.q) : c.k === 6 ? !YABANCI_OYUN.test(c.q) : true;
const yari = (n, b) => b.dus ? Math.max(1, Math.floor(n / 2)) : n; // tekrar edilen cevap
const desteKur = tur => {
  const uygun = c => tur === GENEL ? genelMi(c) : c.k === tur, tum = KARTLAR.flat().filter(uygun);
  if (tum.filter(c => !GORULEN.has(c.q)).length < 30) { tum.forEach(c => GORULEN.delete(c.q)); gorulduYaz(); }
  return KARTLAR.map(k => karistir(k.map((_, i) => i).filter(i => uygun(k[i]) && !GORULEN.has(k[i].q))));
};
const yeniOyun = (oyuncular, tur = GENEL, deste = null) => {
  const duzen = karistir(oyuncular.map((_, i) => i));
  return { oyuncular: oyuncular.map(o => ({ ad: o.ad, hayvan: o.hayvan, on: o.on !== false, pos: 0, atla: 0, g: o.g || 0, ist: { nadir: null, ren: 0, duel: 0 } })), tur, hazir: [], duzen, sira: duzen[0], evre: 'at', d: {}, msg: `Sıra kurayla belirlendi. ${oyuncular[duzen[0]].ad} başlıyor.`, deste: tur === GENEL ? rcTazele(deste || desteKur(tur)) : deste || desteKur(tur), kazanan: null };
};

const SON_ZAR = 7.8; // turu bitirebilecek kader zarı ağır çekimde kaç saniye döner
class Motor {
  // yerel: herkes aynı ekranda. degisti: durum her değiştiğinde çağrılır.
  constructor(S, { yerel, degisti, tekrar = () => {}, kalan = null, gizli = {} }) {
    this.S = S; this.tekrar = tekrar; this.yerel = yerel; this.degisti = degisti; this.gizli = gizli; this.durAn = Date.now(); this.bitis = kalan === null ? null : Date.now() + kalan; }
  bul(kat, i, x) { return bul(kat, i, x); }
  kalan() { return this.bitis === null ? null : Math.max(0, this.bitis - (this.S.dur ? this.durAn : Date.now())); }
  kur(ms) { this.bitis = ms === null ? null : Date.now() + ms; this.durAn = Date.now(); }
  ad(i) { return this.S.oyuncular[i].ad; }
  git(evre, sn, d = {}) { if (['at', 'cek', 'patlama', 'duelsec'].includes(evre)) delete this.S.sup; this.S.evre = evre; this.S.d = d; this.kur(sn ? sn * 1000 : null); this.hizlandir(); this.degisti(); }
  // Bağlantısı kopan oyuncu oyunu bekletmesin.
  hizlandir() {
    const S = this.S, bekle = { at: [S.sira], kart: [S.sira], patla: [S.sira], duelsec: [S.sira] }[S.evre];
    if (!this.yerel && bekle && bekle.every(i => !S.oyuncular[i].on)) this.bitis = Math.min(this.bitis ?? Infinity, Date.now() + 3000);
  }
  baglanti(i, on) { if (this.S.oyuncular[i].on === on) return; this.S.oyuncular[i].on = on; if (on && this.S.evre === 'at' && i === this.S.sira) this.kur(SURE.at * 1000); this.hizlandir(); if (!this.herkesHazir()) this.degisti(); }
  tik() { if (!this.S.dur && this.bitis !== null && Date.now() >= this.bitis) { this.bitis = null; this.sure(); } }
  sn(ad) { return this.yerel && ['at', 'duelsec'].includes(ad) ? 0 : SURE[ad]; }

  // Odayı kuran oyunu durdurur, isterse türü değiştirir. Dururken süre işlemez, kimse hamle yapamaz. Açık kart bitince yeni türden kart gelir.
  durdur() { const S = this.S; if (S.dur || S.evre === 'bitti') return; this.durAn = Date.now(); S.dur = 1; this.degisti(); }
  devam(tur) {
    const S = this.S; if (!S.dur) return; if (this.bitis !== null) this.bitis += Date.now() - this.durAn; delete S.dur;
    if (tur !== undefined && tur !== S.tur && DALLAR[tur]) {
      S.tur = tur; const c = new Set(S.cikan), y = tur === GENEL ? rcTazele(desteKur(tur)) : desteKur(tur), k = y.map((l, z) => l.filter(i => !c.has(z + '.' + i))); S.deste = k.some(l => l.length) ? k : y; S.msg = `Tür değişti, sorular artık ${DALLAR[tur]} türünden.`; }
    this.degisti();
  }
  // Bir cevap aynı oyunda ikinci kez kullanılırsa, hangi soruda ve kim söylerse söylesin, puanı yarıya iner (küsurat atılır, en az 1).
  // Düelloda söylenenler oyunu etkilemez, oyunda söylenenler de düelloyu. Tokat düellosu kendi listesini tutar (d.soz), normal düelloda liste yoktur.
  anahtar({ kat, i }, b) { const c = KARTLAR[kat][i]; if (rcMi(c)) return ['r' + (b.no ?? sade(b.ad))]; const y = c.a.flatMap(l => l ? l.split(', ') : []).find(z => z.split('/')[0] === b.ad); return [...new Set((y || b.ad).split('/').map(z => sade(thesiz(z)) || sade(z)))]; }
  sozler() { const S = this.S; return S.evre.startsWith('tokat') ? S.d.soz : S.evre.startsWith('duel') ? null : S.adlar; }
  soylenmis(d, b) { const a = this.sozler(); return !!a && this.anahtar(d, b).some(y => a[y]); }
  dusur(b, d) { return b && b.t > 1 && this.soylenmis(d, b) ? { ...b, dus: 1 } : b; }
  soylendi(d, b) { const S = this.S; if (!b || S.evre.startsWith('duel')) return; if (S.evre.startsWith('tokat')) S.d = { ...S.d, soz: { ...S.d.soz } }; const a = S.evre.startsWith('tokat') ? S.d.soz : S.adlar ||= {}; for (const y of this.anahtar(d, b)) a[y] = 1; }

  // Odayı kuran birini attı. Sıra ondaysa ya da düellodaysa o tur iptal olur, piyonlar yürürken ise yürüyüş biter.
  cikar(k) {
    const S = this.S, o = S.oyuncular[k], d = S.d; if (!o || o.at) return; o.at = 1; o.on = false; o.atla = 0; S.hazir = S.hazir.filter(i => i !== k);
    if (S.evre === 'bitti') { if (!this.herkesHazir()) this.degisti(); return; }
    S.msg = `${o.ad} oyundan çıkarıldı.`; if (['yuru', 'duelson', 'tokatson', 'oylama', 'oyson'].includes(S.evre) || ![S.sira, d.a, d.b].includes(k)) return this.degisti();
    this.siradaki();
  }
  // Oyun bitince bağlı olan herkes "Tekrar oyna" derse yenisi başlar.
  herkesHazir() { const S = this.S; if (S.evre !== 'bitti' || !S.hazir.length || !S.oyuncular.every((o, i) => !o.on || S.hazir.includes(i))) return false; this.tekrar(); return true; }
  // Maç sonu ödülleri: verilen her doğru cevap buraya işlenir.
  isle(k, c) { if (c.dus) return; const { kat, i } = this.S.d, s = this.S.oyuncular[k].ist; if (c.t >= 6) s.ren++; if (!s.nadir || c.t > s.nadir.t) s.nadir = { t: c.t, ad: c.ad, q: KARTLAR[kat][i].q }; }

  // Bir oyuncunun hamlesi. k: oyuncunun sırası.
  yap(k, m) {
    const S = this.S, d = S.d; if (!m || !S.oyuncular[k] || S.oyuncular[k].at || S.dur) return;
    if (m.t === 'cikti' || m.t === 'yapis') return this.supheli(k, m); if (m.t === 'oy') return this.oyVer(k, !!m.x);
    if (m.t === 'cevap' && S.sup?.[k] && this.soruda(k)) S.sup[k].yaz = 1;
    if (m.t === 'at' && S.evre === 'at' && k === S.sira) this.at();
    else if (m.t === 'cevap' && S.evre === 'kart' && k === S.sira) this.cevapla(String(m.x || '').slice(0, 60));
    else if (m.t === 'cevap' && S.evre === 'patla' && k === S.sira) this.patCevapla(String(m.x || '').slice(0, 60));
    else if (m.t === 'cevap' && S.evre === 'duel') this.duelCevap(k, String(m.x || '').slice(0, 60));
    else if (m.t === 'hazir' && S.evre === 'duelhazir' && this.yerel) this.duelAc();
    else if (m.t === 'duello' && S.evre === 'duelsec' && k === S.sira && Number.isInteger(m.rakip) && S.oyuncular[m.rakip] && !S.oyuncular[m.rakip].at && m.rakip !== k) this.rakipSecildi(m.rakip);
    else if (S.evre === 'tokat' && (k === d.a || k === d.b)) { if (m.t === 'cevap') this.tokatCevap(k, String(m.x || '').slice(0, 60)); else if (m.t === 'bas' && this.yerel && d.kim === undefined) { S.d = { ...d, kim: k }; this.kur(TOKAT_YAZ); this.degisti(); } }
    else if (m.t === 'tekrar' && S.evre === 'bitti') { if (this.yerel) return this.tekrar(); S.hazir = S.hazir.includes(k) ? S.hazir.filter(x => x !== k) : [...S.hazir, k]; if (!this.herkesHazir()) this.degisti(); }
    else if (m.t === 'gec' && ['sonuc', 'kare', 'duelson'].includes(S.evre) && k === S.sira && !(d.f && this.kalan() > 3500)) { this.bitis = null; this.sure(); }
  }
  // Süre dolunca olanlar.
  sure() {
    const S = this.S, d = S.d;
    ({
      at: () => this.at(), cek: () => this.kartAc(), kart: () => d.bak ? this.bakildi(null) : this.sonuc('', null),
      patlama: () => this.git('patla', SURE.patla, { ...d }), patla: () => this.patBitti(false),
      sonuc: () => this.bitir([[S.sira, d.m]], !d.pt, d.pt ? '' : d.ad || d.cevap), oylama: () => this.oyBitti(), oyson: () => this.oyla(d), yuru: () => this.vardi(), kare: () => this.kareOyna(),
      duelsec: () => { const r = S.oyuncular.map((_, i) => i).filter(i => i !== S.sira && !S.oyuncular[i].at); this.rakipSecildi(r[Math.floor(Math.random() * r.length)]); },
      tokatgir: () => this.tokatSor(), tokat: () => this.tokatSure(), tokatvur: () => this.tokatDevam(), tokatson: () => this.bitir(d.kazanan === null ? [] : [[d.kazanan, 3], [d.kazanan === d.a ? d.b : d.a, -3]], false),
      duelhazir: () => this.duelAc(),
      duel: () => { if (this.yerel && d.kim === d.a) this.git('duelhazir', 0, { ...d, kim: d.b, son: {} }); else this.duelBitti(); }, // tek ekranda sırayla yazarlar
      duelson: () => this.bitir(d.kazanan === null ? [] : [[d.kazanan, 3], [d.kazanan === d.a ? d.b : d.a, -3]], false),
    })[S.evre]?.();
  }

  at() { const S = this.S; S.msg = `${this.ad(S.sira)} kart çekti.`; this.git('cek', 1.7, this.kartCek()); }
  kartAc() { const { kat, i } = this.S.d; this.git('kart', SURE.kart, { kat, i }); }
  // Zorluk her çekişte eşit şansla gelir. Türün bütün kartları çıkmadan hiçbir kart ikinci kez gelmez.
  kartCek() {
    const S = this.S, dolu = () => S.deste.map((l, k) => l.length ? k : -1).filter(k => k >= 0); let k = dolu(); if (!k.length) { const c = new Set(S.cikan), y = desteKur(S.tur), t = y.map((l, z) => l.filter(i => !c.has(z + '.' + i))); S.deste = t.some(l => l.length) ? t : y; k = dolu(); } // deste biterse bu oyunda çıkanlar yine de gelmez
    const g = S.tur === GENEL, ister = g && Math.random() < RC_SANS, uyar = (z, i) => rcMi(KARTLAR[z][i]) === ister, rc = g ? k.filter(z => S.deste[z].some(i => uyar(z, i))) : []; // Genel'de Robert Koleji payı soru sayısından bağımsız
    const kat = (rc.length ? rc : k)[Math.floor(Math.random() * (rc.length || k.length))]; const i = S.deste[kat].splice(rc.length ? S.deste[kat].findIndex(i => uyar(kat, i)) : 0, 1)[0]; GORULEN.add(KARTLAR[kat][i].q); gorulduYaz(); (S.cikan ||= []).push(kat + '.' + i); return { kat, i };
  }
  // Yanlış cevapta HAK bitene kadar yeniden denenir. Aynı yanlışı yinelemek hak götürmez.
  cevapla(x) {
    const S = this.S, d = S.d, k = sade(x), onceki = d.yanlis || []; if (!k) return;
    if (d.bak) return; const b = this.dusur(this.bul(d.kat, d.i, x), d); if (b) return this.sonuc(x, b);
    if (onceki.some(y => sade(y) === k)) { S.d = { ...d, tekrar: (d.tekrar || 0) + 1 }; return this.degisti(); }
    if (!this.sorulur(d, x)) return this.yanlisYaz(x);
    // Listede yok: internetten bakılırken oyuncunun süresi durur.
    this.S.d = { ...d, bak: { x, kalan: this.kalan() } }; this.kur(TEYIT_SURE); this.degisti();
    const imza = this.S.d.bak; teyitEt(KARTLAR[d.kat][d.i], x).then(b => { if (this.S === S && S.evre === 'kart' && S.d.bak === imza) this.bakildi(b); });
  }
  sorulur(d, x) { return typeof teyitEt === 'function' && teyitVar(KARTLAR[d.kat][d.i]) && !dilDisi(KARTLAR[d.kat][d.i], x); }
  bakildi(b) {
    const { bak, ...d } = this.S.d; this.S.d = d; if (b) return this.sonuc(bak.x, this.dusur(this.listedeki(d, b), d));
    this.kur(Math.max(bak.kalan ?? SURE.kart * 1000, 1500)); this.yanlisYaz(bak.x);
  }
  // İnternetten bulunan ad kartın listesinde başka yazılışla varsa onun kademesi geçer.
  listedeki({ kat, i }, b) { return cevaplar(kat, i).get(sade(b.ad)) || b; }
  yanlisYaz(x) {
    const S = this.S, yanlis = [...(S.d.yanlis || []), x]; if (yanlis.length >= HAK) return this.sonuc(x, null);
    S.d = { ...S.d, yanlis, tekrar: 0 }; this.degisti();
  }
  sonuc(cevap, b) { const { kat, i } = this.S.d; if (b) { this.isle(this.S.sira, b); this.soylendi(this.S.d, b); } this.git('sonuc', SURE.sonuc + (b?.t >= 6 && !b.dus ? 3 : 0), { kat, i, cevap, t: b ? b.t : 0, ad: b ? b.ad : '', dus: b?.dus, m: b ? yari(ADIM[b.t - 1], b) : YANLIS }); }

  // ---------- Hile oylaması ----------
  // Soru ekrandayken sayfadan çıkan ya da yapıştıran (S.sup) sonra cevap da yazdıysa, sonuç belli olunca öbürleri 10 saniye oy verir.
  // Bağlı oyuncuların yarısından fazlası "hile" derse o cevabın adımları silinir, oyuncu 5 geri gider. Oy vermeyen "yapmadı" sayılır. Aynı ekranda tek karar yeter.
  soruda(k) { const S = this.S, d = S.d; return !!({ kart: [S.sira], patla: [S.sira], duel: [d.a, d.b], tokat: [d.a, d.b], tokatvur: [d.a, d.b] }[S.evre]?.includes(k)); }
  supheli(k, m) {
    const S = this.S, sn = Math.min(600, Math.round(+m.sn) || 0), y = m.t === 'yapis'; if (!this.soruda(k) || !y && sn < 1) return;
    const s = (S.sup ||= {})[k] ||= { sn: 0, yap: 0, yaz: 0, ist: { ...S.oyuncular[k].ist } }; if (y) s.yap++; else s.sn += sn;
    S.bant = { n: (S.bant?.n || 0) + 1, k, ...(y ? { yap: 1 } : { sn }) }; this.degisti();
  }
  bitir(h, z, cevap = '') { const S = this.S; this.oyla({ h, z, cevap, suclu: [], l: Object.keys(S.sup || {}).map(Number).filter(k => S.sup[k].yaz) }); }
  secmen(k) { return this.yerel ? [0] : this.S.oyuncular.map((_, i) => i).filter(i => i !== k && this.S.oyuncular[i].on && !this.S.oyuncular[i].at); }
  oyla({ h, z, cevap, suclu, l }) {
    const S = this.S; l = l.filter(k => !S.oyuncular[k].at && this.secmen(k).length);
    if (l.length) { const [k, ...kalan] = l, { sn, yap } = S.sup[k]; return this.git('oylama', SURE.oylama, { k, sn, yap, cevap, oy: {}, h, z, suclu, l: kalan }); }
    if (!suclu.length) return this.yuru(h, z);
    for (const k of suclu) S.oyuncular[k].ist = S.sup[k].ist; this.yuru([...suclu.map(k => [k, HILE_CEZA]), ...h.filter(([i, m]) => m > 0 && !suclu.includes(i))], false);
  }
  oyVer(k, x) {
    const S = this.S, d = S.d, i = this.yerel ? 0 : k; if (S.evre !== 'oylama' || !this.secmen(d.k).includes(i) || i in d.oy) return;
    S.d = { ...d, oy: { ...d.oy, [i]: x } }; if (this.secmen(d.k).every(j => j in S.d.oy)) this.oyBitti(); else this.degisti();
  }
  oyBitti() {
    const d = this.S.d, evet = Object.values(d.oy).filter(Boolean).length, n = new Set([...this.secmen(d.k), ...Object.keys(d.oy).map(Number)]).size, hile = evet > n / 2;
    this.git('oyson', hile ? SURE.oyson : 2.6, { ...d, hile, evet, n, suclu: hile ? [...d.suclu, d.k] : d.suclu });
  }

  yuru(hamleler, zincir) {
    const S = this.S; let en = 0; const yazi = [];
    for (const [i, m] of hamleler) {
      const o = S.oyuncular[i], once = o.pos; o.pos = Math.max(0, Math.min(TUR, once + m)); const fark = o.pos - once; en = Math.max(en, Math.abs(fark));
      yazi.push(fark ? `${o.ad} ${Math.abs(fark)} adım ${fark > 0 ? 'ileri' : 'geri'} gitti.` : `${o.ad} yerinde kaldı.`);
      if (!fark) zincir = false;
    }
    S.msg = yazi.join(' ') || 'Düello berabere bitti.';
    this.git('yuru', en * .26 + .5, { zincir });
  }
  vardi() {
    const S = this.S, kim = S.oyuncular.findIndex(o => o.pos >= TUR && !o.at);
    if (kim >= 0) { S.kazanan = kim; S.oyuncular[kim].g++; S.hazir = []; S.msg = `${this.ad(kim)} turu tamamladı!`; return this.git('bitti', 0); }
    const k = ROTA[S.oyuncular[S.sira].pos];
    if (!S.d.zincir || S.oyuncular[S.sira].at || k === 'guvenli' || k === 'baslangic') return this.siradaki();
    if (k === 'duello') return this.git('duelsec', this.sn('duelsec'));
    if (k === 'tokat') return this.git('duelsec', this.sn('duelsec'), { tk: 1 });
    if (k === 'patlama') return this.git('patlama', SURE.patlama, this.patCek());
    const son = k === 'kader' && S.oyuncular[S.sira].pos + 3 >= TUR; // f: bu zar oyunu bitirebilir
    this.git('kare', son ? SON_ZAR + 4.6 : k === 'kader' ? 5 : SURE.kare, { k, ...(k === 'kader' ? { n: zarAt() } : {}), ...(son ? { f: 1 } : {}) });
  }
  // Genel'de tür de rastgele seçilir. Aynı oyunda aynı cevap ikinci kez gelmez.
  turCek() { const S = this.S; if (S.tur !== GENEL) return S.tur; if (Math.random() < RC_SANS * 1.7) return RC; const l = DALLAR.map((d, k) => k).filter(k => DALLAR[k] && k !== RC); return l[Math.floor(Math.random() * l.length)]; }
  patCek() {
    const S = this.S, k = this.turCek(), cikan = new Set(S.cikan || []), l = karistir(KARTLAR.flatMap((l, z) => l.map((c, i) => [z, i])).filter(([z, i]) => KARTLAR[z][i].k === k && (S.tur !== GENEL || genelMi(KARTLAR[z][i], true)) && PAT_UYGUN(KARTLAR[z][i]))).sort((a, b) => cikan.has(a.join('.')) - cikan.has(b.join('.')));
    for (const son of [false, true]) for (const [kat, i] of l) { // son: bütün cevaplar söylendiyse biri yeniden sorulur
      const c = patCevap(KARTLAR[kat][i]); if (!c.length) continue; const yeni = c.filter(y => { const b = this.bul(kat, i, y); return !b || !this.soylenmis({ kat, i }, b); }); if (!yeni.length && !son) continue; const L = yeni.length ? yeni : c, y = L[Math.floor(Math.random() * L.length)];
      (S.cikan ||= []).push(kat + '.' + i); S.deste[kat] = S.deste[kat].filter(z => z !== i); this.gizli.pat = y; return { pt: 1, kat, i, kalip: patKalip(y) }; }
  }
  patDogru(d, x) { // boşluklu cevap doğru mu; tamamı da olur, sadece eksik harfleri de
    const k = sade(x), y = this.gizli.pat || '', kart = KARTLAR[d.kat][d.i], z = [y, ...(rcMi(kart) ? [] : kart.a.flatMap(l => l.split(', ')).find(c => c.split('/')[0] === y)?.split('/') || [])].map(sade);
    if (z.some(c => c === k || k.length >= 7 && Math.abs(c.length - k.length) < 2 && uzaklik(k, c) < 2)) return true;
    const H = [...x].filter(h => /\p{L}/u.test(h)); let q = 0; if (H.length === d.kalip.split('_').length - 1 && sade(d.kalip.replace(/_/g, () => H[q++])) === sade(y)) return true;
    const b = patUyar(d.kalip, x) && this.bul(d.kat, d.i, x); if (b) { this.gizli.pat = rcMi(kart) ? adBicim(x) : b.ad; return true; } // kalıba uyan başka bir doğru cevap da olur
    return false;
  }
  patCevapla(x) {
    const S = this.S, d = S.d; if (!sade(x)) return; if (this.patDogru(d, x)) return this.patBitti(true);
    S.d = { ...d, yanlis: [x], tekrar: (d.tekrar || 0) + 1 }; this.degisti();
  }
  patBitti(oldu) { const { kat, i } = this.S.d; if (oldu) this.soylendi(this.S.d, this.bul(kat, i, this.gizli.pat)); this.git('sonuc', SURE.sonuc, { pt: 1, kat, i, t: oldu ? 1 : 0, ad: this.gizli.pat || '', m: oldu ? 3 : -2 }); }
  kareOyna() {
    const S = this.S, { k, n } = S.d;
    if (k === 'delik') { S.oyuncular[S.sira].atla = 1; S.msg = `${this.ad(S.sira)} kara deliğe düştü.`; return this.siradaki(); }
    this.yuru([[S.sira, k === 'tuzak' ? -2 : n % 2 ? -3 : 3]], false);
  }
  siradaki() {
    const S = this.S, sonra = t => S.duzen[(S.duzen.indexOf(t) + 1) % S.duzen.length]; let t = sonra(S.sira);
    while (S.oyuncular[t].at || S.oyuncular[t].atla) { if (S.oyuncular[t].at) { t = sonra(t); continue; } S.oyuncular[t].atla = 0; S.msg += ` ${this.ad(t)} kara delikte, bu turu bekliyor.`; t = sonra(t); }
    S.sira = t; this.git('at', this.sn('at'));
  }

  rakipSecildi(r) { if (this.S.d.tk) this.git('tokatgir', SURE.tokatgir, { a: this.S.sira, b: r, can: { [this.S.sira]: CAN, [r]: CAN }, no: 0 }); else this.duelBasla(r); }
  // ---------- Tokat düellosu ----------
  tokatSor() {
    const { a, b, can, no, kuru, soz } = this.S.d, tip = TOKAT[no % TOKAT.length], o = { a, b, can, no: no + 1, kuru, soz, tip, son: {} }; let s;
    if (tip === 'bos') { const p = this.patCek(); s = { kat: p.kat, i: p.i, kalip: p.kalip }; }
    else s = this.kartCek();
    this.git('tokat', TOKAT_SURE[tip], { ...o, ...s });
  }
  tokatCevap(k, x) {
    const S = this.S, d = S.d, y = k + '|' + sade(x); if (!sade(x) || d.son_ || this.yerel && k !== d.kim) return;
    if (d.tip === 'bos') return this.patDogru(d, x) ? this.tokatAt(k, this.dusur(this.bul(d.kat, d.i, this.gizli.pat), d) || { ad: this.gizli.pat, t: 1 }) : this.tokatYanlis(k, x, 'yanlis');
    const b = this.bul(d.kat, d.i, x); if (b || !this.sorulur(d, x)) return this.tokatBak(k, x, b); if (d.bakilan?.includes(y)) return;
    S.d = { ...d, bakilan: [...(d.bakilan || []), y], son: { ...d.son, [k]: { n: (d.son[k]?.n || 0) + 1, x, ne: 'bak' } } }; if (this.yerel) this.kur(TEYIT_SURE + 1000); this.degisti();
    teyitEt(KARTLAR[d.kat][d.i], x).then(b => { // bu arada tokadı öbürü attıysa ya da soru geçtiyse sayılmaz
      if (this.S !== S || S.evre !== 'tokat' || S.d.no !== d.no || !S.d.bakilan?.includes(y)) return; S.d = { ...S.d, bakilan: S.d.bakilan.filter(z => z !== y) };
      this.tokatBak(k, x, b && this.listedeki(S.d, b)); if (S.evre === 'tokat' && S.d.son_ && !S.d.bakilan.length) this.tokatAt(null);
    });
  }
  tokatBak(k, x, b) { const d = this.S.d, c = this.dusur(b, d); if (!c) this.tokatYanlis(k, x, 'yanlis'); else this.tokatAt(k, c); }
  tokatYanlis(k, x, ne) { const d = this.S.d; this.S.d = { ...d, son: { ...d.son, [k]: { n: (d.son[k]?.n || 0) + 1, x, ne } } }; if (this.yerel) return this.tokatGec(); this.degisti(); }
  tokatGec() { const d = this.S.d; if (d.gecti) return this.tokatAt(null); this.S.d = { ...d, bakilan: [], gecti: 1, kim: d.kim === d.a ? d.b : d.a }; this.kur(TOKAT_YAZ); this.degisti(); } // tek ekranda bilemeyenin hakkı öbürüne geçer
  tokatSure() { const d = this.S.d; if (this.yerel && d.kim !== undefined) return this.tokatGec(); if (d.bakilan?.length && !d.son_) { this.S.d = { ...d, son_: true }; this.kur(TEYIT_SURE); return this.degisti(); } this.tokatAt(null); }
  tokatAt(k, c) { // k tokadı atar, öbürünün bir canı gider; k null ise kimse bilemedi
    const { a, b, can, no, tip, kat, i, kuru = 0 } = this.S.d, vurulan = k === a ? b : a, kalan = k === null ? 0 : Math.max(0, can[vurulan] - yari(HASAR[c.t - 1], c)); if (k !== null) { if (tip !== 'bos') this.isle(k, c); this.soylendi(this.S.d, c); }
    this.git('tokatvur', k === null ? 3.4 : SURE.tokatvur, { a, b, no, tip, kat, i, soz: this.S.d.soz, vuran: k, kuru: k === null ? kuru + 1 : 0, can: k === null ? can : { ...can, [vurulan]: kalan }, giden: k === null ? 0 : can[vurulan] - kalan, dus: c?.dus, cevap: k !== null ? tip === 'bos' ? this.gizli.pat : c.ad : tip === 'bos' ? this.gizli.pat : '', t: k === null ? 0 : c.t });
  }
  tokatDevam() {
    const { a, b, can, kuru } = this.S.d, fark = can[a] - can[b]; if (can[a] > 0 && can[b] > 0 && kuru < TOKAT_KURU) return this.tokatSor();
    const kazanan = !fark ? null : fark > 0 ? a : b; if (kazanan !== null) this.S.oyuncular[kazanan].ist.duel++; this.git('tokatson', SURE.tokatson, { a, b, can, kazanan });
  }

  // Düello: ikisi de aynı soruya süre bitene kadar yazabildiği kadar cevap yazar, puanı çok olan kazanır.
  duelBasla(rakip) { this.git('duelhazir', this.yerel ? 0 : SURE.duelhazir, { a: this.S.sira, b: rakip, dogru: { [this.S.sira]: [], [rakip]: [] }, son: {}, ...(this.yerel ? { kim: this.S.sira } : {}) }); }
  duelAc() { const d = this.S.d; this.git('duel', SURE.duel, { ...d, ...(d.i === undefined ? this.kartCek() : {}) }); } // soru, süre başlayana kadar gizli
  duelCevap(k, x) {
    const d = this.S.d; if (!d.dogru[k] || !sade(x) || (this.yerel && k !== d.kim)) return;
    if (d.son_) return; // süre bitti, son cevaplar kontrol ediliyor
    const b = this.bul(d.kat, d.i, x); if (b || !this.sorulur(d, x)) return this.duelYaz(k, x, b);
    const S = this.S, soru = d.kat + '.' + d.i, y = k + '|' + sade(x); if (d.bakilan?.includes(y)) return;
    S.d = { ...d, bakilan: [...(d.bakilan || []), y], son: { ...d.son, [k]: { n: (d.son[k]?.n || 0) + 1, x, ne: 'bak', t: 0 } } }; this.degisti();
    teyitEt(KARTLAR[d.kat][d.i], x).then(b => {
      if (this.S !== S || !S.evre.startsWith('duel') || S.evre === 'duelson' || S.d.kat + '.' + S.d.i !== soru) return;
      S.d = { ...S.d, bakilan: S.d.bakilan.filter(z => z !== y) }; this.duelYaz(k, x, b && this.listedeki(S.d, b));
      if (S.d.son_ && !S.d.bakilan.length) { this.bitis = null; this.duelBitti(); }
    });
  }
  duelYaz(k, x, b) {
    const d = this.S.d, var_ = b && d.dogru[k].some(c => c.ad === b.ad || b.no !== undefined && c.no === b.no), n = (d.son[k]?.n || 0) + 1;
    this.S.d = { ...d, dogru: b && !var_ ? { ...d.dogru, [k]: [...d.dogru[k], { ad: b.ad, t: b.t, ...(b.no === undefined ? {} : { no: b.no }) }] } : d.dogru, son: { ...d.son, [k]: { n, x, ne: !b ? 'yanlis' : var_ ? 'ayni' : 'dogru', t: b ? b.t : 0 } } };
    this.degisti();
  }
  duelBitti() {
    if (this.S.d.bakilan?.length && !this.S.d.son_) { this.S.d = { ...this.S.d, son_: true }; this.kur(TEYIT_SURE); return this.degisti(); }
    const { a, b, kat, i, dogru } = this.S.d, say = k => ({ liste: dogru[k], puan: puanla(dogru[k]) }), A = say(a), B = say(b), fark = A.puan - B.puan || A.liste.length - B.liste.length;
    for (const k of [a, b]) dogru[k].forEach(c => this.isle(k, c)); [...dogru[a], ...dogru[b]].forEach(c => this.soylendi(this.S.d, c)); if (fark) this.S.oyuncular[fark > 0 ? a : b].ist.duel++;
    this.git('duelson', SURE.duelson, { a, b, kat, i, A, B, kazanan: !fark ? null : fark > 0 ? a : b });
  }
}
const puanla = l => l.reduce((n, c) => n + PUAN[c.t - 1], 0);
// Yazarken rakibin cevapları gizlidir, sadece kaç puan topladığı görünür.
const duelGizle = (S, ben) => S?.evre === 'tokat' ? { ...S, d: { ...S.d, bakilan: undefined, son: S.d.son[ben] ? { [ben]: S.d.son[ben] } : {} } } : S && S.evre.startsWith('duel') && S.d.dogru ? { ...S, d: { ...S.d, bakilan: undefined, dogru: Object.fromEntries(Object.entries(S.d.dogru).map(([k, l]) => [k, +k === ben ? l : l.map(c => ({ t: c.t }))])), son: { [ben]: S.d.son[ben] } } } : S;
