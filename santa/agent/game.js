/* 산타의 비밀 요원 찾기 — 게임 화면 (12-10)
   index.html(실제)·practice.html(연습)이 같이 씀. 서버 호출(agentJoin·Login·State·Find·Open·Trade)은 예전과 같음.
   연습 쪽은 window.PRAC = { key, onAgent(no), onPay(k), scanPay(), menu:[[글, 함수]] } 를 먼저 만들어 둔다 */
var K = window.PRAC ? PRAC.key : 'agent_me_v1', S = {};
try { S = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { S = {}; }
function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { } }
/* 폰 번호표: 무료(2회)를 폰마다 한 번만 주려고 씀 */
var DID = ''; try { DID = localStorage.getItem('agent_did') || ''; if (!/^[a-f0-9]{32}$/.test(DID)) { DID = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return (b + 256).toString(16).slice(1); }).join(''); localStorage.setItem('agent_did', DID); } } catch (e) { }
var $ = function (i) { return document.getElementById(i); };
var IC = ART.icon, ROSTER = {}, V = null, total = -1, TUT = 'agent_tut_v1';
function sum(c) { var n = 0; for (var k in c) n += c[k]; return n; }
function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
function tick() { play('flip', { vol: 0.28 }); buzz(8); }
function msg(t, ok) {
  clearTimeout(msg.t); $('toast').innerHTML = t ? '<span class="' + (ok ? '' : 'bad') + '">' + esc(t) + '</span>' : '';
  if (t) msg.t = setTimeout(function () { $('toast').innerHTML = ''; }, ok ? 1900 : 2800);
}

/* 연습판 전용 줄: 튜토리얼 보기 · 초기화(두 번 눌러야 처음부터) */
if (window.PRAC && PRAC.reset) (function () {
  var r = document.createElement('div'); r.id = 'prc'; r.innerHTML = '<span>연습판</span><button id="tutb">튜토리얼 보기</button><button id="rst">초기화</button>'; $('hud').appendChild(r);
  $('tutb').onclick = function () { tick(); if (!$('tut')) tutorial(); };
  var b = $('rst'), t = 0; b.onclick = function () { if (t) { PRAC.reset(); return; } b.textContent = '한 번 더!'; t = setTimeout(function () { t = 0; b.textContent = '초기화'; }, 3000); };
})();

/* 선물 그림: 피규어는 실제 상품 사진 */
var FIGI = { minifig: ['pochita'], figure: ['csm_max', '4573102744579', 'power'], figB: ['eva02', 'reze', 'giyu'], scale: ['luffy_sq'] };
var GIC = { snack: 'snack', mini: 'mini', minifig: 'minifig' };
function giftPic(id) { return FIGI[id] ? '<img src="../pass/fig/' + FIGI[id][0] + '.jpg" alt="">' : IC(GIC[id] || 'box'); }

/* 카드 한 장(폭 10em). 크기는 부모 글자 크기로 정함 */
function cardHTML(i, isNew) {
  var g = RARE(i), a = _cardAgent(i), ph = a && a.photo, v = isNew === undefined ? true : isNew;
  return '<div class="kc g-' + g + '"><span class="gr">' + GNAME[g] + '</span>' + (isNew ? '<span class="nw">NEW</span>' : '') +
    '<div class="art' + (ph ? ' ph' : '') + '"><img src="' + cardImg(i) + '" alt=""></div><div class="pl"><b>' + esc(cardName(i)) + '</b>' + (v ? '<span>' + IC('star') + starOf(i) + '</span>' : '') + '</div></div>';
}
window.CARD_HTML = cardHTML;

/* ===== 시트(모달) ===== */
function openM(html, o) {
  o = o || {}; closeM(); var d = document.createElement('div'); d.className = 'md' + (o.mid ? ' mid' : ''); d.id = 'md';
  d.innerHTML = '<div class="c">' + html + (o.lock ? '' : '<button class="cl" aria-label="닫기">' + IC('x') + '</button>') + '</div>';
  d.onclick = function (e) { if (!o.lock && (e.target === d || e.target.closest('.cl'))) { tick(); closeM(); } };
  $('app').appendChild(d); openM.kind = o.kind || ''; return d;
}
function closeM() { var d = $('md'); if (d) d.remove(); openM.kind = ''; }
function qrSrc(code) { try { var q = qrcode(0, 'M'); q.addData('AGENT-C:' + code); q.make(); return q.createDataURL(8, 2); } catch (e) { return ''; } }
function qrBlock() { return '<div class="qr"><img src="' + qrSrc(S.short) + '" alt="내 QR"></div><div class="code num">' + esc(S.short) + '</div>'; }
/* 12-13: 요원 찾기 5회 5,000(요원 찾기 전용) · 추가 10/20/30회 · 피규어 사면 요원 찾기 5회+코스프레 체험 무료 */
var PRICE = [['setA', '피규어 A + 요원 찾기 5회 + 코스프레 무료', '26,000원'], ['setB', '피규어 B + 요원 찾기 5회 + 코스프레 무료', '38,000원'], ['p10', '10회', '10,000원'], ['p20', '20회', '20,000원'], ['p30', '30회', '30,000원']];
function paySheet() {
  var d = openM('<h3>' + (V && V.freeUsed ? '뽑기 충전' : '요원 찾기 2회 무료') + '</h3><p>부스에 이 화면을 보여 주세요<br>피규어 사면 요원 찾기 5회 + 코스프레 공짜</p>' + qrBlock() + PRICE.map(function (p) { return '<button class="pr" data-k="' + p[0] + '"><span>' + p[1] + '</span><b class="num">' + p[2] + '</b></button>'; }).join('') +
    (window.PRAC ? '<button class="b sub sm" id="pScan">' + IC('qr') + '결제 QR 찍기 (연습)</button>' : ''), { kind: 'pay' });
  if (window.PRAC) { d.addEventListener('click', function (e) { var r = e.target.closest('[data-k]'); if (r) { closeM(); PRAC.onPay(r.dataset.k); } }); $('pScan').onclick = function () { closeM(); PRAC.scanPay(); }; }
}
function figSheet(id) {
  var t = TIERS.filter(function (x) { return x.id === id; })[0], L = FIGLIST[id];
  openM('<h3>' + esc(t.name) + '</h3><p class="num">' + IC('star') + t.s + ' · 이 중 하나 골라요</p><ul class="fgl">' + L.map(function (f) { return '<li><img src="../pass/fig/' + f[0] + '.jpg" alt="" loading="lazy"><span>' + esc(f[1]) + '</span></li>'; }).join('') + '</ul>');
}
function giftSheet(t) { openM('<h3>' + esc(t.name) + ' 받기</h3><p>부스 직원에게 보여 주세요</p>' + qrBlock() + '<p class="nt">별 ' + t.s + '개를 써요 · 카드는 도감에 그대로</p>', { kind: 'pay' }); }

