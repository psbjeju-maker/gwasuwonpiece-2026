/* 연습 모드: 주소 뒤에 ?practice=1 이 붙으면 진짜 서버 대신 이 폰 안의 가짜 서버로 동작.
   진짜 손님·돈·재고에는 영향 없음. 직원 PIN은 0000. 연습 데이터는 prac_ 이름으로만 저장. */
(function () {
  /* 행사 당일엔 직원 화면 연습 막기 (12-08) — 진짜 화면으로 */
  if (/^2026-12-1[23]$/.test(new Date(Date.now() + 324e5).toISOString().slice(0, 10)) && /(agent\/staff|keep\/staff|stagevote-host)\.html$/.test(location.pathname)) { location.replace(location.pathname); return; }
  window.PRACTICE = true;
  var PIN = '0000', DAY = new Date().toISOString().slice(0, 10);
  /* 진짜 PIN이 저장된 칸을 건드리지 않게 연습용 칸으로 바꿔치기 */
  var G = Storage.prototype.getItem, S = Storage.prototype.setItem;
  Storage.prototype.getItem = function (k) { return G.call(this, k === 'agent_op_pin' ? 'prac_agent_op_pin' : k); };
  Storage.prototype.setItem = function (k, v) { return S.call(this, k === 'agent_op_pin' ? 'prac_agent_op_pin' : k, v); };
  /* PIN 0000 바로 로그인 (12-08) */
  try { if (!G.call(localStorage, 'prac_agent_op_pin')) S.call(localStorage, 'prac_agent_op_pin', PIN); } catch (e) {}
  var DK = 'prac_db';
  function load() { try { return JSON.parse(G.call(localStorage, DK)) || null; } catch (e) { return null; } }
  var DB = load() || {
    cust: {}, roster: {
      1: { no: 1, name: '말랑젤리 요원', photo: '', active: true, token: 'tok1', pw: '' },
      2: { no: 2, name: '개굴 요원', photo: '', active: true, token: 'tok2', pw: '' },
      3: { no: 3, name: '산타 요원', photo: '', active: true, token: 'tok3', pw: '' }
    }, sales: {}, prizes: {}, used: { figure: 0, figB: 0, scale: 0 }, keep: { seq: 0, items: [] }
  };
  function save() { S.call(localStorage, DK, JSON.stringify(DB)); }
  /* 12-07: 연습 때 올린 얼굴 사진은 한 번 지움 */
  if (!DB.ph1207) { for (var k in DB.roster) DB.roster[k].photo = ''; DB.ph1207 = 1; save(); }
  var TIERS = [{ n: 5, id: 'snack', name: '간식' }, { n: 10, id: 'mini', name: '굿즈류' }, { n: 15, id: 'minifig', name: '미니피규어' }, { n: 21, id: 'figure', name: '피규어 A' }, { n: 31, id: 'figB', name: '피규어 B' }, { n: 40, id: 'scale', name: '스페셜 피규어' }];
  var PRICE = { pass: 10000, free: 0, p5: 5000, p10: 10000, p30: 30000, passcos: 13000, setA: 33000, setB: 44000 };
  var PACK = { p5: 5, p10: 10, p30: 30 }, PRE = { 2222: 7, 3333: 24, 4444: 35 };
  function E(m) { var e = new Error(m); e.practice = 1; return e; }
  function cust(short) {
    short = String(short || '').toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(short)) throw E('손님 번호 4자리를 넣어 주세요');
    if (!DB.cust[short]) { var c = {}, n = PRE[short] || 0; for (var i = 0; i < n; i++) c[i] = 1 + (i % 4 === 0 ? 1 : 0);
      if (short === '5555') c = { 0: 1, 1: 1, 2: 1, 13: 1, 19: 1 }; /* 별 연습: 레전드 2장 = ★100 → 별로 피규어 A */ DB.cust[short] = { short: short, nick: '연습손님' + short, cards: c, game: null }; }
    return DB.cust[short];
  }
  function kinds(p) { return Object.keys(p.cards).filter(function (i) { return p.cards[i] > 0; }).length; }
  function tierOf(k) { var t = null; TIERS.forEach(function (x) { if (k >= x.n) t = x; }); return t; }
  /* 선물 계산은 common.js(bestGift·takeStars·takeKinds)와 같은 규칙 — 별 길 포함(12-09) */
  function TIERS2() { return window.STARSHOP || []; }
  function closedMap() { return { scale: DB.used.scale >= 1, figB: false, figure: false }; }
  function view(p) {
    var k = kinds(p), e = 0; for (var i in p.cards) e += Math.max(0, p.cards[i] - 1);
    checkSetsC(p); var sv = walletOf(p), t = bestGift(sv), cl = closedMap(), alt = null;
    if (t && cl[t.id]) { t = Object.assign({}, t, { closed: true }); alt = bestGift(sv, cl); }
    return { short: p.short, nick: p.nick, kinds: k, cards: p.cards, game: p.game, tier: t, alt: alt, stars: sv, starNext: window.starNextOf ? starNextOf(sv) : null, extra: e, last: [],
      figureLeft: 20 - DB.used.figure, figBLeft: 30 - DB.used.figB };
  }
  function pin(d) { if (String(d.pin || '') !== PIN) throw E('PIN이 맞지 않아요 (연습은 0000)'); }
  function agentOf(no) { return DB.roster[no] || { no: no, name: '', photo: '', active: false, token: '', pw: '' }; }
  function tagNo(d) {
    var no = Number(d.no);
    if (no >= 1 && no <= 25) return no;
    var raw = String(d.code || ''), s = 0, pm = /^P(\d+)$/i.exec(raw); if (pm && +pm[1] >= 1 && +pm[1] <= 25) return +pm[1]; for (var i = 0; i < raw.length; i++) s += raw.charCodeAt(i);
    return raw ? (s % 20) + 1 : 0;
  }
  /* 현장 투표 연습 데이터 */
  var STAGE_TEAMS = ['나의 아이돌 아카데미아!', '윈터페스타에 입문했습니다! 보쿠동맹', '오또케든되어랏', 'Snowman', '홍예주', '다은아고마워', '멜트 때부터 보카로 들었음', '프로젝트 39', '울트라슈퍼여켐', '해파리', '레미엘의 무대', '이젠바칠심장도모자름'];
  function svEv(e) { return e === 'rpd' ? 'rpd' : 'stage'; }
  function svFake(teams) { var f = {}; teams.forEach(function (t) { f[t.n] = Math.floor(Math.random() * 25); }); return f; }
  function sv(ev) { ev = svEv(ev); DB.sv = DB.sv || {};
    if (!DB.sv[ev]) { var teams = ev === 'rpd' ? Array.apply(null, Array(30)).map(function (_, i) { return { n: i + 1, name: (i + 1) + '번', song: '' }; }) : STAGE_TEAMS.map(function (n, i) { return { n: i + 1, name: n, song: '' }; });
      DB.sv[ev] = { status: 'ready', teams: teams, votes: {}, fake: svFake(teams), closeAt: 0, publishedAt: 0 }; }
    return DB.sv[ev]; }
  function svEff(v) { return v.status === 'closing' && !(v.closeAt > Date.now()) ? 'closed' : v.status; }
  function svRank(v) { var by = {}; Object.keys(v.votes).forEach(function (k) { by[v.votes[k]] = (by[v.votes[k]] || 0) + 1; });
    return v.teams.map(function (t) { return { n: t.n, name: t.name, votes: (v.fake[t.n] || 0) + (by[t.n] || 0) }; }).sort(function (a, b) { return b.votes - a.votes || a.n - b.n; }); }
  var H = {
    agentRoster: function () { return { agents: Object.keys(DB.roster).map(function (k) { return DB.roster[k]; }).filter(function (a) { return a.name; }) }; },
    agentStats: function (d) { pin(d); var by = {}, won = 0, pz = {}; DB.sales[DAY] = DB.sales[DAY] || []; DB.sales[DAY].forEach(function (x) { by[x] = (by[x] || 0) + 1; won += PRICE[x] || 0; });
      (DB.prizes[DAY] || []).forEach(function (x) { pz[x] = (pz[x] || 0) + 1; });
      return { day: DAY, sales: by, won: won, prizes: pz, figureLeft: 20 - DB.used.figure, figBLeft: 30 - DB.used.figB, scaleLeft: 1 }; },
    agentPeek: function (d) { pin(d); return view(cust(d.short)); },
    agentBuy: function (d) { pin(d); var p = cust(d.short), k = d.kind;
      if (!(k in PRICE)) throw E('상품이 올바르지 않아요');
      var g = p.game || { list: [], found: [], need: 0, skip: 0 };
      g.need += PACK[k] || 10; g.done = false;
      H.agentRoster().agents.forEach(function (a) { if (g.list.indexOf(a.no) < 0 && g.list.length < 15) g.list.push(a.no); });
      p.game = g;
      (DB.sales[DAY] = DB.sales[DAY] || []).push(k); save(); return view(p); },
    agentWho: function (d) { pin(d); for (var k in DB.cust) if ((DB.cust[k].nick || '').replace(/\s+/g, '').toLowerCase() === String(d.nick || '').replace(/\s+/g, '').toLowerCase()) return { short: k, nick: DB.cust[k].nick, pw: '0000' }; throw E('그 닉네임 손님이 없어요'); },
    agentClaim: function (d) { pin(d); var p = cust(d.short); checkSetsC(p); var t = bestGift(walletOf(p)), cl = closedMap(), note = '';
      if (!t) throw E('받을 선물이 없어요 (별 10·22·32·75·120·450)');
      if (d.want) { var w = TIERS2().filter(function (x) { return x.id === d.want; })[0]; if (!w || walletOf(p) < w.s) throw E('별이 모자라요'); t = { id: w.id, name: w.name, s: w.s, via: 'star' }; }
      if (cl[t.id]) { if (!d.down) throw E('오늘 ' + t.name + ' 선물은 마감됐어요. 카드는 그대로 남아요 (내일 받거나 아래 선물로)'); note = '오늘 ' + t.name + ' 마감이라 대신 드려요'; t = bestGift(walletOf(p), cl); if (!t) throw E('대신 줄 선물이 없어요'); }
      if (DB.used[t.id] != null) DB.used[t.id]++;
      (DB.prizes[DAY] = DB.prizes[DAY] || []).push(t.id);
      p.spent = (p.spent || 0) + t.s;
      save(); return Object.assign(view(p), { given: { id: t.id, name: t.name, kinds: kinds(p), via: t.via, s: t.s || 0, n: t.n || 0, note: note } }); },
    agentTag: function (d) { pin(d); var no = tagNo(d); if (!no) throw E('요원 명찰 QR이 아니에요'); var a = agentOf(no);
      return { no: no, name: a.name, photo: a.photo, active: a.active && !!a.name, token: a.token, pw: a.pw }; },
    agentReg: function (d) { pin(d); var no = Number(d.no); if (!(no >= 1 && no <= 25)) throw E('요원 번호는 1~25'); if (!String(d.name || '').trim()) throw E('캐릭터 이름을 적어 주세요');
      var prev = agentOf(no); DB.roster[no] = { no: no, name: String(d.name).slice(0, 30), photo: d.photo || prev.photo || '', active: true, token: prev.token || ('tok' + no), pw: prev.pw || '' }; save(); return { no: no, name: d.name, token: DB.roster[no].token }; },
    agentUnreg: function (d) { pin(d); delete DB.roster[Number(d.no)]; save(); return { no: Number(d.no) }; },
    agentSelf: function (d) { var a = DB.roster[Number(d.no)]; if (!a || a.token !== d.t) throw E('요원 링크가 맞지 않아요');
      if (typeof d.active === 'boolean') a.active = d.active; if (typeof d.pw === 'string') a.pw = d.pw.slice(0, 20); if (typeof d.name === 'string') { if (!d.name.trim()) throw E('이름을 적어 주세요'); a.name = d.name.trim().slice(0, 30); } if (d.photo) { if (a.photo) throw E('사진은 한 번만 올릴 수 있어요. 바꾸려면 부스로 와 주세요'); a.photo = d.photo; } save(); return { no: a.no, name: a.name, photo: a.photo, active: a.active, pw: a.pw, tag: 'P' + (a.no < 10 ? '0' : '') + a.no }; },


    /* 현장 투표 (무대·랜플) — 같은 폰의 다른 탭끼리 상태가 이어져서 진행자 화면과 손님 화면을 같이 연습 가능 */
    stageGet: function (d) { var v = sv(d.ev), eff = svEff(v), o = { ev: svEv(d.ev), status: eff, now: Date.now(), closeAt: eff === 'closing' ? v.closeAt : 0, publishedAt: v.publishedAt || 0, teams: v.teams };
      if (eff === 'live') o.top = svRank(v).slice(0, 3).map(function (t) { return { n: t.n, name: t.name }; });
      if (eff === 'published') o.result = svRank(v);
      if (d.my) o.my = v.votes[d.vid] || 0; return o; },
    stageCast: function (d) { var v = sv(d.ev), e = svEff(v); if (!{ open: 1, live: 1, closing: 1 }[e]) throw E('지금은 투표 시간이 아니에요');
      var t = Number(d.team) || 0; if (t) v.votes[d.vid] = t; else delete v.votes[d.vid]; save(); var o = H.stageGet({ ev: d.ev, vid: d.vid }); o.my = t; return o; },
    stageHost: function (d) { pin(d); var ev = svEv(d.ev), v = sv(ev), a = d.action || 'get';
      if (a === 'closing') { v.status = 'closing'; v.closeAt = Date.now() + Math.max(5, Math.min(120, Number(d.secs) || 30)) * 1000; }
      else if (a === 'published') { v.status = 'published'; v.publishedAt = Date.now(); }
      else if (/^(ready|open|live|closed)$/.test(a)) v.status = a;
      else if (a === 'teams') { v.teams = d.teams.map(function (t, i) { return { n: i + 1, name: t.name, song: t.song || '' }; }); v.votes = {}; v.fake = svFake(v.teams); }
      else if (a === 'reset') { v.votes = {}; v.status = 'ready'; v.publishedAt = 0; v.fake = svFake(v.teams); }
      save(); var r = svRank(v); return { ev: ev, status: svEff(v), now: Date.now(), closeAt: svEff(v) === 'closing' ? v.closeAt : 0, publishedAt: v.publishedAt || 0, key: 'practice', teams: v.teams, ranked: r, total: r.reduce(function (s, t) { return s + t.votes; }, 0) }; },

    /* 물품 보관소 */
    keepIssue: function (d) { pin(d); var n = Math.floor(Number(d.count)); if (!(n >= 1 && n <= 30)) throw E('짐 개수를 1~30으로 넣어 주세요');
      var ph = String(d.phone || '').replace(/[^0-9]/g, ''); if (ph && !/^01[0-9]{8,9}$/.test(ph)) throw E('전화번호를 확인해 주세요 (010으로 시작)');
      var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = ''; for (var i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)];
      var t = { code: c, no: ++DB.keep.seq, day: DAY, count: n, phone: ph, note: '', pre: !!d.pre, price: d.pre ? 0 : 2000, out: false, at: Date.now() };
      DB.keep.items.push(t); save(); return t; },
    keepGet: function (d) { var t = kf(d.code); if (!t) throw E('표를 찾을 수 없어요'); var o = Object.assign({}, t); delete o.phone; return o; },
    keepFind: function (d) { pin(d); var t = kf(d.code) || (d.no && DB.keep.items.filter(function (x) { return x.no === Math.floor(Number(d.no)); })[0]); if (!t) throw E('표를 찾을 수 없어요'); return t; },
    keepOut: function (d) { pin(d); var t = kf(d.code); if (!t) throw E('표를 찾을 수 없어요'); if (t.out) throw E('이미 찾아간 표예요 (' + new Date(t.outAt).toTimeString().slice(0, 5) + ')'); t.out = true; t.outAt = Date.now(); save(); return t; },
    keepList: function (d) { pin(d); var a = DB.keep.items;
      return { day: DAY, total: a.length, bags: a.reduce(function (s, t) { return s + t.count; }, 0), inCount: a.filter(function (t) { return !t.out; }).length,
        sales: a.reduce(function (s, t) { return s + t.price; }, 0), pre: a.filter(function (t) { return t.pre; }).length, items: a.filter(function (t) { return !t.out; }) }; }
  };
  function kf(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 6 ? DB.keep.items.filter(function (t) { return t.code === c; })[0] : null; }
  window.practiceReset = function () { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^prac_/.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); };

  var RF = window.fetch;
  window.fetch = function (url, o) {
    var m = /cloudfunctions\.net\/([A-Za-z]+)$/.exec(String(url));
    if (!m) return RF.apply(this, arguments);
    DB = load() || DB; /* 다른 탭(진행자·손님)이 바꾼 것 읽기 (12-08) */
    var fn = m[1], d = {}; try { d = JSON.parse(o.body).data || {}; } catch (e) { }
    var body;
    try { if (!H[fn]) throw E('연습에 없는 기능이에요'); body = { result: JSON.parse(JSON.stringify(H[fn](d))) }; }
    catch (e) { body = { error: { message: e.message } }; }
    return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  };
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#C8102E;color:#fff;font:800 14px Pretendard,sans-serif;padding:8px 12px;text-align:center';
    b.innerHTML = '연습 중 · 진짜 돈·손님 아니에요 &nbsp;<a href="' + location.pathname + '" style="color:#FFC93C">연습 끝내기</a>';
    document.body.appendChild(b); document.body.style.paddingBottom = '48px';
  });
})();
