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
  var TERMS_VERSION = "2026-12-07-v3";

  var WHY = "이번 행사는 우리가 어렵게 참가 허락을 받아 들어간 자리입니다. " +
            "한 팀이 규정을 어기면 우리 전체가 행사 측에 신뢰를 잃고 쫓겨날 수 있습니다. " +
            "그래서 아래 3가지는 예외 없이 지킵니다.";

  var MUST = [
    { n: "1", big: "책상 앞 20cm 이상 튀어나오게 두지 않기",
      sub: "상자·진열대·물품 모두 책상 앞쪽 끝선에서 20cm 안쪽으로만 둡니다." },
    { n: "2", big: "부스 좌우에 물품 두지 않기",
      sub: "부스 양옆 공간에는 물품·박스·짐을 절대 두지 않습니다." },
    { n: "3", big: "동선 방해하면 1회 경고 후 바로 퇴장",
      sub: "관람객과 통로를 막으면 운영진이 1번 경고합니다. 바로 고치지 않으면 그 자리에서 퇴장입니다." }
  ];

  var OUT = [
    "경고는 단 1회입니다. 경고 뒤에도 고치지 않거나 같은 위반을 다시 하면 즉시 퇴장합니다.",
    "퇴장할 때 참가비 환불과 보상은 없습니다.",
    "위반 여부는 운영진이 현장에서 판단하며, 이에 따릅니다.",
    "퇴장으로 생긴 손해는 위반한 참가자 본인이 책임지며, 이후 메이커앤하비 행사 참여가 제한될 수 있습니다."
  ];

  var BASICS = [
    "정해진 설치·철수 시간을 지킵니다.",
    "배정받은 부스(칸) 안에서만 판매·전시합니다.",
    "허가된 상품만 팝니다. 불법복제품·모조품은 금지입니다.",
    "운영진·스태프 안내에는 바로 따릅니다.",
    "소음·호객은 옆 부스에 피해 없게 합니다.",
    "화기·위험물, 허용량 넘는 전기 사용은 금지입니다.",
    "쓰레기는 각자 치우고, 철수 후 자리를 깨끗이 합니다.",
    "부스 양도, 다른 사람 대신 판매하기는 금지입니다.",
    "판매·세금·환불 책임은 참가자 본인에게 있습니다."
  ];

  var THEFT_HEAD = "도난·분실은 본인 책임입니다";
  var THEFT = [
    "내 물품은 내가 챙깁니다. 도난·분실에 대해 주최 측과 운영진은 책임지지 않습니다.",
    "힘들더라도 귀중품·고가품은 부스에 두고 가지 않습니다.",
    "행사가 끝나면 그날그날 직접 챙겨 갑니다. (천·박스로 덮어 둬도 안 됩니다)",
    "자리를 비울 때는 팀원 1명이 꼭 남아 있고, 현금·고가품은 몸에 지닙니다."
  ];

  var REFUND_HEAD = "참가비는 환불되지 않습니다";
  var REFUND = [
    "참가비(부스비)를 입금한 뒤에는 어떤 이유로도 환불되지 않습니다.",
    "개인 사정으로 불참·취소하거나, 규정 위반으로 퇴장해도 환불과 보상은 없습니다.",
    "단, 천재지변이나 행사 주최 측 사정(주최 측에서 비용을 돌려받는 경우 등)으로 행사가 열리지 못하면 참가비를 전액 환불합니다."
  ];

  var CHECKS = [
    "필수 규정 3가지와 ‘1회 경고 후 퇴장’을 읽었고, 지키겠습니다.",
    "참가비는 입금 후 환불되지 않는다는 것을 확인했습니다.",
    "기본 준수사항을 읽었고, 지키겠습니다.",
    "도난·분실은 내 책임이며, 귀중품·고가품은 매일 행사 종료 후 가져가겠습니다."
  ];

  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }

  /* 화면·인쇄 공용 본문 HTML */
  function termsHTML() {
    var h = "";
    h += '<section class="must"><div class="must-tag">꼭 지켜주세요 · 필수 규정</div>' +
         '<p class="why">' + esc(WHY) + '</p><ol class="mustl">';
    MUST.forEach(function (m) {
      h += '<li><span class="no">' + m.n + '</span><div><b>' + esc(m.big) + '</b><small>' + esc(m.sub) + '</small></div></li>';
    });
    h += '</ol><div class="out"><b>위반하면 이렇게 됩니다</b><ul>';
    OUT.forEach(function (t) { h += '<li>' + esc(t) + '</li>'; });
    h += '</ul></div></section>';

    h += '<section class="refund"><div class="refund-tag">환불 불가</div><h3>' + esc(REFUND_HEAD) + '</h3><ul>';
    REFUND.forEach(function (t, i) { h += '<li' + (i === 0 ? ' class="em"' : '') + '>' + esc(t) + '</li>'; });
    h += '</ul></section>';

    h += '<section class="theft"><div class="theft-tag">도난 주의</div><h3>' + esc(THEFT_HEAD) + '</h3><ul>';
    THEFT.forEach(function (t, i) { h += '<li' + (i === 1 || i === 2 ? ' class="em"' : '') + '>' + esc(t) + '</li>'; });
    h += '</ul></section>';

    h += '<section class="basic"><h3>기본 준수사항</h3><ul>';
    BASICS.forEach(function (t) { h += '<li>' + esc(t) + '</li>'; });
    h += '</ul></section>';
    return h;
  }

  /* 인쇄·본문 공용 CSS (계약서·관리 페이지가 같이 쓴다) */
  var TERMS_CSS =
    ".must{border:3px solid #c0392b;border-radius:14px;background:#fff5f3;padding:14px 14px 12px;margin:0 0 14px}" +
    ".must-tag{display:inline-block;background:#c0392b;color:#fff;font-weight:900;font-size:14px;padding:4px 12px;border-radius:999px;margin-bottom:8px}" +
    ".why{font-size:14.5px;font-weight:700;color:#7a1f14;margin:0 0 10px;line-height:1.55}" +
    ".mustl{list-style:none;margin:0;padding:0;display:grid;gap:8px}" +
    ".mustl li{display:flex;gap:10px;align-items:flex-start;background:#fff;border:2px solid #c0392b;border-radius:12px;padding:10px 12px}" +
    ".mustl .no{flex:none;width:32px;height:32px;border-radius:50%;background:#c0392b;color:#fff;font-weight:900;font-size:18px;display:grid;place-items:center}" +
    ".mustl b{display:block;font-size:18px;line-height:1.35;color:#0d1b2e}" +
    ".mustl small{display:block;font-size:13.5px;color:#444;margin-top:2px;line-height:1.5}" +
    ".out{margin-top:10px;background:#c0392b;color:#fff;border-radius:12px;padding:10px 14px}" +
    ".out b{font-size:15px}.out ul{margin:6px 0 0;padding-left:18px;font-size:14px;line-height:1.55}" +
    ".refund{border:3px solid #0d2547;border-radius:14px;background:#eef4fb;padding:12px 14px;margin:0 0 14px}" +
    ".refund-tag{display:inline-block;background:#0d2547;color:#fff;font-weight:900;font-size:13px;padding:3px 11px;border-radius:999px}" +
    ".refund h3{font-size:18px;margin:6px 0 4px;color:#0d2547}" +
    ".refund ul{margin:0;padding-left:18px;font-size:14.5px;line-height:1.6}" +
    ".refund li.em{font-weight:900;color:#c0392b}" +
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
    BASICS: BASICS, REFUND_HEAD: REFUND_HEAD, REFUND: REFUND, THEFT_HEAD: THEFT_HEAD, THEFT: THEFT, CHECKS: CHECKS,
    termsHTML: termsHTML, TERMS_CSS: TERMS_CSS, eventLine: eventLine, esc: esc
  };
})();