/* ===== 탭 ===== */
var TABS = ['find', 'draw', 'dex', 'gift'], cur_tab = 'draw';
function go(t) {
  var A = $('app'); if (t !== cur_tab) { A.style.setProperty('--dir', TABS.indexOf(t) > TABS.indexOf(cur_tab) ? 1 : -1); A.classList.toggle('in', t !== 'draw' && cur_tab !== 'draw'); A.classList.toggle('up', t !== 'draw' && cur_tab === 'draw'); }
  cur_tab = t; for (var id in OF) if (OF[id] === t) put(id);
  TABS.forEach(function (x) { $('sc-' + x).classList.toggle('on', x === t); $('tb-' + x).classList.toggle('on', x === t); });
}
$('tabs').onclick = function (e) { var b = e.target.closest('button'); if (b && b.dataset.t === 'vote') { location.href = '../stagevote.html' + (window.PRACTICE ? '?practice=1' : '?ev=stage&k=' + (localStorage.getItem('sv_k') || '4c673434be')); return; } if (b && b.dataset.t !== cur_tab) { tick(); go(b.dataset.t); } };
/* 무대 투표: 게임에 들어오면 바로 확인. 열려 있으면 큰 창으로 안내, 투표 탭엔 빨간 점. 현장 키(sv_k)는 없으면 현장 QR 키로 */
(function () { var k = ''; try { k = window.PRACTICE ? 'practice' : (localStorage.getItem('sv_k') || '4c673434be'); } catch (e) { k = '4c673434be'; }
  var vid = ''; try { vid = localStorage.getItem('sv_vid' + (window.PRACTICE ? '_p' : '')) || ''; } catch (e) {} if (!/^[a-f0-9]{32}$/.test(vid)) vid = '0'.repeat(32);
  var shown = false, url = '../stagevote.html' + (window.PRACTICE ? '?practice=1' : '?ev=stage&k=' + k);
  function pop() { if (shown) return; shown = true; var d = document.createElement('div');
    d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:99;background:rgba(10,30,22,.82);display:flex;align-items:center;justify-content:center;padding:24px';
    d.innerHTML = '<div style="background:#fff;border-radius:22px;padding:26px 22px;text-align:center;max-width:340px;width:100%"><div style="font-size:26px;font-weight:900;color:#0F4A2E">무대 투표 열렸어요!</div><div style="font-size:16px;margin:8px 0 18px;color:#55607a">마음에 든 팀에 한 표</div><a href="' + url + '" style="display:block;background:#C8102E;color:#fff;font-size:22px;font-weight:900;border-radius:999px;padding:16px;text-decoration:none">투표하러 가기 ▶</a><button id="vpX" style="margin-top:12px;border:0;background:none;color:#8a8f9c;font-size:15px;font-weight:700">나중에</button></div>';
    document.body.appendChild(d); d.querySelector('#vpX').onclick = function () { d.remove(); }; }
  function chk() { fetch('https://asia-northeast3-psbjeju-kuji.cloudfunctions.net/stageGet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { k: k, ev: 'stage', vid: vid, my: 0 } }) }).then(function (r) { return r.json(); }).then(function (j) { var d = $('dt-vote'), open = j.result && j.result.status === 'open'; if (d) d.hidden = !open; if (open) pop(); }).catch(function () {}); }
  chk(); setInterval(function () { if (!document.hidden) chk(); }, 15000); })();

/* ===== 점수판: 별은 카드 연출이 끝난 뒤 날아와서 숫자가 오른다 ===== */
var hudS = null;
function setStar(n) { hudS = n; $('nStar').textContent = n; }
function flush(then) {
  var to = V ? (V.stars || 0) : 0, from = hudS; if (from == null || to <= from) { setStar(to); if (then) then(); return; }
  var d = to - from, n = Math.min(7, d), box = $('app').getBoundingClientRect(), r = $('pStar').getBoundingClientRect();
  var tx = r.left - box.left + 22, ty = r.top - box.top + 20, sx = box.width / 2, sy = box.height * 0.5, done = 0;
  hudS = to;
  for (var k = 0; k < n; k++) (function (k) {
    var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = IC('star'); $('app').appendChild(e);
    var ox = sx + (Math.random() * 130 - 65), oy = sy + (Math.random() * 110 - 55);
    e.animate([{ transform: 'translate(' + sx + 'px,' + sy + 'px) scale(.2)', opacity: 0 }, { transform: 'translate(' + ox + 'px,' + oy + 'px) scale(1.25)', opacity: 1, offset: 0.34, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.9)', opacity: 1 }],
      { duration: 620, delay: k * 60, easing: 'ease-out', fill: 'both' }).onfinish = function () {
        e.remove(); done++; $('nStar').textContent = done === n ? hudS : Math.round(from + d * done / n);
        var p = $('pStar'); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); play('ding', { vol: 0.28 }); buzz(12);
        if (done === n && then) setTimeout(then, 260);
      };
  })(k);
}

/* ===== 그리기 (바뀐 때만 다시 그려서 깜빡임 없음) ===== */
function leftOf(v) { var g = v && v.game; return g && !g.done ? g.need - g.found.length - (g.skip || 0) : 0; }
/* 안 보이는 탭의 목록은 쉬는 틈에 그려서 카드 연출이 멈칫하지 않게 */
var OF = { agBody: 'find', dxBody: 'dex', gfBody: 'gift' }, idle = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
function put(id) { var e = $(id); if (e._p != null) { e.innerHTML = e._p; e._p = null; } }
function later1() { if (later1.on) return; later1.on = 1; setTimeout(function w() { if (busy()) { setTimeout(w, 400); return; } for (var id in OF) if ($(id)._p != null) { put(id); idle(w); return; } later1.on = 0; }, 400); }
function html(id, h) { var e = $(id); if (e._h === h) return; e._h = h; if (OF[id] && OF[id] !== cur_tab) { e._p = h; later1(); } else { e._p = null; e.innerHTML = h; } }
var PAYMORE = '<button class="b sub sm" data-a="pay" style="margin-top:12px">뽑기 충전</button>';
function render(v) {
  V = v; if (v.short) S.short = v.short;
  var sv = v.stars || 0, nx = starNextOf(sv), tier = v.tier, left = leftOf(v), playing = left > 0;
  $('nDraw').textContent = left;
  /* 다음 선물 */
  var gt = tier || nx || TIERS[TIERS.length - 1], prev = 0; TIERS.forEach(function (t) { if (t.s <= sv) prev = t.s; });
  $('goal').className = tier ? 'hot' : '';
  html('goal', '<span class="gth">' + giftPic(gt.id) + '</span><span class="t">' + (tier ? '<p>' + esc(tier.name) + ' 획득!</p>' : '<p><span>' + esc(gt.name) + '까지</span><b class="num">' + IC('star') + (gt.s - sv) + '</b></p><span class="mt" style="display:block"><i style="width:' + Math.max(5, Math.round((sv - prev) / (gt.s - prev) * 100)) + '%"></i></span>') + '</span>' + (tier ? '<span class="b sm">받기</span>' : ''));
  /* 무대 */
  $('box').classList.toggle('off', !playing); $('hero').hidden = playing;
  if (!playing || S.boxed) $('tip').hidden = true; else $('tip').hidden = false;
  var lk = Math.min(left, (v.game && v.game.lock) || 0), fr = left - lk;
  /* 12-13: 상자를 다 안 까도 충전할 수 있게, 남은 뽑기가 있어도 충전 버튼을 같이 둠 */
  html('pbtn', (playing && fr <= 0 ? '<button class="b grn" data-a="photo">' + IC('find') + '요원 찾고 사진 찍기 · ' + lk + '회</button>' : playing ? (fr > 1 ? '<div class="row"><button class="b sub" data-a="one">1개 열기</button><button class="b w2" data-a="all">' + fr + '개 모두 열기</button></div>' : '<button class="b" data-a="one">상자 열기</button>') : '<button class="b" data-a="pay">뽑기 충전</button>') + (playing ? PAYMORE : ''));
  /* 요원 */
  var gm = v.game, list = [];
  if (playing) {
    /* 12-13: 등록한 요원은 전원 보여 줌(충전 뒤 등록 포함), 지운 요원은 뺌 */
    list = gm.list.filter(function (no) { return ROSTER[no] || gm.found.indexOf(no) >= 0; });
    Object.keys(ROSTER).map(Number).forEach(function (no) { if (list.indexOf(no) < 0) list.push(no); });
    list.sort(function (a, b) { return a - b; });
  }
  html('agCnt', playing && list.length ? '찾은 요원 <b class="num">' + gm.found.length + '</b>' : '');
  html('agBody', !playing ? '<div class="empty">' + IC('find') + (v.freeUsed ? '뽑기 충전은' : '요원 찾기 2회 무료') + '<br>부스에 이 화면을 보여 주세요</div>' : !list.length ? '<div class="empty">' + IC('find') + '아직 나온 요원이 없어요<br>상자를 먼저 열어도 돼요</div>' :
    '<div id="agents">' + list.map(function (no) {
      var a = ROSTER[no] || { name: '요원 ' + no }, f = gm.found.indexOf(no) >= 0, r = a.active === false;
      return '<button class="ag' + (f ? ' found' : r ? ' rest' : '') + '" data-no="' + no + '">' + (a.photo ? '<img class="ph" src="' + a.photo + '" alt="">' : '<span class="ph"></span>') + (f ? '<span class="ck">' + IC('ok') + '</span>' : r ? '<span class="ck">휴식 중</span>' : '') + '<p>' + esc(a.name) + '</p><small>' + (f ? '찾음' : esc(a.pw || '암호 준비 중')) + '</small></button>';
    }).join('') + '</div>');
  html('agAct', playing ? '<button class="b" data-a="photo">' + IC('find') + '요원 찾았어요! 같이 사진 찍기</button>' + (fr > 0 ? '<div class="row" style="margin-top:12px"><button class="b sub sm" data-a="box">안 찾고 상자 열기</button><button class="b sub sm" data-a="pay">뽑기 충전</button></div>' : PAYMORE) : '<button class="b" data-a="pay">뽑기 충전</button>');
  /* 도감 */
  html('dxCnt', '<b class="num">' + v.kinds + '</b> / ' + NCARD);
  var h = '', ex = v.extra || 0, miss = {}; for (var j = 0; j < NCARD; j++) if (!v.cards[j]) miss[RARE(j)] = 1;
  var can = v.kinds < NCARD && TRADE.some(function (t) { return miss[t[0]] && ex >= t[2]; });
  if (v.kinds < NCARD && ex > 0) h += '<div id="trade"><p>겹친 카드 <b class="num">' + ex + '</b>장</p><button class="b sm grn" data-a="trade">새 카드로 교환</button></div>';
  ['common', 'rare', 'plat', 'legend'].forEach(function (g) {
    var ids = [], got = 0; for (var i = 0; i < NCARD; i++) if (RARE(i) === g) { ids.push(i); if (v.cards[i]) got++; }
    var dn = (v.sets || {})[SETG[g]];
    h += '<div class="dh g-' + g + (dn ? ' ok' : '') + '"><b>' + GNAME[g] + '</b><span class="n num">' + got + '/' + ids.length + '</span><span class="bn">' + (dn ? '완성' : '다 모으면') + IC('star') + '+' + SETB[g] + '</span></div><div class="dx">' +
      ids.map(function (i) {
        var c = v.cards[i] || 0, ph = _cardAgent(i) && _cardAgent(i).photo;
        return '<div class="dc g-' + g + (c ? ' on' : '') + (c && ph ? ' ph' : '') + '" data-i="' + i + '">' + (!c && ph ? '<span class="q">?</span>' : !c ? '<span class="sl" style="background-position:' + (i % 8 / 7 * 100).toFixed(2) + '% ' + (Math.floor(i / 8) * 25) + '%"></span>' : '<img src="' + cardImg(i) + '" alt="">') + '<span class="s num">' + IC('star') + starOf(i) + '</span>' + (c > 1 ? '<span class="x num">+' + (c - 1) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  });
  html('dxBody', h);
  /* 선물 */
  html('gfCnt', '내 별 <b class="num">' + sv + '</b>');
  html('gfBody', TIERS.map(function (t) {
    var ok = sv >= t.s, im = FIGI[t.id];
    return '<div class="gf' + (ok ? ' ok' : '') + (FIGLIST[t.id] ? ' lst' : '') + '" data-l="' + t.id + '"><span class="im">' + (im ? '<img src="../pass/fig/' + im[0] + '.jpg" alt="">' : IC(GIC[t.id])) + '</span><div class="tx"><h3>' + esc(t.name) + '</h3><p class="num">' + IC('star') + t.s + '</p>' + (ok ? '' : '<div class="mt"><i style="width:' + Math.round(sv / t.s * 100) + '%"></i></div>') + '</div>' + (ok ? '<button class="b sm" data-g="' + t.id + '">받기</button>' : '') + '</div>';
  }).join(''));
  $('dt-dex').hidden = !can; $('dt-gift').hidden = !tier;
  if (hudS == null) setStar(sv); else if (!busy() && sv < hudS) setStar(sv);
}
function busy() { return $('reveal').classList.contains('on') || window.DBL_ON || busy.box; }

/* ===== 카드 공개: 누르면 뒤집고, 한 번 더 누르면 다음. 등급마다 흐름이 다름 ===== */
var queue = [], qn = 0, qi = 0, st = 0, lock = false, cur = null, rain = null;
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function fxEl(css) { var e = document.createElement('i'); e.style.cssText = css; $('fx').appendChild(e); return e; }
function anim(e, k, o) { var a = e.animate(k, o); a.onfinish = function () { e.remove(); }; return a; }
var STAR = 'polygon(50% 0,64.5% 32%,99% 36%,73.500% 59.500%,80.500% 93.500%,50% 76%,19.500% 93.500%,26.500% 59.500%,1% 36%,35.500% 32%)';
function flash(col, op, ms) { anim(fxEl('left:0;top:0;width:100%;height:100%;background:' + col), [{ opacity: op }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); }
function ring(col, w, sc, delay, ms) { anim(fxEl('width:240px;height:240px;margin:-120px 0 0 -120px;border-radius:50%;border:' + w + 'px solid ' + col), [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(' + sc + ')', opacity: 0 }], { duration: ms || 700, delay: delay || 0, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' }); }
function spray(n, cols, dmin, dmax, smin, smax, star, grav) {
  for (var k = 0; k < n; k++) {
    var s = rnd(smin, smax), a = rnd(0, 6.283), d = rnd(dmin, dmax), sh = star && k % 3 === 0;
    var p = fxEl('width:' + s * (sh ? 1.8 : 1) + 'px;height:' + s * (sh ? 1.8 : 1) + 'px;margin:' + (-s / 2) + 'px 0 0 ' + (-s / 2) + 'px;background:' + pick(cols) + ';' + (sh ? 'clip-path:' + STAR : 'border-radius:50%'));
    anim(p, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + (grav || 0)) + 'px) scale(0) rotate(' + rnd(-200, 200) + 'deg)', opacity: 1 }], { duration: rnd(600, 1100), easing: 'cubic-bezier(.1,.8,.3,1)' });
  }
}
function confetti(n, cols) {
  for (var q = 0; q < n; q++) {
    var w = rnd(7, 12), c = fxEl('left:' + rnd(0, 100) + '%;top:-20px;width:' + w + 'px;height:' + (w * rnd(1.2, 2)) + 'px;background:' + pick(cols) + ';border-radius:2px');
    anim(c, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + rnd(-60, 60) + 'px,' + (innerHeight + 60) + 'px) rotate(' + rnd(-720, 720) + 'deg)' }], { duration: rnd(2000, 3400), delay: rnd(0, 500), easing: 'linear', fill: 'backwards' });
  }
}
var PAL = { common: ['#FFFFFF', '#CFE0D6', '#FFE9B8'], rare: ['#8FBBFF', '#FFFFFF', '#3F7FDB'], plat: ['#C9B9FF', '#FFFFFF', '#8A6FE0'], legend: ['#FFC63F', '#FFF1B8', '#D3203C', '#FFFFFF'] };
function tint(c) { var R = $('reveal'); R.classList.remove('gold', 'blue', 'gray', 'dim', 'plat'); if (c) R.classList.add(c); }
function spin(card, deg, ms, ease) { var i = card.querySelector('.in'); i.style.transition = 'transform ' + ms + 'ms ' + ease; i.style.transform = 'rotateY(' + deg + 'deg)'; }
function flip(card, g) {
  var P = PAL[g], R = $('reveal');
  if (g === 'common') {
    SFX.flip(); buzz(15); spin(card, 180, 420, 'cubic-bezier(.3,1.4,.5,1)'); card.classList.add('open');
    setTimeout(function () { SFX.common(); tint('gray'); spray(10, P, 120, 210, 6, 10, false, 40); }, 200); return 480;
  }
  if (g === 'rare') {
    card.classList.add('charge'); SFX.charge();
    setTimeout(function () { card.classList.remove('charge'); SFX.flip(); spin(card, 540, 760, 'cubic-bezier(.2,.9,.3,1)'); card.classList.add('open'); }, 420);
    setTimeout(function () { SFX.rare(); buzz(30); tint('blue'); ring(P[0], 8, 2.4, 0); ring('#fff', 4, 3, 120); spray(24, P, 130, 260, 7, 12, true, 30); }, 820); return 1250;
  }
  if (g === 'plat') {
    card.classList.add('charge'); SFX.charge();
    setTimeout(function () { card.classList.remove('charge'); SFX.flip(); spin(card, 900, 960, 'cubic-bezier(.18,.9,.28,1)'); card.classList.add('open'); }, 560);
    setTimeout(function () { SFX.plat(); buzz([20, 30, 40]); tint('plat'); flash('#fff', 0.25, 420); ring(P[0], 8, 3, 0); ring('#fff', 5, 3.4, 140); spray(30, P, 130, 310, 7, 14, true, 40); }, 1060); return 1700;
  }
  /* 레전드: 어두워짐 → 북소리 → 폭발 → 2바퀴 반 */
  tint('dim'); card.classList.add('charge'); SFX.roll();
  setTimeout(function () {
    card.classList.remove('charge'); spin(card, 900, 1100, 'cubic-bezier(.15,.9,.25,1)'); card.classList.add('open'); tint('gold'); SFX.legend(); buzz([40, 30, 90]); flash('#FFFBE8', 0.9, 700);
    R.classList.remove('shake'); void R.offsetWidth; R.classList.add('shake');
    ring(P[0], 10, 3.8, 0, 900); ring('#fff', 6, 3.2, 150, 900); spray(32, P, 150, 360, 9, 17, true, 60); confetti(30, P); rain = setInterval(function () { confetti(4, P); }, 700);
  }, 1100); return 2300;
}
function stopRain() { if (rain) { clearInterval(rain); rain = null; } }
/* 모두 공개: 한 화면에 쫙 펼치고, 제일 높은 등급 소리 한 번 */
var ORD = { common: 0, rare: 1, plat: 2, legend: 3 };
function openAll() {
  var R = $('reveal'), items = (cur ? [cur] : []).concat(queue); queue = []; cur = null; stopRain(); if (!items.length) return closeRv();
  var best = 'common', nw = 0, sg = 0;
  items.forEach(function (it) { var g = RARE(it.i); if (ORD[g] > ORD[best]) best = g; if (it.n) { nw++; sg += starOf(it.i); } });
  $('rvGrid').className = items.length <= 10 ? (items.length === 10 ? 'few ten' : 'few') : '';
  $('rvGrid').innerHTML = '<h3>' + (nw ? '새 카드 ' + nw + '장!' : '카드 ' + items.length + '장') + '</h3><div class="gl"><div>' + items.map(function (it) { return cardHTML(it.i, it.n); }).join('') + '</div></div>';
  var cs = $('rvGrid').querySelectorAll('.kc'), gap = Math.min(55, 900 / cs.length); for (var k = 0; k < cs.length; k++) cs[k].style.animationDelay = (k * gap) + 'ms';
  $('rvStage').innerHTML = ''; R.classList.remove('shake', 'multi'); R.classList.add('grid');
  $('rvOk').innerHTML = sg ? '확인 ' + IC('star') + '+' + sg : '확인';
  lock = true; setTimeout(function () { lock = false; }, 500);
  tint({ common: 'gray', rare: 'blue', plat: 'plat', legend: 'gold' }[best]); buzz(best === 'legend' ? [40, 30, 90] : 30);
  if (best === 'legend') { SFX.legend(); flash('#FFFBE8', 0.8, 600); confetti(34, PAL.legend); } else if (best === 'plat') { SFX.plat(); } else if (best === 'rare') { SFX.rare(); } else { SFX.common(); }
}
/* 선물 별 수 도달 · 등급 완성: 카드 연출과 별 쌓기가 끝나면 크게 */
var MS = [];
function showMs(t) {
  var R = $('reveal'), P = PAL.legend; R.classList.remove('grid', 'multi'); R.classList.add('on', 'ms'); tint('gold'); stopRain();
  $('rvMs').innerHTML = t.set ? '<div class="im">' + IC('star') + '</div><div class="p">' + t.name + '</div>' : '<div class="im">' + giftPic(t.id) + '</div><div class="n num">' + IC('star') + t.s + '</div><div class="p">' + esc(t.name) + ' 획득!</div>';
  $('rvOk').textContent = '확인'; SFX.gift(); buzz([40, 30, 40]); flash('#FFFBE8', 0.7, 600); ring(P[0], 10, 3.6, 0, 900); ring('#fff', 6, 3, 150, 900); confetti(30, P);
  rain = setInterval(function () { confetti(4, P); }, 800); lock = true; setTimeout(function () { lock = false; }, 800);
}
function after() { flush(function () { if (MS.length && !busy()) showMs(MS.shift()); else if (V) render(V); }); }
function closeRv() {
  stopRain(); var R = $('reveal'); R.className = ''; $('fx').innerHTML = ''; $('rvStage').innerHTML = ''; $('rvGrid').innerHTML = ''; qn = qi = 0; cur = null; queue = [];
  after();
}
function showNext() {
  stopRain(); if (!queue.length) { closeRv(); return; }
  var it = queue.shift(), g = RARE(it.i); qi++; st = 0; cur = it;
  $('rvDots').textContent = qn > 1 ? qi + ' / ' + qn : ''; $('reveal').classList.toggle('multi', queue.length > 0); $('rvSrc').textContent = it.lb || ''; $('rvTap').textContent = '눌러서 열기'; tint('');
  $('rvStage').innerHTML = '<div class="bob"><div class="card t-' + g + '"><div class="in"><div class="b0">' + ART.back + '</div><div class="f">' + cardHTML(it.i, it.n) + '</div></div></div></div>';
  $('rvStage').dataset.g = g; SFX.tap(); lock = true; setTimeout(function () { lock = false; }, 300);
}
$('rvAll').onclick = function (e) { e.stopPropagation(); if (!lock) openAll(); };
$('reveal').onclick = function (e) {
  if (lock) return; var R = $('reveal');
  if (R.classList.contains('grid') || R.classList.contains('ms')) { if (e.target.closest('#rvOk') || R.classList.contains('ms')) { tick(); closeRv(); } return; }
  var card = $('rvStage').querySelector('.card'); if (!card) return closeRv();
  if (st === 0) { st = 1; lock = true; $('rvTap').textContent = ''; var ms = flip(card, $('rvStage').dataset.g); if (cur && cur.n) setTimeout(SFX.ding, ms - 150); setTimeout(function () { lock = false; $('rvTap').textContent = queue.length ? '다음 카드' : '눌러서 닫기'; }, ms); }
  else { lock = true; stopRain(); card.classList.add('out'); setTimeout(function () { lock = false; showNext(); }, 200); }
};
function srcLabel(v) { if (v.src === 'agent') { var a = ROSTER[v.srcAgent]; return (a ? a.name : v.srcAgent + '번') + ' 발견!'; } return v.src === 'trade' ? '새 카드로 교환!' : ''; }
function reveal(list, lb) {
  if (!list || !list.length) return;
  var base = {}, k; for (k in V.cards) base[k] = V.cards[k]; list.forEach(function (i) { base[i] = (base[i] || 0) - 1; });
  var items = list.map(function (i) { var n = !(base[i] > 0); base[i] = (base[i] || 0) + 1; return { i: i, n: n, lb: lb }; });
  items.forEach(function (it) { var im = new Image(); im.src = cardImg(it.i); }); /* 뒤집을 때 늦게 뜨지 않게 미리 받기 */
  var on = $('reveal').classList.contains('on'); queue = queue.concat(items); qn += items.length;
  if (!on) { $('reveal').classList.add('on'); showNext(); }
}

/* ===== 서버에서 받은 상태 반영 ===== */
function apply(v) {
  if (V && leftOf(v) > leftOf(V)) { closeM(); msg('뽑기 ' + (leftOf(v) - leftOf(V)) + '개 충전!', 1); SFX.ding(); buzz(30); if (cur_tab !== 'find') go('draw'); if (!leftOf(V)) { var bx = $('box'); bx.classList.add('drp'); setTimeout(function () { play('hit', { vol: 0.35 }); buzz(25); }, 350); setTimeout(function () { bx.classList.remove('drp'); }, 660); } var p = $('pDraw'); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); }
  else if (V && (v.stars || 0) < (V.stars || 0) && openM.kind === 'pay') { closeM(); msg('선물을 받았어요!', 1); SFX.ding(); }
  var t = sum(v.cards), nc = (total >= 0 && t > total) ? (v.last || []) : [], had = !!V && total >= 0, oldS = had ? (V.stars || 0) : 0; total = t; render(v);
  if (had) {
    (v.newSets || []).forEach(function (x) { MS.push({ id: 'set', set: 1, name: { C: '노말', R: '레어', P: '플래티넘', L: '레전드' }[x.g] + ' 완성!<br>별 +' + x.s }); });
    /* 한 번에 여러 선물을 넘으면 가장 큰 것 하나만 크게 */
    var up = TIERS.filter(function (x) { return oldS < x.s && (v.stars || 0) >= x.s; }).pop(); if (up) MS.push(up);
  }
  if (v.src === 'agent' && nc.length === 2 && window.showDouble) {
    var have = {}, k; for (k in v.cards) have[k] = v.cards[k]; nc.forEach(function (i) { have[i]--; });
    showDouble(nc.map(function (i) { var n = !(have[i] > 0); have[i] = (have[i] || 0) + 1; return { i: i, n: n }; }), srcLabel(v), after);
  } else if (nc.length) reveal(nc, srcLabel(v)); else if (!busy() && had) after();
}
/* 12-13: 현장 인터넷이 느려 요원 목록을 못 받으면 저장해 둔 목록을 쓰고, 바로 두 번 더 받아 봄 */
function setRoster(a) { ROSTER = {}; a.forEach(function (x) { ROSTER[x.no] = x; }); }
try { setRoster(JSON.parse(localStorage.getItem('agent_roster') || '[]')); } catch (e) { }
function loadRoster(n) {
  return api('agentRoster', {}).then(function (r) { setRoster(r.agents); try { localStorage.setItem('agent_roster', JSON.stringify(r.agents)); } catch (e) { } })
    .catch(function () { if ((n || 0) < 2) return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return loadRoster((n || 0) + 1); }); });
}
function refresh() { return api('agentState', { pid: S.pid, did: DID }).then(function (v) { if (!busy()) apply(v); }).catch(function (e) { if (/다시 시작/.test(e.message)) { S = {}; save(); location.reload(); } }); }
function act(fn, d) { return api(fn, d).then(function (v) { msg(''); total = sum(v.cards) - 1; return v; }); }
function fail(e) { SFX.bad(); buzz([30, 40, 30]); msg(e.message); }

