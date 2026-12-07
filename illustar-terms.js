/* ══════════════════════════════════════════════════════════════
   일러스타페스 부스 참가자 준수 서약서 — 문구 한 곳 관리
   계약서 페이지(illustar-contract.html)와 관리 페이지(illustar-admin.html)가
   모두 이 파일을 읽는다. 문구를 고치면 TERMS_VERSION 도 같이 올릴 것
   (서명할 때 어느 버전에 서명했는지 기록돼서 나중에 다툼이 없다).
   ══════════════════════════════════════════════════════════════ */
window.ILLU = (function () {
  var EVENT = {
    name: "일러스타페스",
    host: "메이커앤하비",
    date: "",     // 예: "2026년 2월 7일(토) ~ 8일(일)"  — 비워두면 표시 안 함
    place: ""     // 예: "OO 전시장"                      — 비워두면 표시 안 함
  };
  var TERMS_VERSION = "2026-12-07-v8";

  var WHY = "안녕하세요, 메이커앤하비입니다. 이번 행사는 저희가 어렵게 자리를 얻어 들어간 만큼, 여러분과 함께 멋진 부스를 만들어 보고 싶어요. 한 팀이라도 규정이 어긋나면 모두가 곤란해질 수 있어서, 아래 3가지만은 꼭 부탁드립니다.";

  var MUST = [
    { n: "1", big: "책상 앞으로 20cm 넘게 나오지 않게 해 주세요",
      sub: "상자·진열대·물품은 책상 앞쪽 끝선에서 20cm 안쪽까지만 부탁드려요." },
    { n: "2", big: "부스 양옆에는 물품을 두지 말아 주세요",
      sub: "양옆 공간에는 물품·박스·짐을 두지 않는 것이 약속입니다." },
    { n: "3", big: "통로를 막아 2회 경고를 받으면 퇴장이에요",
      sub: "관람객이 편하게 지나다닐 수 있어야 해요. 운영진이 경고를 드리면 바로 정리해 주세요. 경고 2회 후에는 퇴장입니다." }
  ];

  var OUT = [
    "경고는 2회까지 드려요. 2회 경고를 받고도 고치지 않거나 같은 일이 반복되면, 아쉽지만 그 자리에서 퇴장을 안내드립니다.",
    "퇴장하게 되면 참가비 환불과 보상은 어렵습니다.",
    "현장 판단은 운영진이 하니, 믿고 따라 주세요.",
    "퇴장으로 생긴 손해는 본인 몫이 되고, 이후 메이커앤하비 행사 참여가 어려울 수 있어요."
  ];

  var SCHEDULE_HEAD = "설치·운영 시간";
  var SCHEDULE = [
    { day: "금요일", time: "오후 2시 ~ 8시", note: "설치" },
    { day: "토요일", time: "오전 8시 ~ 오후 8시", note: "" },
    { day: "일요일", time: "오전 8시 ~ 오후 8시", note: "" }
  ];

  var BASICS = [
    "위 설치·운영 시간을 지켜 주세요.",
    "배정받은 부스(칸) 안에서만 판매·전시해 주세요.",
    "허가된 상품만 판매해 주세요. 불법복제품·모조품은 안 돼요.",
    "운영진·스태프 안내는 바로 따라 주세요.",
    "소음·호객은 옆 부스에 피해 없게 부탁드려요.",
    "화기·위험물, 허용량 넘는 전기 사용은 안 돼요.",
    "쓰레기는 각자 치우고, 철수 후 자리를 깨끗이 해 주세요.",
    "부스 양도, 다른 사람 대신 판매하기는 안 돼요.",
    "판매·세금·환불 책임은 참가자 본인에게 있어요."
  ];

  var THEFT_HEAD = "도난, 항상 신경 써 주세요";
  var THEFT = [
    "행사장에서는 도난이 생길 수 있어요. 내 물건에 늘 눈길을 두고, 항상 신경 써 주세요.",
    "힘드시겠지만 귀중품·고가품은 부스에 두고 가지 마시고, 매일 행사 종료 후 꼭 챙겨 가 주세요.",
    "자리를 비울 때는 한 분이 꼭 남아 주시고, 현금·고가품은 몸에 지니세요.",
    "도난·분실은 주최 측이 대신 책임지기 어려운 점, 양해 부탁드려요."
  ];

  var REFUND_HEAD = "참가비 환불 안내";
  var REFUND = [
    "천재지변이나 주최 측 사정(주최에서 비용을 돌려받는 경우 등)으로 행사가 열리지 못하면, 참가비는 전액 돌려드려요.",
    "죄송하지만 그 외의 경우(개인 사정으로 불참·취소, 규정으로 인한 퇴장 등)에는 입금 후 환불이 어렵습니다. 양해 부탁드려요."
  ];

  var CHECKS = [
    "필수 규정 3가지와 ‘2회 경고 후 퇴장’을 읽었고, 꼭 지킬게요.",
    "환불 안내를 확인했어요. (천재지변·주최 측 사정은 전액 환불, 그 외에는 환불이 어렵습니다)",
    "기본 약속을 읽었고, 지킬게요.",
    "도난에 항상 신경 쓰고, 귀중품·고가품은 매일 행사 종료 후 챙겨 갈게요."
  ];

  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }

  /* 핵심 구절만 노란 형광펜으로 강조 */
  function whyHTML() {
    var h = esc(WHY);
    ["어렵게 자리를 얻어", "규정이 어긋나면 모두가 곤란해질 수 있어서", "아래 3가지만은 꼭 부탁드립니다"].forEach(function (k) {
      h = h.replace(esc(k), "<mark>" + esc(k) + "</mark>");
    });
    return h;
  }

  /* 화면·인쇄 공용 본문 HTML */
  function termsHTML() {
    var h = "";
    h += '<section class="must"><div class="must-tag">꼭 약속해 주세요 · 필수 규정</div>' +
         '<p class="why">' + whyHTML() + '</p><ol class="mustl">';
    MUST.forEach(function (m) {
      h += '<li><span class="no">' + m.n + '</span><div><b>' + esc(m.big) + '</b><small>' + esc(m.sub) + '</small></div></li>';
    });
    h += '</ol><div class="out"><b>약속이 어려울 때는</b><ul>';
    OUT.forEach(function (t) { h += '<li>' + esc(t) + '</li>'; });
    h += '</ul></div></section>';

    h += '<section class="sched"><h3>' + esc(SCHEDULE_HEAD) + '</h3><div class="days">';
    SCHEDULE.forEach(function (d) {
      h += '<div class="day"><b>' + esc(d.day) + '</b><span>' + esc(d.time) + '</span>' + (d.note ? '<em>' + esc(d.note) + '</em>' : '') + '</div>';
    });
    h += '</div></section>';

    h += '<section class="refund"><div class="refund-tag">환불 안내</div><h3>' + esc(REFUND_HEAD) + '</h3><ul>';
    REFUND.forEach(function (t, i) { h += '<li' + (i === 0 ? ' class="em"' : '') + '>' + esc(t) + '</li>'; });
    h += '</ul></section>';

    h += '<section class="theft"><div class="theft-tag">소중한 내 물건</div><h3>' + esc(THEFT_HEAD) + '</h3><ul>';
    THEFT.forEach(function (t, i) { h += '<li' + (i === 1 ? ' class="em"' : '') + '>' + esc(t) + '</li>'; });
    h += '</ul></section>';

    h += '<section class="basic"><h3>함께 지켜요 · 기본 약속</h3><ul>';
    BASICS.forEach(function (t) { h += '<li>' + esc(t) + '</li>'; });
    h += '</ul></section>';
    return h;
  }

  /* 인쇄·본문 공용 CSS (계약서·관리 페이지가 같이 쓴다) */
  var TERMS_CSS =
    ".must{border:3px solid #c0392b;border-radius:14px;background:#fff5f3;padding:14px 14px 12px;margin:0 0 14px}" +
    ".must-tag{display:inline-block;background:#c0392b;color:#fff;font-weight:900;font-size:14px;padding:4px 12px;border-radius:999px;margin-bottom:8px}" +
    ".why{font-size:18px;font-weight:900;color:#7a1f14;margin:0 0 12px;line-height:1.65;background:#fff;border-left:8px solid #c0392b;border-radius:8px;padding:12px 14px;word-break:keep-all}" +
    ".why mark{background:linear-gradient(transparent 55%,#ffe14d 55%);color:#c0392b;padding:0 2px}" +
    ".mustl{list-style:none;margin:0;padding:0;display:grid;gap:8px}" +
    ".mustl li{display:flex;gap:10px;align-items:flex-start;background:#fff;border:2px solid #c0392b;border-radius:12px;padding:10px 12px}" +
    ".mustl .no{flex:none;width:32px;height:32px;border-radius:50%;background:#c0392b;color:#fff;font-weight:900;font-size:18px;display:grid;place-items:center}" +
    ".mustl b{display:block;font-size:18px;line-height:1.35;color:#0d1b2e}" +
    ".mustl small{display:block;font-size:13.5px;color:#444;margin-top:2px;line-height:1.5}" +
    ".out{margin-top:10px;background:#c0392b;color:#fff;border-radius:12px;padding:10px 14px}" +
    ".out b{font-size:15px}.out ul{margin:6px 0 0;padding-left:18px;font-size:14px;line-height:1.55}" +
    ".sched{border:3px solid #1E5AA8;border-radius:14px;background:#f4f8fd;padding:12px 14px;margin:0 0 14px}" +
    ".sched h3{font-size:18px;margin:0 0 8px;color:#1E5AA8}" +
    ".days{display:grid;gap:6px}" +
    ".day{display:flex;gap:10px;align-items:center;background:#fff;border:1.5px solid #c9d7ea;border-radius:10px;padding:9px 12px;font-size:16px}" +
    ".day b{flex:none;width:64px;color:#0d2547;font-size:17px}" +
    ".day span{font-weight:800}" +
    ".day em{margin-left:auto;font-style:normal;background:#1E5AA8;color:#fff;font-weight:800;font-size:13px;padding:2px 10px;border-radius:999px}" +
    ".refund{border:3px solid #0d2547;border-radius:14px;background:#eef4fb;padding:12px 14px;margin:0 0 14px}" +
    ".refund-tag{display:inline-block;background:#0d2547;color:#fff;font-weight:900;font-size:13px;padding:3px 11px;border-radius:999px}" +
    ".refund h3{font-size:18px;margin:6px 0 4px;color:#0d2547}" +
    ".refund ul{margin:0;padding-left:18px;font-size:14.5px;line-height:1.6}" +
    ".refund li.em{font-weight:900;color:#1a9b57}" +
    ".theft{border:3px solid #d17a00;border-radius:14px;background:#fff8e8;padding:12px 14px;margin:0 0 14px}" +
    ".theft-tag{display:inline-block;background:#d17a00;color:#fff;font-weight:900;font-size:13px;padding:3px 11px;border-radius:999px}" +
    ".theft h3{font-size:18px;margin:6px 0 4px;color:#5a3300}" +
    ".theft ul{margin:0;padding-left:18px;font-size:14.5px;line-height:1.6}" +
    ".theft li.em{font-weight:900;color:#a04a00;background:#ffe9b8;margin-left:-6px;padding:1px 6px;border-radius:4px;list-style-position:inside}" +
    ".basic{border:2px solid #1E5AA8;border-radius:14px;padding:10px 14px;margin:0 0 14px;background:#f4f8fd}" +
    ".basic h3{font-size:16px;margin:0 0 4px;color:#1E5AA8}" +
    ".basic ul{margin:0;padding-left:18px;font-size:14px;line-height:1.6}";

  function eventLine() {
    var a = [EVENT.name + " · " + EVENT.host + " 부스"];
    if (EVENT.date) a.push(EVENT.date);
    if (EVENT.place) a.push(EVENT.place);
    return a.join(" · ");
  }

  return {
    EVENT: EVENT, TERMS_VERSION: TERMS_VERSION, WHY: WHY, MUST: MUST, OUT: OUT,
    BASICS: BASICS, SCHEDULE_HEAD: SCHEDULE_HEAD, SCHEDULE: SCHEDULE, REFUND_HEAD: REFUND_HEAD, REFUND: REFUND, THEFT_HEAD: THEFT_HEAD, THEFT: THEFT, CHECKS: CHECKS,
    termsHTML: termsHTML, TERMS_CSS: TERMS_CSS, eventLine: eventLine, esc: esc
  };
})();
