/* 산타의 비밀 요원 찾기 — 공통 (서버 호출·카드 이름·효과음) */
var API = 'https://asia-northeast3-psbjeju-kuji.cloudfunctions.net/';
function api(fn, data) {
  return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: data || {} }) })
    .then(function (r) { return r.json().catch(function () { return { error: { message: '연결이 안 돼요' } }; }); })
    .then(function (j) { if (j.error) { var e = new Error(j.error.message || '다시 해 주세요'); e.status = j.error.status; throw e; } return j.result; },
      function (e) { if (e && e.message && !/fetch/i.test(e.message)) throw e; throw new Error('인터넷 연결을 확인해 주세요'); });
}
/* 카드 40종 (agent_cfg.json weights 순서와 같음). 등급: 일반 < 레어 < 플래티넘 < 전설. 20~33 동물 이모티콘, 34~39 마스코트 의상 (12-02) */
var CARDS = ['말랑말랑젤리', '볼빵빵개굴', '해골딸깍이', '몽둥이배달원', '덩치큰순둥이', '딸기우유백작', '활쏘는뽀짝이', '철컹철컹기사', '방패가본체', '조선힙합도령',
  '댕댕무사님', '모험하다길잃음', '주문까먹은법사', '귤나라최종보스', '돌하르방철벽왕', '왕관이본체', '냥냥제국황제', '방패들고돌격', '빨간물약박사', '맨몸으로우주정복',
  '당근도둑토끼', '겨울잠포기곰', '삐약대장', '꿀꿀간식왕', '찹쌀떡물범', '해바라기씨부자', '뒤뚱뒤뚱펭귄', '잠꾸러기코알라', '썰매끄는시바', '꾀돌이여우',
  '라면아닌너구리', '대나무부자판다', '어흥산타호랑이', '갈기뽀글사자', '산타알바중', '코빨간신입', '보물지도해적', '눈부신비밀요원', '가게간판스타', '보물찾아신남'];
var GRADE = (function (g) { var m = { C: 'common', R: 'rare', P: 'plat', L: 'legend' }; return g.split('').map(function (c) { return m[c]; }); })('CCCCCRRCCRRCRLPPPRRLCCCCCCCCRRRRRPPPPPLL');
var NCARD = CARDS.length;
var RARE = function (i) { return GRADE[i] || 'common'; };
/* 별 하나로 통일(12-09, 서버 agent_cfg stars·starShop과 같음): 카드마다 별 — 일반 1 · 레어 2 · 플래티넘 10 · 레전드 50.
   모은 별로 선물: 12 간식 · 25 굿즈류 · 40 미니피규어 · 90 피규어 A · 140 피규어 B · 600 스페셜. 받으면 그 별만큼 카드가 빠짐 */