/* 상자 열기: 흔들리고 → 뚜껑이 날아가고 → 카드가 솟으면 공개 화면으로 */
function openBox(all) {
  if (busy()) return; if (!leftOf(V)) { paySheet(); return; }
  if (leftOf(V) <= ((V.game && V.game.lock) || 0)) { msg('요원 찾기 전용이에요. 요원을 찾아 같이 사진 찍어요'); photoPick(); return; }
  busy.box = 1; S.boxed = 1; save(); $('tip').hidden = true; var b = $('box'); b.classList.add('shk'); play('charge', { vol: 0.5 }); buzz(20);
  var wait = new Promise(function (ok) { setTimeout(ok, 420); });
  act('agentOpen', { pid: S.pid, all: all }).then(function (v) {
    return wait.then(function () {
      b.classList.remove('shk'); b.classList.add('opn'); SFX.flip(); play('appear', { vol: 0.7 }); buzz(30);
      setTimeout(function () { busy.box = 0; apply(v); setTimeout(function () { b.classList.remove('opn'); }, 250); }, 430);
    });
  }).catch(function (e) { busy.box = 0; b.classList.remove('shk', 'opn'); fail(e); });
}
function find(code) { if (busy()) return; return act('agentFind', { pid: S.pid, code: code }).then(function (v) { closeM(); apply(v); }).catch(fail); }
/* 요원 명찰 QR은 앱 안에서 찍어야 요원 찾기로 인정 (폰 카메라로 찍으면 설명 페이지) */
/* 12-13: QR이 안 되는 폰(아이폰)만 QR 화면에 [코드로 입력] → 요원이 확인 번호(67). 다른 폰엔 안 보임 */
function scan(no) {
  var man = function () { if (no && window.codeFind) codeFind(no); else if (window.codePick) codePick(); };
  if (!window.MQScan) { man(); return; }
  MQScan.open({ hint: '요원 명찰 QR을 네모 안에 맞춰 주세요', badHint: '요원 명찰 QR이 아니에요', parse: function (t) { var m = /[?&]a=([A-Za-z0-9]+)/.exec(t || ''); return m ? m[1] : ''; }, onToken: function (c) { find(c); }, onManual: man, manualHidden: !/iPhone|iPad|iPod/.test(navigator.userAgent) });
}
function agentSheet(no) {
  var a = ROSTER[no] || { name: '요원 ' + no }, f = V.game && V.game.found.indexOf(no) >= 0;
  var d = openM((a.photo ? '<img class="agd" src="' + a.photo + '" alt="">' : '') + '<h3>' + esc(a.name) + '</h3>' + (a.pw && !f ? '<div class="say">“' + esc(a.pw) + '”</div>' : '') +
    (f ? '<button class="b sub" data-a="x">찾은 요원이에요</button>' : '<p>요원과 사진 찍을래요?</p><button class="b" data-a="ph">사진 찍기</button><button class="b sub" data-a="s">' + IC('qr') + '안 찍고 QR만 찍기</button>') + (window.PRAC && !f ? '<button class="b sub sm" data-a="p">찾은 걸로 하기 (연습)</button>' : ''), {});
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; tick(); closeM(); if (b.dataset.a === 'ph') photoFind(no); if (b.dataset.a === 'cd') codeFind(no); if (b.dataset.a === 's') scan(no); if (b.dataset.a === 'p') PRAC.onAgent(no); });
}
function tradeSheet() {
  var ex = V.extra || 0, miss = {}; for (var j = 0; j < NCARD; j++) if (!V.cards[j]) miss[RARE(j)] = 1;
  var d = openM('<h3>새 카드로 교환</h3><p>겹친 카드 ' + ex + '장</p><div class="tg">' + TRADE.map(function (t) { return '<button class="g-' + t[0] + '" data-g="' + t[0] + '"' + (ex < t[2] || !miss[t[0]] ? ' disabled' : '') + '>' + t[1] + '<small>' + (miss[t[0]] ? t[2] + '장 → ' + IC('star') + STARV[t[0]] : '다 모음') + '</small></button>'; }).join('') + '</div>');
  d.querySelector('.tg').onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; b.disabled = true; act('agentTrade', { pid: S.pid, g: b.dataset.g }).then(function (v) { closeM(); apply(v); }).catch(function (x) { b.disabled = false; fail(x); }); };
}
/* 화면 안 버튼 모음 */
document.addEventListener('click', function (e) {
  var b = e.target.closest('#main [data-a]'); if (b) { var a = b.dataset.a; if (a !== 'one' && a !== 'all') tick(); if (a === 'one') openBox(false); if (a === 'all') openBox(true); if (a === 'pay') paySheet(); if (a === 'box') go('draw'); if (a === 'scan') scan(); if (a === 'photo') { if (cur_tab !== 'find') go('find'); photoPick(); } if (a === 'trade') tradeSheet(); return; }
  b = e.target.closest('#agBody .ag'); if (b) { tick(); agentSheet(+b.dataset.no); return; }
  b = e.target.closest('#gfBody [data-l]'); if (b && FIGLIST[b.dataset.l] && !e.target.closest('[data-g]')) { tick(); figSheet(b.dataset.l); return; }
  b = e.target.closest('#gfBody [data-g]'); if (b) { tick(); giftSheet(TIERS.filter(function (t) { return t.id === b.dataset.g; })[0]); return; }
  b = e.target.closest('#dxBody .dc.on'); if (b) { tick(); openM('<div style="padding-top:26px">' + cardHTML(+b.dataset.i) + '</div>', { mid: 1 }); }
});
$('box').onclick = function () { openBox(false); };
$('goal').onclick = $('pStar').onclick = function () { tick(); go('gift'); };
$('pDraw').onclick = function () { tick(); paySheet(); };
$('mnu').onclick = function () {
  tick(); var ex = window.PRAC ? PRAC.menu : [];
  var d = openM('<h3>메뉴</h3><button class="ml" data-m="tut">게임 방법 다시 보기</button>' + ($('nowBar') && $('nowBar').classList.contains('on') ? '<button class="ml" data-m="now">오늘 시간표</button>' : '') + '<button class="ml" data-m="snd">배경 음악<span>' + (BGM_ON ? '켜짐' : '꺼짐') + '</span></button><button class="ml" data-m="id">내 요원증</button>' +
    ex.map(function (m, k) { return '<button class="ml" data-x="' + k + '">' + m[0] + '</button>'; }).join(''));
  d.addEventListener('click', function (e) {
    var b = e.target.closest('.ml'); if (!b) return; tick(); if (b.dataset.x) { ex[+b.dataset.x][1](b); return; }
    var m = b.dataset.m; if (m === 'snd') { b.querySelector('span').textContent = bgmToggle() ? '켜짐' : '꺼짐'; return; }
    closeM(); if (m === 'tut') tutorial(); if (m === 'now') $('nowBar').click(); if (m === 'id') idCard();
  });
};

