/* 산타왔수다 산타 선물 받기 — 일요일(12/13) 랭킹전 (2026-11-29)
   귤 자르기(catch-xmas.js)의 효과음·겨울밤 배경을 쓰고, 조작은 "자루를 좌우로 움직여 받기".
   CatchGame.start(onDone) — onDone(score,isBest,{combo,gift}) */
window.CatchGame = (function () {
  var BEST_KEY = "santa_gift_best";
  var best = 0;
  try { best = +localStorage.getItem(BEST_KEY) || 0; } catch (e) {}
  var stage = document.getElementById("catchStage");
  var cv = document.getElementById("catchCv"), ctx = cv.getContext("2d"), raf = null;
  var onDone = null;

  function soundOn() { try { return localStorage.getItem("ggg_sound_on") !== "0"; } catch (e) { return true; } }
  function openStage(title) {
    stage.hidden = false;
    document.body.classList.add("catch-on");
    document.getElementById("catchTitle").textContent = title;
    var w = document.getElementById("catchWrap");
    var sc = w.clientWidth < 700 ? 1.6 : 2; cv.width = Math.round(w.clientWidth * sc); cv.height = Math.round(w.clientHeight * sc);
  }
  function stopGame() {
    if (raf) cancelAnimationFrame(raf); raf = null;
    cv.onpointerdown = null; cv.onpointermove = null; cv.onpointerup = null; cv.onpointercancel = null;
    stage.hidden = true;
    document.body.classList.remove("catch-on");
  }
  var _bufs = {}, _loading = {};
  function actx() { _actx = _actx || new (window.AudioContext || window.webkitAudioContext)(); if (_actx.state === "suspended") _actx.resume(); return _actx; }
  function loadSfx(n) {
    if (_loading[n]) return; _loading[n] = 1;
    try {
      fetch("../sfx/" + n + ".mp3").then(function (r) { return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, no) { actx().decodeAudioData(b, ok, no); }); })
        .then(function (buf) { _bufs[n] = buf; }, function () { _loading[n] = 0; });
    } catch (e) { _loading[n] = 0; }
  }
  function sfx(name, vol) {
    if (!soundOn()) return;
    try {
      var b = _bufs[name]; if (!b) { loadSfx(name); return; }
      var c = actx(), s = c.createBufferSource(), g = c.createGain();
      g.gain.value = vol == null ? 0.75 : vol; s.buffer = b; s.connect(g); g.connect(c.destination); s.start();
    } catch (e) {}
  }
  function preloadSfx() { if (soundOn()) ["slice", "pop", "boom", "bonus", "fanfare"].forEach(loadSfx); }
  var _actx = null;
  function beep(freq, dur, type, vol) {
    if (!soundOn()) return;
    try {
      actx();
      var t0 = _actx.currentTime, osc = _actx.createOscillator(), g = _actx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.35), t0 + dur);
      g.gain.setValueAtTime(vol == null ? 0.16 : vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g); g.connect(_actx.destination);
      osc.start(t0); osc.stop(t0 + dur);
    } catch (e) {}
  }

var _bgC=null;
var KIND={
  small:{r:30,val:10,v:1.2,body:'#C8102E',rib:'#FFFFFF'},
  normal:{r:42,val:15,v:1.0,body:'#1F8A5B',rib:'#FFE08A'},
  big:{r:56,val:30,v:0.85,body:'#2E6FD0',rib:'#FFFFFF'},
  gold:{r:44,val:80,v:1.3,body:'#F5C845',rib:'#C8102E',gold:true},
  time:{r:40,val:20,v:1.1,time:true},
  coal:{r:40,val:-30,v:1.05,coal:true}
};
/* 0~8초 / 8~20초 / 마지막 피버 */
var TABLE=[
  {small:.35,normal:.50,big:.12,coal:.06},
  {small:.28,normal:.30,big:.12,coal:.36,gold:.06,time:.06},
  {small:.26,normal:.28,big:.12,coal:.36,gold:.16,time:.05}
];
function pick(p){var t=TABLE[p],s=0,k;for(k in t)s+=t[k];var r=Math.random()*s;for(k in t){r-=t[k];if(r<=0)return k}return 'normal'}
function title(s){if(s>=1200)return '산타의 오른손';if(s>=800)return '루돌프급 순발력';if(s>=400)return '선물 배달 요정';return '눈사람 견습생'}

