/* 요원 찾기에서 카드가 2장 나왔을 때의 연출. showDouble([{i,n}], 설명, 끝나면) */
(function () {
  var css = '#dbl{position:fixed;inset:0;z-index:20;overflow:hidden;background:radial-gradient(circle at 50% 48%,#8a1024 0,#2a0409 68%,#120104 100%);display:flex;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none;cursor:pointer}' +
    '#dbl i{position:absolute;display:block;pointer-events:none}' +
    '#dbl .stage{position:relative;width:min(94vw,420px);height:600px}' +
    '#dbl .dc2{position:absolute;left:50%;top:190px;width:min(43vw,176px);aspect-ratio:230/316;margin-left:calc(min(43vw,176px) / -2);perspective:900px}' +
    '#dbl .in2{position:absolute;inset:0;transform-style:preserve-3d}' +
    '#dbl .s{position:absolute;inset:0;border-radius:16px;border:4px solid #FFC93C;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;box-shadow:0 0 34px 6px rgba(255,201,60,.65)}' +
    '#dbl .bk2{background:linear-gradient(160deg,#c8202f,#6e0f1c);display:grid;place-items:center;color:#FFC93C;font-size:56px;font-weight:900}' +
    '#dbl .fr{background:#fff;transform:rotateY(180deg);display:flex;flex-direction:column;color:#173C2B}' +
    '#dbl .fr img{flex:1;min-height:0;width:100%;object-fit:contain}' +
    '#dbl .fr p{padding:7px 4px;font-size:13px;font-weight:900;text-align:center}' +
    '#dbl .nw{position:absolute;top:6px;left:6px;z-index:2;background:#C8102E;color:#fff;font-size:11px;font-weight:900;padding:2px 7px;border-radius:100px}' +
    '#dbl .x2{position:absolute;left:0;right:0;top:20px;text-align:center;font-size:118px;line-height:1;font-weight:900;color:#FFC93C;text-shadow:0 8px 0 #7d4d00,0 0 40px rgba(255,201,60,.8);opacity:0}' +
    '#dbl .tt{position:absolute;left:0;right:0;top:138px;text-align:center;font-size:34px;font-weight:900;color:#fff;text-shadow:0 4px 14px rgba(0,0,0,.5);opacity:0}' +
    '#dbl .lb{position:absolute;left:12px;right:12px;top:455px;text-align:center;font-size:16px;font-weight:800;color:#ffe9c2;opacity:0}' +
    '#dbl .cl{position:absolute;left:0;right:0;top:500px;text-align:center;font-size:14px;font-weight:700;color:rgba(255,255,255,.75);opacity:0}' +
    '#dbl.shk .stage{animation:dblShk .5s}@keyframes dblShk{15%{transform:translate(-12px,6px)}30%{transform:translate(11px,-7px)}45%{transform:translate(-8px,-4px)}60%{transform:translate(7px,5px)}80%{transform:translate(-3px,2px)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var COL = ['#FFC93C', '#fff3c4', '#ffffff', '#ff5a6e', '#7ee2a8'];
  function r(a, b) { return a + Math.random() * (b - a); }

  window.showDouble = function (items, label, done) {
    var o = document.createElement('div'); o.id = 'dbl'; window.DBL_ON = true;
    var card = function (it) {
      return '<div class="dc2"><div class="in2"><div class="s bk2">?</div><div class="s fr">' + (it.n ? '<span class="nw">NEW</span>' : '') +
        '<img src="' + cardImg(it.i) + '" alt=""><p>' + esc(cardName(it.i)) + '</p></div></div></div>';
    };
    o.innerHTML = '<div class="stage">' + card(items[0]) + card(items[1]) + '<div class="x2">×2</div><div class="tt">더블 카드!</div><div class="lb">' + esc(label || '') + '</div><div class="cl">화면을 누르면 닫혀요</div></div>';
    document.body.appendChild(o);
    var cs = o.querySelectorAll('.dc2'), ins = o.querySelectorAll('.in2'), timers = [], ready = false;
    var go = function (el, k, opt) { return el.animate(k, Object.assign({ fill: 'both', easing: 'cubic-bezier(.2,.9,.3,1)' }, opt)); };
    var later = function (ms, f) { timers.push(setTimeout(f, ms)); };
    function bit(css) { var e = document.createElement('i'); e.style.cssText = css; o.appendChild(e); return e; }
    function burst(n) { for (var k = 0; k < n; k++) { var a = r(0, 6.283), d = r(120, 360), s = r(7, 15);
      var e = bit('left:50%;top:48%;width:' + s + 'px;height:' + s + 'px;background:' + COL[k % COL.length] + ';border-radius:' + (k % 2 ? '50%' : '2px'));
      go(e, [{ transform: 'translate(0,0) scale(1.4)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 80) + 'px) rotate(' + r(-400, 400) + 'deg) scale(.4)', opacity: 0 }], { duration: r(700, 1300) }).onfinish = (function (x) { return function () { x.remove(); }; })(e); } }
    function rain(n) { for (var k = 0; k < n; k++) { var s = r(6, 11);
      var e = bit('left:' + r(0, 100) + '%;top:-20px;width:' + s + 'px;height:' + s * 1.8 + 'px;background:' + COL[k % COL.length]);
      go(e, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(' + (innerHeight + 40) + 'px) rotate(' + r(-700, 700) + 'deg)' }], { duration: r(1700, 3200), delay: r(0, 500), easing: 'linear' }).onfinish = (function (x) { return function () { x.remove(); }; })(e); } }
    function wave(delay) { var e = bit('left:50%;top:48%;width:220px;height:220px;margin:-110px 0 0 -110px;border-radius:50%;border:8px solid #FFC93C');
      go(e, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(3.6)', opacity: 0 }], { duration: 850, delay: delay }); }

    /* 1) 양쪽에서 날아와 부딪힘 */
    try { SFX.roll(); } catch (e) { }
    [-1, 1].forEach(function (d, k) {
      go(cs[k], [{ transform: 'translateX(' + d * innerWidth + 'px) rotate(' + d * 70 + 'deg) scale(1.2)' }, { transform: 'translateX(' + d * 14 + 'px) rotate(' + d * 7 + 'deg) scale(1)' }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.5)' });
    });
    /* 2) 쾅: 번쩍 + ×2 도장 + 양옆으로 벌어짐 */
    later(620, function () {
      try { SFX.legend(); } catch (e) { }
      if (navigator.vibrate) navigator.vibrate([90, 50, 160]);
      var f = bit('inset:0;background:#fff'); go(f, [{ opacity: .95 }, { opacity: 0 }], { duration: 500 }).onfinish = function () { f.remove(); };
      o.classList.add('shk'); wave(0); wave(160); burst(70); rain(50);
      var gap = cs[0].offsetWidth / 2 + 8;
      [-1, 1].forEach(function (d, k) { go(cs[k], [{ transform: 'translateX(' + d * 14 + 'px) rotate(' + d * 7 + 'deg)' }, { transform: 'translateX(' + d * gap + 'px) rotate(' + d * 4 + 'deg)' }], { duration: 480, easing: 'cubic-bezier(.2,1.7,.4,1)' }); });
      go(o.querySelector('.x2'), [{ opacity: 0, transform: 'scale(4) rotate(-18deg)' }, { opacity: 1, transform: 'scale(1) rotate(-6deg)' }], { duration: 380, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      go(o.querySelector('.tt'), [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 350, delay: 230 });
    });
    /* 3) 두 장 동시에 뒤집기 */
    later(1500, function () {
      try { SFX.flip(); } catch (e) { }
      [0, 1].forEach(function (k) { go(ins[k], [{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(90deg) scale(1.15)', offset: .5 }, { transform: 'rotateY(180deg) scale(1)' }], { duration: 620 }); });
    });
    later(2150, function () {
      burst(30);
      go(o.querySelector('.lb'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      go(o.querySelector('.cl'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 300 });
      go(o.querySelector('.x2'), [{ transform: 'rotate(-6deg) scale(1)' }, { transform: 'rotate(-6deg) scale(1.1)' }], { duration: 560, direction: 'alternate', iterations: Infinity });
      timers.push(setInterval(function () { rain(12); }, 900));
      ready = true;
    });
    o.onclick = function () { if (!ready) return; timers.forEach(clearTimeout); o.remove(); window.DBL_ON = false; if (done) done(); };
  };
})();