/* ===== 튜토리얼: 3장면, 장면마다 한 줄. 한 번 보면 다시 안 나옴(메뉴에서만) ===== */
function tutSeen() { try { return !!localStorage.getItem(TUT); } catch (e) { return true; } }
function tutorial(done) {
  var T = document.createElement('div'), step = 0, go2 = false, EX = 34, timers = []; T.id = 'tut';
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function end() { try { localStorage.setItem(TUT, '1'); } catch (e) { } timers.forEach(clearTimeout); T.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).onfinish = function () { T.remove(); if (done) done(); }; }
  function cap(h) { T.querySelector('.cap').innerHTML = '<span>' + h + '</span>'; var d = T.querySelectorAll('.dts i'); for (var k = 0; k < 3; k++) d[k].className = k === step - 1 ? 'on' : ''; }
  T.innerHTML = ART.scene() + '<button class="sk">건너뛰기</button><div class="pill mtr num" id="tStar">' + IC('star') + '<span class="num">0</span></div><div class="cap"></div>' +
    '<div class="badge"><span class="im"><img src="mascot.png?v=6" alt=""></span><span class="q">' + IC('qr') + '<i class="ln"></i></span></div><span class="or">또는</span>' +
    '<div class="rig"><div class="bxw">' + ART.box() + '</div>' + ART.stand() + '<span class="hd">' + IC('hand') + '</span></div><div class="dts"><i></i><i></i><i></i></div>';
  $('app').appendChild(T);
  function s1() { step = 1; go2 = true; cap('요원을 <em>찾거나</em><br>상자를 <em>열어요</em>'); }
  function s2() {
    step = 2; go2 = false; var b = T.querySelector('.bxw'); b.classList.add('shk'); play('charge', { vol: 0.5 }); buzz(20);
    later(function () {
      b.classList.remove('shk'); b.classList.add('opn'); SFX.flip(); T.classList.add('s2'); cap('새 카드마다<br><em>별</em>이 쌓여요');
      var c = document.createElement('div'); c.className = 'tk'; c.innerHTML = '<div class="card"><div class="in"><div class="b0">' + ART.back + '</div><div class="f">' + cardHTML(EX, true) + '</div></div></div>'; T.appendChild(c);
      later(function () { c.classList.add('flp'); SFX.common(); }, 480);
      later(function () {
        var A = $('app').getBoundingClientRect(), r = T.querySelector('#tStar').getBoundingClientRect(), n = 0, tx = r.left - A.left + 22, ty = r.top - A.top + 20, x0 = A.width / 2, y0 = A.height * 0.62;
        for (var k = 0; k < 5; k++) (function (k) {
          var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = IC('star'); T.appendChild(e);
          e.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.4)' }, { transform: 'translate(' + (x0 + (k - 2) * 34) + 'px,' + (y0 - 40 - (k % 2) * 24) + 'px) scale(1.3)', offset: 0.35 }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.9)' }], { duration: 640, delay: k * 70, fill: 'both', easing: 'ease-in-out' }).onfinish = function () {
            e.remove(); n++; var p = T.querySelector('#tStar'); p.querySelector('.num').textContent = n * 2; p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); play('ding', { vol: 0.28 }); if (n === 5) { go2 = true; later(function () { if (step === 2) s3(); }, 1500); }
          };
        })(k);
      }, 1250);
    }, 420);
  }
  function s3() {
    step = 3; go2 = false; T.classList.remove('s2'); T.classList.add('s3'); cap('별을 모아<br><em>선물</em>로 바꿔요'); SFX.tap();
    var g = document.createElement('div'); g.className = 'sh3'; g.innerHTML = TIERS.map(function (t, k) { return '<div class="' + (k === 0 ? 'ok' : '') + '" style="animation-delay:' + (120 + k * 80) + 'ms"><span class="im">' + giftPic(t.id) + '</span><p class="num">' + IC('star') + t.s + '</p></div>'; }).join(''); T.appendChild(g);
    var b = document.createElement('button'); b.className = 'b end'; b.textContent = '시작하기'; b.onclick = function (e) { e.stopPropagation(); tick(); end(); }; T.appendChild(b);
  }
  T.querySelector('.sk').onclick = function (e) { e.stopPropagation(); tick(); end(); };
  T.onclick = function () { if (!go2) return; if (step === 1) s2(); else if (step === 2) s3(); };
  s1();
}

