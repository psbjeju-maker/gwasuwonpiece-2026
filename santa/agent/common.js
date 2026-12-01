/* 산타의 비밀 요원 찾기 — 공통 (서버 호출·카드 이름·효과음) */
var API = 'https://asia-northeast3-psbjeju-kuji.cloudfunctions.net/';
function api(fn, data) {
  return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: data || {} }) })
    .then(function (r) { return r.json().catch(function () { return { error: { message: '연결이 안 돼요' } }; }); })
    .then(function (j) { if (j.error) { var e = new Error(j.error.message || '다시 해 주세요'); e.status = j.error.status; throw e; } return j.result; },
      function (e) { if (e && e.message && !/fetch/i.test(e.message)) throw e; throw new Error('인터넷 연결을 확인해 주세요'); });
}
/* 카드 20종 (agent_cfg.json cards 순서와 같음). 0~2 흔함, 19 전설 */
var CARDS = ['슬라임', '개구리', '해골', '고블린', '오우거', '뱀파이어', '궁수', '기사', '검사', '선비', '멍멍 도령', '모험가', '마법사',
  '한복 아씨', '철갑 전사', '왕자님', '고양이 아가씨', '근위병', '물약 소년', '평범한 소년'];
var RARE = function (i) { return i === 19 ? 'legend' : i <= 2 ? 'common' : 'rare'; };
var TIERS = [{ n: 3, name: '간식' }, { n: 5, name: '미니굿즈' }, { n: 10, name: '피규어' }, { n: 20, name: '스케일 피규어' }];
function cardImg(i) { return 'cards/c' + i + '.webp'; }

/* 효과음: 파일 없이 WebAudio로 */
var AC = null;
function tone(freq, t0, dur, type, vol) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
    o.type = type || 'triangle'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { }
}
var SFX = {
  tap: function () { tone(660, 0, 0.08, 'square', 0.08); },
  flip: function () { tone(520, 0, 0.09, 'triangle'); tone(780, 0.07, 0.12, 'triangle'); },
  rare: function () { [660, 880, 1100].forEach(function (f, i) { tone(f, i * 0.08, 0.18, 'triangle', 0.18); }); },
  legend: function () { tone(98, 0, 0.6, 'sine', 0.35); [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, i * 0.09, 0.3, 'sine', 0.22); }); },
  bad: function () { tone(220, 0, 0.2, 'sawtooth', 0.08); },
};
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
