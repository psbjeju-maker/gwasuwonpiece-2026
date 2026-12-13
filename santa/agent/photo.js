/* 12-13 요원 찾기 = [사진 찍을래요?] 예 → 프레임 사진 찍기 → 저장 → 요원 명찰 QR 찍기(어제와 같음) / 아니요 → 바로 QR 찍기 → 카드
   (요원이 손님 폰을 받아 코드 누르는 방식은 폐기: 폰 떨어뜨림 위험, 12-13 사장님)
   game.js 뒤에 불러옴. 프레임은 인생네컷 1컷형 ui/strip1~5.webp(1080x1350 = 인스타 4:5, 사진 칸 투명, 위 캐릭터는 GPT 조각을 직접 붙임).
   사진 칸 위치는 HOLES(프레임 만들 때 나온 strip*.json 값) */
(function () {
  var W = 1080, H = 1350, FV = '?v=1213f', HOLES = /*HOLES*/[{"x":206,"y":366,"w":668,"h":850},{"x":206,"y":366,"w":668,"h":850},{"x":206,"y":366,"w":668,"h":790},{"x":206,"y":366,"w":668,"h":790},{"x":206,"y":366,"w":668,"h":850}]/*END*/, NF = HOLES.length, DECO = HOLES.map(function (h, n) { var i = new Image(); i.src = 'ui/strip' + (n + 1) + '.webp' + FV; return i; }), DN = 0, RAW = null;
  function fsrc() { return 'ui/strip' + (DN + 1) + '.webp' + FV; }
  function holeCss() { var h = HOLES[DN]; return 'left:' + (h.x / W * 100) + '%;top:' + (h.y / H * 100) + '%;width:' + (h.w / W * 100) + '%;height:' + (h.h / H * 100) + '%'; }
  /* 꾸미기 1~4 고르기(인생네컷처럼 테두리 + 귀퉁이 작은 스티커) */
  function chips() { return '<div class="pfo">' + HOLES.map(function (h, i) { return '<button data-o="' + i + '"' + (i === DN ? ' class="on"' : '') + '><img src="ui/strip' + (i + 1) + '.webp' + FV + '" alt=""><b>' + (i + 1) + '</b></button>'; }).join('') + '</div>'; }
  function pick(i) { DN = i; [].forEach.call(ov.querySelectorAll('.pfo button'), function (b) { b.classList.toggle('on', +b.dataset.o === i); }); var f = q('.pff'); if (f) f.src = fsrc(); var v = q('video'); if (v) v.style.cssText = holeCss() + (facing === 'user' ? ';transform:scaleX(-1)' : ''); if (RAW && q('.pfi')) { URL_ = compose(RAW.src, RAW.w, RAW.h, RAW.m).toDataURL('image/jpeg', 0.9); q('.pfi').src = URL_; } }
  var BOXI = 'ui/pbox.webp' + FV;
  var st = null, facing = 'user', ov = null, vid = null, NO = 0, URL_ = '';
  function q(s) { return ov.querySelector(s); }
  function stop() { if (st) { st.getTracks().forEach(function (t) { t.stop(); }); st = null; } }
  function close() { stop(); if (ov) ov.remove(); ov = null; busy.box = 0; }
  function cam() {
    stop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject();
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false }).then(function (s) {
      st = s; vid.srcObject = s; vid.style.cssText = holeCss() + (facing === 'user' ? ';transform:scaleX(-1)' : ''); return vid.play();
    });
  }
  /* 사진 + 프레임 합치기: 가운데 빈칸 크기에 맞춰 꽉 채움 */
  function compose(src, sw, sh, mirror) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    x.fillStyle = '#FFFAF0'; x.fillRect(0, 0, W, H);
    var h = HOLES[DN], s = Math.max(h.w / sw, h.h / sh), dw = sw * s, dh = sh * s;
    x.save(); x.beginPath(); x.rect(h.x, h.y, h.w, h.h); x.clip();
    if (mirror) { x.translate(2 * h.x + h.w, 0); x.scale(-1, 1); }
    x.drawImage(src, h.x + (h.w - dw) / 2, h.y + (h.h - dh) / 2, dw, dh); x.restore();
    var FR = DECO[DN]; if (FR.complete && FR.naturalWidth) x.drawImage(FR, 0, 0, W, H);
    return c;
  }
  function shoot() {
    var cd = q('.pfc'), n = 3; cd.hidden = false; cd.textContent = n; try { play('flip', { vol: 0.4 }); } catch (e) { }
    var t = setInterval(function () {
      n--; if (n > 0) { cd.textContent = n; try { play('flip', { vol: 0.4 }); } catch (e) { } return; }
      clearInterval(t); cd.hidden = true; q('.pfv').classList.add('flash'); buzz(30);
      var rc = document.createElement('canvas'); rc.width = vid.videoWidth; rc.height = vid.videoHeight; rc.getContext('2d').drawImage(vid, 0, 0);
      RAW = { src: rc, w: rc.width, h: rc.height, m: facing === 'user' }; preview(compose(rc, rc.width, rc.height, RAW.m));
    }, 800);
  }
  function preview(c) {
    stop(); URL_ = c.toDataURL('image/jpeg', 0.9);
    q('.pfv').innerHTML = '<img class="pfi" src="' + URL_ + '" alt="요원과 찍은 사진">';
    q('.pft').innerHTML = '프레임 고르고 저장 → 요원 명찰 QR 찍기' + chips();
    q('.pfb').innerHTML = '<button class="b sub sm" data-p="r">다시 찍기</button><button class="b" data-p="v">저장하고 QR 찍기</button>';
  }
  /* 12-13: 공유 창 없이 바로 폰에 저장(다운로드) */
  function save() {
    var name = '산타왔수다_요원' + NO + '.jpg';
    fetch(URL_).then(function (r) { return r.blob(); }).then(function (b) { dl(URL.createObjectURL(b)); }).catch(function () { dl(URL_); });
    function dl(href) { var a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); try { msg('사진을 저장했어요'); } catch (e) { } setTimeout(function () { var n = NO; close(); setTimeout(function () { scan(n); }, 200); }, 600); }
  }
  /* 요원이 누르는 비밀번호 칸 */
  function keypad() {
    var k = '', a = ROSTER[NO] || {};
    q('.pfv').innerHTML = URL_ ? '<img class="pfi sm" src="' + URL_ + '" alt="">' : (a.photo ? '<img class="pfi sm" src="' + a.photo + '" alt="">' : '');
    q('.pfv').hidden = !URL_ && !a.photo;
    q('.pft').innerHTML = '<b>요원님!</b> 확인 번호를 눌러 주세요<div class="pfd"><i></i><i></i></div>';
    q('.pfb').innerHTML = '<div class="pfk">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, '<'].map(function (d) { return '<button data-k="' + d + '">' + (d === 'x' ? '닫기' : d === '<' ? '지우기' : d) + '</button>'; }).join('') + '</div>';
    q('.pfk').onclick = function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return; var d = b.dataset.k; tick();
      if (d === 'x') { close(); return; }
      if (d === '<') k = k.slice(0, -1); else if (k.length < 2) k += d;
      [].forEach.call(q('.pfd').children, function (i, j) { i.className = j < k.length ? 'on' : ''; });
      if (k.length === 2) check(k, function () { k = ''; });
    };
  }
  function check(k, reset) {
    var pad = q('.pfk'); pad.style.pointerEvents = 'none';
    var bad = function (m) { pad.style.pointerEvents = ''; var d = q('.pfd'); d.classList.add('no'); setTimeout(function () { d.classList.remove('no'); [].forEach.call(d.children, function (i) { i.className = ''; }); }, 450); reset(); try { SFX.bad(); } catch (e) { } buzz([30, 40, 30]); if (m) q('.pft b').textContent = m; };
    if (window.PRAC) { if (k !== '67') return bad('다시!'); giftBox(null); return; }
    api('agentFind', { pid: S.pid, no: NO, key: k }).then(function (v) { total = sum(v.cards) - 1; giftBox(v); }).catch(function (e) {
      if (/비밀번호/.test(e.message)) return bad('다시!');
      pad.style.pointerEvents = ''; close(); fail(e);
    });
  }
  /* 선물상자: 눌러서 열면 카드 공개(game.js apply) */
  function giftBox(v) {
    busy.box = 1;
    q('.pfv').innerHTML = '<div class="pfg"><img src="' + BOXI + '" alt="선물상자"></div>';
    q('.pft').innerHTML = '요원 찾기 성공! 상자를 눌러 열어 보세요';
    q('.pfb').innerHTML = '';
    try { play('appear', { vol: 0.6 }); } catch (e) { }
    var g = q('.pfg'), opened = false;
    g.onclick = function () {
      if (opened) return; opened = true; g.classList.add('shk'); try { play('charge', { vol: 0.5 }); } catch (e) { } buzz(20);
      setTimeout(function () {
        g.classList.remove('shk'); g.classList.add('opn'); try { SFX.flip(); } catch (e) { } buzz(30);
        setTimeout(function () { close(); if (v) apply(v); else PRAC.onAgent(NO); }, 520);
      }, 700);
    };
  }
  /* 사진 안 찍는 손님: 카메라 없이 바로 요원 확인 코드 */
  window.codeFind = function (no) {
    if (busy()) return; closeM(); NO = no; busy.box = 1; URL_ = '';
    ov = document.createElement('div'); ov.className = 'pf';
    ov.innerHTML = '<div class="pfv"></div><div class="pft"></div><div class="pfb"></div>';
    document.body.appendChild(ov); keypad();
  };
  /* 요원 고르고 번호 누르기 */
  window.codePick = function () {
    var g = V && V.game; if (!g) return;
    var list = Object.keys(ROSTER).map(Number).filter(function (no) { return g.found.indexOf(no) < 0 && ROSTER[no].active !== false; });
    var d = openM('<h3>어느 요원을 찾았나요?</h3><div class="pfp">' + list.map(function (no) { var a = ROSTER[no]; return '<button data-no="' + no + '">' + (a.photo ? '<img src="' + a.photo + '" alt="">' : '<span></span>') + '<p>' + esc(a.name) + '</p></button>'; }).join('') + '</div>');
    d.querySelector('.pfp').onclick = function (e) { var b = e.target.closest('[data-no]'); if (b) { tick(); codeFind(+b.dataset.no); } };
  };
  window.photoFind = function (no) {
    if (busy()) return; closeM(); NO = no; busy.box = 1; URL_ = '';
    var a = ROSTER[no] || { name: '요원 ' + no };
    ov = document.createElement('div'); ov.className = 'pf';
    ov.innerHTML = '<div class="pfv"><video playsinline muted autoplay style="' + holeCss() + '"></video><img class="pff" src="' + fsrc() + '" alt=""><div class="pfc" hidden></div></div>' +
      '<div class="pft">' + esc(a.name) + ' 요원과 함께 찰칵!' + chips() + '</div>' +
      '<div class="pfb"><button class="b sub sm" data-p="x">닫기</button><button class="pfs" data-p="s" aria-label="찍기"></button><button class="b sub sm" data-p="f">앞뒤 전환</button></div>' +
      '<input type="file" accept="image/*" capture="user" hidden>';
    document.body.appendChild(ov); vid = q('video');
    var file = q('input[type=file]');
    file.onchange = function () {
      var f = this.files[0]; if (!f) return; var im = new Image();
      im.onload = function () { RAW = { src: im, w: im.naturalWidth, h: im.naturalHeight, m: false }; preview(compose(im, im.naturalWidth, im.naturalHeight, false)); }; im.src = URL.createObjectURL(f);
    };
    cam().catch(function () { q('.pft').textContent = '카메라를 켤 수 없어요. 아래 버튼으로 찍어 주세요'; q('[data-p=s]').dataset.p = 'file'; });
    ov.addEventListener('click', function (e) {
      var o = e.target.closest('[data-o]'); if (o) { tick(); pick(+o.dataset.o); return; }
      var b = e.target.closest('[data-p]'); if (!b) return; var p = b.dataset.p; tick();
      if (p === 'x') close();
      if (p === 's') shoot();
      if (p === 'file') file.click();
      if (p === 'f') { facing = facing === 'user' ? 'environment' : 'user'; cam().catch(function () { }); }
      if (p === 'r') { q('.pfv').innerHTML = '<video playsinline muted autoplay style="' + holeCss() + '"></video><img class="pff" src="' + fsrc() + '" alt=""><div class="pfc" hidden></div>'; vid = q('video'); RAW = null; q('.pft').innerHTML = esc(a.name) + ' 요원과 함께 찰칵!' + chips(); q('.pfb').innerHTML = '<button class="b sub sm" data-p="x">닫기</button><button class="pfs" data-p="s" aria-label="찍기"></button><button class="b sub sm" data-p="f">앞뒤 전환</button>'; cam().catch(function () { }); }
      if (p === 'v') save();
    });
  };
  /* 아직 안 찾은 요원 고르기 */
  window.photoPick = function () {
    var g = V && V.game; if (!g) return;
    var list = Object.keys(ROSTER).map(Number).filter(function (no) { return g.found.indexOf(no) < 0 && ROSTER[no].active !== false; });
    var d = openM('<h3>어느 요원을 찾았나요?</h3><div class="pfp">' + (list.length ? list.map(function (no) { var a = ROSTER[no]; return '<button data-no="' + no + '">' + (a.photo ? '<img src="' + a.photo + '" alt="">' : '<span></span>') + '<p>' + esc(a.name) + '</p></button>'; }).join('') : '<p>지금 활동 중인 요원이 없어요</p>') + '</div>');
    d.querySelector('.pfp').onclick = function (e) { var b = e.target.closest('[data-no]'); if (b) { tick(); photoFind(+b.dataset.no); } };
  };
})();