/* ===== 시작 화면 ===== */
function boot(fresh) {
  var inn = !!S.pid; $('title').hidden = inn; $('main').hidden = !inn; if (!inn) return; fit(); closeM();
  var next = function () { if (!tutSeen() && !(V && V.kinds > 0)) tutorial(); };
  var rd = loadRoster().then(refresh); if (fresh) idCard(next); else rd.then(next);
}
function form(old) {
  openM('<h3>' + (old ? '다시하기' : '시작하기') + '</h3><p>' + (old ? '내 닉네임과 비밀번호' : '닉네임과 비밀번호를 정해 주세요') + '</p><input class="fi" id="fN" maxlength="10" placeholder="닉네임" autocomplete="off"><input class="fi" id="fP" maxlength="4" placeholder="비밀번호 숫자 4자리" inputmode="numeric" pattern="[0-9]*" autocomplete="off"><div class="er" id="fE"></div><button class="b" id="fG" style="margin-top:6px">' + (old ? '이어서 하기' : '시작') + '</button>' + (old ? '<p class="nt">기억 안 나면 부스에서 닉네임으로 찾아 드려요</p>' : ''), { mid: 1 });
  var go3 = function () {
    var n = $('fN').value.trim(), p = $('fP').value.trim(), b = $('fG'); if (!n) { $('fE').textContent = '닉네임을 넣어 주세요'; $('fN').focus(); return; } if (!/^\d{4}$/.test(p)) { $('fE').textContent = '비밀번호는 숫자 4자리예요'; $('fP').focus(); return; }
    b.disabled = true; tick();
    api(old ? 'agentLogin' : 'agentJoin', { nick: n, pw: p, did: DID }).then(function (r) { S = { pid: r.pid, short: r.short, nick: r.nick || n, pw: p }; save(); document.activeElement && document.activeElement.blur(); boot(!old); })
      .catch(function (e) { if ($('fE')) { $('fE').textContent = e.message; b.disabled = false; } SFX.bad(); });
  };
  $('fG').onclick = go3; $('fP').onkeydown = function (e) { if (e.key === 'Enter') go3(); }; $('fN').oninput = $('fP').oninput = function () { $('fE').textContent = ''; }; $('fN').focus();
}
$('tNew').onclick = function () { tick(); form(false); }; $('tOld').onclick = function () { tick(); form(true); };
/* 요원증 그림(닉네임·비밀번호·내 QR): 캐릭터를 만들자마자 저장하게 */
function idCard(then) {
  var W = 720, H = 940, c = document.createElement('canvas'), F = 'JG,Pretendard,"Malgun Gothic",sans-serif', P = 'Pretendard,"Malgun Gothic",sans-serif'; c.width = W; c.height = H; var x = c.getContext('2d');
  var draw = function (im) {
    x.fillStyle = '#FFF8EA'; x.fillRect(0, 0, W, H); x.fillStyle = '#124A36'; x.fillRect(0, 0, W, 150); x.fillStyle = '#FFC63F'; x.fillRect(0, 150, W, 8); x.textAlign = 'center';
    x.fillStyle = '#FFF8EA'; x.font = '50px ' + F; x.fillText('산타의 비밀 요원증', W / 2, 94);
    x.fillStyle = '#17382E'; x.font = '800 62px ' + P; x.fillText(S.nick || '', W / 2, 252);
    if (S.pw) { x.fillStyle = '#6F8279'; x.font = '700 28px ' + P; x.fillText('비밀번호', W / 2, 312); x.fillStyle = '#D3203C'; x.font = '800 92px ' + P; x.fillText(S.pw.split('').join(' '), W / 2, 400); }
    x.fillStyle = '#fff'; x.fillRect(W / 2 - 180, 440, 360, 360); if (im) { x.imageSmoothingEnabled = false; x.drawImage(im, W / 2 - 165, 455, 330, 330); }
    x.fillStyle = '#17382E'; x.font = '800 30px ' + P; x.fillText('부스에서 이 QR을 보여 주세요', W / 2, 858); x.fillStyle = '#6F8279'; x.font = '600 25px ' + P; x.fillText('다른 폰·다른 창에서는 [다시하기]', W / 2, 902);
    var u = c.toDataURL('image/png');
    openM('<h3>요원증을 저장해 주세요</h3><img id="idcImg" src="' + u + '" alt="내 요원증"><a class="b sub" style="text-decoration:none" href="' + u + '" download="산타_요원증.png">사진으로 저장</a><button class="b" id="idOk">' + (then ? '저장했어요' : '닫기') + '</button><p class="nt">저장이 안 되면 화면을 캡처하세요</p>', { mid: 1, lock: 1 });
    $('idOk').onclick = function () { tick(); closeM(); if (then) then(); };
  };
  var start = function () { var im = new Image(); im.onload = function () { draw(im); }; im.onerror = function () { draw(null); }; im.src = qrSrc(S.short); };
  var f = document.fonts && document.fonts.load ? document.fonts.load('50px JG', '산타의 비밀 요원증') : Promise.resolve(); Promise.race([f, new Promise(function (ok) { setTimeout(ok, 1200); })]).then(start, start);
}