var STARV = { common: 1, rare: 2, plat: 10, legend: 50 };
var TIERS = [{ s: 10, id: 'snack', name: '간식' }, { s: 22, id: 'mini', name: '굿즈류' }, { s: 32, id: 'minifig', name: '미니피규어' }, { s: 75, id: 'figure', name: '피규어 A' }, { s: 120, id: 'figB', name: '피규어 B' }, { s: 450, id: 'scale', name: '스페셜 피규어' }];
var STARSHOP = TIERS;
var GRANK = { snack: 1, mini: 2, minifig: 3, figure: 4, figB: 5, scale: 6 };
var TSHORT = { snack: '간식', mini: '굿즈류', minifig: '미니피규어', figure: '피규어A', figB: '피규어B', scale: '스페셜' };
function starOf(i) { return STARV[GRADE[i]] || 0; }
/* 겹친 카드는 별 없음: 종류마다 한 번. 겹친 카드는 교환으로 새 카드가 돼야 별 */
function starsOf(c) { var s = 0; for (var k in c) if (c[k] > 0) s += starOf(+k); return s; }
function kindsOf(c) { var n = 0; for (var k in c) if (c[k] > 0) n++; return n; }
function starNextOf(s) { for (var i = 0; i < TIERS.length; i++) if (TIERS[i].s > s) return TIERS[i]; return null; }
/* 진행 막대: 선물 6칸을 똑같은 간격으로(600이 너무 멀어 보이지 않게) */
function starPct(s) { var prev = 0; for (var i = 0; i < TIERS.length; i++) { var t = TIERS[i]; if (s < t.s) return (i + (s - prev) / (t.s - prev)) / TIERS.length * 100; prev = t.s; } return 100; }
/* 별 지갑(12-09): 카드는 도감에 계속, 선물 받으면 쓴 별(spent)만 늘어남. 등급 완성 보너스 한 번 (서버 checkSets와 같음) */
var SETB = { common: 15, rare: 30, plat: 80, legend: 200 }, SETG = { common: 'C', rare: 'R', plat: 'P', legend: 'L' }, GNAME = { common: '노말', rare: '레어', plat: '플래티넘', legend: '레전드' };
function walletOf(p) { return starsOf(p.cards || {}) + (p.bonus || 0) - (p.spent || 0); }
function checkSetsC(p) { p.sets = p.sets || {}; var got = [];
  Object.keys(SETB).forEach(function (g) { if (p.sets[SETG[g]]) return; var ok = true, n = 0;
    for (var i = 0; i < GRADE.length; i++) if (GRADE[i] === g) { n++; if (!(p.cards[i] > 0)) ok = false; }
    if (n && ok) { p.sets[SETG[g]] = Date.now(); p.bonus = (p.bonus || 0) + SETB[g]; got.push({ g: SETG[g], s: SETB[g] }); } });
  p.newSets = got; return got; }
function bestGift(c, closed) { closed = closed || {}; var s = typeof c === 'number' ? c : starsOf(c), t = null;
  TIERS.forEach(function (x) { if (s >= x.s && !closed[x.id]) t = x; });
  return t ? { id: t.id, name: t.name, s: t.s, via: 'star' } : null; }
/* 넘쳐서 버리는 별이 가장 적게 카드를 뺌(서버 takeStars와 같음) */
function takeStars(c, need, W) { var by = {};
  Object.keys(c).map(Number).forEach(function (i) { var v = starOf(i); if (v > 0 && c[i] > 0) (by[v] = by[v] || []).push(i); });
  var vals = Object.keys(by).map(Number).sort(function (a, b) { return b - a; }), best = null;
  function cnt(v) { return by[v].reduce(function (a, i) { return a + c[i]; }, 0); }
  (function go(k, left, pick, n) {
    if (left <= 0 || k === vals.length) { if (left <= 0 && (!best || -left < best.w || (-left === best.w && n < best.n))) best = { w: -left, n: n, pick: pick.slice() }; return; }
    var v = vals[k], mx = Math.min(cnt(v), Math.ceil(Math.max(left, 0) / v));
    for (var q = mx; q >= 0; q--) { pick[k] = q; go(k + 1, left - q * v, pick, n + q); } pick[k] = 0; })(0, need, [], 0);
  if (!best) return;
  vals.forEach(function (v, k) { var q = best.pick[k] || 0, o = by[v].slice().sort(function (a, b) { return ((c[b] > 1) - (c[a] > 1)) || (W ? W[b] - W[a] : 0); });
    while (q-- > 0) { var i = o.filter(function (x) { return c[x] > 1; })[0]; if (i == null) i = o.filter(function (x) { return c[x] > 0; })[0]; c[i]--; if (!c[i]) delete c[i]; } }); }
function giftNeed(t) { return '별 ' + t.s + '개'; }
/* 행사 당일(index.html, CARD_FROM_AGENT=true)은 카드 i = 요원 i+1번의 등록 사진·이름. 사진이 없거나 연습 페이지면 우리 카드 그림 */
function _cardAgent(i) { return window.CARD_FROM_AGENT && typeof ROSTER === 'object' && ROSTER && ROSTER[i + 1]; }
function cardImg(i) { var a = _cardAgent(i); return a && a.photo ? a.photo : 'cards/c' + i + '.webp?v=1205p'; }
function cardName(i) { var a = _cardAgent(i); return a && a.photo && a.name ? a.name : CARDS[i]; }