function gGift(){
  preloadSfx();
  openStage('산타 선물 받기');
  var W=cv.width,H=cv.height,dur=30000;
  var U=Math.max(0.8,Math.min(1.7,W/750)),V=Math.max(0.8,Math.min(1.7,H/1334));
  var items=[],pops=[],banners=[],dust=[],snow=[];
  for(var si=0;si<70;si++)snow.push({x:Math.random()*W,y:Math.random()*H,r:(1.5+Math.random()*3.5)*U,v:(0.6+Math.random()*1.4)*V,d:Math.random()*6.28});
  var score=0,combo=0,bestCombo=0,cnt={gift:0,gold:0,coal:0},timeN=0,elapsed=0,last=null,spawnT=500,lastX=W/2;
  var fever=false,coalWave=false,finished=false,endT=0,ready=false,shakeT=0,squash=0,stun=0,count=0,guided=false;
  var bag={x:W/2,tx:W/2,y:H-170*U,w:170*U};
  var bg=makeBg();
  function makeBg(){
    if(_bgC&&_bgC.width===W&&_bgC.height===H&&_bgC._ok)return _bgC;var c=_bgC||document.createElement('canvas');_bgC=c;c.width=W;c.height=H;var g=c.getContext('2d');
    /* 제주 겨울밤 — 남색 하늘, 눈 덮인 한라산, 눈 쌓인 귤밭. 귤이 가장 밝게 보이도록 배경은 어둡고 차분하게 */
    var sky=g.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#0D1733');sky.addColorStop(0.45,'#1B2A57');sky.addColorStop(0.62,'#34497F');sky.addColorStop(1,'#1F2D55');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    var mx=W*0.76,my=H*0.17,mr=W*0.07;
    var mg=g.createRadialGradient(mx,my,mr*0.6,mx,my,mr*3.2);mg.addColorStop(0,'rgba(255,246,220,.30)');mg.addColorStop(1,'rgba(255,246,220,0)');
    g.fillStyle=mg;g.fillRect(0,0,W,H);
    g.fillStyle='#FFF4D6';g.beginPath();g.arc(mx,my,mr,0,7);g.fill();
    for(var i=0;i<40;i++){g.fillStyle='rgba(255,255,255,'+(0.25+Math.random()*0.5)+')';g.fillRect(Math.random()*W,Math.random()*H*0.45,2,2)}
    function mtn(){g.beginPath();g.moveTo(0,H*0.50);g.bezierCurveTo(W*0.25,H*0.46,W*0.42,H*0.36,W*0.56,H*0.37);g.bezierCurveTo(W*0.7,H*0.38,W*0.85,H*0.46,W,H*0.5);g.lineTo(W,H*0.62);g.lineTo(0,H*0.62);g.closePath()}
    g.fillStyle='#3A4C7E';mtn();g.fill();
    g.save();mtn();g.clip();g.fillStyle='#DCE6F7';g.beginPath();g.moveTo(W*0.30,H*0.43);
    g.bezierCurveTo(W*0.42,H*0.36,W*0.62,H*0.35,W*0.78,H*0.43);g.lineTo(W*0.70,H*0.425);g.lineTo(W*0.62,H*0.44);g.lineTo(W*0.54,H*0.425);g.lineTo(W*0.45,H*0.445);g.lineTo(W*0.38,H*0.43);g.closePath();g.fill();g.restore();
    var field=g.createLinearGradient(0,H*0.56,0,H);field.addColorStop(0,'#C9D6EE');field.addColorStop(1,'#8EA2CC');
    g.fillStyle=field;g.beginPath();g.moveTo(0,H*0.58);g.quadraticCurveTo(W*0.3,H*0.55,W*0.55,H*0.58);g.quadraticCurveTo(W*0.8,H*0.61,W,H*0.57);g.lineTo(W,H);g.lineTo(0,H);g.fill();
    /* 제주 돌담 — 검은 현무암을 평평한 둥근 돌로 쌓고 위에 눈. 그림 에셋(초록 덤불)은 겨울과 안 맞아 쓰지 않는다 */
    var wy=H*0.80,sh=H*0.045,sw=W*0.11,row,x0;
    for(row=0;row<3;row++){
      x0=row%2?-sw*0.5:-sw*0.1;
      for(var x=x0;x<W+sw;x+=sw*1.02){
        var y=wy+row*sh*0.95,ww=sw*(0.88+((x*7+row*13)%10)/60),hh=sh*(0.9+((x*3+row)%7)/40);
        g.fillStyle=row===0?'#2B3150':'#232945';
        g.beginPath();g.ellipse(x+ww/2,y,ww/2,hh/2,0,0,7);g.fill();
        g.fillStyle='rgba(120,135,180,.35)';g.beginPath();g.ellipse(x+ww*0.38,y-hh*0.18,ww*0.18,hh*0.12,0,0,7);g.fill();
      }
    }
    for(x=-sw*0.1;x<W+sw;x+=sw*1.02){var ww2=sw*0.95;g.fillStyle='#F2F6FF';g.beginPath();g.ellipse(x+ww2/2,wy-sh*0.42,ww2*0.5,sh*0.22,0,0,7);g.fill()}
    g.fillStyle='#C9D6EE';g.fillRect(0,wy+sh*2.4,W,H-(wy+sh*2.4));
    var haze=g.createLinearGradient(0,0,0,H);haze.addColorStop(0,'rgba(10,18,45,.10)');haze.addColorStop(0.6,'rgba(20,32,70,.28)');haze.addColorStop(1,'rgba(10,18,45,.45)');
    g.fillStyle=haze;g.fillRect(0,0,W,H);
    c._ok=true;
    return c;
  }


  function rrect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
  function text(t,x,y,size,color,stroke){size=Math.round(size*U);ctx.font='800 '+size+'px SCDream, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    if(stroke){ctx.lineJoin='round';ctx.strokeStyle=stroke;ctx.lineWidth=size*0.14;ctx.strokeText(t,x,y)}ctx.fillStyle=color;ctx.fillText(t,x,y)}
  function pop(x,y,t,c,s){pops.push({x:x,y:y,t:t,c:c,s:s||26,life:1})}
  function banner(t,c){banners=[{t:t,c:c,age:0}]}
  function burst(x,y,cols,n){for(var i=0;i<n;i++){var a=-Math.PI*Math.random(),sp=3+Math.random()*7;dust.push({x:x,y:y,vx:Math.cos(a)*sp*U,vy:Math.sin(a)*sp*U,l:1,c:cols[i%cols.length],s:(5+Math.random()*7)*U})}}

  function spawn(){
    var p=elapsed<8000?0:(fever?2:1),kind=pick(p);
    if(kind==='time'){if(timeN>=3)kind='normal';else timeN++}
    var k=KIND[kind],r=k.r*U,x,t=0;
    /* 바로 앞 것에서 손가락이 따라갈 수 있는 거리 안에 떨어뜨린다 */
    do{x=r+20+Math.random()*(W-2*r-40);t++}while(t<8&&(Math.abs(x-lastX)>W*0.55||Math.abs(x-lastX)<60*U));
    lastX=x;
    items.push({k:k,x:x,y:-r-20,r:r,v:(6.4+elapsed/6500)*k.v*(fever?1.15:1)*V,rot:(Math.random()-.5)*.5,vr:(Math.random()-.5)*.03});
    if(k.gold)banner('황금 선물!','#FFD84A');
    spawnT=p===0?600:(p===1?430:300);
  }
  function catchIt(it){
    guided=true;
    if(it.k.coal){score=Math.max(0,score-30);combo=0;cnt.coal++;shakeT=18;stun=350;sfx('boom',0.45);pop(it.x,bag.y-80*U,'-30','#FFD9B0',34);burst(it.x,bag.y,['#2A2A33','#6A6A78'],16);return}
    combo++;bestCombo=Math.max(bestCombo,combo);cnt.gift++;squash=1;
    var plus=it.k.val+Math.min(combo-1,10)*2;score+=plus;
    pop(it.x,bag.y-80*U,'+'+plus,it.k.gold?'#FFD84A':'#FFF3D6',it.k.gold?40:28);
    burst(it.x,bag.y-30*U,it.k.gold?['#FFE27A','#FFF6D0']:['#FFFFFF','#FFE0E5','#FFE08A'],it.k.gold?22:9);
    if(it.k.gold){cnt.gold++;sfx('bonus',0.55)}
    else if(it.k.time){dur+=2000;banner('+2초!','#7CFFB0');sfx('bonus',0.55)}
    else{sfx('pop',0.5);beep(520+Math.min(combo,14)*55,0.08,'triangle',0.08)}
  }

  function drawBox(it){
    var r=it.r,s=r*1.6,k=it.k,t=-s/2+r*.1;
    ctx.fillStyle=k.body;ctx.fillRect(-s/2,t,s,s);
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(-s/2,t,s,s*.22);
    ctx.fillStyle=k.rib;ctx.fillRect(-s*.09,t,s*.18,s);ctx.fillRect(-s/2,t+s*.42,s,s*.16);
    ctx.beginPath();ctx.ellipse(-s*.2,t-s*.05,s*.2,s*.11,-.5,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(s*.2,t-s*.05,s*.2,s*.11,.5,0,7);ctx.fill();
  }
  var COAL=[[1,0],[.8,.55],[.35,.95],[-.3,.85],[-.85,.5],[-.95,-.1],[-.6,-.7],[-.05,-.95],[.55,-.75]];
  function drawItem(it){
    var r=it.r;ctx.save();ctx.translate(it.x,it.y);
    if(it.k.gold||it.k.time){ctx.fillStyle=it.k.gold?'rgba(255,220,120,.28)':'rgba(124,255,176,.28)';ctx.beginPath();ctx.arc(0,0,r*(1.45+Math.sin(elapsed/120)*.12),0,7);ctx.fill()}
    ctx.rotate(it.rot);
    if(it.k.coal){ctx.fillStyle='#17171D';ctx.beginPath();COAL.forEach(function(p,i){i?ctx.lineTo(p[0]*r,p[1]*r):ctx.moveTo(p[0]*r,p[1]*r)});ctx.closePath();ctx.fill();
      ctx.strokeStyle='#FF8A5C';ctx.lineWidth=4*U;ctx.stroke();text('-30',0,2,22,'#FFB08A')}
    else if(it.k.time){ctx.fillStyle='#FFFFFF';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.strokeStyle='#2E9E6A';ctx.lineWidth=7*U;ctx.stroke();text('+2초',0,2,24,'#0F4A2E')}
    else drawBox(it);
    ctx.restore();
  }
  function bagOpen(back){
    var w=bag.w,x=bag.x,y=bag.y,sq=squash*.09;
    ctx.save();ctx.translate(x,y);ctx.scale(1+sq,1-sq);
    if(back){
      ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,w*.78,w*.52,w*.09,0,0,7);ctx.fill();
      ctx.fillStyle=stun>0?'#3A0A12':'#5A0714';ctx.beginPath();ctx.ellipse(0,0,w*.46,w*.12,0,0,7);ctx.fill();
    }else{
      ctx.fillStyle=stun>0?'#6E2A33':'#C8102E';
      ctx.beginPath();ctx.moveTo(-w*.46,0);ctx.bezierCurveTo(-w*.72,w*.4,-w*.56,w*.78,-w*.2,w*.78);ctx.lineTo(w*.2,w*.78);ctx.bezierCurveTo(w*.56,w*.78,w*.72,w*.4,w*.46,0);ctx.closePath();ctx.fill();
      ctx.fillStyle='#FFFFFF';rrect(-w*.52,-w*.03,w*1.04,w*.17,w*.085);ctx.fill();
      ctx.fillStyle='#F2C14E';ctx.beginPath();ctx.arc(0,w*.43,w*.11,0,7);ctx.fill();
    }
    ctx.restore();
  }
  /* 받은 선물은 주머니 안으로 쏙 떨어져 들어가듯 작아지며 사라짐 (주머니 앞면이 위를 덮음) */
  var sink=[];
  function drawSink(){
    sink.forEach(function(o){ctx.save();ctx.globalAlpha=Math.max(0,1-o.t*.9);ctx.translate(o.x,o.y);ctx.scale(1-o.t*.45,1-o.t*.45);ctx.rotate(o.rot);
      var it={k:o.k,r:o.r};if(o.k.time){ctx.fillStyle='#FFFFFF';ctx.beginPath();ctx.arc(0,0,o.r,0,7);ctx.fill()}else drawBox(it);ctx.restore()});
    ctx.globalAlpha=1;
  }
  function drawHUD(){
    var left=Math.max(0,dur-elapsed),secs=Math.ceil(left/1000),m=24*U;
    ctx.fillStyle=fever?'#FFD84A':'#4FC3A1';ctx.fillRect(0,0,W*Math.min(1,left/30000),8*U);
    ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='800 '+Math.round(15*U)+'px SCDream, sans-serif';
    ctx.textAlign='left';ctx.fillText('시간',m,40*U);ctx.textAlign='right';ctx.fillText('점수',W-m,40*U);
    ctx.font='800 '+Math.round(40*U)+'px SCDream, sans-serif';
    ctx.fillStyle=secs<=5?'#F0605A':'#FFFFFF';ctx.textAlign='left';ctx.fillText(String(secs),m,80*U);
    ctx.fillStyle='#F5B331';ctx.textAlign='right';ctx.fillText(String(score),W-m,80*U);
    if(combo>=2)text(combo+' 콤보',W/2,115*U,30+Math.min(combo,15)*2,combo>=10?'#FFD84A':'#FFFFFF','rgba(60,20,0,.7)');
  }
  function drawResult(){
    var p=Math.min(1,(endT-900)/420),e=1-Math.pow(1-p,3),isBest=score>best;
    ctx.save();ctx.fillStyle='rgba(8,36,22,'+(0.55*e)+')';ctx.fillRect(0,0,W,H);
    var cw=Math.min(W-80*U,640*U),ch=Math.min(H-160*U,590*U);
    ctx.globalAlpha=e;ctx.translate(W/2,H/2+(1-e)*60);
    ctx.fillStyle='#FFFFFF';ctx.strokeStyle='#0F4A2E';ctx.lineWidth=6*U;rrect(-cw/2,-ch/2,cw,ch,2);ctx.fill();ctx.stroke();
    var y=-ch/2+70*U;text('선물 배달 완료!',0,y,38,'#0F4A2E');y+=68*U;
    [['받은 선물',cnt.gift+'개'],['황금 선물',cnt.gold+'개'],['최고 콤보',bestCombo+' 콤보'],['석탄',cnt.coal+'개']].forEach(function(r){
      ctx.textAlign='left';ctx.font='600 '+Math.round(24*U)+'px SCDream, sans-serif';ctx.fillStyle='#6B7186';ctx.fillText(r[0],-cw/2+44*U,y);
      ctx.textAlign='right';ctx.font='800 '+Math.round(28*U)+'px SCDream, sans-serif';ctx.fillStyle='#0F4A2E';ctx.fillText(r[1],cw/2-44*U,y);
      ctx.fillStyle='rgba(15,74,46,.14)';ctx.fillRect(-cw/2+44*U,y+24*U,cw-88*U,2);y+=56*U;});
    y+=18*U;text('최종 점수',0,y,20,'#6B7186');y+=58*U;text(score.toLocaleString(),0,y,66,'#C8102E');y+=58*U;
    text(title(score)+(isBest?' · 최고 기록!':''),0,y,24,'#0F4A2E');
    if(ready)text('화면을 눌러 계속하기',0,ch/2-34*U,20,'#6B7186');
    ctx.restore();
  }

  function px(e){var r=cv.getBoundingClientRect();return (e.clientX-r.left)*(W/r.width)}
  function aim(e){bag.tx=Math.max(bag.w*.45,Math.min(W-bag.w*.45,px(e)))}
  cv.onpointerdown=function(e){e.preventDefault();if(finished){if(ready)finish(score,{combo:bestCombo,gift:cnt.gift});return}aim(e)};
  cv.onpointermove=function(e){if(!finished)aim(e)};

  function loop(now){
    if(last==null)last=now;
    var dt=Math.min(50,now-last);last=now;var mul=dt/16;
    if(!finished){
      elapsed+=dt;var left=dur-elapsed;
      if(left<=0){finished=true;banner('시간 끝!','#FFFFFF');sfx('bonus',0.6)}
      if(!coalWave&&elapsed>=8000){coalWave=true;banner('석탄 주의!','#D9B38C');sfx('boom',0.35)}
      if(!fever&&elapsed>=20000&&left<=10000){fever=true;banner('크리스마스 피버!','#FFD84A');sfx('fanfare',0.5)}
      var s=Math.ceil(left/1000);if(s>=1&&s<=3&&s!==count){count=s;beep(s===1?1100:800,0.12,'square',0.12)}
      spawnT-=dt;if(spawnT<=0)spawn();
    }else{endT+=dt;if(endT>1300)ready=true}
    if(stun>0)stun-=dt;
    bag.x+=(bag.tx-bag.x)*Math.min(1,(stun>0?0.12:0.45)*mul);
    squash=Math.max(0,squash-0.1*mul);if(shakeT>0)shakeT-=mul;
    for(var i=items.length-1;i>=0;i--){var it=items[i],py=it.y;it.y+=it.v*mul;it.rot+=it.vr*mul;
      if(!finished&&py+it.r*.5<=bag.y+bag.w*.12&&it.y+it.r*.5>=bag.y-bag.w*.04&&Math.abs(it.x-bag.x)<bag.w*.5+it.r*(it.k.coal?0:.35)){items.splice(i,1);if(!it.k.coal)sink.push({k:it.k,x:it.x,y:it.y,r:it.r,rot:it.rot,v:it.v*.5,t:0});catchIt(it);continue}
      if(it.y>H+it.r){if(!it.k.coal&&!finished)combo=0;items.splice(i,1)}}
    if(finished){items=[];sink=[]}
    sink.forEach(function(o){o.y+=o.v*mul;o.t+=0.07*mul});sink=sink.filter(function(o){return o.t<1});
    dust.forEach(function(p){p.x+=p.vx*mul;p.y+=p.vy*mul;p.vy+=0.3*mul;p.l-=0.03*mul});dust=dust.filter(function(p){return p.l>0});
    pops.forEach(function(p){p.y-=1.4*mul;p.life-=0.022*mul});pops=pops.filter(function(p){return p.life>0});
    banners.forEach(function(b){b.age+=dt});banners=banners.filter(function(b){return b.age<1100});

    ctx.clearRect(0,0,W,H);ctx.drawImage(bg,0,0);
    ctx.fillStyle='rgba(255,255,255,.85)';snow.forEach(function(f){f.y+=f.v*mul*1.6;f.d+=0.02*mul;f.x+=Math.sin(f.d)*.6*mul;if(f.y>H+10){f.y=-10;f.x=Math.random()*W}ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill()});
    ctx.save();if(shakeT>0)ctx.translate((Math.random()-.5)*14,(Math.random()-.5)*14);
    bagOpen(true);items.forEach(drawItem);drawSink();bagOpen(false);
    dust.forEach(function(p){ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s)});ctx.globalAlpha=1;
    pops.forEach(function(p){ctx.globalAlpha=Math.min(1,p.life*1.6);text(p.t,p.x,p.y,p.s,p.c,'rgba(60,20,0,.7)')});ctx.globalAlpha=1;
    ctx.restore();
    if(!guided&&!finished)text('좌우로 밀어서 선물 받기',W/2,H*.5,36,'#FFFFFF','rgba(60,20,0,.7)');
    if(!finished||endT<900)drawHUD();
    banners.forEach(function(b){text(b.t,W/2,H*.3,48,b.c,'rgba(60,20,0,.8)')});
    if(finished&&endT>900)drawResult();
    raf=requestAnimationFrame(loop);
  }
  raf=requestAnimationFrame(loop);
}

  function finish(score, st) {
    stopGame();
    var isBest = score > best;
    if (isBest) { best = score; try { localStorage.setItem(BEST_KEY, String(score)); } catch (e) {} }
    sfx(isBest ? "fanfare" : "bonus", 0.7);
    if (onDone) onDone(score, isBest, st);
  }
  document.getElementById("catchClose").addEventListener("click", stopGame);
  return { start: function (cb) { onDone = cb || null; gGift(); }, close: stopGame };
})();
