/* 게임 그림 조각 — 전부 직접 그린 벡터(층별). 상자는 뚜껑·리본·속·카드·몸통이 따로라서 실제로 열린다 (12-10) */
var ART = (function () {
  /* 전나무 능선: 씨앗 고정이라 볼 때마다 같은 숲 */
  function ridge(seed, base, lo, hi, step, w) {
    var s = seed, d = '', x = -20, n = function (v) { return v.toFixed(1); };
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    while (x < w + 20) {
      var h = lo + r() * (hi - lo), b = step * (0.85 + r() * 0.4), y = base + 14, W = [0.5, 0.39, 0.27], T = [0.06, 0.34, 0.6], U = [0.46, 0.7, 1], L = '', R = '';
      for (var k = 0; k < 3; k++) { var a = b * W[k], u = k < 2 ? b * W[k] * 0.42 : 0; L += 'L' + n(x - a) + ' ' + n(y - h * T[k]) + 'L' + n(x - u) + ' ' + n(y - h * U[k]); R = 'L' + n(x + u) + ' ' + n(y - h * U[k]) + 'L' + n(x + a) + ' ' + n(y - h * T[k]) + R; }
      d += 'M' + n(x - 2) + ' ' + y + L + R + 'L' + n(x + 2) + ' ' + y + 'Z'; x += b * (0.62 + r() * 0.5);
    }
    return d;
  }
  function scene() {
    return '<svg class="scn" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<rect x="-600" width="1600" height="844" fill="url(#sky)"/>' +
      '<g class="l1"><path d="' + ridge(11, 486, 50, 92, 30, 390) + '" fill="#1B5E47"/></g>' +
      '<g class="l2"><path d="' + ridge(37, 510, 84, 150, 54, 390) + '" fill="#0E3D2E"/></g>' +
      '<path d="M-20 512C70 484 150 500 215 506S340 486 410 504V900H-20Z" fill="url(#gnd)"/>' +
      '<path d="M-20 600C60 572 120 590 190 606S330 596 410 570V900H-20Z" fill="#fff" opacity=".28"/></svg>';
  }
  var STARP = 'M0-10 2.9-3.7 9.8-2.9 4.7 1.8 6.1 8.6 0 5.2-6.1 8.6-4.7 1.8-9.8-2.9-2.9-3.7Z';
  function star(x, y, k, f) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="' + STARP + '" fill="' + f + '" stroke="' + f + '" stroke-width="2.4" stroke-linejoin="round"/>'; }
  function box() {
    return '<svg class="bx" viewBox="0 0 240 250" aria-hidden="true">' +
      '<g class="bx-in"><path d="M34 112H206L212 132H28Z" fill="#4E0816"/></g>' +
      '<g class="bx-card"><rect x="72" y="62" width="96" height="136" rx="10" fill="#7E1024"/><rect x="78" y="68" width="84" height="124" rx="6" fill="none" stroke="#FFC63F" stroke-width="2.5"/>' + star(120, 112, 1.9, '#FFC63F') + '</g>' +
      '<g class="bx-body"><path d="M28 130H212V226Q212 236 202 236H38Q28 236 28 226Z" fill="#CF2240"/><path d="M164 130H212V226Q212 236 202 236H164Z" fill="#AE1730"/><path d="M28 130H212V142H28Z" fill="#8C1025"/><path d="M28 220H212V226Q212 236 202 236H38Q28 236 28 226Z" fill="#8C1025" opacity=".55"/>' +
      '<path d="M103 130H137V236H103Z" fill="#FFF0D2"/><path d="M126 130H137V236H126Z" fill="#E6CFA2"/><path d="M103 130H137V142H103Z" fill="#CDB486"/></g>' +
      '<g class="bx-lid"><path d="M36 76H204L226 98H14Z" fill="#F0586F" stroke="#F0586F" stroke-width="3" stroke-linejoin="round"/><path d="M12 98H228V126Q228 132 222 132H18Q12 132 12 126Z" fill="#E0304C"/><path d="M170 98H228V126Q228 132 222 132H170Z" fill="#C01D38"/><path d="M12 98H228V102H12Z" fill="#F58294" opacity=".7"/>' +
      '<path d="M107 76H133L138 98V132H102V98Z" fill="#FFF0D2"/><path d="M126 76H133L138 98V132H127V98Z" fill="#E6CFA2"/>' +
      '<path d="M117 74C96 36 52 30 52 54 52 78 92 80 117 76Z" fill="#FFF0D2"/><path d="M110 70C96 50 70 44 69 56 69 68 92 72 110 72Z" fill="#CDB486"/>' +
      '<path d="M123 74C144 36 188 30 188 54 188 78 148 80 123 76Z" fill="#FFF0D2"/><path d="M130 70C144 50 170 44 171 56 171 68 148 72 130 72Z" fill="#CDB486"/>' +
      '<rect x="106" y="58" width="28" height="26" rx="9" fill="#FFF8E8"/><path d="M123 58H125Q134 58 134 67V75Q134 84 125 84H123Z" fill="#E6CFA2"/></g></svg>';
  }
  function stand() {
    return '<svg class="std" viewBox="0 0 320 110" aria-hidden="true"><ellipse cx="160" cy="74" rx="158" ry="34" fill="#0B3427" opacity=".22"/>' +
      '<path d="M18 36V62C18 84 82 98 160 98S302 84 302 62V36Z" fill="#0F4A36"/><path d="M226 36H302V62C302 78 270 89 226 94Z" fill="#0A3727"/>' +
      '<path d="M18 58C18 80 82 94 160 94S302 80 302 58V64C302 86 238 100 160 100S18 86 18 64Z" fill="#FFC63F"/>' +
      '<ellipse cx="160" cy="36" rx="142" ry="30" fill="#1F7155"/><ellipse cx="160" cy="33" rx="130" ry="25" fill="#2A8767"/><ellipse cx="160" cy="37" rx="52" ry="8" fill="#17513E"/></svg>';
  }
  /* 아이콘: 24칸, 두 톤. 탭·점수판·선물이 모두 같은 규칙 */
  var I = {
    star: '<path d="M12 2.2 14.9 8.6 21.8 9.4 16.7 14.1 18.1 20.9 12 17.5 5.9 20.9 7.3 14.1 2.2 9.4 9.1 8.6Z" fill="#FFC63F" stroke="#FFC63F" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 2.2 14.9 8.6 21.8 9.4 16.7 14.1 18.1 20.9 12 17.5Z" fill="#EFA51F"/>',
    box: '<path d="M4 11H20V19.5Q20 21 18.5 21H5.5Q4 21 4 19.5Z" fill="var(--a)"/><path d="M2.8 7H21.2V11.6H2.8Z" fill="var(--a)"/><path d="M4 11.6H20V13H4Z" fill="var(--b)"/><path d="M10.4 7H13.6V21H10.4Z" fill="var(--b)"/><path d="M12 6.6C10 2 5.4 2.4 6 5 6.4 6.7 9.6 7 12 6.6ZM12 6.6C14 2 18.600 2.4 18 5 17.6 6.700 14.4 7 12 6.6Z" fill="var(--a)"/>',
    find: '<circle cx="10.4" cy="10.4" r="7.4" fill="var(--a)"/><circle cx="10.4" cy="8.6" r="2.3" fill="var(--b)"/><path d="M6.200 14.4C6.4 11.8 8 11.4 10.4 11.4S14.400 11.8 14.600 14.4Q12.700 15.800 10.4 15.8T6.200 14.4Z" fill="var(--b)"/><path d="M16.2 16.2 20.6 20.6" stroke="var(--a)" stroke-width="3.4" stroke-linecap="round"/>',
    dex: '<rect x="8.6" y="3" width="11.4" height="16" rx="2" transform="rotate(12 14 11)" fill="var(--a)" opacity=".5"/><rect x="3.6" y="3.6" width="12.4" height="17" rx="2" fill="var(--a)"/><path d="M9.8 8 11.100 10.700 14 11.100 11.900 13.100 12.500 16 9.800 14.600 7.100 16 7.700 13.100 5.600 11.100 8.500 10.700Z" fill="var(--b)"/>',
    gift: '<path d="M5 8H19L20.400 19.400Q20.500 21 19 21H5Q3.500 21 3.600 19.400Z" fill="var(--a)"/><path d="M8.600 10V6.600A3.400 3.400 0 0 1 15.400 6.600V10" fill="none" stroke="var(--a)" stroke-width="2"/><path d="M12 11 13.200 13.600 16 13.900 13.900 15.800 14.500 18.600 12 17.200 9.500 18.600 10.100 15.800 8 13.900 10.800 13.600Z" fill="var(--b)"/>',
    menu: '<path d="M5 7H19M5 12H19M5 17H19" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    x: '<path d="M6.500 6.500 17.500 17.500M17.500 6.500 6.500 17.500" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    plus: '<path d="M12 5.500V18.500M5.500 12H18.500" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
    qr: '<path d="M3 9V5Q3 3 5 3H9M15 3H19Q21 3 21 5V9M21 15V19Q21 21 19 21H15M9 21H5Q3 21 3 19V15" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path d="M7.500 7.500H11V11H7.500ZM13 7.500H16.500V11H13ZM7.500 13H11V16.500H7.500ZM13 13H14.800V14.800H13ZM14.800 14.800H16.500V16.500H14.800Z" fill="currentColor"/>',
    ok: '<path d="M5 12.500 10 17.500 19.500 7" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>',
    hand: '<path d="M9 21C6.500 19 4.400 16 4 14.500 3.600 13 5.400 12.200 6.600 13.400L8 14.800V4.600A1.700 1.700 0 0 1 11.400 4.600V10.200L17.200 11.400Q19.600 12 19.400 14.200L18.600 18.600Q18.200 21 16 21Z" fill="#fff" stroke="#12352B" stroke-width="1.500" stroke-linejoin="round"/>',
    snack: '<circle cx="12" cy="12.400" r="8.800" fill="#D9974E"/><path d="M12 3.600A8.800 8.800 0 0 1 12 21.200 10.500 10.500 0 0 0 12 3.600Z" fill="#BE7B35"/><circle cx="9" cy="9.400" r="1.500" fill="#6B3A17"/><circle cx="14.400" cy="10.600" r="1.300" fill="#6B3A17"/><circle cx="8.600" cy="14.800" r="1.300" fill="#6B3A17"/><circle cx="13.600" cy="16" r="1.500" fill="#6B3A17"/>',
    mini: '<circle cx="12" cy="5" r="2.600" fill="none" stroke="#8C9AA0" stroke-width="1.800"/><path d="M12 7.400V9.400" stroke="#8C9AA0" stroke-width="1.800"/><circle cx="12" cy="15" r="6.600" fill="#3F7FDB"/><path d="M12 8.400A6.600 6.600 0 0 1 12 21.600 8 8 0 0 0 12 8.400Z" fill="#2E63B3"/><path d="M12 11 13.200 13.600 16 13.900 13.900 15.700 14.500 18.500 12 17.100 9.500 18.500 10.100 15.700 8 13.900 10.800 13.600Z" fill="#fff"/>',
    minifig: '<path d="M4.500 19.500H19.500V21Q19.500 22 18.500 22H5.500Q4.500 22 4.500 21Z" fill="#0F4A36"/><ellipse cx="12" cy="19.500" rx="7.500" ry="1.700" fill="#2A8767"/><path d="M10.200 14.500H11.800V19.500H9.800ZM12.200 14.500H13.800L14.200 19.500H12.200Z" fill="#17382E"/><path d="M9 9.800H15L15.400 15.400H8.600Z" fill="#D3203C"/><path d="M9.200 10 6.200 13.400M14.800 10 18 7" stroke="#D3203C" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="6" r="3.900" fill="#FFD9B5"/><path d="M8 6.400C7.400 2.800 9.600 1.200 12 1.200S16.600 2.800 16 6.400L14.600 4.600 8.900 4.800Z" fill="#17382E"/>'
  };
  function icon(n, c) { return '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }
  /* 카드 뒷면: 마름모 무늬 + 얇은 선 + 별 하나 */
  var back = '<svg class="kb" viewBox="0 0 200 288" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="288" rx="15" fill="#FFF3DA"/><rect x="7" y="7" width="186" height="274" rx="10" fill="url(#lat)"/><rect x="14" y="14" width="172" height="260" rx="6" fill="none" stroke="#FFC63F" stroke-width="2"/><circle cx="100" cy="144" r="42" fill="#7A0D22"/><circle cx="100" cy="144" r="36" fill="none" stroke="#FFC63F" stroke-width="2"/>' + star(100, 145, 2.2, '#FFC63F') + '</svg>';
  /* 색·무늬 정의는 한 번만: 숨긴 화면 안에 두면 다른 곳에서 안 보임 */
  document.write('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071E1B"/><stop offset=".62" stop-color="#14503C"/></linearGradient><linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDE9E2"/><stop offset="1" stop-color="#9DBBAF"/></linearGradient><pattern id="lat" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="20" height="20" fill="#8E1229"/><rect width="10" height="10" fill="#9C1831"/><rect x="10" y="10" width="10" height="10" fill="#9C1831"/></pattern></defs></svg>');
  return { scene: scene, box: box, stand: stand, icon: icon, back: back };
})();
