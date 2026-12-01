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

/* 효과음: 파일 없이 WebAudio. 울림(리버브)·잡음(휙 소리)·종소리를 섞고, 매번 음을 조금씩 바꿔서 똑같이 안 들리게 */
var AC = null, BUS = null, NZ = null;
function ac() {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  if (!BUS) {
    BUS = AC.createGain(); BUS.gain.value = 0.9; BUS.connect(AC.destination);
    var len = AC.sampleRate * 1.8, ir = AC.createBuffer(2, len, AC.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    var cv = AC.createConvolver(); cv.buffer = ir; BUS.rev = AC.createGain(); BUS.rev.gain.value = 0.32; BUS.rev.connect(cv); cv.connect(AC.destination);
    NZ = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var n = NZ.getChannelData(0); for (var j = 0; j < n.length; j++) n[j] = Math.random() * 2 - 1;
  }
  return AC;
}
function _out(g, wet) { g.connect(BUS); if (wet) g.connect(BUS.rev); }
function tone(freq, t0, dur, type, vol, o) {
  try {
    o = o || {}; var a = ac(), os = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    os.type = type || 'triangle'; os.frequency.setValueAtTime(freq, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + (o.att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var last = g;
    if (o.lp) { var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); last = f; }
    os.connect(g); _out(last, o.wet); os.start(t); os.stop(t + dur + 0.05);
  } catch (e) { }
}
function noise(t0, dur, vol, f1, f2, q, wet) {
  try {
    var a = ac(), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
    s.buffer = NZ; f.type = 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); _out(g, wet); s.start(t); s.stop(t + dur + 0.05);
  } catch (e) { }
}
function bell(f, t0, vol) { tone(f, t0, 1.1, 'sine', vol, { wet: 1 }); tone(f * 2.76, t0, 0.5, 'sine', vol * 0.35, { wet: 1 }); tone(f * 5.4, t0, 0.25, 'sine', vol * 0.15, { wet: 1 }); }
function _pk(a) { return a[Math.floor(Math.random() * a.length)]; }
var SFX = {
  tap: function () { tone(_pk([620, 700, 780]), 0, 0.06, 'square', 0.05, { lp: 2500 }); },
  flip: function () { noise(0, 0.28, 0.35, _pk([500, 700]), 3500, 0.8); },
  common: function () { /* 통통 튀는 짧은 두 음 */
    var p = _pk([[523, 659], [587, 784], [659, 880], [523, 784], [440, 659]]);
    tone(p[0], 0, 0.14, 'triangle', 0.22); tone(p[1], 0.08, 0.2, 'triangle', 0.22); noise(0, 0.08, 0.15, 1800, 900, 2);
  },
  charge: function (d) { tone(220, 0, d, 'sawtooth', 0.06, { to: 880, lp: 1800, att: d * 0.8 }); noise(0, d, 0.12, 800, 6000, 1); },
  rare: function () { /* 반짝이는 종소리 오름 + 쉬익 */
    var s = _pk([[784, 988, 1175, 1568], [698, 880, 1047, 1397], [659, 831, 988, 1319]]);
    s.forEach(function (f, i) { bell(f, i * 0.07, 0.16); });
    noise(0, 0.9, 0.12, 5000, 9000, 1.5, 1);
  },
  roll: function (d) { /* 전설 직전 두구두구 + 올라가는 음 */
    for (var t = 0; t < d; t += 0.055) noise(t, 0.05, 0.08 + 0.4 * t / d, 180, 120, 1.2);
    tone(110, 0, d, 'sawtooth', 0.08, { to: 440, lp: 900, att: d * 0.9 });
  },
  legend: function () { /* 쿵 + 쨍 + 팡파르 + 종소리 */
    tone(140, 0, 0.8, 'sine', 0.6, { to: 38 });
    noise(0, 1.4, 0.4, 2500, 9000, 0.6, 1);
    var c1 = _pk([[523, 659, 784], [587, 740, 880]]), up = c1.map(function (f) { return f * 1.5; });
    c1.forEach(function (f) { tone(f, 0.05, 0.5, 'sawtooth', 0.07, { lp: 2600, wet: 1 }); });
    up.forEach(function (f) { tone(f, 0.45, 1.2, 'sawtooth', 0.07, { lp: 3000, wet: 1 }); });
    [1568, 1976, 2349, 3136].forEach(function (f, i) { bell(f, 0.5 + i * 0.09, 0.1); });
  },
  ding: function () { bell(_pk([1319, 1397, 1568]), 0, 0.12); },
  bad: function () { tone(220, 0, 0.2, 'sawtooth', 0.08, { lp: 1200 }); },
};
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