/* 효과음: 실제 소리 파일(sfx/ 폴더, Pixabay·Kenney·쿠지 등급음)을 미리 불러 재생.
   같은 장면도 파일 2~4개 중 랜덤 + 속도 ±4% 라서 매번 조금씩 다르게 들림. BGM은 작게 반복, 전설 때 잠깐 줄임 */
var AC = null, BUF = {}, BGM = null, BGM_ON = true;
var SND = {
  appear: ['appear_1', 'appear_2'], flip: ['flip_1', 'flip_2', 'flip_3'],
  common: ['common_1', 'common_2', 'common_3'], rare: ['rare_1', 'rare_2', 'rare_3', 'rare_4'], spark: ['spark_1', 'spark_2'],
  charge: ['charge'], roll: ['roll_1', 'roll_2'], hit: ['legend_hit'], fan: ['legend_fan'], lspk: ['legend_spk'],
  ding: ['new_1', 'new_2'], gift: ['gift'], bad: ['bad'],
  bell: ['bell_1', 'bell_2', 'bell_3'], xbell: ['xbell', 'xbell_2'], hoho: ['hoho_1', 'hoho_2', 'hoho_3'],
  jingle: ['legend_jingle'], giftx: ['gift_x']
};
function ac() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { }
  return AC;
}
function sfxLoad() {
  var a = ac(); if (!a || sfxLoad.done) return; sfxLoad.done = 1;
  var L = []; ['appear', 'flip', 'common', 'ding', 'charge'].concat(Object.keys(SND)).forEach(function (k) { SND[k].forEach(function (n) { if (L.indexOf(n) < 0) L.push(n); }); });
  function nx() {
    var n = L.shift(); if (!n) return;
    fetch('sfx/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { a.decodeAudioData(b, ok, no); }); })
      .then(function (d) { BUF[n] = d; }).catch(function () { }).then(function () { setTimeout(nx, 25); });
  }
  nx(); nx();
}
function _pk(a) { return a[Math.floor(Math.random() * a.length)]; }
function play(key, o) {
  o = o || {}; var a = ac(), b = a && BUF[_pk(SND[key])]; if (!b) return;
  try {
    var s = a.createBufferSource(), g = a.createGain(); s.buffer = b;
    s.playbackRate.value = o.fixed ? 1 : 0.96 + Math.random() * 0.08;
    g.gain.value = o.vol == null ? 0.8 : o.vol;
    s.connect(g); g.connect(a.destination); s.start(a.currentTime + (o.at || 0));
  } catch (e) { }
}
function bgmStart() {
  if (!BGM_ON) return;
  /* 신나는 캐럴 4곡(징글벨·위 위시 유·징글벨 락·위 위시 유) 차례로 반복 */
  if (!BGM) { BGM = new Audio(); BGM.volume = 0.16; bgmStart.i = Math.floor(Math.random() * 4);
    BGM.src = 'sfx/bgm_' + (bgmStart.i + 1) + '.mp3?v=1206';
    BGM.addEventListener('ended', function () { bgmStart.i = (bgmStart.i + 1) % 4; BGM.src = 'sfx/bgm_' + (bgmStart.i + 1) + '.mp3?v=1206'; if (BGM_ON) BGM.play().catch(function () { }); }); }
  var p = BGM.play(); if (p && p.catch) p.catch(function () { });
}
function bgmDuck(ms) { if (!BGM) return; BGM.volume = 0.02; clearTimeout(bgmDuck.t); bgmDuck.t = setTimeout(function () { BGM.volume = 0.16; }, ms || 3000); }
function bgmToggle() { BGM_ON = !BGM_ON; try { localStorage.setItem('agent_bgm', BGM_ON ? '1' : '0'); } catch (e) { }
  if (BGM_ON) bgmStart(); else if (BGM) BGM.pause(); return BGM_ON; }
try { BGM_ON = localStorage.getItem('agent_bgm') !== '0'; } catch (e) { }
/* 폰은 첫 터치 뒤에만 소리가 나서, 첫 터치 때 불러오기 + BGM 시작 */
['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
  document.addEventListener(ev, function f() { sfxLoad(); if (window.SFX_BGM) bgmStart(); document.removeEventListener(ev, f, true); }, true);
});
/* 눈 내리기: 게임 화면(SFX_BGM 켠 페이지)에만, 작고 흐린 흰 점이 천천히 떨어짐 */
function snowStart() {
  if (snowStart.done || !document.body) return; snowStart.done = 1;
  var st = document.createElement('style');
  st.textContent = '#snow{position:fixed;top:0;right:0;bottom:0;left:0;pointer-events:none;z-index:8;overflow:hidden}#snow i{position:absolute;top:-12px;border-radius:50%;background:#fff;animation:snowf linear infinite}@keyframes snowf{to{transform:translate3d(var(--dx),110vh,0)}}';
  document.head.appendChild(st);
  var w = document.createElement('div'); w.id = 'snow';
  for (var k = 0; k < 34; k++) { var f = document.createElement('i'), z = 2 + Math.random() * 4;
    f.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + z + 'px;height:' + z + 'px;opacity:' + (0.25 + Math.random() * 0.45) + ';--dx:' + (Math.random() * 60 - 30) + 'px;animation-duration:' + (8 + Math.random() * 10) + 's;animation-delay:' + (-Math.random() * 18) + 's';
    w.appendChild(f); }
  document.body.appendChild(w);
}
/* 크림 바탕(귤 자르기 디자인)으로 바꾸면서 눈은 끔 */
var SFX = {
  tap: function () { play('appear', { vol: 0.5 }); play('bell', { vol: 0.45 }); },
  flip: function () { play('flip', { vol: 0.9 }); },
  common: function () { play('common', { vol: 0.7 }); play('xbell', { vol: 0.5, at: 0.05 }); },
  charge: function () { play('charge', { vol: 0.7, fixed: 1 }); play('bell', { vol: 0.5 }); },
  rare: function () { play('rare'); play('bell', { vol: 0.6, at: 0.05 }); play('spark', { vol: 0.45, at: 0.15 }); },
  roll: function () { bgmDuck(5000); play('roll', { vol: 0.9, fixed: 1 }); play('bell', { vol: 0.4 }); },
  legend: function () { bgmDuck(5000); play('hit', { vol: 0.85, fixed: 1 }); play('jingle', { vol: 0.85, fixed: 1, at: 0.1 }); play('hoho', { vol: 0.9, fixed: 1, at: 1.0 }); play('lspk', { vol: 0.45, at: 0.5 }); },
  ding: function () { play('ding', { vol: 0.5 }); play('xbell', { vol: 0.5 }); },
  gift: function () { bgmDuck(4500); play('giftx', { vol: 0.85, fixed: 1 }); play('hoho', { vol: 0.85, fixed: 1, at: 0.6 }); },
  plat: function () { bgmDuck(3500); play('hit', { vol: 0.55, fixed: 1 }); play('rare', { at: 0.05 }); play('spark', { vol: 0.6, at: 0.12 }); play('xbell', { vol: 0.6, at: 0.25 }); },
  bad: function () { play('bad', { vol: 0.6 }); },
};
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* 교환: 겹친 카드 N장 → 없는 카드 1장 (서버 cfg.trade와 같음). 겹친 카드는 별이 없어서 교환해야 별이 됨 */
var TRADE = [['common', '노말', 5], ['rare', '레어', 10], ['plat', '플래티넘', 20], ['legend', '레전드', 30]];
function extraOf(c) { var e = {}; for (var k in c) if (c[k] > 1) e[k] = c[k] - 1; return e; }
