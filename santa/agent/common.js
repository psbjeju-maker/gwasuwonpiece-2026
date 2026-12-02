/* 산타의 비밀 요원 찾기 — 공통 (서버 호출·카드 이름·효과음) */
var API = 'https://asia-northeast3-psbjeju-kuji.cloudfunctions.net/';
function api(fn, data) {
  return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: data || {} }) })
    .then(function (r) { return r.json().catch(function () { return { error: { message: '연결이 안 돼요' } }; }); })
    .then(function (j) { if (j.error) { var e = new Error(j.error.message || '다시 해 주세요'); e.status = j.error.status; throw e; } return j.result; },
      function (e) { if (e && e.message && !/fetch/i.test(e.message)) throw e; throw new Error('인터넷 연결을 확인해 주세요'); });
}
/* 카드 20종 (agent_cfg.json weights 순서와 같음). 등급: 일반 < 레어 < 플래티넘 < 전설 (12-02 사장님 확정) */
var CARDS = ['흐물흐물몽', '볼빵빵개굴', '해골딸깍이', '몽둥이배달원', '도끼든순둥이', '피대신딸기우유', '활쏘는뽀짝이', '철컹철컹기사', '방패가본체', '조선힙합도령',
  '댕댕무사님', '모험하다길잃음', '마법쓰는척몽', '귤나라최종보스', '돌하르방철벽왕', '왕관이본체', '냥냥제국황제', '방패가내친구', '빨간물약박사', '맨몸으로우주정복'];
var GRADE = ['common', 'common', 'common', 'common', 'common', 'rare', 'rare', 'common', 'common', 'rare', 'rare', 'common',
  'rare', 'legend', 'plat', 'plat', 'plat', 'rare', 'rare', 'legend'];
var RARE = function (i) { return GRADE[i] || 'common'; };
var TIERS = [{ n: 3, name: '간식' }, { n: 5, name: '미니굿즈' }, { n: 10, name: '피규어' }, { n: 20, name: '스케일 피규어' }];
/* 행사 당일(index.html, CARD_FROM_AGENT=true)은 카드 i = 요원 i+1번의 등록 사진·이름. 사진이 없거나 연습 페이지면 우리 카드 그림 */
function _cardAgent(i) { return window.CARD_FROM_AGENT && typeof ROSTER === 'object' && ROSTER && ROSTER[i + 1]; }
function cardImg(i) { var a = _cardAgent(i); return a && a.photo ? a.photo : 'cards/c' + i + '.webp'; }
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
  Object.keys(SND).forEach(function (k) { SND[k].forEach(function (n) {
    fetch('sfx/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { a.decodeAudioData(b, ok, no); }); })
      .then(function (d) { BUF[n] = d; }).catch(function () { });
  }); });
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
  st.textContent = '#snow{position:fixed;inset:0;pointer-events:none;z-index:8;overflow:hidden}#snow i{position:absolute;top:-12px;border-radius:50%;background:#fff;animation:snowf linear infinite}@keyframes snowf{to{transform:translate3d(var(--dx),110vh,0)}}';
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
