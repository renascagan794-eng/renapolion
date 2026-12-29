// Haritalar: her türün kendi arka planı (HARITA) ve tahta ortası süsü (ORTA), sırası kartlar.js içindeki DALLAR ile aynı.
// Hepsi kodla çizilir, resim dosyası yoktur. 1600x900. Tür renkleri index.html içinde [data-tur=...] altında.

const SAHNELER = (() => {
  let t = 11; const r = (a = 1, b = 0) => { t = (t * 16807) % 2147483647; return b + (a - b) * (t / 2147483647); }; // her açılışta aynı çizim
  const cok = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const yol = (d, c, ek = '') => `<path d="${d}" fill="${c}" ${ek}/>`;
  const cizgi = (d, c, w, ek = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${ek}/>`;
  const gecis = (id, ...d) => `<linearGradient id="${id}" x2="0" y2="1">${d.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const isik = (id, ...d) => `<radialGradient id="${id}">${d.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const gec = () => `style="animation-delay:-${r(9).toFixed(1)}s"`;
  const KIYI = 652;

  // Yanık pencereler: aynı renktekiler tek çizgide toplanır, sayfa hafif kalır.
  function pencere(x, y, w, h, oran, soguk = .25) {
    const d = { '#f3cf86': '', '#c9964f': '', '#9fc3cf': '' }, a = 6.4, b = 8.6;
    for (let Y = y + 7; Y < y + h - 8; Y += b) { const kat = r() < .12 ? .8 : oran; for (let X = x + 4; X < x + w - 5; X += a) if (r() < kat) { const c = r() < soguk ? '#9fc3cf' : r() < .5 ? '#f3cf86' : '#c9964f'; d[c] += `M${X.toFixed(1)} ${Y.toFixed(1)}h3v3.400h-3z`; } }
    return Object.entries(d).map(([c, p]) => p && yol(p, c, 'opacity=".78"')).join('');
  }
  function bina(x, w, h, c, oran) {
    const y = KIYI - h, k = r(); let o = yol(`M${x} ${KIYI}V${y}h${w}V${KIYI}z`, c);
    if (k < .3) o += yol(`M${x + w * .18} ${y + 1}v-${h * .07}h${w * .64}v${h * .07}z`, c); else if (k < .5) o += yol(`M${x + w * .3} ${y + 1}v-12h${w * .28}v12z`, c) + cizgi(`M${x + w * .7} ${y}v-26`, c, 2);
    return o + pencere(x, y, w, h, oran);
  }
  function kuleSivri(x) { // basamaklı, tepesi ışıklı kule
    const c = '#0a1116', y = KIYI;
    return yol(`M${x - 44} ${y}V${y - 330}h8v-34h10v-30h8v-22h8l5-20h10l5 20h8v22h8v30h10v34h8V${y}z`, c) + pencere(x - 44, y - 330, 88, 320, .2, .1)
      + yol(cok(11, i => `M${x - 33 + i * 6.2} ${y - 332}v-29h3.200v29z`) + cok(8, i => `M${x - 23 + i * 6} ${y - 366}v-25h3v25z`) + cok(5, i => `M${x - 14 + i * 6} ${y - 396}v-16h3v16z`), '#ffe3a8') + yol(`M${x - 5} ${y - 436}l3.500-46h3l3.500 46z`, '#ffe9bd') + cizgi(`M${x} ${y - 480}v-62`, '#5d6a70', 2) + `<ellipse cx="${x}" cy="${y - 375}" rx="120" ry="110" fill="url(#ge4)"/>`;
  }
  function kuleCam(x) { // yukarı daralan cam kule
    const y = KIYI, h = 430; return yol(`M${x - 36} ${y}L${x - 25} ${y - h}h50L${x + 36} ${y}z`, '#10212a') + yol(`M${x - 12} ${y}L${x - 25} ${y - h}h50z`, '#1a3440', 'opacity=".7"') + pencere(x - 27, y - h + 8, 56, h - 16, .5, .8) + yol(`M${x - 25} ${y - h}h50v-6h-50z`, '#cfe6ee', 'opacity=".7"') + yol(`M${x - 9} ${y - h - 6}h18v-12h-18z`, '#10212a') + cizgi(`M${x} ${y - h - 18}v-86`, '#b9d6e0', 2.400) + `<circle class="kirp" cx="${x}" cy="${y - h - 104}" r="3.500" fill="#e2384a"/>`;
  }
  const sira = (n, en, boy, taban, c, oran) => { let x = -20, o = ''; while (x < 1620) { const w = r(en[1], en[0]), h = taban + r() * boy; o += bina(+x.toFixed(1), +w.toFixed(1), +h.toFixed(1), c, oran); x += w + r(n); } return o; };
  const yansima = (x, w, c, a) => cok(20, i => { const y = KIYI + 8 + i * i * .62, g = w * r(1.2, .4); return y > 890 ? '' : `<ellipse cx="${(x + r(9, -9)).toFixed(1)}" cy="${y.toFixed(1)}" rx="${g.toFixed(1)}" ry="${(1 + i * .13).toFixed(1)}" fill="${c}" opacity="${(a * r(1, .4)).toFixed(2)}"/>`; });
  const bulut = (x, y, rx, ry, a, c = '#4d7078') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#ge3)" opacity="${a}" transform="rotate(${r(14, -14).toFixed(0)} ${x} ${y})"/>`;
  // Korkuluk: sola yaklaşır, sağa uzaklaşır.
  const ust = x => 716 - x * .026, alt = x => 850 - x * .058;
  const korkuluk = () => { let d = '', x = -20; for (let i = 0; x < 1620; i++) { const a = 15 - x * .0045; d += `M${x.toFixed(1)} ${(ust(x) + 18).toFixed(1)}V${(alt(x) - 12).toFixed(1)}`; x += a; }
    let dir = ''; for (let x = 40, a = 235; x < 1620; x += a, a *= .93) { const w = 11 - x * .003; dir += yol(`M${x - w} ${ust(x) - 14}h${2 * w}V${alt(x) + 6}h-${2 * w}z`, '#030507') + yol(`M${x - w - 3} ${alt(x) + 2}h${2 * w + 6}v9h-${2 * w + 6}z`, '#030507') + yol(`M${x - w} ${alt(x) + 11}h${2 * w}l4 110h-${2 * w + 8}z`, '#020304', 'opacity=".55"'); }
    return cizgi(d, '#05080a', 3) + cizgi(`M-10 ${ust(-10)}L1610 ${ust(1610)}`, '#05080a', 9) + cizgi(`M-10 ${ust(-10) - 4}L1610 ${ust(1610) - 4}`, '#3d5660', 1.200, 'opacity=".7"') + cizgi(`M-10 ${ust(-10) + 18}L1610 ${ust(1610) + 18}M-10 ${alt(-10) - 12}L1610 ${alt(1610) - 12}`, '#05080a', 5) + dir; };

  // Genel: yağmurlu gece şehri
  const sokak = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
      ${gecis('ge1', [0, '#020406'], [.35, '#071016'], [.62, '#12252d'], [.74, '#0c1a21'])}${gecis('ge2', [0, '#0d1c24'], [.4, '#081319'], [1, '#03070a'])}${gecis('ge5', [0, '#0a141a'], [1, '#020405'])}${gecis('ge6', [0, '#1d3a44', 0], [1, '#1d3a44', .55])}
      ${isik('ge3', [0, '#5d828b', .5], [.5, '#41616a', .22], [1, '#41616a', 0])}${isik('ge4', [0, '#ffdf9e', .3], [1, '#ffdf9e', 0])}</defs>
    <rect width="1600" height="900" fill="url(#ge1)"/>
    ${bulut(560, 210, 420, 95, .7)}${bulut(780, 300, 520, 120, .75)}${bulut(1090, 160, 360, 70, .45)}${bulut(250, 380, 420, 90, .5)}${bulut(1350, 390, 420, 90, .5)}${bulut(700, 120, 240, 45, .55)}${bulut(860, 420, 700, 90, .6)}
    <g opacity=".6">${sira(6, [34, 62], 150, 130, '#132730', .1)}</g>${kuleCam(975)}${sira(10, [44, 88], 165, 85, '#0a141a', .17)}${kuleSivri(640)}${sira(26, [50, 104], 95, 45, '#060c10', .22)}
    <rect y="${KIYI - 130}" width="1600" height="130" fill="url(#ge6)" opacity=".5"/>
    <rect y="${KIYI - 2}" width="1600" height="250" fill="url(#ge2)"/>${yol(cok(70, () => `M${r(1600).toFixed(0)} ${KIYI - 5}h${r(9, 3).toFixed(0)}v2.500h-9z`), '#ffcf86', 'opacity=".85"')}
    ${cok(46, () => { const y = KIYI + r(1) ** 1.6 * 160 + 6; return cizgi(`M${r(1600).toFixed(0)} ${y.toFixed(0)}h${r(130, 30).toFixed(0)}`, '#46656e', 1, 'opacity=".28"'); })}
    ${yansima(640, 13, '#ffdc98', .5)}${yansima(975, 16, '#a9d0dc', .42)}${[90, 250, 420, 800, 1180, 1330, 1500].map(x => yansima(x, 7, x % 4 ? '#e79a4a' : '#d9b56c', .36)).join('')}
    ${yol(`M0 ${alt(0) - 2}L1600 ${alt(1600) - 2}V900H0z`, 'url(#ge5)')}${cizgi(`M0 ${alt(0) - 2}L1600 ${alt(1600) - 2}`, '#35505a', 1.500, 'opacity=".5"')}
    ${[[640, '#ffd98f'], [975, '#a9d0dc'], [420, '#c98a45'], [1330, '#d8974a'], [1180, '#7fa3ad']].map(([x, c]) => cok(16, i => { const y = alt(x) + 4 + i * 6; return y > 898 ? '' : `<ellipse cx="${(x + r(12, -12)).toFixed(0)}" cy="${y.toFixed(0)}" rx="${r(22, 7).toFixed(0)}" ry="1.700" fill="${c}" opacity="${r(.42, .12).toFixed(2)}"/>`; })).join('')}
    ${korkuluk()}
  </svg><div class="yagmur"></div><div class="yagmur uzak"></div>`;

  // ---------- Diğer türlerin haritaları ----------
  const sar = (ic, defs) => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${defs}</defs>${ic}</svg>`;
  const daire = (x, y, q, c, ek = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}" ${ek}/>`;
  const oval = (x, y, a, b, c, ek = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${ek}/>`;
  const kutu = (x, y, w, h, c, ek = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${ek}/>`;
  const n0 = v => v.toFixed(0);

  // Şarkı ve şarkıcı: konser sahnesi
  const hoparlor = (x, w) => cok(4, i => { const h = 112, y = 206 + i * h; return kutu(x, y, w, h - 5, '#0d0a14') + kutu(x + 4, y + 4, w - 8, h - 13, '#17121f') + [[.3, 33], [.72, 33]].map(([a, q]) => daire(x + w * a, y + h * .48, q, '#08060c') + daire(x + w * a, y + h * .48, q * .74, '#231b30') + daire(x + w * a, y + h * .48, q * .3, '#0a0810')).join(''); });
  const kalabalik = (y, q, c, el) => { let x = -20, o = ''; while (x < 1630) { const b = q * r(1.15, .85), yy = y + r(16, -16); o += `M${n0(x - b)} ${n0(yy)}a${n0(b)} ${n0(b * 1.15)} 0 1 0 ${n0(2 * b)} 0a${n0(b)} ${n0(b * 1.15)} 0 1 0 ${n0(-2 * b)} 0zM${n0(x - b * 2)} 910Q${n0(x - b * 2)} ${n0(yy + b * 1.2)} ${n0(x)} ${n0(yy + b)}Q${n0(x + b * 2)} ${n0(yy + b * 1.2)} ${n0(x + b * 2)} 910z`;
    if (r() < el) { const s = r() < .5 ? -1 : 1, u = r(120, 80); o += `M${n0(x + s * b * 1.5)} ${n0(yy + b * 2)}l${s * 10}-${n0(u)}q${s * 1}-12 ${s * 9}-11 ${s * 8} 2 ${s * 6} 13l${s * 2} ${n0(u + 6)}z`; } x += b * r(3.1, 2.2); } return yol(o, c); };
  const huzme = (x, a, c, i) => `<g class="sallan" style="animation-duration:${(4 + i * .7).toFixed(1)}s;animation-delay:-${i * 1.3}s"><path d="M${x - 5} 96L${x + a - 95} 760H${x + a + 95}L${x + 5} 96z" fill="url(#${c})"/></g>`;
  const muzik = sar(`<rect width="1600" height="900" fill="url(#mu1)"/>
    ${cok(47, i => { const u = 70 + Math.abs(Math.sin(i * .55) * 170 + Math.sin(i * 1.7) * 90) * r(1.1, .7), x = 238 + i * 24; return `<g class="kirp" ${gec()}>${cok(Math.floor(u / 15), j => kutu(x, 590 - j * 15, 17, 10, j > 13 ? '#a873d8' : j > 7 ? '#6d3d9c' : '#40245f', 'opacity=".62"'))}</g>`; })}
    ${kutu(0, 66, 1600, 46, '#0a0810')}${cizgi('M0 68H1600M0 110H1600' + cok(41, i => `M${i * 40} 110l20-42 20 42`), '#3b3149', 3)}
    ${[[230, 260, 'mu2'], [430, 120, 'mu3'], [640, 40, 'mu2'], [800, 0, 'mu3'], [960, -40, 'mu2'], [1170, -120, 'mu3'], [1370, -260, 'mu2']].map(([x, a, c], i) => huzme(x, a, c, i)).join('')}
    ${[230, 430, 640, 800, 960, 1170, 1370].map(x => yol(`M${x - 17} 104h34l-6 30h-22z`, '#050408') + oval(x, 135, 12, 4, '#efe2ff')).join('')}
    ${yol('M120 604H1480L1600 726H0z', 'url(#mu4)')}${kutu(0, 726, 1600, 66, '#0a0711')}${cizgi('M0 726H1600', '#8a5bb4', 3)}
    ${oval(800, 640, 270, 34, '#c79bf0', 'opacity=".16"')}
    ${[[718, 556, 36], [882, 556, 36]].map(([x, y, q]) => kutu(x - q, y - 22, 2 * q, 46, '#251636') + oval(x, y - 22, q, 9, '#5f4579')).join('')}${daire(800, 588, 54, '#120b1c')}${daire(800, 588, 46, '#3a2354')}${daire(800, 588, 12, '#120b1c')}
    ${cizgi('M668 640V492M932 640V492', '#6a5a7d', 3)}${oval(668, 490, 48, 7, '#a88a58')}${oval(932, 490, 48, 7, '#a88a58')}
    ${cizgi('M800 700V560M772 702h56M800 560l22-22', '#0a0710', 6)}${yol('M816 520l20 20-14 13-19-19z', '#d8cbe6')}
    ${cizgi('M1090 700l70-190', '#7a5a34', 11)}${yol('M1053 706q-32-34 0-62 8-22 34-22 22 4 18 30 2 24-10 38-18 28-42 16z', '#6d1f3a')}${daire(1080, 668, 11, '#1a0a12')}
    ${hoparlor(20, 176)}${hoparlor(1404, 176)}
    ${kalabalik(812, 23, '#1a1027', .3)}${kalabalik(866, 33, '#050308', .42)}${cok(9, () => `<g class="kirp" ${gec()}>${kutu(n0(r(1560, 30)), n0(r(850, 770)), 9, 14, '#e9dcff')}</g>`)}`,
    gecis('mu1', [0, '#050309'], [.5, '#1b0f2b'], [1, '#07040c']) + gecis('mu2', [0, '#b27fe6', .5], [1, '#b27fe6', 0]) + gecis('mu3', [0, '#e9c9ff', .4], [1, '#e9c9ff', 0]) + gecis('mu4', [0, '#120a1d'], [1, '#2c1a42']));

  // Filmler ve TV şovları: sinema salonu
  const perde = (x, w, yon) => cok(9, i => { const g = w / 9, X = x + i * g; return yol(`M${n0(X)} 0h${n0(g + 1)}q${yon * 10} 340 0 690h-${n0(g + 1)}q${yon * 10}-350 0-690z`, i % 2 ? '#3d1015' : '#6a1a22') + kutu(n0(X + g * .3), 0, n0(g * .16), 690, '#a13039', 'opacity=".28"'); });
  const koltuk = (y, w, c1, c2) => { let o = ''; const bas = 800 - Math.ceil(860 / w) * w; for (let x = bas; x < 1640; x += w) { const g = w * .86; o += yol(`M${n0(x)} 910V${n0(y + w * .3)}q0-${n0(w * .3)} ${n0(w * .3)}-${n0(w * .3)}h${n0(g - w * .6)}q${n0(w * .3)} 0 ${n0(w * .3)} ${n0(w * .3)}V910z`, c1) + cizgi(`M${n0(x + w * .1)} ${n0(y + w * .5)}V${n0(y + w * .34)}q0-${n0(w * .22)} ${n0(w * .22)}-${n0(w * .22)}h${n0(g - w * .64)}`, c2, 3); } return o; };
  const film = sar(`<rect width="1600" height="900" fill="#070504"/>${kutu(300, 60, 1000, 560, 'url(#fi1)')}${oval(800, 350, 830, 470, 'url(#fi3)')}
    ${kutu(344, 96, 912, 484, '#15110c')}${kutu(356, 108, 888, 460, 'url(#fi2)')}
    <g fill="none" stroke="#3b3225"><path stroke-width="3" d="M356 338H1244M800 108V568"/><circle cx="800" cy="338" r="184" stroke-width="9"/><circle cx="800" cy="338" r="158" stroke-width="5"/></g><path class="kirp" d="M800 338V108A230 230 0 0 1 1030 338z" fill="#3b3225" opacity=".28"/>
    <text x="800" y="424" text-anchor="middle" font-family="Bungee,Arial Black,sans-serif" font-size="240" fill="#1d1710">3</text>${cok(9, () => `<g class="kirp" ${gec()}>${cizgi(`M${n0(r(1230, 370))} ${n0(r(480, 120))}v${n0(r(70, 20))}`, '#4b4131', 2)}</g>`)}
    ${perde(0, 318, 1)}${perde(1282, 318, -1)}${yol('M0 0H1600V54' + cok(10, i => `q-80 74-160 0`) + 'z', '#5a151d')}${cizgi('M1600 58' + cok(10, () => 'q-80 74-160 0'), '#c49a3e', 5)}
    ${kutu(0, 640, 1600, 260, 'url(#fi4)')}${kutu(300, 616, 1000, 26, '#1c130d')}${cizgi('M300 616H1300', '#c49a3e', 3)}
    ${[70, 1530].map(x => yol(`M${x - 18} 330h36l-9 46h-18z`, '#c49a3e') + oval(x, 316, 74, 104, 'url(#fi5)')).join('')}
    ${koltuk(668, 78, '#2b0c11', '#5a1b23')}${koltuk(724, 106, '#3a1016', '#752630')}${oval(560, 748, 27, 33, '#080506')}${oval(1006, 748, 26, 32, '#080506')}${oval(1086, 754, 24, 31, '#080506')}${koltuk(800, 146, '#1a070a', '#4d161d')}`,
    gecis('fi1', [0, '#241a10'], [1, '#120c07']) + gecis('fi2', [0, '#e6dcc2'], [1, '#c2b48f']) + isik('fi3', [0, '#f0d9a0', .34], [1, '#f0d9a0', 0]) + gecis('fi4', [0, '#1b0f0b'], [1, '#050303']) + isik('fi5', [0, '#ffd98a', .5], [1, '#ffd98a', 0]));

  // Spor ve sporcu: gece maçı
  const projektor = (x, y, s) => cizgi(`M${x} ${y + 40}V420`, '#141d1a', 12 * s) + kutu(x - 74 * s, y - 40 * s, 148 * s, 84 * s, '#101715') + cok(15, i => daire(x + (i % 5 - 2) * 28 * s, y + (Math.floor(i / 5) - 1) * 26 * s, 10.5 * s, '#f4fbf0')) + oval(x, y, 330 * s, 240 * s, 'url(#sp3)');
  const seyirci = (y1, y2, egim) => { const d = { '#2f6b48': '', '#7f9187': '', '#c9d2cb': '', '#3a4a42': '' }, a = Object.keys(d); for (let y = y1; y < y2; y += 13) for (let x = 0; x < 1600; x += 13) if (r() < .72) { const e = egim * ((x - 800) / 800) ** 2; d[a[Math.floor(r() * 4)]] += `M${n0(x + r(4))} ${n0(y - e + r(4))}h6v7h-6z`; } return Object.entries(d).map(([c, p]) => yol(p, c, 'opacity=".55"')).join(''); };
  const spor = sar(`<rect width="1600" height="900" fill="url(#sp1)"/>${yol('M0 110Q800 260 1600 110V470H0z', '#0d1613')}<g>${seyirci(238, 318, 92)}</g>${yol('M0 262Q800 392 1600 262V286Q800 416 0 286z', '#1d2c26')}<g>${seyirci(372, 446, 60)}</g>
    ${yol('M0 60Q800 200 1600 60V112Q800 250 0 112z', '#17221e')}${cizgi('M0 112Q800 250 1600 112', '#5e776b', 3)}${projektor(190, 96, 1)}${projektor(1410, 96, 1)}${projektor(560, 142, .66)}${projektor(1040, 142, .66)}
    ${kutu(0, 446, 1600, 34, '#0a100e')}${cok(10, i => kutu(6 + i * 160, 450, 148, 26, ['#1f6b3a', '#dfe6e1', '#17221e'][i % 3]))}
    <rect y="480" width="1600" height="420" fill="#1c5a33"/>${cok(8, i => yol(`M${800 + (i * 2 - 8) * 92} 480h92L${800 + (i * 2 - 7) * 250} 900h-250z`, '#236b3e'))}<rect y="480" width="1600" height="420" fill="url(#sp2)"/>
    <g fill="none" stroke="#dfeee3" stroke-width="4" opacity=".85"><path d="M0 486H1600M520 486L430 576H1170L1080 486M650 486L618 520H982L950 486M690 576q110 50 220 0"/><path stroke-width="6" d="M0 846H1600"/><ellipse cx="800" cy="846" rx="330" ry="104" stroke-width="6"/></g>${oval(800, 846, 12, 5, '#dfeee3')}${oval(800, 548, 6, 3, '#dfeee3')}
    <g stroke="#e9efe9" stroke-width=".8" opacity=".5" fill="none"><path d="${cok(19, i => `M${700 + i * 11} 412L${712 + i * 9.8} 484`)}${cok(7, i => `M700 ${414 + i * 11}H900`)}"/></g>${cizgi('M696 488V408H904V488', '#f4f7f4', 7)}
    <g transform="translate(1290 770)">${oval(4, 58, 62, 12, '#000', 'opacity=".4"')}${daire(0, 0, 56, '#eef0ec')}${yol('M0-24L23-7 14 20H-14L-23-7zM0-56L20-50 0-38-20-50zM53-17L56 6 44 14 40-12zM-53-17L-56 6-44 14-40-12zM33 45L16 53 22 36 38 30zM-33 45L-16 53-22 36-38 30z', '#1b211e')}${cizgi('M0-24V-38M23-7L40-12M14 20L22 36M-14 20L-22 36M-23-7L-40-12', '#1b211e', 3)}</g>
    <g transform="translate(300 780)">${oval(4, 60, 60, 12, '#000', 'opacity=".4"')}${daire(0, 0, 56, '#b8622b')}${cizgi('M-56 0H56M0-56V56M-40-39Q-6 0-40 39M40-39Q6 0 40 39', '#2a140a', 4)}</g>`,
    gecis('sp1', [0, '#020504'], [1, '#0c1a15']) + gecis('sp2', [0, '#000', .15], [.5, '#000', .1], [1, '#000', .5]) + isik('sp3', [0, '#e8ffe9', .45], [.4, '#cfeeda', .14], [1, '#cfeeda', 0]));

  // Coğrafya: göl, sıradağlar ve balonlar
  const sirt = (y, boy, adim, c, taban = 640) => { let x = -40, d = `M-40 ${taban}V${y}`, u = false; while (x < 1640) { x += r(adim, adim * .5); u = !u; d += `L${n0(x)} ${n0(u ? y - r(boy, boy * .45) : y - r(boy * .3))}`; } return yol(d + `V${taban}z`, c); };
  const zirve = (x, y, w, h) => yol(`M${x - w} ${y}L${x - w * .32} ${y - h * .72} ${x - w * .2} ${y - h * .66} ${x} ${y - h} ${x + w * .24} ${y - h * .7} ${x + w * .36} ${y - h * .74} ${x + w} ${y}z`, '#24455a') + yol(`M${x} ${y - h}L${x + w * .24} ${y - h * .7} ${x + w * .36} ${y - h * .74} ${x + w} ${y}H${x + w * .1}L${x - w * .04} ${y - h * .5} ${x + w * .06} ${y - h * .72}z`, '#16303f') + yol(`M${x} ${y - h}L${x + w * .2} ${y - h * .75} ${x + w * .1} ${y - h * .7} ${x + w * .04} ${y - h * .6} ${x - w * .05} ${y - h * .74} ${x - w * .13} ${y - h * .62} ${x - w * .185} ${y - h * .7}z`, '#dbe9ef');
  const balon = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="yuzer" ${gec()}>${yol('M0-70C52-70 66-26 52 6 42 30 18 46 14 62H-14C-18 46-42 30-52 6-66-26-52-70 0-70z', a) + yol('M0-70C22-70 26-26 20 6 16 30 8 46 6 62H-6C-8 46-16 30-20 6-26-26-22-70 0-70z', b) + yol('M-60-20Q0-2 60-20L59-6Q0 12-59-6z', '#eef3f4', 'opacity=".75"') + cizgi('M-12 62L-9 84M12 62L9 84', '#cfd8da', 1.500) + yol('M-11 84h22l-3 17h-16z', '#6d4a28')}</g></g>`;
  const cam = (x, y, h, c) => yol(`M${x} ${y - h}l${n0(h * .16)} ${n0(h * .34)}h-${n0(h * .06)}l${n0(h * .13)} ${n0(h * .3)}h-${n0(h * .07)}l${n0(h * .15)} ${n0(h * .36)}h-${n0(h * .62)}l${n0(h * .15)}-${n0(h * .36)}h-${n0(h * .07)}l${n0(h * .13)}-${n0(h * .3)}h-${n0(h * .06)}z`, c);
  const cografya = sar(`<rect width="1600" height="900" fill="url(#co1)"/>${cok(130, () => daire(n0(r(1600)), n0(r(360)), r(1.7, .6).toFixed(1), '#dcebf2', `opacity="${r(.9, .3).toFixed(1)}"`))}
    ${[['M-40 250Q300 90 620 190T1240 120 1660 200', 80], ['M-40 330Q340 190 700 270T1300 200 1660 270', 60]].map(([d, w], i) => cizgi(d, i ? '#3f9c93' : '#4fb58f', w, `opacity=".16" class="kirp" ${gec()}`)).join('')}
    ${oval(1310, 150, 170, 150, 'url(#co3)')}${daire(1310, 150, 44, '#eaf1ef')}${daire(1296, 140, 9, '#cfdcda')}${daire(1322, 162, 12, '#cfdcda')}
    ${sirt(520, 150, 150, '#1b3a4d')}${zirve(520, 640, 420, 400)}${zirve(1130, 640, 360, 300)}${sirt(600, 110, 110, '#12293a')}${sirt(632, 50, 60, '#0b1c28')}
    <rect y="636" width="1600" height="264" fill="url(#co2)"/><g opacity=".3" transform="translate(0 1276) scale(1 -1)">${zirve(520, 640, 420, 230)}${zirve(1130, 640, 360, 170)}</g>${cok(40, () => cizgi(`M${n0(r(1600))} ${n0(640 + r(1) ** 1.5 * 190)}h${n0(r(150, 30))}`, '#8fc0cc', 1.300, 'opacity=".28"'))}${cok(11, i => oval(1310 + r(12, -12), 652 + i * i * 1.5, 9 + i * 3 * r(1.2, .7), 1.600 + i * .2, '#eaf1ef', 'opacity=".45"'))}
    ${balon(330, 210, 1.15, '#a8432f', '#d98a3a')}${balon(820, 150, .72, '#1f6f86', '#e3c46a')}${balon(1060, 270, .5, '#8a3b52', '#e6d7b0')}
    ${yol('M0 900V800Q200 760 420 830T900 860 1300 810 1600 780V900z', '#050d13')}${cok(15, i => cam(20 + i * 30 + r(14), 850 + r(24), r(190, 100), i % 2 ? '#07131b' : '#04090e'))}${cok(16, i => cam(1130 + i * 31 + r(14), 860 + r(20), r(200, 90), i % 2 ? '#07131b' : '#04090e'))}`,
    gecis('co1', [0, '#030a14'], [.45, '#0d2a40'], [.72, '#2a5b70']) + gecis('co2', [0, '#1d4456'], [1, '#050e15']) + isik('co3', [0, '#d5eae6', .4], [1, '#d5eae6', 0]));

  // Yemek ve içecek: gece pazarı
  const TABELA = { kase: c => yol('M-34 0H34Q30 30 12 34H-12Q-30 30-34 0z', c) + cizgi('M-16-8q-8-12 0-22M0-8q-8-12 0-22M16-8q-8-12 0-22', c, 4), pizza: c => yol('M-34-22Q0-40 34-22L0 38z', c) + daire(-9, -10, 6, '#120a06') + daire(11, -8, 6, '#120a06') + daire(0, 11, 5, '#120a06'), bardak: c => yol('M-22-14H22L15 38H-15z', c) + cizgi('M-26-16H26M4-16L12-40H24', c, 6) };
  const tezgah = (x, w, a, b, ne, urun) => { const n = 8, g = w / n; return kutu(x + 8, 420, w - 16, 330, '#1a0f09') + kutu(x + 16, 446, w - 32, 170, 'url(#ye2)') + kutu(x + 8, 420, 10, 340, '#3d2616') + kutu(x + w - 18, 420, 10, 340, '#3d2616')
      + cizgi(`M${x + 30} 520H${x + w - 30}`, '#3d2616', 6) + cok(Math.floor(w / 38) - 2, i => kutu(x + 44 + i * 38, 520 - [30, 40, 24][i % 3], 20, [28, 38, 22][i % 3], ['#8f3a22', '#c98d3a', '#5d6b3a', '#d8c39a'][i % 4]))
      + kutu(x - 8, 616, w + 16, 18, '#6d4325') + kutu(x, 634, w, 128, '#2f1b10') + cizgi(cok(Math.floor(w / 34), i => `M${x + 20 + i * 34} 636V760`), '#1c0f08', 3) + urun
      + cok(n, i => yol(`M${n0(x + 14 + i * (w - 28) / n)} 356h${n0((w - 28) / n + .5)}L${n0(x - 14 + (i + 1) * (w + 28) / n)} 430q-${n0((w + 28) / n / 2)} 30-${n0((w + 28) / n)} 0z`, i % 2 ? a : b)) + kutu(x + w / 2 - 74, 254, 148, 92, '#120a06') + `<rect x="${x + w / 2 - 74}" y="254" width="148" height="92" fill="none" stroke="${a}" stroke-width="5"/><g transform="translate(${x + w / 2} 300) scale(.9)">${TABELA[ne]('#ffd08a')}</g>` + oval(x + w / 2, 520, w * .7, 210, 'url(#ye3)'); };
  const buhar = (x, y) => `<g class="kirp" ${gec()}>${cizgi(`M${x} ${y}q-16-24 0-46t0-46M${x + 22} ${y}q-16-24 0-46t0-46`, '#ffe9cf', 5, 'opacity=".32" stroke-linecap="round"')}</g>`;
  const fener = (x, y, c) => cizgi(`M${x} ${y - 16}v16`, '#20130b', 3) + oval(x, y + 28, 70, 66, 'url(#ye4)') + yol(`M${x - 13} ${y}h26q17 28 0 56h-26q-17-28 0-56z`, c) + kutu(x - 13, y - 4, 26, 6, '#20130b') + kutu(x - 13, y + 54, 26, 6, '#20130b') + cizgi(`M${x - 5} ${y + 2}q-9 26 0 52M${x + 5} ${y + 2}q9 26 0 52`, '#00000040', 2);
  const tabak = (x, ic) => oval(x, 612, 46, 9, '#e9e1d2') + ic;
  const yemek = sar(`<rect width="1600" height="900" fill="url(#ye1)"/>${cok(16, i => { const w = r(150, 80), h = r(330, 160), x = i * 104 - 20; return kutu(n0(x), n0(640 - h), n0(w), n0(h + 20), i % 2 ? '#130b0a' : '#1a100d') + cok(5, () => kutu(n0(x + r(w - 24, 8)), n0(640 - r(h - 20, 40)), 12, 16, '#e0a14e', 'opacity=".45"')); })}
    ${tezgah(60, 420, '#a8431a', '#ead9bd', 'kase', tabak(160, yol('M124 606q36-52 72 0z', '#b5702f')) + buhar(150, 566) + tabak(380, yol('M346 606q34-30 68 0z', '#5d7a35') + daire(372, 594, 9, '#b8322a') + daire(390, 592, 9, '#b8322a')))}
    ${tezgah(570, 460, '#7d1f1b', '#e2c07a', 'pizza', tabak(670, oval(670, 603, 42, 9, '#d79a3f') + daire(654, 602, 5, '#a02c20') + daire(676, 600, 5, '#a02c20') + daire(690, 605, 5, '#a02c20')) + buhar(660, 584) + kutu(894, 520, 12, 92, '#9b9286') + yol('M862 536h76l-15 58h-46z', '#8a4722') + cizgi('M866 550h68M870 564h60M874 578h52', '#5b2a12', 4) + buhar(890, 512))}
    ${tezgah(1120, 420, '#2f6350', '#ead9bd', 'bardak', cok(4, i => yol(`M${1180 + i * 44} 560h30l-5 52h-20z`, ['#c4562a', '#d9a53a', '#7a9a3a', '#a8324a'][i]) + cizgi(`M${1199 + i * 44} 560l8-24`, '#efe6d6', 3)) + tabak(1440, yol('M1410 606v-24h60v24z', '#6a3a22') + yol('M1406 582h68v-10h-68z', '#efe0c8') + daire(1440, 566, 7, '#b8322a')))}
    ${cizgi('M-20 70Q400 210 800 90T1620 80M-20 150Q300 260 560 170', '#20130b', 4)}${[[90, 118], [240, 152], [400, 160], [560, 146], [720, 122], [890, 92], [1060, 72], [1230, 66], [1400, 70], [1540, 84]].map(([x, y], i) => `<g class="sallan" ${gec()}>${fener(x, y, ['#d8622c', '#e2a640', '#b8322a'][i % 3])}</g>`).join('')}
    <rect y="760" width="1600" height="140" fill="url(#ye5)"/>${cizgi(cok(5, i => `M0 ${768 + i * i * 7}H1600`) + cok(21, i => `M${800 + (i - 10) * 90} 760L${800 + (i - 10) * 150} 900`), '#0a0504', 2, 'opacity=".5"')}${cok(60, () => oval(n0(r(1560, 40)), n0(r(895, 770)), n0(r(60, 14)), 2, ['#ffb35c', '#e2703a', '#ffd9a0'][Math.floor(r(3))], `opacity="${r(.3, .08).toFixed(2)}"`))}
    ${[[525, '#0c0605'], [1078, '#0c0605']].map(([x, c]) => yol(`M${x - 24} 820v-10h48v10zM${x - 3} 812h6v52h-6zM${x - 20} 864h40v6h-40z`, c)).join('')}`,
    gecis('ye1', [0, '#080406'], [.7, '#2a130c'], [1, '#120806']) + gecis('ye2', [0, '#ffc877', .75], [1, '#8a4419', .6]) + isik('ye3', [0, '#ffb45e', .3], [1, '#ffb45e', 0]) + isik('ye4', [0, '#ffbe6b', .55], [1, '#ffbe6b', 0]) + gecis('ye5', [0, '#26140d'], [1, '#080403']));

  // Hayvanlar: gün batımında savan ve su birikintisi, önde orman yaprakları
  const akasya = (x, y, q, c) => cizgi(`M${x} ${y}Q${x - q * .06} ${y - q * .4} ${x + q * .02} ${y - q * .78}M${x - q * .02} ${y - q * .45}Q${x + q * .2} ${y - q * .6} ${x + q * .32} ${y - q * .8}M${x - q * .02} ${y - q * .5}Q${x - q * .2} ${y - q * .64} ${x - q * .34} ${y - q * .78}`, c, n0(q * .05), 'stroke-linecap="round"') + oval(n0(x), n0(y - q * .88), n0(q * .56), n0(q * .1), c) + oval(n0(x + q * .28), n0(y - q * .8), n0(q * .34), n0(q * .08), c) + oval(n0(x - q * .32), n0(y - q * .79), n0(q * .32), n0(q * .07), c);
  const zurafa = (x, y, q, c, yon = 1) => `<g transform="translate(${x} ${y}) scale(${q * yon} ${q})">${yol('M-46 0L-42 -70Q-52 -92 -40 -106Q-14 -118 18 -116L52 -226L48 -240L56 -238L60 -246L64 -237Q86 -230 92 -216L84 -210L66 -214L44 -96L42 -70L46 0H38L30 -66H-22L-36 -62L-38 0z', c)}${cok(16, i => daire(-34 + (i * 37) % 66, -74 - (i * 23) % 34, 4.6, '#8a4a1c', 'opacity=".8"'))}${cok(8, i => daire(34 + i * 3, -124 - i * 12, 3.4, '#8a4a1c', 'opacity=".8"'))}</g>`;
  const fil = (x, y, q, c, yon = 1) => `<g transform="translate(${x} ${y}) scale(${q * yon} ${q})">${yol('M-86 0V-64Q-96 -112 -56 -128Q0 -146 40 -124Q58 -142 86 -132Q112 -120 110 -86Q110 -46 118 -20L108 -16Q94 -44 90 -70Q76 -64 66 -70L60 0H34L30 -48H-26L-34 0H-58L-62 -44L-66 0z', c)}${yol('M40 -122Q66 -128 68 -98Q64 -72 48 -74Q34 -92 40 -122z', '#2a1410', 'opacity=".55"')}${yol('M92 -72Q112 -58 128 -66L126 -60Q108 -50 90 -64z', '#f2e3c4')}</g>`;
  const aslan = (x, y, q) => `<g transform="translate(${x} ${y}) scale(${q})">${yol('M-70 0L-72 -40Q-74 -66 -40 -66H20L44 0H30L10 -34H-44L-50 0z', '#a8652a')}${cizgi('M-70 -52Q-104 -56 -100 -92', '#a8652a', 6)}${daire(-100, -96, 8, '#4a2210')}${cok(14, i => daire(n0(38 + 30 * Math.cos(i * .449)), n0(-78 + 30 * Math.sin(i * .449)), 13, i % 2 ? '#5b2a12' : '#4a2210'))}${daire(38, -78, 27, '#c98238')}${oval(48, -68, 13, 9, '#e6b06a')}${daire(54, -73, 4, '#1a0b06')}${daire(36, -86, 3, '#1a0b06')}${daire(53, -88, 3, '#1a0b06')}</g>`;
  const yaprak = (x, y, boy, aci, c, d) => `<g transform="translate(${x} ${y}) rotate(${aci})">${yol(`M0 0Q${n0(-boy * .28)} ${n0(-boy * .5)} 0 ${-boy}Q${n0(boy * .28)} ${n0(-boy * .5)} 0 0z`, c)}${cizgi(`M0 0V${n0(-boy * .92)}${cok(5, i => `M0 ${n0(-boy * (.2 + i * .13))}l${n0(-boy * .1)} ${n0(-boy * .08)}M0 ${n0(-boy * (.2 + i * .13))}l${n0(boy * .1)} ${n0(-boy * .08)}`)}`, d, 3)}</g>`;
  const kusu = (x, y, q) => cizgi(`M${x - 14 * q} ${y - 5 * q}Q${x - 6 * q} ${y - 9 * q} ${x} ${y}Q${x + 6 * q} ${y - 9 * q} ${x + 14 * q} ${y - 5 * q}`, '#2a0f0c', 3 * q, 'stroke-linecap="round"');
  const hayvan = sar(`<rect width="1600" height="900" fill="url(#ha1)"/>${daire(800, 470, 330, 'url(#ha2)')}${daire(800, 470, 118, '#ffd27a')}${cok(5, i => kutu(610 + i * 22, 430 + i * 26, 380 - i * 44, 5, '#e8733a', 'opacity=".55"'))}
    ${yol('M0 520Q160 440 300 500T640 520Q800 430 960 520T1330 480T1600 520V640H0z', '#6b2c22')}${yol('M560 520L690 420Q720 400 750 416L800 440L850 412Q880 398 908 420L1040 520z', '#57231d')}${yol('M690 420Q720 400 750 416L770 428L742 440L720 430L700 446z', '#f0c9a0', 'opacity=".5"')}
    ${yol('M0 560Q400 520 800 548T1600 540V900H0z', '#3f2012')}${yol('M0 640Q500 590 900 626T1600 610V900H0z', '#2c190d')}
    ${akasya(250, 610, 230, '#1f0f0a')}${akasya(1340, 600, 260, '#1f0f0a')}${akasya(1080, 566, 110, '#331712')}${akasya(520, 566, 90, '#331712')}
    ${zurafa(420, 640, 1.05, '#c98a42')}${zurafa(520, 628, .74, '#b97b38', -1)}${fil(1130, 652, 1.25, '#5c4f4e', -1)}${fil(1286, 640, .72, '#54474a', -1)}
    ${oval(800, 742, 430, 62, '#7a3a24')}${oval(800, 744, 408, 52, 'url(#ha3)')}${cok(12, i => oval(n0(r(1100, 500)), n0(r(780, 712)), n0(r(80, 30)), 3, '#ffe0a0', 'opacity=".4"'))}
    ${cok(3, i => { const x = 640 + i * 54; return cizgi(`M${x} 742v-46M${x + 9} 742v-46`, '#e88a94', 3) + oval(x + 5, 688, 22, 12, '#f0a0a8') + cizgi(`M${x + 22} 684Q${x + 42} 664 ${x + 26} 648Q${x + 18} 636 ${x + 32} 630`, '#f0a0a8', 6) + cizgi(`M${x + 32} 630l9 7`, '#1a0b06', 4); })}
    ${yol('M990 742q14 -16 60 -14q66 2 104 14q-74 12 -164 0z', '#33421f')}${daire(1016, 726, 6, '#f2d23a')}${daire(1017, 726, 2.6, '#0a0a05')}
    ${yol('M250 800Q360 730 500 770L560 820H210z', '#1c110a')}${aslan(400, 776, 1.35)}
    ${[[330, 210, 1], [390, 180, .8], [440, 224, .9], [1180, 190, 1], [1240, 226, .8], [1130, 240, .7]].map(a => kusu(...a)).join('')}
    ${cok(70, () => { const x = r(1600), y = r(890, 790), b = r(46, 16); return cizgi(`M${n0(x)} ${n0(y)}q${n0(r(9, -9))} ${n0(-b * .6)} ${n0(r(16, -16))} ${n0(-b)}`, r() < .5 ? '#6b4a1c' : '#3d3414', 3); })}
    ${[[-20, 940, 330, 14, '#12351d', '#1f5a30'], [60, 960, 300, 38, '#1a4a28', '#2b6f3c'], [-30, 860, 260, 58, '#0e2a17', '#1c4c29'], [1620, 940, 340, -14, '#12351d', '#1f5a30'], [1540, 965, 300, -38, '#1a4a28', '#2b6f3c'], [1630, 850, 260, -60, '#0e2a17', '#1c4c29'], [-30, -30, 300, 140, '#12351d', '#1f5a30'], [120, -40, 220, 165, '#1a4a28', '#2b6f3c'], [1630, -30, 300, -140, '#12351d', '#1f5a30'], [1480, -40, 220, -165, '#1a4a28', '#2b6f3c']].map(a => yaprak(...a)).join('')}`,
    gecis('ha1', [0, '#3a1430'], [.35, '#a53a2c'], [.62, '#f0913a'], [1, '#4a1d12']) + isik('ha2', [0, '#fff0b8', .85], [1, '#ff9a3a', 0]) + gecis('ha3', [0, '#e88a48'], [1, '#6b3a5a']));

  // RC'30: gece kampüsü. Sütunlu eski okul binası, ağaçlar, arkada Boğaz ve köprü
  const agac = (x, y, q, c) => kutu(x - q * .07, y - q * .5, q * .14, q * .6, '#05080a') + cok(7, i => oval(n0(x + r(q * .42, -q * .42)), n0(y - q * (.6 + r(.62))), n0(q * r(.4, .26)), n0(q * r(.32, .22)), c));
  const pencereler = (x, y, n, ara, w, h, oran) => cok(n, i => { const yan = r() < oran, X = x + i * ara; return kutu(X - 4, y - 4, w + 8, h + 8, '#2b3436') + kutu(X, y, w, h, yan ? '#f2cd84' : '#10191c') + cizgi(`M${X + w / 2} ${y}v${h}M${X} ${y + h * .45}h${w}`, '#2b3436', 3) + kutu(X - 7, y + h + 4, w + 14, 5, '#4b585a'); });
  const okul = sar(`<rect width="1600" height="900" fill="url(#ok1)"/>${cok(70, () => daire(n0(r(1600)), n0(r(360)), r(1.6, .5).toFixed(1), '#dfeef0', `opacity="${r(.8, .2).toFixed(2)}"`))}
    ${daire(1290, 150, 120, 'url(#ok2)')}${daire(1290, 150, 40, '#e8efe4')}${daire(1276, 142, 37, '#cfdcd2', 'opacity=".5"')}
    ${yol('M0 520Q200 455 420 490T820 480T1240 470T1600 500V640H0z', '#0b1c20')}${cok(80, () => kutu(n0(r(1600)), n0(r(560, 500)), 3, 3, '#f0c878', `opacity="${r(.8, .3).toFixed(2)}"`))}
    ${kutu(0, 560, 1600, 90, '#0d2a30')}${cizgi('M0 520H1600', '#2f6a70', 5)}${cizgi('M-60 420Q75 560 210 372Q800 690 1390 372Q1525 560 1660 420', '#3d8288', 4)}${cizgi(cok(39, i => { const x = 230 + i * 30, u = (x - 800) / 590; return `M${x} ${n0(531 - 159 + u * u * 159 > 520 ? 520 : 372 + 159 * (1 - u * u))}V520`; }), '#2f6a70', 1.5)}${[[210, 372], [1390, 372]].map(([x, y]) => kutu(x - 9, y - 6, 18, 200, '#1b444a') + daire(x, y - 10, 4, '#ff6b5a')).join('')}${cok(40, i => daire(i * 41, 517, 2.4, '#ffe2a0'))}
    ${yol('M0 650Q400 600 800 612T1600 640V900H0z', '#0c1512')}
    ${kutu(330, 330, 940, 330, '#56605f')}${kutu(330, 330, 940, 330, 'url(#ok3)')}${kutu(314, 316, 972, 18, '#7d8987')}${kutu(330, 494, 940, 9, '#71807d')}${yol('M350 316L390 262H1210L1250 316z', '#202b2d')}
    ${pencereler(362, 366, 4, 62, 34, 92, .7)}${pencereler(1016, 366, 4, 62, 34, 92, .6)}${pencereler(362, 530, 4, 62, 34, 92, .6)}${pencereler(1016, 530, 4, 62, 34, 92, .75)}
    ${kutu(612, 330, 376, 330, '#3c4746')}${pencereler(664, 372, 5, 60, 32, 92, .9)}${kutu(752, 540, 96, 120, '#f4cf8a')}${cizgi('M800 540V660M752 576H848', '#3a2f1c', 5)}${oval(800, 660, 250, 70, 'url(#ok4)')}
    ${yol('M586 330L800 214L1014 330z', '#8b9793')}${yol('M640 318L800 232L960 318z', '#4c5755')}${daire(800, 286, 21, '#e9e4d0')}${cizgi('M800 286V273M800 286L809 291', '#20282a', 3)}${kutu(586, 326, 428, 22, '#a5b0ab')}
    ${cok(6, i => { const x = 612 + i * 70; return kutu(x - 5, 348, 36, 10, '#b4beb8') + kutu(x, 358, 26, 290, '#99a5a0') + kutu(x + 17, 358, 9, 290, '#66726f') + kutu(x - 6, 646, 38, 14, '#b4beb8'); })}
    ${cok(5, i => kutu(576 - i * 16, 660 + i * 13, 448 + i * 32, 13, i % 2 ? '#7c8885' : '#929e99'))}${yol('M560 725H1040L1330 900H270z', '#2a3432')}${yol('M700 725H900L1010 900H590z', 'url(#ok5)')}
    ${cizgi('M800 214V130', '#a5b0ab', 4)}${yol('M802 132q26-10 48 2t44 0v30q-22 10-44 0t-48 2z', '#1f8a86')}
    ${[[120, 760, 300, '#07110f'], [250, 720, 220, '#0a1815'], [1480, 770, 310, '#07110f'], [1350, 720, 210, '#0a1815'], [30, 880, 260, '#040a09'], [1580, 890, 250, '#040a09']].map(a => agac(...a)).join('')}
    ${[[470, 800], [1130, 800]].map(([x, y]) => daire(x, y - 150, 90, 'url(#ok2)') + kutu(x - 4, y - 140, 8, 140, '#05080a') + daire(x, y - 150, 13, '#ffe6ac') + kutu(x - 14, y - 6, 28, 9, '#05080a')).join('')}`,
    gecis('ok1', [0, '#02090b'], [.5, '#0b2a2f'], [.7, '#1b4a4c'], [1, '#081512']) + isik('ok2', [0, '#ffeec0', .5], [1, '#ffeec0', 0]) + gecis('ok3', [0, '#0b1a1c', .15], [1, '#050b0c', .65]) + isik('ok4', [0, '#ffd48a', .45], [1, '#ffd48a', 0]) + gecis('ok5', [0, '#8a7a52', .7], [1, '#2a3432', .3]));

  // ---------- Tahtanın ortası (0-100). Renkler seçilen türden gelir. ----------
  const orta = ic => `<svg class="orta" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="or1"><stop offset="0" style="stop-color:var(--sun);stop-opacity:.6"/><stop offset="1" style="stop-color:var(--sun);stop-opacity:0"/></radialGradient></defs><rect width="100" height="100" fill="url(#or1)"/><g fill="none" style="stroke:var(--vurgu)" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round">${ic}</g><path d="M3 3H97V97H3zM3 10L10 3M90 3L97 10M97 90L90 97M10 97L3 90" fill="none" stroke="#c9ccd4" stroke-width=".4" opacity=".5"/></svg>`;
  const halka = (q, w = .8, ek = '') => `<circle cx="50" cy="50" r="${q}" stroke-width="${w}" ${ek}/>`, isin = (n, a, b, f = 0) => cok(n, i => { const t = (i + f) * 2 * Math.PI / n; return `M${(50 + a * Math.cos(t)).toFixed(1)} ${(50 + a * Math.sin(t)).toFixed(1)}L${(50 + b * Math.cos(t)).toFixed(1)} ${(50 + b * Math.sin(t)).toFixed(1)}`; });
  const ORTA = [
    orta(cok(9, i => halka(30 + i * 1.7, i % 3 ? .25 : .7)) + halka(45, 1.2) + '<path stroke-width="1.6" d="M88 12L84 34 74 41"/><circle cx="88" cy="12" r="3.500"/>'),
    orta(halka(43, 1.4) + halka(39, .4) + '<g stroke="none" fill="currentColor" class="patiz"><path d="M50 50C41 50 33 59 33 67 33 75 41 76 50 73 59 76 67 75 67 67 67 59 59 50 50 50z"/><ellipse cx="29" cy="50" rx="6" ry="8.500" transform="rotate(-28 29 50)"/><ellipse cx="42" cy="36" rx="6.500" ry="9.500" transform="rotate(-8 42 36)"/><ellipse cx="58" cy="36" rx="6.500" ry="9.500" transform="rotate(8 58 36)"/><ellipse cx="71" cy="50" rx="6" ry="8.500" transform="rotate(28 71 50)"/></g>'),
    orta(halka(43, 1.4) + halka(39, .4) + cok(6, i => { const t = i * Math.PI / 3 + Math.PI / 6; return `<circle cx="${(50 + 32 * Math.cos(t)).toFixed(1)}" cy="${(50 + 32 * Math.sin(t)).toFixed(1)}" r="6.500"/>`; }) + `<path stroke-width="1.4" d="${isin(48, 45, 46.500)}"/>`),
    orta('<path d="M8 50H92M8 8H92V92H8zM30 8V20H70V8M30 92V80H70V92M42 8V12H58V8M42 92V88H58V92"/>' + halka(30, 1.2) + '<path d="M40 20Q50 27 60 20M40 80Q50 73 60 80"/>'),
    orta(halka(43, 1.4) + [14, 28].map(a => `<ellipse cx="50" cy="50" rx="${a}" ry="43" stroke-width=".5"/><ellipse cx="50" cy="50" rx="43" ry="${a}" stroke-width=".5"/>`).join('') + `<path stroke-width=".5" d="M7 50H93M50 7V93"/><path stroke-width=".9" d="${isin(24, 44.500, 47)}"/><path stroke-width="1.2" d="M50 2L53 8H47zM50 98L47 92H53zM2 50L8 47V53zM98 50L92 53V47z"/>`),
    orta(halka(36, 1.4) + halka(31, .5) + '<path stroke-width="1.5" d="M7 22V38Q7 44 11 44V80M11 22V44M15 22V38Q15 44 11 44M89 80V22Q97 34 93 54H89"/>' + halka(38.500, .3)),
    orta(cok(6, i => { const t = i * Math.PI / 3 - Math.PI / 2, x = (50 + 38 * Math.cos(t)).toFixed(1), y = (50 + 38 * Math.sin(t)).toFixed(1); return `<g transform="translate(${x} ${y})"><path stroke-width=".6" d="M-7-7H7V7H-7z"/>${['<path d="M-1.500 3.500V-4L4-5V2.500"/><circle cx="-3" cy="3.500" r="1.600"/><circle cx="2.500" cy="2.500" r="1.600"/>', '<path d="M-4.500-2H4.500V4.500H-4.500zM-4.500-2L-3.500-4.500H4.500V-2M-1.500-2L-.500-4.500M1.500-2L2.500-4.500"/>', '<circle r="4.500"/><path d="M0-1.800L1.800-.500 1 1.700H-1L-1.800-.500zM0-1.800V-4.500M1.800-.500L4.200-1.400M1 1.700L2.600 3.600M-1 1.700L-2.600 3.600M-1.800-.500L-4.200-1.400"/>', '<circle r="4.500"/><ellipse rx="2" ry="4.500"/><path d="M-4.500 0H4.500"/>', '<path d="M-2.500 5V-5M-4.300-5V-2Q-4.300-.500-2.500-.500-.700-.500-.700-2V-5M2.500 5V-5Q5-3 4 .500H2.500"/>', '<g fill="currentColor" stroke="none" class="patiz"><path d="M0-.500C-2.500-.500-4 1.500-4 3.200-4 5.200-1.800 5.200 0 4.500 1.800 5.200 4 5.200 4 3.200 4 1.500 2.500-.500 0-.500z"/><circle cx="-4.300" cy="-.600" r="1.300"/><circle cx="-1.700" cy="-3.400" r="1.400"/><circle cx="1.700" cy="-3.400" r="1.400"/><circle cx="4.300" cy="-.600" r="1.300"/></g>'][i]}</g>`; }) + '<path stroke-width=".5" d="M50.0 12.0L82.9 31.0L82.9 69.0L50.0 88.0L17.1 69.0L17.1 31.0z"/><path stroke-width="1.2" d="M50.0 18.0L77.7 34.0L77.7 66.0L50.0 82.0L22.3 66.0L22.3 34.0z"/>'),
    orta(halka(44, 1.2) + halka(40.500, .4) + `<path stroke-width=".9" d="${isin(30, 41.500, 43)}"/>` + '<path stroke-width="1.5" d="M50 22L80 36 50 50 20 36z"/><path stroke-width="1.2" d="M32 42V55Q50 65 68 55V42M50 36L74 41V58"/><path d="M72 58h4l1 7h-6z"/><path stroke-width="1.8" d="M36 70H44L39.500 75Q45 75 44 79.500 42 84 36 82M56 70Q50 70 50 76.500 50 83 56 83 62 83 62 76.500 62 70 56 70"/>'),
  ];
  return { HARITA: [muzik, hayvan, film, spor, cografya, yemek, sokak, okul], ORTA };
})();
