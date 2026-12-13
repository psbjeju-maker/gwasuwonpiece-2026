/* 지금 하는 것 띠 + 시간 되면 자동 팝업 (12-08)
   - 위쪽 띠: "지금 ○○ · 다음 12:00 ○○", 누르면 오늘 시간표
   - 랭킹전: 시각부터 5분, 팝업 [참여하기]
   - 투표: 진행자가 [투표 시작] 누르면(서버 상태) 팝업 [투표하기]
   - 연습(practice.html): 토요일 시간표로, 투표는 시각 기준
   - 미리보기: 주소에 ?now=2026-12-12T12:01 */
(function () {
  var PRAC = /practice\.html/.test(location.pathname);
  var KEY = '4c673434be';
  var Q = new URLSearchParams(location.search);
  var FAKE = Q.get('now'), FAKE0 = Date.now();
  function now() { return FAKE ? new Date(Date.parse(FAKE + (/[+Z]/.test(FAKE.slice(10)) ? '' : '+09:00')) + (Date.now() - FAKE0)) : new Date(); }
  function kst(d) { var k = new Date(d.getTime() + 9 * 3600e3); return { day: k.toISOString().slice(0, 10), min: k.getUTCHours() * 60 + k.getUTCMinutes() }; }
  var P = PRAC ? '?practice=1' : '';
  var SAT = [
    ['11:00', '요원 찾기 OPEN'],
    ['12:00', '귤 자르기 랭킹전', 'rank', '../catch.html' + P, 5],
    ['12:05', '요원 찾기'],
    ['13:00', '가위바위보'],
    ['14:00', '코스어 촬영 · 행진'],
    ['14:40', '무대 리허설'],
    ['15:00', '무대'],
    ['16:00', '무대 투표 · 시상', 'vote', '../stagevote.html?ev=stage&' + (PRAC ? 'practice=1' : 'k=' + KEY)],
    ['17:00', '종료']];
  var SUN = [
    ['11:00', '요원 찾기 OPEN'],
    ['12:20', '선물 받기 랭킹전', 'rank', '../gift.html' + P, 10],
    ['12:05', '요원 찾기'],
    ['13:00', '미션 놀이'],
    ['14:00', '코스어 촬영 · 행진'],
    ['15:00', '트리 만들기'],
    ['15:40', '랜플 리허설'],
    ['16:00', '랜플'],
    ['16:30', '랜플 투표 · 시상', 'vote', '../rpdvote.html?ev=rpd&' + (PRAC ? 'practice=1' : 'k=' + KEY)],
    ['17:00', '종료']];
  function m(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function today() {
    var k = kst(now());
    if (k.day === '2026-12-13') return { list: SUN, ev: 'rpd', k: k };
    if (k.day === '2026-12-12' || PRAC || FAKE) return { list: SAT, ev: 'stage', k: k };
    return null;
  }

  var css = document.createElement('style');
  css.textContent =
    '#nowBar{display:none;max-width:480px;margin:8px auto 0;align-items:center;gap:8px;background:rgba(255,255,255,.12);border-radius:10px;padding:7px 10px;font-size:14px;cursor:pointer}' +
    '#nowBar.on{display:flex}#nowBar .l{flex:none;background:#C8102E;color:#fff;font-weight:900;font-size:12px;border-radius:6px;padding:2px 7px}' +
    '#nowBar .l.live{animation:nbp 1.4s ease-in-out infinite}@keyframes nbp{50%{background:#E8A400}}' +
    '#nowBar .x{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nowBar .x b{font-weight:900}#nowBar .x small{opacity:.75;margin-left:6px}' +
    '#nowBar a{flex:none;text-decoration:none;background:#E8B92E;color:#1A2E22;font-weight:900;border-radius:999px;padding:6px 12px;box-shadow:0 3px 0 #9C7A10}' +
    '#nowPop,#nowTab{position:fixed;top:0;right:0;bottom:0;left:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(10,25,16,.72);padding:24px}' +
    '#nowPop.on,#nowTab.on{display:flex}' +
    '#nowPop .c{width:100%;max-width:340px;background:#FBF6EC;border-radius:22px;padding:26px 20px 18px;text-align:center;color:#0F4A2E;animation:nbi .35s cubic-bezier(.2,1.4,.4,1)}' +
    '@keyframes nbi{from{transform:scale(.7);opacity:0}}' +
    '#nowPop .k{display:inline-block;background:#C8102E;color:#fff;font-weight:900;border-radius:8px;padding:3px 10px;font-size:14px}' +
    '#nowPop h3{margin:12px 0 18px;font-size:27px;line-height:1.2;font-weight:900}' +
    '#nowPop a{display:block;text-decoration:none;background:#C8102E;color:#fff;font-weight:900;font-size:20px;border-radius:999px;padding:15px;box-shadow:0 5px 0 #8E0B20}' +
    '#nowPop button,#nowTab button{margin-top:12px;border:0;background:none;color:#6F7D73;font:inherit;font-size:15px;font-weight:700;padding:8px 16px}' +
    '#nowTab .c{width:100%;max-width:360px;background:#FBF6EC;border-radius:20px;padding:18px;color:#173C2B}' +
    '#nowTab h3{margin:0 0 10px;font-size:20px;font-weight:900;color:#0F4A2E}' +
    '#nowTab .r{display:flex;gap:12px;padding:8px 6px;border-bottom:1px solid #EAE3D3;font-size:16px}#nowTab .r b{width:48px;flex:none;color:#C8102E}' +
    '#nowTab .r.past{opacity:.4}#nowTab .r.cur{background:#FFF0C2;border-radius:8px;font-weight:900}#nowTab .r.cur span::after{content:"  ← 지금";color:#C8102E}' +
    '#nowTab .c>button{display:block;margin:10px auto 0}' +
    '#nowPop p{margin:-8px 0 18px;font-size:17px;line-height:1.4;color:#3B5A48}#nowPop .ok{display:block;width:100%;margin:0;background:#C8102E;color:#fff;font-size:20px;font-weight:900;border-radius:999px;padding:15px;box-shadow:0 5px 0 #8E0B20}';
  document.head.appendChild(css);

  var hd = document.querySelector('header');
  var bar = document.createElement('div'); bar.id = 'nowBar';
  (hd || document.body).appendChild(bar);
  var pop = document.createElement('div'); pop.id = 'nowPop'; document.body.appendChild(pop);
  var tab = document.createElement('div'); tab.id = 'nowTab'; document.body.appendChild(tab);
  pop.onclick = function (e) { if (e.target === pop || e.target.tagName === 'BUTTON') pop.classList.remove('on'); };
  tab.onclick = function (e) { if (e.target === tab || e.target.tagName === 'BUTTON') tab.classList.remove('on'); };

  var voteOn = false, voteChecked = 0;
  function seen(id) { try { return localStorage.getItem('nowpop_' + id); } catch (e) { return 1; } }
  function mark(id) { try { localStorage.setItem('nowpop_' + id, '1'); } catch (e) {} }

  function checkVote(T) {
    if (PRAC || !window.api) return;
    var t = T.k.min; if (t < 15 * 60 || t > 17 * 60 + 30) { voteOn = false; return; }
    if (Date.now() - voteChecked < 15000) return; voteChecked = Date.now();
    api('stageGet', { k: KEY, ev: T.ev }).then(function (r) {
      voteOn = r && /^(open|live|closing)$/.test(r.status); draw();
    }).catch(function () {});
  }

  function draw() {
    var T = today(); if (!T) { bar.classList.remove('on'); return; }
    var L = T.list, t = T.k.min, cur = -1, i;
    for (i = 0; i < L.length; i++) if (m(L[i][0]) <= t) cur = i;
    var act = null;
    L.forEach(function (e) {
      if (e[2] === 'rank' && t >= m(e[0]) && t < m(e[0]) + e[4]) act = e;
      if (e[2] === 'vote' && (PRAC ? (t >= m(e[0]) && t < m(e[0]) + 20) : voteOn)) act = e;
    });
    var nx = L[cur + 1];
    var nowName = act ? act[1] : (cur < 0 ? '곧 시작' : L[cur][1]);
    bar.innerHTML = '<span class="l' + (act ? ' live' : '') + '">' + (act ? '진행 중' : '지금') + '</span>' +
      '<span class="x"><b>' + nowName + '</b>' + (nx && !act ? '<small>다음 ' + nx[0] + ' ' + nx[1] + '</small>' : '') + '</span>' +
      (act ? '<a href="' + act[3] + '">' + (act[2] === 'vote' ? '투표하기' : '참여하기') + '</a>' : '');
    bar.classList.add('on');
    bar.onclick = function (e) { if (e.target.tagName === 'A') return; showTab(L, cur); };
    var busy = (window.NOW_HOLD && NOW_HOLD()) || document.getElementById('md') || pop.classList.contains('on');
    /* 12-13: 랭킹전 미리 알림 — 폰마다 딱 2번: 시작 1시간 안에 한 번, 10분 전에 한 번 */
    if (!act && !busy) L.forEach(function (e) {
      if (e[2] !== 'rank' || t < m(e[0]) - 60 || t >= m(e[0])) return;
      var key = 'nowpre_' + T.k.day + '_' + e[0], n = 0;
      try { n = +localStorage.getItem(key) || 0; } catch (x) {}
      if (n >= 2 || (n === 1 && m(e[0]) - t > 10)) return;
      try { localStorage.setItem(key, n + 1); } catch (x) {}
      var left = m(e[0]) - t;
      pop.innerHTML = '<div class="c"><span class="k">' + e[0] + ' 시작' + (left <= 30 ? ' · ' + left + '분 전' : '') + '</span><h3>' + e[1] + '</h3>' +
        '<p>' + e[0].replace(':00', '') + '시에 이 앱에서 바로 참여해요</p><button class="ok">알겠어요</button></div>';
      pop.classList.add('on'); busy = true;
    });
    if (act) {
      var id = T.k.day + '_' + act[0];
      if (!seen(id) && !busy) { /* 첫 화면·튜토리얼·카드 공개 중에는 미룸 */
        mark(id);
        pop.innerHTML = '<div class="c"><span class="k">지금 시작!</span><h3>' + act[1].replace(' · 시상', '') + '</h3>' +
          '<a href="' + act[3] + '">' + (act[2] === 'vote' ? '투표하기 ▶' : '참여하기 ▶') + '</a><button>나중에</button></div>';
        pop.classList.add('on');
      }
    }
    checkVote(T);
  }
  function showTab(L, cur) {
    tab.innerHTML = '<div class="c"><h3>오늘 시간표</h3>' + L.filter(function (e) { return e[1] !== '요원 찾기'; }).map(function (e) {
      var i = L.indexOf(e), c = i === cur ? 'cur' : (i < cur ? 'past' : '');
      return '<div class="r ' + c + '"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
    }).join('') + '<button>닫기</button></div>';
    tab.classList.add('on');
  }
  draw(); setInterval(draw, 10000);
})();
