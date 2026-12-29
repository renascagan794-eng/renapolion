// Karakterlerin düz çizimleri (3D açılamazsa bunlar görünür). Haritalar sahneler.js içinde.
const TEMALAR = (() => {
  const p = (d, c, ek = '') => `<path d="${d}" fill="${c}" ${ek}/>`;
  const cizgi = (d, c, w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const d = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const fon = c => `<rect width="100" height="100" fill="${c}"/>`;
  const govde = c => p('M4 100C5 80 26 77 39 70h22c13 7 34 10 35 30z', c);
  const kafa = (c, golge) => p('M40 56h20v14L50 79 40 70z', golge) + `<ellipse cx="26" cy="46" rx="4.500" ry="7" fill="${golge}"/><ellipse cx="74" cy="46" rx="4.500" ry="7" fill="${golge}"/>` + p('M27 38C27 14 73 14 73 38 74 58 64 71 50 71 36 71 26 58 27 38z', c);
  const goz = (r = '#2a1a12', y = 45) => `<ellipse cx="39.500" cy="${y}" rx="5" ry="3.800" fill="#fff"/><ellipse cx="60.500" cy="${y}" rx="5" ry="3.800" fill="#fff"/>` + d(40, y, 2.7, r) + d(60, y, 2.7, r);
  const kas = (c, ic = 38, dis = 38, w = 3.2) => cizgi(`M33 ${dis}Q39 ${Math.min(ic, dis) - 2} 45 ${ic}M67 ${dis}Q61 ${Math.min(ic, dis) - 2} 55 ${ic}`, c, w);
  const burun = c => cizgi('M50 47 47 55h6', c, 2.2);
  const agiz = (yol = 'M42 63Q50 66 58 63', c = '#7a3428') => cizgi(yol, c, 2.4);

  const sac = c => p('M25 40C22 8 78 8 75 40 66 27 34 27 25 40z', c);
  const kisi = (f, ust, ten, golge, saci, ek = '') => ({ svg: fon(f) + govde(ust) + kafa(ten, golge) + sac(saci) + kas(saci) + goz() + burun(golge) + agiz() + ek });

  const sokak = [
    kisi('#b9bdc6', '#1b1c20', '#b9835f', '#94644a', '#15110f', d(26, 47, 2.6, '#fff') + d(74, 47, 2.6, '#fff')),
    kisi('#8ed8b8', '#2f4a35', '#e3b08c', '#bd8866', '#2a1d17', p('M28 50Q50 58 72 50 72 82 50 82T28 50z', '#4a3022') + p('M40 61h20q-3 8-10 8t-10-8z', '#fff') + cizgi('M31 45a8.500 7 0 1 0 17 0 8.500 7 0 1 0-17 0M52 45a8.500 7 0 1 0 17 0 8.500 7 0 1 0-17 0M48 43h4', '#d5d9e0', 1.6)),
    kisi('#c9b48a', '#dddbd5', '#dda988', '#b58362', '#1a1412', cizgi('M31 45a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M52 45a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M48 44h4', '#aeb2ba', 1.6)),
    kisi('#f2b84a', '#b67a1c', '#e2ae8d', '#bd8866', '#16110f', p('M29 52Q50 60 71 52 70 79 50 79T29 52z', '#1c1411') + p('M40 61h20q-3 8-10 8t-10-8z', '#fff')),
    kisi('#6fc3ec', '#2c5288', '#d2976f', '#a8734f', '#1d1613', p('M40 57Q50 53 60 57L58 74 50 80 42 74z', '#211915') + p('M43 61h14q-2 6-7 6t-7-6z', '#fff')),
    kisi('#3a0a13', '#741626', '#dcae92', '#b98368', '#7a3c1c'),
    kisi('#d8c8f0', '#a98bd6', '#e6b795', '#c08e6c', '#5a3320', p('M25 38C16 60 18 82 22 90h9C27 72 28 55 29 40zM75 38c9 22 7 44 3 52h-9c4-18 3-35 2-50z', '#5a3320')),
    kisi('#ffc2d9', '#ef6a9d', '#a56a45', '#7d4c2e', '#1a1210', [[24, 30], [20, 44], [22, 58], [34, 16], [50, 11], [66, 16], [76, 30], [80, 44], [78, 58]].map(([x, y]) => d(x, y, 9, '#1a1210')).join('')),
    kisi('#bfeee8', '#1fa99c', '#f0c6a8', '#cf9c7a', '#d3a559', p('M72 22c18 2 20 30 10 50-3-14-4-30-10-40z', '#d3a559')),
    kisi('#ffd0a3', '#ee7a22', '#6d4229', '#4a2b19', '#0f0b0a'),
  ];

  return {
    sokak: { kisiler: sokak },
  };
})();
