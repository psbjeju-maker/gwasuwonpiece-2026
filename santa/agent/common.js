/* 산타의 비밀 요원 찾기 — 공통 (서버 호출·카드 이름·효과음) */
var API = 'https://asia-northeast3-psbjeju-kuji.cloudfunctions.net/';
function api(fn, data) {
  return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: data || {} }) })
    .then(function (r) { return r.json().catch(function () { return { error: { message: '연결이 안 돼요' } }; }); })
    .then(function (j) { if (j.error) { var e = new Error(j.error.message || '다시 해 주세요'); e.status = j.error.status; throw e; } return j.result; },
      function (e) { if (e && e.message && !/fetch/i.test(e.message)) throw e; throw new Error('인터넷 연결을 확인해 주세요'); });
}
/* 카드 20종 (agent_cfg.json cards 순서와 같음). 0~2 흔함, 19 전설 */
var CARDS = ['슬라임', '개구리', '해골', '고블린', '회색 오우거', '뱀파이어', '궁수', '은빛 기사', '붉은 검사', '어린 선비', '강아지 도령', '빨간 망토',
  '마법사', '노란 아씨', '망치 전사', '왕자님', '고양이 아가씨', '방패 병사', '수상한 소년', '그냥 소년'];
var RARE = function (i) { return i === 19 ? 'legend' : i <= 2 ? 'common' : 'rare'; };
var TIERS = [{ n: 3, name: '간식' }, { n: 5, name: '미니굿즈' }, { n: 10, name: '피규어' }, { n: 20, name: '스케일 피규어' }];
function cardImg(i) { return 'cards/c' + i + '.webp'; }

/* 효과음: 실제 소리 파일(sfx/ 폴더, Pixabay·Kenney·쿠지 등급음)을 미리 불러 재생.
   같은 장면도 파일 2~4개 중 랜덤 + 속도 ±4% 라서 매번 조금씩 다르게 들림. BGM은 작게 반복, 전설 때 잠깐 줄임 */
var AC = null, BUF = {}, BGM = null, BGM_ON = true;
var SND = {
  appear: ['appear_1', 'appear_2'], flip: ['flip_1', 'flip_2', 'flip_3'],
  common: ['common_1', 'common_2', 'common_3'], rare: ['rare_1', 'rare_2', 'rare_3', 'rare_4'], spark: ['spark_1', 'spark_2'],
  charge: ['charge'], roll: ['roll_1', 'roll_2'], hit: ['legend_hit'], fan: ['legend_fan'], lspk: ['legend_spk'],
  ding: ['new_1', 'new_2'], gift: ['gift'], bad: ['bad']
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
  if (!BGM) { BGM = new Audio('sfx/bgm.mp3'); BGM.loop = true; BGM.volume = 0.12; }
  var p = BGM.play(); if (p && p.catch) p.catch(function () { });
}
function bgmDuck(ms) { if (!BGM) return; BGM.volume = 0.02; clearTimeout(bgmDuck.t); bgmDuck.t = setTimeout(function () { BGM.volume = 0.12; }, ms || 3000); }
function bgmToggle() { BGM_ON = !BGM_ON; try { localStorage.setItem('agent_bgm', BGM_ON ? '1' : '0'); } catch (e) { }
  if (BGM_ON) bgmStart(); else if (BGM) BGM.pause(); return BGM_ON; }
try { BGM_ON = localStorage.getItem('agent_bgm') !== '0'; } catch (e) { }
/* 폰은 첫 터치 뒤에만 소리가 나서, 첫 터치 때 불러오기 + BGM 시작 */
['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
  document.addEventListener(ev, function f() { sfxLoad(); if (window.SFX_BGM) bgmStart(); document.removeEventListener(ev, f, true); }, true);
});
var SFX = {
  tap: function () { play('appear', { vol: 0.6 }); },
  flip: function () { play('flip', { vol: 0.9 }); },
  common: function () { play('common'); },
  charge: function () { play('charge', { vol: 0.7, fixed: 1 }); },
  rare: function () { play('rare'); play('spark', { vol: 0.5, at: 0.08 }); },
  roll: function () { bgmDuck(3500); play('roll', { vol: 0.9, fixed: 1 }); },
  legend: function () { bgmDuck(3500); play('hit', { vol: 0.9, fixed: 1 }); play('fan', { vol: 0.85, fixed: 1, at: 0.12 }); play('lspk', { vol: 0.5, at: 0.6 }); },
  ding: function () { play('ding', { vol: 0.6 }); },
  gift: function () { bgmDuck(3000); play('gift', { vol: 0.9 }); },
  bad: function () { play('bad', { vol: 0.6 }); },
};
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