/* 랭킹전 팝업(now.js)을 미룰 때: 시작 전·튜토리얼·카드 공개·결제 QR·카메라 */
window.NOW_HOLD = function () { return !S.pid || !!busy() || !!$('tut') || !!$('md') || !!document.querySelector('.mqs:not([hidden]),.pf'); };

/* 점수판 높이(진행 띠가 생기면 늘어남)에 맞춰 화면 시작 위치 */
function fit() {
  if ($('hud').offsetHeight) $('app').style.setProperty('--top', $('hud').offsetHeight + 'px');
  /* 상자·캐릭터 크기는 무대 높이에 맞춤: 작은 폰에서 위 칸을 덮지 않게 */
  [['stage', 0.63], ['who', 0.5]].forEach(function (z) {
    var e = $(z[0]), H = e.clientHeight, W = e.clientWidth; if (!H) return;
    var s = Math.round(Math.min(W * 0.62, 290, H * z[1])); e.style.setProperty('--ss', s + 'px'); e.style.setProperty('--hh', Math.round(Math.min(s * 1.62, H * 0.95 - s * (z[0] === 'who' ? 0.3 : 0.42))) + 'px');
  });
}
if (window.ResizeObserver) { var ro = new ResizeObserver(fit); ro.observe($('hud')); ro.observe($('stage')); ro.observe($('who')); } addEventListener('resize', fit);
/* 눈: 작은 점 몇 개만 천천히 */
(function () { for (var k = 0, h = ''; k < 12; k++) { var z = 2 + Math.random() * 3; h += '<i style="left:' + Math.random() * 100 + '%;width:' + z + 'px;height:' + z + 'px;opacity:' + (0.25 + Math.random() * 0.4) + ';--dx:' + (Math.random() * 60 - 30) + 'px;animation-duration:' + (11 + Math.random() * 10) + 's;animation-delay:' + (-Math.random() * 20) + 's"></i>'; } $('bg').innerHTML = ART.scene() + h; })();
var beat = 0;
setInterval(function () { beat++; if (!S.pid || document.hidden || busy() || $('tut')) return; if (openM.kind === 'pay' || beat % 2 === 0) refresh(); if (beat % 5 === 0) loadRoster().then(function () { if (V && !busy()) render(V); }); }, 3000);
