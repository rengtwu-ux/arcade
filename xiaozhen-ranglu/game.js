/* 小镇让路记 V1.0 - web */
var GAME_CFG = {"slug": "xiaozhen-ranglu", "title": "小镇让路记", "ruanzhu_name": "小镇让路记游戏软件", "short_name": "小镇让路记", "version": "1.0", "versionCode": 1, "package": "com.xiaozhen.ranglu.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "xiaozhen-ranglu", "menuBg": "bg_menu", "images": ["ambulance.png", "bg_game.jpg", "bg_menu.jpg", "bus.png", "car_blue.png", "car_green.png", "car_orange.png", "car_pink.png", "car_red.png", "car_teal.png", "logo.png", "oneway.png"], "audio": ["best", "bgm", "bump", "click", "exit", "horn", "light", "move", "over", "siren", "warn", "win"], "about": "海边小镇的街口堵住了，救护车急着出发！沿车身方向拖动车辆让出道路，留意只能朝箭头开的单向车和每 2 步切换一次的红绿灯，在限定步数内让救护车开出小镇。", "ads": {}, "intro16": "挪车让路，救护车限步出发", "intro60": "沿车身方向拖动车辆，给救护车让出通道；单向车只能前进，红绿灯每 2 步切换，必须在限定步数内让救护车开出小镇。", "genre": "休闲益智", "theme": {"ink": "#2d3047", "panel": ["#ffffff", "#eaf6ff"], "splash": ["#3bb4f2", "#1f6fa8"], "shade": "20,24,50", "accent": "#f25f5c", "accent2": "#ffd23f", "text": "#2d3047", "textSub": "#5a6080", "textStrong": "#f25f5c", "titleTint": "rgba(255,255,255,0.0)", "chip": "rgba(45,48,71,0.85)", "glow": "rgba(255,210,63,0.7)", "toast": "rgba(45,48,71,0.92)", "clear": "#3bb4f2", "codexTint": "rgba(45,48,71,0.5)", "overTitle": ["#ff7a78", "#d8403e"], "winTitle": ["#9be564", "#4fa82a"], "splashTitle": "#ffd23f", "btn": {"orange": ["#ffe27a", "#ffd23f", "#c49a10"], "blue": ["#7fd0fa", "#3bb4f2", "#1f6fa8"], "green": ["#c4f59a", "#9be564", "#5a9e2c"], "pink": ["#ff9a98", "#f25f5c", "#a83432"], "purple": ["#8a8fb8", "#5a5f88", "#2d3047"], "white": ["#ffffff", "#eaf6ff", "#8a9ab8"]}}, "ageText": "本游戏适合8岁以上用户。游戏为卡通低多边形风格的挪车解谜玩法，场景为虚构海边小镇，无暴力血腥内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "privacyPopup": false, "platformBuild": "web"};
/* ===== CN 平台层：Web / 抖音(tt) / 快游戏联盟(qg) / 微信(wx) 统一接口 ===== */
var PF = (function () {
  var G = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this);
  var api = null, name = 'web';
  if (typeof tt !== 'undefined' && tt.createCanvas) { api = tt; name = 'tt'; }
  else if (typeof qg !== 'undefined' && qg.createCanvas) { api = qg; name = 'qg'; }
  else if (typeof wx !== 'undefined' && wx.createCanvas) { api = wx; name = 'wx'; }
  var isWeb = !api, canvas = null, sys = null, prefix = 'cn_';
  function now() { return Date.now(); }

  /* ---- 画布与屏幕 ---- */
  function initCanvas() {
    if (isWeb) { canvas = document.getElementById('c'); }
    else { canvas = api.createCanvas(); sys = api.getSystemInfoSync(); }
    resize(); return canvas;
  }
  function screen() {
    if (isWeb) return { w: window.innerWidth || 720, h: window.innerHeight || 1280, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    var s = sys || api.getSystemInfoSync();
    return { w: s.windowWidth || s.screenWidth, h: s.windowHeight || s.screenHeight, dpr: Math.min(s.pixelRatio || 2, 2) };
  }
  function resize() {
    var s = screen();
    canvas.width = Math.round(s.w * s.dpr); canvas.height = Math.round(s.h * s.dpr);
    if (isWeb) { canvas.style.width = s.w + 'px'; canvas.style.height = s.h + 'px'; }
  }
  /* 安全区（屏幕像素）：顶部取 max(安全区 top, 胶囊按钮 bottom) */
  function safe() {
    var s = screen(), top = 0, bottom = s.h, menu = null;
    if (!isWeb) {
      var info = sys || {};
      if (info.safeArea) { top = info.safeArea.top || 0; bottom = info.safeArea.bottom || s.h; }
      else if (info.statusBarHeight) top = info.statusBarHeight;
      try { if (api.getMenuButtonBoundingClientRect) menu = api.getMenuButtonBoundingClientRect(); } catch (e) { menu = null; }
      if (menu && menu.bottom) top = Math.max(top, menu.bottom);
      else if (name === 'qg') top = Math.max(top, 44 + (info.statusBarHeight || 24));   // 快游戏右上角悬浮菜单兜底
    }
    return { top: top, bottom: bottom, menu: menu };
  }

  /* ---- 触摸 ---- */
  function onTouch(start, move, end) {
    function pt(t) { return { x: t.clientX, y: t.clientY }; }
    if (isWeb) {
      canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); start(pt(e)); }, { passive: false });
      canvas.addEventListener('pointermove', function (e) { move(pt(e)); });
      window.addEventListener('pointerup', function (e) { end(pt(e)); });
      document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
      window.addEventListener('resize', resize);
    } else {
      api.onTouchStart(function (e) { var t = e.changedTouches[0] || e.touches[0]; if (t) start(pt(t)); });
      api.onTouchMove(function (e) { var t = e.changedTouches[0] || e.touches[0]; if (t) move(pt(t)); });
      api.onTouchEnd(function (e) { var t = e.changedTouches[0]; if (t) end(pt(t)); });
      if (api.onTouchCancel) api.onTouchCancel(function (e) { var t = e.changedTouches[0]; if (t) end(pt(t)); });
    }
  }

  /* ---- 本地存储（单机，只存本机） ---- */
  var store = {
    get: function (k, d) {
      try {
        var v = isWeb ? localStorage.getItem(prefix + k) : api.getStorageSync(prefix + k);
        if (v === null || v === undefined || v === '') return d; return JSON.parse(v);
      } catch (e) { return d; }
    },
    set: function (k, v) { try { var s = JSON.stringify(v); if (isWeb) localStorage.setItem(prefix + k, s); else api.setStorageSync(prefix + k, s); } catch (e) {} }
  };

  /* ---- 图片 ---- */
  function loadImage(src, cb) {
    var img = isWeb ? new Image() : api.createImage();
    img.onload = function () { cb(img); }; img.onerror = function () { cb(null); };
    img.src = src; return img;
  }

  /* ---- 声音：Web 用 WebAudio（首次触摸后才创建），小游戏用 InnerAudioContext ---- */
  var ac = null, buffers = {}, raw = {}, pools = {}, bgm = null, bgmNode = null, bgmSrc = null, audioOn = false;
  function preloadAudio(list) {
    list.forEach(function (n) {
      if (isWeb) {
        try { fetch('assets/audio/' + n + '.mp3').then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { if (b) { raw[n] = b; decode(n); } }).catch(function () {}); } catch (e) {}
      } else if (n !== 'bgm') {
        pools[n] = []; for (var i = 0; i < 3; i++) { var a = api.createInnerAudioContext(); a.src = 'assets/audio/' + n + '.mp3'; pools[n].push(a); }
      }
    });
  }
  function decode(n) { if (ac && raw[n] && !buffers[n]) { var b = raw[n]; raw[n] = null; ac.decodeAudioData(b, function (buf) { buffers[n] = buf; if (n === 'bgm' && bgmWanted) startBgm(); }, function () {}); } }
  function unlockAudio() {   // 必须在用户触摸里调用
    audioOn = true;
    if (isWeb) {
      if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } for (var n in raw) decode(n); }
      if (ac && ac.state === 'suspended') ac.resume();
    }
  }
  function play(n, vol) {
    if (!audioOn) return;
    if (isWeb) {
      if (!ac || !buffers[n]) return;
      try { var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buffers[n]; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(ac.destination); s.start(); } catch (e) {}
    } else {
      var p = pools[n]; if (!p) return; var a = p.shift(); p.push(a);
      try { a.volume = vol == null ? 1 : vol; a.stop(); a.play(); } catch (e) {}
    }
  }
  var bgmWanted = false;
  function startBgm() {
    bgmWanted = true; if (!audioOn) return;
    if (isWeb) {
      if (!ac || !buffers.bgm || bgmSrc) return;
      try { bgmSrc = ac.createBufferSource(); bgmNode = ac.createGain(); bgmSrc.buffer = buffers.bgm; bgmSrc.loop = true; bgmNode.gain.value = 0.45; bgmSrc.connect(bgmNode); bgmNode.connect(ac.destination); bgmSrc.start(); } catch (e) { bgmSrc = null; }
    } else {
      if (!bgm) { bgm = api.createInnerAudioContext(); bgm.src = 'assets/audio/bgm.mp3'; bgm.loop = true; bgm.volume = 0.45; }
      try { bgm.play(); } catch (e) {}
    }
  }
  function stopBgm() {
    bgmWanted = false;
    if (isWeb) { if (bgmSrc) { try { bgmSrc.stop(); } catch (e) {} bgmSrc = null; } }
    else if (bgm) { try { bgm.pause(); } catch (e) {} }
  }

  /* ---- 前后台 ---- */
  function onVisibility(hide, show) {
    if (isWeb) document.addEventListener('visibilitychange', function () { if (document.hidden) hide(); else show(); });
    else { if (api.onHide) api.onHide(hide); if (api.onShow) api.onShow(show); }
  }
  function suspendAudio() { if (isWeb) { if (ac) ac.suspend(); } else if (bgm) { try { bgm.pause(); } catch (e) {} } }
  function resumeAudio() { if (isWeb) { if (ac && audioOn) ac.resume(); } else if (bgm && bgmWanted) { try { bgm.play(); } catch (e) {} } }

  function vibrate() { try { if (isWeb) { if (navigator.vibrate) navigator.vibrate(15); } else if (api.vibrateShort) api.vibrateShort({ type: 'light' }); } catch (e) {} }

  /* ---- 广告：频控按 CN_PLATFORM_SPEC 第 6 节（启动 30s 内不插屏，间隔 ≥90s，单次启动 ≤4 次） ---- */
  var bootT = now(), lastInter = 0, lastReward = 0, interCount = 0, adCfg = {}, rv = null, rvCb = null;
  function provider() { try { return name === 'qg' && api.getProvider ? String(api.getProvider()).toLowerCase() : name; } catch (e) { return name; } }
  function adId(kind) { var c = adCfg[provider()] || adCfg[name] || {}; return c[kind] || ''; }
  var ads = {
    config: function (c) { adCfg = c || {}; },
    /* 能否提供"看视频"奖励：Web 试玩版直接发放；小游戏需要配置了激励视频广告位 */
    canReward: function () { return isWeb || !!adId('rewarded'); },
    isDemo: function () { return isWeb; },
    rewarded: function (cb) {
      if (isWeb) { cb(true); return; }
      var id = adId('rewarded'); if (!id || !api.createRewardedVideoAd) { cb(false); return; }
      try {
        if (!rv) {
          rv = api.createRewardedVideoAd({ adUnitId: id });
          rv.onClose(function (r) { var ok = !r || r.isEnded; lastReward = now(); var f = rvCb; rvCb = null; resumeAudio(); if (f) f(ok); });
          rv.onError(function () { var f = rvCb; rvCb = null; if (f) f(false); });
        }
        rvCb = cb; suspendAudio();
        rv.show().catch(function () { rv.load().then(function () { return rv.show(); }).catch(function () { var f = rvCb; rvCb = null; resumeAudio(); if (f) f(false); }); });
      } catch (e) { cb(false); }
    },
    interstitial: function () {
      if (isWeb) return false; var id = adId('interstitial'); var t = now();
      if (!id || !api.createInterstitialAd || t - bootT < 30000 || t - lastInter < 90000 || t - lastReward < 60000 || interCount >= 4) return false;
      try { var ad = api.createInterstitialAd({ adUnitId: id }); lastInter = t; interCount++; ad.load().then(function () { return ad.show(); }).catch(function () {}); return true; } catch (e) { return false; }
    }
  };

  /* ---- 抖音侧边栏复访（抖音必接能力；其他平台不显示入口） ---- */
  var sidebar = {
    available: false,
    check: function (cb) {
      if (name !== 'tt' || !api.checkScene) { cb(false); return; }
      try { api.checkScene({ scene: 'sidebar', success: function (r) { sidebar.available = !!r.isExist; cb(sidebar.available); }, fail: function () { cb(false); } }); } catch (e) { cb(false); }
    },
    fromSidebar: function () { try { var o = api && api.getLaunchOptionsSync ? api.getLaunchOptionsSync() : null; return !!(o && (o.scene === '021036' || o.launch_from === 'homepage' && o.location === 'sidebar_card')); } catch (e) { return false; } },
    open: function () { try { api.navigateToScene({ scene: 'sidebar' }); } catch (e) {} }
  };

  function raf(fn) { return (G.requestAnimationFrame || function (f) { return setTimeout(function () { f(now()); }, 16); })(fn); }

  return { name: name, isWeb: isWeb, initCanvas: initCanvas, screen: screen, safe: safe, onTouch: onTouch, store: store, setPrefix: function (p) { prefix = p; },
    loadImage: loadImage, preloadAudio: preloadAudio, unlockAudio: unlockAudio, play: play, startBgm: startBgm, stopBgm: stopBgm,
    onVisibility: onVisibility, suspendAudio: suspendAudio, resumeAudio: resumeAudio, vibrate: vibrate, ads: ads, sidebar: sidebar, raf: raf, now: now,
    audioReady: function () { return audioOn; }, audioCtx: function () { return !!ac; } };
})();

/* ===== CN 引擎 v2：竖屏自适应、安全区、场景、补间动画、粒子、按钮、音频、合规页面 ===== */
var CFG = GAME_CFG;
PF.setPrefix('cn_' + CFG.slug + '_');
var cv = PF.initCanvas(), ctx = cv.getContext('2d');
var W = 720, H = 1280, scale = 1, offX = 0, offY = 0, DPR = 1, VX0 = 0, VX1 = 720, SAFE_TOP = 0, SAFE_BOTTOM = 1280;
var FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Source Han Sans SC","WenQuanYi Micro Hei",sans-serif';
var TH = CFG.theme || {};               // 每款游戏的主题色（描边、面板、闪屏、遮罩），保证画风互不相同
var NAVY = TH.ink || '#10245E';
var SHADE = TH.shade || '8,6,30', TXT = TH.text || '#4a3418', TXT2 = TH.textSub || '#a07a4a', ACC = TH.accent || '#ffd84d';
function layout() {
  var s = PF.screen(); DPR = s.dpr;
  if (cv.width !== Math.round(s.w * s.dpr)) { cv.width = Math.round(s.w * s.dpr); cv.height = Math.round(s.h * s.dpr); }
  H = Math.max(1280, Math.round(W * s.h / s.w));          // 固定宽 720，长屏增加高度
  scale = Math.min(s.w / W, s.h / H); offX = (s.w - W * scale) / 2; offY = (s.h - H * scale) / 2;
  VX0 = -offX / scale; VX1 = W + offX / scale;
  var sf = PF.safe(); SAFE_TOP = Math.max(0, (sf.top - offY) / scale) + 12; SAFE_BOTTOM = Math.min(H, (sf.bottom - offY) / scale) - 12;
}
layout();
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, k) { return a + (b - a) * k; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function toLogical(p) { return { x: (p.x - offX) / scale, y: (p.y - offY) / scale }; }

/* ---------- 设置与存档 ---------- */
var SET = PF.store.get('settings', { music: true, sfx: true, vibrate: true });
function saveSet() { PF.store.set('settings', SET); }
function sfx(n, v) { if (SET.sfx) PF.play(n, v); }
function buzz() { if (SET.vibrate) PF.vibrate(); }

/* ---------- 资源 ---------- */
var IMG = {}, assetsLeft = 0;
function loadAssets(list, done) {
  assetsLeft = list.length; if (!assetsLeft) { done(); return; }
  list.forEach(function (n) { PF.loadImage('assets/' + n, function (img) { IMG[n.replace(/\.\w+$/, '')] = img; if (--assetsLeft === 0) done(); }); });
}
function drawCover(img, alpha, dy) {
  if (!img) return; var vw = VX1 - VX0, k = Math.max(vw / img.width, H / img.height), w = img.width * k, h = img.height * k;
  ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.drawImage(img, VX0 + (vw - w) / 2, (H - h) / 2 + (dy || 0), w, h); ctx.globalAlpha = 1;
}
function drawImg(img, x, y, w, h, rot, alpha) {
  if (!img) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (alpha != null) ctx.globalAlpha = alpha;
  ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}

/* ---------- 补间动画 ---------- */
var EASE = {
  linear: function (t) { return t; },
  outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
  inQuad: function (t) { return t * t; },
  inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
  outBack: function (t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outElastic: function (t) { if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1; }
};
var tweens = [];
function tween(o, props, dur, ease, delay, cb) {
  var tw = { o: o, p: props, from: {}, d: dur, t: -(delay || 0), e: EASE[ease || 'outCubic'] || EASE.outCubic, cb: cb, started: false }; tweens.push(tw); return tw;
}
function updTweens(dt) {
  for (var i = tweens.length - 1; i >= 0; i--) {
    var tw = tweens[i]; tw.t += dt; if (tw.t < 0) continue;
    if (!tw.started) { tw.started = true; for (var k in tw.p) tw.from[k] = tw.o[k]; }
    var k2 = clamp(tw.t / tw.d, 0, 1), e = tw.e(k2);
    for (var key in tw.p) tw.o[key] = tw.from[key] + (tw.p[key] - tw.from[key]) * e;
    if (k2 >= 1) { tweens.splice(i, 1); if (tw.cb) tw.cb(); }
  }
}

/* ---------- 特效：粒子 / 冲击波 / 飘字 / 震屏 / 闪白 ---------- */
var parts = [], rings = [], floats = [], shakeAmp = 0, flashA = 0;
function burst(x, y, n, colors, spd, size, grav, star) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, s = (0.35 + Math.random()) * (spd || 300);
    parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (grav ? s * 0.3 : 0), g: grav || 0, life: 0, max: 0.45 + Math.random() * 0.55,
      c: colors[i % colors.length], s: (size || 6) * (0.5 + Math.random()), rot: Math.random() * 6, vr: rnd(-8, 8), star: star && Math.random() < 0.5 });
  }
}
function ring(x, y, r0, r1, color, dur, w) { rings.push({ x: x, y: y, r0: r0, r1: r1, c: color, d: dur || 0.45, t: 0, w: w || 10 }); }
function floatText(x, y, s, color, size, dur) { floats.push({ x: x, y: y, s: s, c: color || '#fff', z: size || 40, t: 0, d: dur || 1 }); }
function shake(a) { shakeAmp = Math.max(shakeAmp, a); }
function flash(a) { flashA = Math.max(flashA, a); }
function starPath(x, y, r, rot) { ctx.beginPath(); for (var i = 0; i < 8; i++) { var a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
function updFx(dt) {
  for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.rot += p.vr * dt; if (p.life > p.max) parts.splice(i, 1); }
  for (i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > rings[i].d) rings.splice(i, 1); }
  for (i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > floats[i].d) floats.splice(i, 1); }
  shakeAmp *= Math.pow(0.004, dt); if (shakeAmp < 0.4) shakeAmp = 0; flashA = Math.max(0, flashA - dt * 2.5);
}
function drawFx() {
  for (var i = 0; i < rings.length; i++) { var r = rings[i], k = r.t / r.d, e = EASE.outCubic(k); ctx.globalAlpha = 1 - k; ctx.strokeStyle = r.c; ctx.lineWidth = r.w * (1 - k) + 1; ctx.beginPath(); ctx.arc(r.x, r.y, lerp(r.r0, r.r1, e), 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (i = 0; i < parts.length; i++) {
    var p = parts[i], k2 = 1 - p.life / p.max; ctx.globalAlpha = Math.min(1, k2 * 1.5); ctx.fillStyle = p.c;
    if (p.star) { starPath(p.x, p.y, p.s * 1.6 * k2 + 1, p.rot); ctx.fill(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * k2 + 0.8, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (i = 0; i < floats.length; i++) {
    var f = floats[i], k3 = f.t / f.d, sc = k3 < 0.15 ? 0.4 + k3 / 0.15 * 0.8 : 1.2 - Math.min(0.2, (k3 - 0.15));
    ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k3 - 0.65) / 0.35; ctx.translate(f.x, f.y - EASE.outCubic(k3) * 70); ctx.scale(sc, sc); T(f.s, 0, 0, f.z, f.c); ctx.restore();
  }
}

/* ---------- 文字与图形 ---------- */
function T(s, x, y, size, color, align, stroke, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px ' + FONT; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if (stroke !== false) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, size / 5); ctx.strokeStyle = stroke || NAVY; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color || '#fff'; ctx.fillText(s, x, y);
}
function rrect(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function wrapLines(s, size, maxW) {
  ctx.font = 'bold ' + size + 'px ' + FONT; var out = [], line = '';
  for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '\n') { out.push(line); line = ''; continue; } if (ctx.measureText(line + c).width > maxW) { out.push(line); line = c; } else line += c; }
  if (line) out.push(line); return out;
}
/* 面板：圆角卡片 + 深蓝描边 + 顶部标题条 */
function panel(x, y, w, h, title, col) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rrect(x, y + 10, w, h, 36); ctx.fill();
  var g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, (TH.panel || ['#fff8ec'])[0]); g.addColorStop(1, (TH.panel || ['', '#ffe8c4'])[1]);
  ctx.fillStyle = g; rrect(x, y, w, h, 36); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = NAVY; ctx.stroke();
  if (title) {
    var tw = Math.min(w - 80, 360), tx = x + (w - tw) / 2, ty = y - 34;
    var g2 = ctx.createLinearGradient(0, ty, 0, ty + 72); g2.addColorStop(0, col ? col[0] : '#ffb43d'); g2.addColorStop(1, col ? col[1] : '#ff7a1a');
    ctx.fillStyle = NAVY; rrect(tx, ty + 6, tw, 72, 36); ctx.fill();
    ctx.fillStyle = g2; rrect(tx, ty, tw, 72, 36); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rrect(tx + 18, ty + 8, tw - 36, 20, 10); ctx.fill();
    T(title, x + w / 2, ty + 36, 38, '#fff');
  }
}

/* ---------- 按钮：胶囊、立体厚度、高光、按下缩放 ---------- */
var BTN_COL0 = { orange: ['#ffc43d', '#ff8a1a', '#c4540a'], blue: ['#5fd4ff', '#2f8cff', '#1a4fb8'], purple: ['#c58bff', '#8a4dff', '#5a2bb8'],
  green: ['#8ff06a', '#33c25a', '#1d7a3a'], pink: ['#ff9fd0', '#ff5fa2', '#b83070'], gray: ['#d8dce8', '#9aa3b8', '#626b80'], white: ['#ffffff', '#eef2ff', '#9aa3c8'] };
var BTN_COL = BTN_COL0; if (TH.btn) for (var _k in TH.btn) BTN_COL[_k] = TH.btn[_k];
function Button(o) { o.s = 1; o.visible = o.visible !== false; o.enabled = o.enabled !== false; return o; }
function hitBtn(b, p) { return b.visible && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
/* 图标和文字作为一组水平居中，中间留出明确间距（含文字描边），避免互相重叠 */
function btnInnerLayout(b, ly) {
  var depth = Math.round(b.h * 0.1); if (ly == null) ly = (b.h - depth) / 2 + 1;
  if (b.icon && !b.label) return { ly: ly, iw: b.h * 0.55, ix: b.w / 2, tx: b.w / 2, size: 0, tw: 0, gap: 0, iconL: b.w / 2 - b.h * 0.275, iconR: b.w / 2 + b.h * 0.275, textL: 0, textR: 0 };
  var size = b.size || Math.round(b.h * 0.4);
  if (!b.icon) {
    ctx.font = 'bold ' + size + 'px ' + FONT;
    var only = ctx.measureText(b.label).width + Math.max(4, size / 5);
    return { ly: ly, iw: 0, ix: 0, tx: b.w / 2, size: size, tw: only, gap: 0, iconL: 0, iconR: 0, textL: (b.w - only) / 2, textR: (b.w + only) / 2 };
  }
  var pad = Math.max(16, Math.round(b.h * 0.14)), gap = Math.max(12, Math.round(b.h * 0.14)), iw = b.h * 0.46, iconHalf = iw * 0.5 + 2;
  var strokeW = Math.max(4, size / 5);
  ctx.font = 'bold ' + size + 'px ' + FONT;
  var tw = ctx.measureText(b.label).width + strokeW, maxW = b.w - pad * 2, content = iconHalf * 2 + gap + tw;
  if (content > maxW && content > 0) {
    var k = maxW / content;
    size = Math.max(22, Math.floor(size * k)); iw = Math.max(22, iw * k); iconHalf = iw * 0.5 + 2;
    strokeW = Math.max(4, size / 5); ctx.font = 'bold ' + size + 'px ' + FONT;
    tw = ctx.measureText(b.label).width + strokeW; gap = Math.max(8, Math.floor(gap * Math.min(1, k)));
    content = iconHalf * 2 + gap + tw;
  }
  var left = (b.w - content) / 2;
  return { ly: ly, iw: iw, ix: left + iconHalf, tx: left + iconHalf * 2 + gap + tw / 2, size: size, tw: tw, gap: gap, iconL: left, iconR: left + iconHalf * 2, textL: left + iconHalf * 2 + gap, textR: left + content };
}
function btnLayoutInfo(b) {
  if (!b || !b.visible || b.draw) return null;
  var L = btnInnerLayout(b), both = !!(b.icon && b.label), edge = 8;
  return { name: b.name, hasBoth: both, w: b.w, h: b.h, label: b.label || '', gap: both ? L.textL - L.iconR : null,
    icon: both ? { l: L.iconL, r: L.iconR } : null, text: b.label ? { l: L.textL, r: L.textR } : null,
    overflow: (both && (L.iconL < edge || L.textR > b.w - edge)) || (!both && b.label && (L.textL < edge || L.textR > b.w - edge)) };
}
function drawBtn(b, t) {
  if (!b.visible || b.draw) return;
  var c = BTN_COL[b.enabled ? (b.color || 'orange') : 'gray'], cx = b.x + b.w / 2, cy = b.y + b.h / 2, pulse = b.pulse && b.enabled ? 1 + Math.sin(t * 5) * 0.035 : 1, s = b.s * pulse;
  var round = b.round, r = round ? b.h / 2 : Math.min(b.h / 2, 34);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-b.w / 2, -b.h / 2);
  var depth = Math.round(b.h * 0.1);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; rrect(0, depth + 4, b.w, b.h, r); ctx.fill();
  ctx.fillStyle = c[2]; rrect(0, depth, b.w, b.h - depth * 0.2, r); ctx.fill();
  var g = ctx.createLinearGradient(0, 0, 0, b.h - depth); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
  ctx.fillStyle = g; rrect(0, 0, b.w, b.h - depth, r); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = NAVY; rrect(0, 0, b.w, b.h, r); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; rrect(b.h * 0.22, 7, b.w - b.h * 0.44, (b.h - depth) * 0.28, (b.h - depth) * 0.14); ctx.fill();
  var ly = (b.h - depth) / 2 + 1, L = btnInnerLayout(b, ly);
  if (b.icon) b.icon(L.ix, ly, L.iw);
  if (b.label) T(b.label, L.tx, ly, L.size, b.color === 'white' ? NAVY : '#fff', 'center', b.color === 'white' ? '#fff' : NAVY);
  if (b.badge != null) { var bx = b.w - 8, by = 6; ctx.fillStyle = '#ff3b5c'; ctx.beginPath(); ctx.arc(bx, by, 22, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); T('' + b.badge, bx, by + 1, 24, '#fff', 'center', false); }
  ctx.restore();
}
/* 常用矢量图标 */
var ICON = {
  gear: function (x, y, s) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? s * 0.36 : s * 0.5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(0, 0, s * 0.15, 0, 7); ctx.fill(); ctx.restore(); },
  pause: function (x, y, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; rrect(x - s * 0.32, y - s * 0.38, s * 0.22, s * 0.76, 5); ctx.fill(); ctx.stroke(); rrect(x + s * 0.1, y - s * 0.38, s * 0.22, s * 0.76, 5); ctx.fill(); ctx.stroke(); },
  home: function (x, y, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - s * 0.45); ctx.lineTo(x + s * 0.5, y); ctx.lineTo(x + s * 0.34, y); ctx.lineTo(x + s * 0.34, y + s * 0.42); ctx.lineTo(x - s * 0.34, y + s * 0.42); ctx.lineTo(x - s * 0.34, y); ctx.lineTo(x - s * 0.5, y); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  retry: function (x, y, s) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, s * 0.32, -0.3, 4.4); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * 0.42, y - s * 0.38); ctx.lineTo(x + s * 0.4, y + s * 0.02); ctx.lineTo(x + s * 0.06, y - s * 0.16); ctx.closePath(); ctx.fill(); ctx.lineCap = 'butt'; },
  video: function (x, y, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; rrect(x - s * 0.45, y - s * 0.3, s * 0.62, s * 0.6, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + s * 0.2, y - s * 0.06); ctx.lineTo(x + s * 0.48, y - s * 0.26); ctx.lineTo(x + s * 0.48, y + s * 0.26); ctx.lineTo(x + s * 0.2, y + s * 0.06); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  book: function (x, y, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; rrect(x - s * 0.42, y - s * 0.38, s * 0.84, s * 0.76, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - s * 0.36); ctx.lineTo(x, y + s * 0.36); ctx.stroke(); },
  play: function (x, y, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - s * 0.28, y - s * 0.4); ctx.lineTo(x + s * 0.42, y); ctx.lineTo(x - s * 0.28, y + s * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  close: function (x, y, s) { ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = s * 0.18; ctx.beginPath(); ctx.moveTo(x - s * 0.28, y - s * 0.28); ctx.lineTo(x + s * 0.28, y + s * 0.28); ctx.moveTo(x + s * 0.28, y - s * 0.28); ctx.lineTo(x - s * 0.28, y + s * 0.28); ctx.stroke(); ctx.lineCap = 'butt'; }
};

/* ---------- 合规：健康游戏忠告 / 适龄提示 / 隐私政策 ---------- */
var HEALTH = ['抵制不良游戏，拒绝盗版游戏。', '注意自我保护，谨防受骗上当。', '适度游戏益脑，沉迷游戏伤身。', '合理安排时间，享受健康生活。'];
var AGE_TEXT = (CFG.ageText || '本游戏适合8岁以上用户。游戏为卡通风格的休闲益智玩法，操作简单，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。');
var OWNER = CFG.owner || '';
var PRIVACY_TEXT = '《' + CFG.title + '》隐私政策\n更新日期：' + (CFG.privacyDate || '2026年12月2日') + '\n\n' +
  '1. 本游戏由' + (OWNER || '本游戏开发者') + '（以下简称“我们”）开发和运营。\n' +
  '2. 本游戏为单机游戏，无需注册或登录，不联网，不收集您的姓名、手机号、身份证号、位置等个人信息。\n' +
  '3. 您的游戏进度、最高分和设置只保存在您本机的存储中，卸载或清除数据后即删除，我们无法获取。\n' +
  '4. 若您通过第三方手机平台（小游戏、快游戏平台）游戏，平台提供的广告服务可能由平台方依据其隐私政策处理必要的设备信息，具体以平台隐私政策为准。\n' +
  '5. 本游戏不向任何第三方出售或共享您的个人信息。\n' +
  '6. 未成年人应在监护人指导下使用本游戏。\n' +
  '7. 如对本政策有疑问，可通过游戏所在平台的“联系开发者/反馈”入口联系我们。';
function drawAgeBadge(x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#2bb24c'; rrect(-s / 2, -s / 2, s, s * 1.12, 10); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  T((CFG.ageLevel||8)+'+', 0, -s * 0.1, s * 0.46, '#fff', 'center', false, '900'); T('适龄提示', 0, s * 0.36, s * 0.17, '#fff', 'center', false);
  ctx.restore();
}
function drawHealthFooter(y, alpha) {
  var fc = TH.footer || SHADE, g = ctx.createLinearGradient(0, y - 40, 0, y + 90); g.addColorStop(0, 'rgba(' + fc + ',0)'); g.addColorStop(0.35, 'rgba(' + fc + ',0.6)'); g.addColorStop(1, 'rgba(' + fc + ',0.75)'); ctx.fillStyle = g; ctx.fillRect(VX0, y - 40, VX1 - VX0, H - y + 40);
  ctx.globalAlpha = alpha == null ? 0.9 : alpha;
  T('健康游戏忠告', W / 2, y, 20, '#fff', 'center', 'rgba(0,0,0,0.6)');
  T(HEALTH[0] + HEALTH[1], W / 2, y + 28, 18, '#fff', 'center', 'rgba(0,0,0,0.6)', 'normal');
  T(HEALTH[2] + HEALTH[3], W / 2, y + 52, 18, '#fff', 'center', 'rgba(0,0,0,0.6)', 'normal');
  ctx.globalAlpha = 1;
}

/* ---------- 场景与弹窗管理 ---------- */
var E = { scene: 'boot', t: 0, T: 0, score: 0, best: PF.store.get('best', 0), newBest: false, plays: PF.store.get('plays', 0), timeScale: 1, revived: false, overInfo: null };
var SCENES = {}, modal = null, toastMsg = null, pressed = null;
function go(name) { E.scene = name; E.t = 0; pressed = null; if (SCENES[name].enter) SCENES[name].enter(); }
function openModal(m) { modal = m; m.t = 0; m.k = 0; tween(m, { k: 1 }, 0.35, 'outBack'); if (m.enter) m.enter(); }
function closeModal(cb) { var m = modal; if (!m) return; tween(m, { k: 0 }, 0.16, 'outCubic', 0, function () { if (modal === m) modal = null; if (cb) cb(); }); m.closing = true; }
function toast(s) { toastMsg = { s: s, t: 0 }; }
function curButtons() { return modal ? (modal.closing ? [] : modal.buttons || []) : (SCENES[E.scene].buttons || []); }

/* 开始一局 */
function startRun(opt) {
  parts = []; rings = []; floats = []; E.score = 0; E.runOpt = opt || null; E.newBest = false; E.revived = false; E.plays++; PF.store.set('plays', E.plays);
  Game.start(opt); go('play'); sfx('click');
}
/* 关卡类游戏：过关结算 */
function levelWin(info) {
  if (E.scene !== 'play') return;
  E.winInfo = info || {}; if (E.score > E.best) { E.best = E.score; E.newBest = true; PF.store.set('best', E.best); }
  floats = []; sfx('win'); buzz(); go('win');
}
function gameOver(info) {
  if (E.scene !== 'play') return;
  E.overInfo = info || {}; if (E.score > E.best) { E.best = E.score; E.newBest = true; PF.store.set('best', E.best); }
  floats = []; sfx('over'); shake(16); buzz(); go('over');
}

/* --- 闪屏：Logo + 健康游戏忠告 + 适龄提示 + 软著登记号 --- */
SCENES.splash = {
  enter: function () { this.k = 0; tween(this, { k: 1 }, 0.6, 'outBack'); },
  update: function (dt) { if (E.t > (CFG.splashSec || 2.0) && assetsLeft === 0) afterSplash(); },
  render: function (t) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, (TH.splash || ['#24135e'])[0]); g.addColorStop(1, (TH.splash || ['', '#0a0a2a'])[1]); ctx.fillStyle = g; ctx.fillRect(VX0, 0, VX1 - VX0, H);
    if (IMG.logo) drawImg(IMG.logo, W / 2, H * 0.3, 560 * this.k, 560 * IMG.logo.height / IMG.logo.width * this.k);
    var y = H * 0.55; T('健康游戏忠告', W / 2, y, 34, TH.splashTitle || '#ffd84d');
    for (var i = 0; i < 4; i++) T(HEALTH[i], W / 2, y + 60 + i * 50, 28, TH.splashText || '#fff', 'center', false, 'normal');
    drawAgeBadge(W / 2, y + 320, 84);
    if (CFG.ruanzhu_no) T('著作权登记号：' + CFG.ruanzhu_no, W / 2, SAFE_BOTTOM - 40, 20, 'rgba(255,255,255,0.7)', 'center', false, 'normal');
  },
  tap: function () { if (E.t > 1.0 && assetsLeft === 0) afterSplash(); }
};
function afterSplash() {
  if (E.scene !== 'splash') return;
  go('title');
  if (CFG.privacyPopup && !PF.store.get('privacy_ok', false)) openModal(privacyModal(true));
}

/* --- 首页 --- */
SCENES.title = {
  buttons: [],
  enter: function () {
    var by = Math.min(H * 0.6, H - 430);
    this.play = Button({ name: 'play', x: W / 2 - 190, y: by, w: 380, h: 120, label: Game.playLabel ? Game.playLabel() : '开始游戏', color: 'orange', pulse: true, size: 50, icon: ICON.play, onTap: function () { startRun(); } });
    this.codex = Button({ name: 'codex', x: W / 2 - 190, y: by + 150, w: 180, h: 96, label: Game.codexLabel || '图鉴', color: 'blue', icon: ICON.book, size: 34, visible: !!Game.codex, onTap: function () { go('codex'); } });
    this.set = Button({ name: 'settings', x: W / 2 + 10, y: by + 150, w: 180, h: 96, label: '设置', color: 'purple', icon: ICON.gear, size: 34, onTap: function () { openModal(settingsModal()); } });
    this.age = Button({ name: 'age', x: 22, y: SAFE_TOP, w: 84, h: 94, visible: true, onTap: function () { openModal(textModal('适龄提示', AGE_TEXT)); }, draw: function () { drawAgeBadge(64, SAFE_TOP + 44, 80); } });
    this.side = Button({ name: 'sidebar', x: W - 200, y: SAFE_TOP + 110, w: 180, h: 76, label: '侧边栏', color: 'pink', size: 28, visible: PF.name === 'tt', onTap: function () { openModal(sidebarModal()); } });
    this.buttons = [this.play, this.codex, this.set, this.age, this.side];
    this.k = 0; tween(this, { k: 1 }, 0.7, 'outElastic');
    this.play.s = 0; tween(this.play, { s: 1 }, 0.5, 'outBack', 0.15); this.codex.s = 0; tween(this.codex, { s: 1 }, 0.5, 'outBack', 0.25); this.set.s = 0; tween(this.set, { s: 1 }, 0.5, 'outBack', 0.3);
  },
  update: function (dt) { if (Game.titleUpdate) Game.titleUpdate(dt); },
  render: function (t) {
    drawCover(IMG[CFG.menuBg || 'bg_menu']);
    ctx.fillStyle = TH.titleTint || 'rgba(10,6,40,0.18)'; ctx.fillRect(VX0, 0, VX1 - VX0, H);
    if (Game.titleDecor) Game.titleDecor(t);
    var ly = Math.max(SAFE_TOP + 230, H * 0.27), bob = Math.sin(t * 2) * 8, k = this.k;
    if (IMG.logo) { ctx.save(); ctx.translate(W / 2, ly + bob); ctx.rotate(Math.sin(t * 1.3) * 0.02); ctx.scale(k, k); ctx.shadowColor = TH.glow || 'rgba(255,200,60,0.6)'; ctx.shadowBlur = 30; ctx.drawImage(IMG.logo, -320, -320 * IMG.logo.height / IMG.logo.width, 640, 640 * IMG.logo.height / IMG.logo.width); ctx.restore(); ctx.shadowBlur = 0; }
    var bt = Game.bestText ? Game.bestText() : (E.best > 0 ? '最高分  ' + E.best : ''); if (bt) { ctx.font = 'bold 30px ' + FONT; var bw = Math.max(300, ctx.measureText(bt).width + 70), bx = W / 2 - bw / 2, byy = this.play.y - 92; ctx.fillStyle = TH.chip || 'rgba(16,36,94,0.65)'; rrect(bx, byy, bw, 58, 29); ctx.fill(); T(bt, W / 2, byy + 30, 30, ACC); }
    for (var i = 0; i < this.buttons.length; i++) { var b = this.buttons[i]; if (b.draw) { if (b.visible) b.draw(); } else drawBtn(b, t); }
    drawHealthFooter(Math.min(H - 110, SAFE_BOTTOM - 70));
  }
};

/* --- 游戏中 --- */
SCENES.play = {
  buttons: [],
  enter: function () {
    this.pause = Button({ name: 'pause', x: 22, y: SAFE_TOP, w: 84, h: 84, round: true, color: 'white', icon: ICON.pause, onTap: function () { openModal(pauseModal()); } });
    this.buttons = [this.pause].concat(Game.buttons ? Game.buttons() : []);
  },
  update: function (dt) { var n = Math.max(1, Math.round(E.timeScale)); for (var i = 0; i < n; i++) Game.update(dt); },
  render: function (t) { Game.render(t); for (var i = 0; i < this.buttons.length; i++) drawBtn(this.buttons[i], t); },
  touchStart: function (p) { if (Game.touchStart) Game.touchStart(p); }, touchMove: function (p, d) { if (Game.touchMove) Game.touchMove(p, d); }, touchEnd: function (p) { if (Game.touchEnd) Game.touchEnd(p); }
};

/* --- 结算 --- */
SCENES.over = {
  buttons: [],
  enter: function () {
    var py = H / 2 - 360; this.k = 0; this.shown = 0; tween(this, { k: 1 }, 0.6, 'outBack', 0.3); tween(this, { shown: E.score }, 1.0, 'outCubic', 0.6);
    var canRev = Game.canRevive && Game.canRevive() && !E.revived && PF.ads.canReward();
    this.rev = Button({ name: 'revive', x: W / 2 - 220, y: py + 470, w: 440, h: 104, label: PF.ads.isDemo() ? '直接复活（试玩版）' : '看视频复活', color: 'green', icon: ICON.video, size: 34, pulse: true, visible: canRev,
      onTap: function () { PF.ads.rewarded(function (ok) { if (ok) { E.revived = true; go('play'); Game.revive(); toast('复活成功！'); } else toast('完整观看视频才能复活哦'); }); } });
    this.again = Button({ name: 'again', x: W / 2 - 220, y: py + (canRev ? 594 : 500), w: 210, h: 96, label: E.overInfo.againLabel || '再来一局', color: 'orange', size: 32, icon: ICON.retry, onTap: function () { startRun(E.overInfo.againOpt); } });
    this.home = Button({ name: 'home', x: W / 2 + 10, y: py + (canRev ? 594 : 500), w: 210, h: 96, label: '回首页', color: 'blue', size: 32, icon: ICON.home, onTap: function () { go('title'); } });
    this.buttons = [this.rev, this.again, this.home];
    [this.rev, this.again, this.home].forEach(function (b, i) { b.s = 0; tween(b, { s: 1 }, 0.45, 'outBack', 0.9 + i * 0.1); });
    setTimeout(function () { if (E.scene === 'over') PF.ads.interstitial(); }, 1000);
    if (E.newBest) setTimeout(function () { if (E.scene === 'over') { sfx('best'); burst(W / 2, H / 2 - 120, 60, ['#ffd84d', '#ff7ab6', '#7de3ff', '#fff'], 520, 8, 400, true); } }, 1200);
  },
  update: function (dt) { if (Game.idle) Game.idle(dt); },
  render: function (t) {
    Game.render(t);
    ctx.fillStyle = 'rgba(' + SHADE + ',' + 0.55 * clamp(E.t / 0.3, 0, 1) + ')'; ctx.fillRect(VX0, 0, VX1 - VX0, H);
    var py = H / 2 - 360, k = this.k; ctx.save(); ctx.translate(W / 2, py + 330); ctx.scale(k, k); ctx.translate(-W / 2, -(py + 330));
    panel(70, py, W - 140, 440, E.overInfo.title || '游戏结束', TH.overTitle || ['#ff9f7a', '#ff5a5a']);
    T(E.overInfo.scoreLabel || '本局得分', W / 2, py + 90, 30, NAVY, 'center', false);
    T('' + Math.round(this.shown), W / 2, py + 170, 96, '#ff8a1a', 'center', NAVY);
    T((E.overInfo.bestLabel || '最高分  ') + E.best, W / 2, py + 260, 32, TH.textStrong || '#7a4b12', 'center', false);
    if (E.overInfo && E.overInfo.extra) E.overInfo.extra(W / 2, py + 340);
    if (E.newBest && E.t > 1.1) { ctx.save(); ctx.translate(W / 2 + 190, py + 120); ctx.rotate(0.25 + Math.sin(t * 6) * 0.05); var s = 1 + Math.sin(t * 8) * 0.06; ctx.scale(s, s); ctx.fillStyle = '#ff3b5c'; rrect(-90, -30, 180, 60, 30); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); T('新纪录！', 0, 2, 30, '#fff', 'center', false); ctx.restore(); }
    ctx.restore();
    for (var i = 0; i < this.buttons.length; i++) drawBtn(this.buttons[i], t);
  }
};

/* --- 过关（关卡类游戏） --- */
SCENES.win = {
  buttons: [],
  enter: function () {
    var py = H / 2 - 380, wi = E.winInfo; this.k = 0; this.st = 0; tween(this, { k: 1 }, 0.6, 'outBack', 0.2); tween(this, { st: wi.stars || 0 }, 0.9, 'linear', 0.7);
    this.next = Button({ name: 'next', x: W / 2 - 220, y: py + 500, w: 440, h: 110, label: wi.nextLabel || '下一关', color: 'green', icon: ICON.play, size: 40, pulse: true, visible: wi.next !== false,
      onTap: function () { startRun(wi.nextOpt); } });
    this.replay = Button({ name: 'replay', x: W / 2 - 220, y: py + 632, w: 210, h: 96, label: '再玩一次', color: 'orange', size: 32, icon: ICON.retry, onTap: function () { startRun(wi.replayOpt); } });
    this.home = Button({ name: 'home', x: W / 2 + 10, y: py + 632, w: 210, h: 96, label: '回首页', color: 'blue', size: 32, icon: ICON.home, onTap: function () { go('title'); } });
    this.buttons = [this.next, this.replay, this.home];
    this.buttons.forEach(function (b, i) { b.s = 0; tween(b, { s: 1 }, 0.45, 'outBack', 1.0 + i * 0.1); });
    var self = this; for (var i = 0; i < (wi.stars || 0); i++) (function (i) { setTimeout(function () { if (E.scene === 'win') { sfx('best', 0.5); burst(W / 2 + (i - 1) * 130, py + 120, 26, [ACC, '#fff', TH.accent2 || '#ff7ab6'], 360, 8, 300, true); } }, 800 + i * 300); })(i);
    setTimeout(function () { if (E.scene === 'win') PF.ads.interstitial(); }, 1400);
  },
  update: function (dt) { if (Game.idle) Game.idle(dt); },
  render: function (t) {
    Game.render(t);
    ctx.fillStyle = 'rgba(' + SHADE + ',' + 0.5 * clamp(E.t / 0.3, 0, 1) + ')'; ctx.fillRect(VX0, 0, VX1 - VX0, H);
    var wi = E.winInfo, py = H / 2 - 380, k = this.k; ctx.save(); ctx.translate(W / 2, py + 240); ctx.scale(k, k); ctx.translate(-W / 2, -(py + 240));
    panel(70, py, W - 140, 460, wi.title || '过关！', TH.winTitle || ['#8ff06a', '#33c25a']);
    for (var i = 0; i < 3; i++) { var on = this.st > i + 0.01, sc = on ? 1 + 0.15 * Math.max(0, 1 - (this.st - i) * 3) : 0.85; ctx.save(); ctx.translate(W / 2 + (i - 1) * 130, py + 120 - (i === 1 ? 16 : 0)); ctx.scale(sc, sc); ctx.fillStyle = on ? ACC : 'rgba(0,0,0,0.15)'; starPath(0, 0, 54, -Math.PI / 2); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke(); ctx.restore(); }
    var lines = wi.lines || []; for (var j = 0; j < lines.length; j++) T(lines[j], W / 2, py + 230 + j * 52, j ? 30 : 36, j ? TXT : NAVY, 'center', false);
    if (wi.extra) wi.extra(W / 2, py + 380);
    ctx.restore();
    for (var b = 0; b < this.buttons.length; b++) drawBtn(this.buttons[b], t);
  }
};

/* --- 图鉴（游戏提供 Game.codex 时启用） --- */
SCENES.codex = {
  buttons: [],
  enter: function () { this.back = Button({ name: 'back', x: 22, y: SAFE_TOP, w: 84, h: 84, round: true, color: 'white', icon: ICON.home, onTap: function () { go('title'); } }); this.buttons = [this.back].concat(Game.codexButtons ? Game.codexButtons() : []); this.k = 0; tween(this, { k: 1 }, 0.5, 'outBack'); },
  update: function (dt) {},
  render: function (t) { drawCover(IMG[CFG.menuBg || 'bg_menu']); ctx.fillStyle = TH.codexTint || 'rgba(10,6,40,0.55)'; ctx.fillRect(VX0, 0, VX1 - VX0, H); Game.codex(t, this.k); for (var i = 0; i < this.buttons.length; i++) drawBtn(this.buttons[i], t); }
};

/* ---------- 弹窗 ---------- */
function modalFrame(m, h, title, col) {
  var y = (H - h) / 2, k = m.k; ctx.fillStyle = 'rgba(' + SHADE + ',' + 0.6 * clamp(k, 0, 1) + ')'; ctx.fillRect(VX0, 0, VX1 - VX0, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(Math.max(0.01, k), Math.max(0.01, k)); ctx.translate(-W / 2, -H / 2); panel(60, y, W - 120, h, title, col); return y;
}
function endFrame() { ctx.restore(); }
function toggleRow(m, label, key, y) {
  return Button({ name: 'tg_' + key, x: W - 60 - 40 - 170, y: y, w: 170, h: 76, label: SET[key] ? '开' : '关', color: SET[key] ? 'green' : 'gray', size: 32, rowLabel: label,
    onTap: function () { SET[key] = !SET[key]; saveSet(); this.label = SET[key] ? '开' : '关'; this.color = SET[key] ? 'green' : 'gray'; if (key === 'music') { if (SET.music) PF.startBgm(); else PF.stopBgm(); } if (key === 'sfx' && SET.sfx) sfx('click'); } });
}
function settingsModal() {
  var m = { name: 'settings', h: 760 }, y = (H - m.h) / 2;
  m.buttons = [toggleRow(m, '背景音乐', 'music', y + 70), toggleRow(m, '游戏音效', 'sfx', y + 170), toggleRow(m, '震动反馈', 'vibrate', y + 270),
    Button({ name: 'privacy', x: 110, y: y + 380, w: 240, h: 84, label: '隐私政策', color: 'blue', size: 30, onTap: function () { modal = null; openModal(privacyModal(false)); } }),
    Button({ name: 'agebtn', x: W - 350, y: y + 380, w: 240, h: 84, label: '适龄提示', color: 'blue', size: 30, onTap: function () { modal = null; openModal(textModal('适龄提示', AGE_TEXT)); } }),
    Button({ name: 'about', x: 110, y: y + 490, w: 240, h: 84, label: '关于游戏', color: 'purple', size: 30, onTap: function () { modal = null; openModal(textModal('关于游戏', '游戏名称：' + CFG.title + '\n版本：V' + (CFG.version || '1.0') + (OWNER ? '\n著作权人：' + OWNER : '') + (CFG.ruanzhu_no ? '\n著作权登记号：' + CFG.ruanzhu_no : '') + '\n\n' + (CFG.about || ''))); } }),
    Button({ name: 'close', x: W - 350, y: y + 490, w: 240, h: 84, label: '关闭', color: 'orange', size: 30, onTap: function () { closeModal(); } })];
  m.render = function (t) { var yy = modalFrame(m, m.h, '设置', ['#c58bff', '#8a4dff']); for (var i = 0; i < m.buttons.length; i++) { var b = m.buttons[i]; if (b.rowLabel) T(b.rowLabel, 130, b.y + 36, 34, NAVY, 'left', false); drawBtn(b, t); } T('版本 V' + (CFG.version || '1.0'), W / 2, yy + m.h - 60, 22, TXT2, 'center', false, 'normal'); endFrame(); };
  return m;
}
function textModal(title, text, extraBtns) {
  var m = { name: 'text', h: Math.min(H - 260, 900), scroll: 0 }, y = (H - m.h) / 2;
  m.lines = wrapLines(text, 26, W - 220);
  m.buttons = extraBtns || [Button({ name: 'ok', x: W / 2 - 140, y: y + m.h - 120, w: 280, h: 88, label: '我知道了', color: 'orange', size: 32, onTap: function () { closeModal(); } })];
  m.render = function (t) {
    var yy = modalFrame(m, m.h, title); var top = yy + 60, bot = yy + m.h - 140, lh = 40;
    ctx.save(); ctx.beginPath(); ctx.rect(90, top, W - 180, bot - top); ctx.clip();
    for (var i = 0; i < m.lines.length; i++) { var ly = top + 20 + i * lh - m.scroll; if (ly > top - lh && ly < bot + lh) T(m.lines[i], 110, ly, 26, TXT, 'left', false, 'normal'); }
    ctx.restore(); m.maxScroll = Math.max(0, m.lines.length * lh + 30 - (bot - top));
    if (m.maxScroll > 0) T('上下滑动查看全部', W / 2, bot + 8, 18, TXT2, 'center', false, 'normal');
    for (var j = 0; j < m.buttons.length; j++) drawBtn(m.buttons[j], t); endFrame();
  };
  m.touchMove = function (p, d) { if (d && m.lastY != null) m.scroll = clamp(m.scroll - (p.y - m.lastY), 0, m.maxScroll || 0); m.lastY = p.y; };
  m.touchStart = function (p) { m.lastY = p.y; };
  return m;
}
function privacyModal(first) {
  var h = Math.min(H - 260, 900), y = (H - h) / 2;
  if (!first) return textModal('隐私政策', PRIVACY_TEXT);
  return textModal('隐私政策', PRIVACY_TEXT, [
    Button({ name: 'disagree', x: 110, y: y + h - 120, w: 230, h: 88, label: '不同意', color: 'gray', size: 30, onTap: function () { PF.store.set('privacy_ok', false); PF.ads.config({}); closeModal(); toast('已拒绝，游戏可正常游玩'); } }),
    Button({ name: 'agree', x: W - 340, y: y + h - 120, w: 230, h: 88, label: '同意', color: 'orange', size: 32, onTap: function () { PF.store.set('privacy_ok', true); closeModal(); } })]);
}
function pauseModal() {
  var m = { name: 'pause', h: 640 }, y = (H - m.h) / 2;
  m.buttons = [Button({ name: 'resume', x: W / 2 - 200, y: y + 80, w: 400, h: 104, label: '继续游戏', color: 'green', icon: ICON.play, size: 38, onTap: function () { closeModal(); } }),
    Button({ name: 'restart', x: W / 2 - 200, y: y + 210, w: 400, h: 96, label: Game.restartLabel || '重新开始', color: 'orange', icon: ICON.retry, size: 34, onTap: function () { modal = null; startRun(Game.restartOpt ? Game.restartOpt() : null); } }),
    Button({ name: 'quit', x: W / 2 - 200, y: y + 330, w: 400, h: 96, label: '返回首页', color: 'blue', icon: ICON.home, size: 34, onTap: function () { modal = null; go('title'); } }),
    toggleRow(m, '音乐', 'music', y + 460), toggleRow(m, '音效', 'sfx', y + 460)];
  m.buttons[3].x = 190; m.buttons[3].w = 130; m.buttons[3].rowLabel = '音乐';
  m.buttons[4].x = 460; m.buttons[4].w = 130; m.buttons[4].rowLabel = '音效';
  m.render = function (t) { modalFrame(m, m.h, '暂停', ['#5fd4ff', '#2f8cff']); for (var i = 0; i < m.buttons.length; i++) { var b = m.buttons[i]; if (b.rowLabel) T(b.rowLabel, b.x - 52, b.y + 36, 30, NAVY, 'center', false); drawBtn(b, t); } endFrame(); };
  return m;
}
function sidebarModal() {
  var fromSide = PF.sidebar.fromSidebar(), claimed = PF.store.get('side_day', '') === new Date().toDateString();
  var txt = '从抖音首页侧边栏进入游戏，每天可以领取一次奖励：开局额外获得道具。\n\n操作方法：点击下方“去侧边栏”，在侧边栏中找到本游戏并点击进入。';
  var btns = [Button({ name: 'goside', x: W / 2 - 170, y: H / 2 + 260, w: 340, h: 92, label: fromSide ? (claimed ? '今日已领取' : '领取奖励') : '去侧边栏', color: fromSide && claimed ? 'gray' : 'pink', size: 32,
    onTap: function () { if (fromSide) { if (!claimed) { PF.store.set('side_day', new Date().toDateString()); if (Game.sidebarReward) Game.sidebarReward(); toast('奖励已领取！'); } closeModal(); } else { PF.sidebar.open(); closeModal(); } } })];
  var m = textModal('侧边栏奖励', txt, btns); return m;
}

/* ---------- 主循环与输入 ---------- */
var last = 0, started = false, ptrDown = false;
function frame() {
  var now = PF.now(), dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now;
  layout();
  E.T += dt; E.t += dt; updTweens(dt); updFx(dt); if (modal) modal.t += dt; if (toastMsg) { toastMsg.t += dt; if (toastMsg.t > 2) toastMsg = null; }
  var sc = SCENES[E.scene]; if (sc && sc.update && !(modal && E.scene === 'play')) sc.update(dt);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = TH.clear || '#0a0a2a'; ctx.fillRect(0, 0, cv.width, cv.height);
  var sx = (Math.random() - 0.5) * shakeAmp, sy = (Math.random() - 0.5) * shakeAmp;
  ctx.setTransform(scale * DPR, 0, 0, scale * DPR, (offX + sx * scale) * DPR, (offY + sy * scale) * DPR);
  if (sc) sc.render(E.T);
  drawFx();
  if (modal) modal.render(E.T);
  if (toastMsg) { var a = clamp(Math.min(toastMsg.t / 0.2, (2 - toastMsg.t) / 0.3), 0, 1); ctx.globalAlpha = a; ctx.font = 'bold 30px ' + FONT; var tw = ctx.measureText(toastMsg.s).width + 80; ctx.fillStyle = TH.toast || 'rgba(16,36,94,0.92)'; rrect(W / 2 - tw / 2, H * 0.72, tw, 72, 36); ctx.fill(); T(toastMsg.s, W / 2, H * 0.72 + 37, 30, '#fff', 'center', false); ctx.globalAlpha = 1; }
  if (flashA > 0) { ctx.fillStyle = 'rgba(255,255,255,' + flashA * 0.6 + ')'; ctx.fillRect(VX0, 0, VX1 - VX0, H); }
  PF.raf(frame);
}
function onStart(sp) {
  var p = toLogical(sp); ptrDown = true;
  if (!PF.audioReady()) { PF.unlockAudio(); if (SET.music) PF.startBgm(); }
  var bs = curButtons(); for (var i = bs.length - 1; i >= 0; i--) { if (hitBtn(bs[i], p) && bs[i].enabled !== false) { pressed = bs[i]; tween(pressed, { s: 0.9 }, 0.08); return; } }
  if (modal) { if (modal.touchStart) modal.touchStart(p); return; }
  var sc = SCENES[E.scene]; if (sc.tap) sc.tap(p); if (sc.touchStart) sc.touchStart(p);
}
function onMove(sp) {
  var p = toLogical(sp);
  if (modal) { if (modal.touchMove) modal.touchMove(p, ptrDown); return; }
  if (pressed) return; var sc = SCENES[E.scene]; if (sc.touchMove) sc.touchMove(p, ptrDown);
}
function onEnd(sp) {
  if (!ptrDown) return; ptrDown = false; var p = toLogical(sp);
  if (pressed) { var b = pressed; pressed = null; tween(b, { s: 1 }, 0.25, 'outBack'); if (hitBtn(b, p)) { sfx('click'); b.onTap.call(b); } return; }
  if (modal) return; var sc = SCENES[E.scene]; if (sc.touchEnd) sc.touchEnd(p);
}
PF.onTouch(onStart, onMove, onEnd);
PF.onVisibility(function () { PF.suspendAudio(); if (E.scene === 'play' && !modal) openModal(pauseModal()); }, function () { PF.resumeAudio(); });

/* ---------- 测试钩子（自动化测试用，不影响玩家） ---------- */
var __GF = {
  get state() { return E.scene; }, get modal() { return modal ? modal.name : null; }, get score() { return E.score; }, get best() { return E.best; },
  set timeScale(v) { E.timeScale = v; }, audio: function () { return PF.audioCtx(); }, settings: function () { return SET; },
  btn: function (n) { var bs = curButtons(); for (var i = 0; i < bs.length; i++) if (bs[i].name === n && bs[i].visible) return { x: bs[i].x + bs[i].w / 2, y: bs[i].y + bs[i].h / 2 }; return null; },
  btnLayouts: function () { var bs = curButtons(), o = []; for (var i = 0; i < bs.length; i++) { var r = btnLayoutInfo(bs[i]); if (r) o.push(r); } return o; },
  toPage: function (x, y) { return { x: offX + x * scale, y: offY + y * scale }; },
  bot: function (mode) { return E.scene === 'play' && !modal && Game.bot ? Game.bot(mode || 'good') : null; },
  info: function () { return Game.info ? Game.info() : null; }, layout: function () { return { W: W, H: H, top: SAFE_TOP, bottom: SAFE_BOTTOM, scale: scale }; }
};
if (typeof window !== 'undefined') window.__GF = __GF;

function boot() {
  if (CFG.ads) PF.ads.config(CFG.ads);
  PF.preloadAudio(CFG.audio || []);
  go('splash');
  loadAssets(CFG.images || [], function () { if (Game.init) Game.init(); });
  PF.raf(frame);
}

/* ===== 小镇让路记：滑动挪车，让救护车在限定步数内开出小镇；单向车只能前进，红绿灯每 2 步切换，红灯格不能驶入 ===== */
var LEVELS = /*LEVELS*/[{"c":[["ambulance",2,0,2,0,1],["bus",3,1,2,0,1],["car_teal",2,1,1,0,1],["car_red",2,1,5,0,1],["car_pink",2,1,3,0,1],["car_green",2,0,0,0,-1],["car_teal",2,1,0,0,1]],"p":[4,2,1,4,1,2,2],"l":[[2,1,1]],"o":5,"e":2,"s":4},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,-1],["bus",3,0,5,0,1],["oneway",2,1,2,-1,0],["car_teal",2,1,2,0,1],["car_orange",2,1,4,0,1],["car_pink",2,1,0,0,1],["car_orange",2,1,3,0,-1],["car_green",2,1,0,0,-1]],"p":[4,2,0,3,1,3,1,0,3],"l":[[3,2,1],[4,1,1]],"o":6,"e":2,"s":3},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,2,0,-1],["oneway",2,0,5,-1,0],["car_teal",2,0,1,0,-1],["car_teal",2,0,3,0,-1],["car_red",2,1,3,0,-1],["car_green",2,1,4,0,1],["car_teal",2,1,1,0,1]],"p":[4,0,2,4,2,1,3,2],"l":[[0,2,1]],"o":7,"e":2,"s":4},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,1],["car_pink",2,1,0,0,-1],["bus",3,0,0,0,1],["oneway",2,1,3,1,0],["oneway",2,1,2,1,0],["car_pink",2,1,5,0,-1],["car_teal",2,1,0,0,-1],["car_teal",2,0,5,0,-1],["car_pink",2,0,5,0,-1],["car_orange",2,1,4,0,-1]],"p":[4,2,2,1,3,1,4,0,0,2,3],"l":[[3,2,0],[5,3,0]],"o":8,"e":2,"s":3},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,0,0,1],["bus",3,1,1,0,1],["oneway",2,1,5,1,0],["oneway",2,0,1,1,0],["car_red",2,1,1,0,1],["car_orange",2,1,3,0,-1],["car_green",2,1,5,0,-1],["car_green",2,0,5,0,1],["car_orange",2,0,0,0,1],["car_blue",2,0,3,0,1],["car_orange",2,1,4,0,-1]],"p":[4,0,2,3,2,0,4,0,1,2,2,3],"l":[[2,2,0],[4,0,1]],"o":9,"e":2,"s":3},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,1],["bus",3,0,1,0,1],["oneway",2,1,5,-1,0],["oneway",2,1,3,-1,0],["car_teal",2,1,4,0,-1],["car_orange",2,1,5,0,1],["car_orange",2,1,2,0,-1],["car_green",2,0,5,0,-1],["car_orange",2,1,0,0,1],["car_green",2,0,3,0,1],["car_pink",2,1,3,0,-1]],"p":[4,2,1,4,2,0,0,4,0,0,4,4],"l":[[2,2,1],[4,5,1],[0,4,1]],"o":10,"e":2,"s":2},{"c":[["ambulance",2,0,3,0,1],["bus",3,1,2,0,1],["bus",3,0,0,0,1],["oneway",2,1,0,1,0],["oneway",2,1,5,1,0],["car_red",2,1,1,0,-1],["car_blue",2,0,2,0,-1],["car_teal",2,0,5,0,1],["car_red",2,1,5,0,1],["car_green",2,0,4,0,-1],["car_orange",2,0,1,0,1],["car_red",2,1,3,0,-1]],"p":[4,1,2,1,0,3,4,3,4,2,3,2],"l":[[0,3,1],[1,2,0],[2,5,0]],"o":11,"e":3,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,1],["bus",3,1,0,0,1],["oneway",2,1,2,-1,0],["oneway",2,0,0,-1,0],["car_orange",2,0,5,0,1],["car_teal",2,1,5,0,-1],["car_orange",2,1,5,0,1],["car_teal",2,0,5,0,-1],["car_pink",2,0,4,0,-1],["car_green",2,0,4,0,-1],["car_red",2,0,3,0,-1]],"p":[4,0,1,1,2,1,0,4,3,1,3,3],"l":[[3,2,1],[4,1,1],[0,4,0]],"o":12,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,0,0,-1],["bus",3,0,1,0,1],["oneway",2,1,2,-1,0],["oneway",2,0,4,-1,0],["car_red",2,0,4,0,-1],["car_red",2,0,3,0,-1],["car_pink",2,1,5,0,1],["car_teal",2,0,5,0,-1],["car_red",2,0,0,0,-1],["car_orange",2,1,3,0,1],["car_pink",2,0,3,0,1]],"p":[4,0,1,3,4,0,0,0,3,1,3,4],"l":[[1,2,1],[3,2,1],[1,5,0]],"o":12,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,-1],["car_teal",2,1,2,0,-1],["bus",3,0,3,0,1],["oneway",2,0,0,-1,0],["oneway",2,0,4,1,0],["car_pink",2,1,3,0,1],["car_green",2,0,5,0,1],["car_teal",2,1,5,0,-1],["car_green",2,1,4,0,-1],["car_pink",2,1,0,0,-1],["car_teal",2,0,5,0,1]],"p":[4,0,2,3,2,1,4,4,0,0,0,0],"l":[[3,2,0],[0,4,1],[0,3,0]],"o":13,"e":2,"s":2},{"c":[["ambulance",2,0,3,0,-1],["bus",3,1,1,0,1],["bus",3,0,0,0,-1],["oneway",2,0,4,1,0],["oneway",2,0,5,1,0],["car_pink",2,0,5,0,-1],["car_blue",2,1,3,0,1],["car_pink",2,0,2,0,-1],["car_orange",2,1,0,0,1],["car_teal",2,0,1,0,-1],["car_pink",2,1,4,0,-1],["car_blue",2,1,5,0,-1]],"p":[4,2,0,2,1,3,0,2,3,0,1,1],"l":[[3,3,0],[4,0,0],[2,1,0]],"o":13,"e":3,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,2,0,1],["bus",3,0,5,0,1],["oneway",2,1,1,1,0],["oneway",2,1,0,-1,0],["car_pink",2,0,3,0,1],["car_green",2,0,1,0,1],["car_red",2,1,3,0,-1],["car_green",2,1,5,0,1],["car_red",2,0,4,0,-1],["car_orange",2,0,0,0,-1],["car_pink",2,1,5,0,-1]],"p":[4,1,1,1,2,4,3,3,0,1,3,4],"l":[[3,2,0],[4,4,0],[0,5,0]],"o":13,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,0,0,1],["car_teal",2,1,1,0,-1],["bus",3,1,3,0,1],["oneway",2,1,5,1,0],["oneway",2,0,3,1,0],["car_green",2,1,5,0,-1],["car_red",2,0,5,0,-1],["car_blue",2,0,0,0,-1],["car_blue",2,1,2,0,-1],["car_blue",2,1,2,0,-1],["car_orange",2,1,4,0,1]],"p":[4,0,1,1,4,0,0,3,3,4,1,3],"l":[[1,4,0],[2,3,1],[1,5,0]],"o":13,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,1,0,-1],["bus",3,1,4,0,1],["oneway",2,1,2,-1,0],["oneway",2,0,4,1,0],["car_red",2,0,3,0,1],["car_blue",2,1,5,0,-1],["car_orange",2,0,1,0,-1],["car_teal",2,0,5,0,-1],["car_pink",2,0,0,0,-1],["car_blue",2,0,0,0,1],["car_orange",2,0,5,0,-1]],"p":[4,0,3,1,0,2,4,3,0,2,4,2],"l":[[0,2,0],[0,3,1],[3,2,1]],"o":13,"e":2,"s":2},{"c":[["ambulance",2,0,3,0,1],["bus",3,1,0,0,1],["car_green",2,1,1,0,-1],["bus",3,0,5,0,-1],["oneway",2,1,2,1,0],["oneway",2,0,5,-1,0],["car_red",2,1,3,0,-1],["car_orange",2,0,1,0,-1],["car_teal",2,0,0,0,-1],["car_teal",2,0,4,0,1],["car_green",2,1,5,0,-1],["car_orange",2,0,2,0,1]],"p":[4,2,2,2,1,0,1,0,2,1,4,4],"l":[[3,3,1],[2,3,1],[4,4,0]],"o":14,"e":3,"s":2},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,0,0,1],["bus",3,0,5,0,1],["oneway",2,1,4,-1,0],["oneway",2,0,3,1,0],["car_pink",2,1,2,0,-1],["car_blue",2,1,2,0,1],["car_blue",2,0,0,0,1],["car_pink",2,1,1,0,1],["car_blue",2,1,5,0,1],["car_pink",2,1,1,0,-1],["car_red",2,1,3,0,-1]],"p":[4,0,3,3,2,0,4,3,1,0,3,1],"l":[[2,2,0],[5,4,1],[1,5,1]],"o":14,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,0,0,1],["car_blue",2,1,2,0,-1],["bus",3,0,3,0,1],["oneway",2,0,1,1,0],["oneway",2,0,0,-1,0],["car_orange",2,0,4,0,-1],["car_teal",2,1,3,0,1],["car_pink",2,0,5,0,-1],["car_pink",2,0,0,0,1],["car_red",2,0,5,0,1],["car_pink",2,1,5,0,-1]],"p":[4,2,1,3,0,3,2,1,3,1,1,0],"l":[[1,2,1],[5,4,1],[0,5,0]],"o":14,"e":2,"s":2},{"c":[["ambulance",2,0,3,0,-1],["bus",3,1,0,0,-1],["bus",3,0,1,0,-1],["oneway",2,0,2,-1,0],["oneway",2,0,2,-1,0],["car_red",2,1,3,0,-1],["car_orange",2,1,5,0,-1],["car_orange",2,0,0,0,1],["car_pink",2,0,5,0,1],["car_red",2,0,5,0,1],["car_blue",2,0,0,0,-1],["car_red",2,1,1,0,1]],"p":[4,1,3,2,4,3,4,0,0,2,3,3],"l":[[2,3,0],[2,4,1],[0,4,1]],"o":15,"e":3,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,-1],["car_blue",2,1,2,0,1],["bus",3,0,4,0,1],["oneway",2,1,0,-1,0],["oneway",2,1,3,-1,0],["car_green",2,1,5,0,-1],["car_green",2,0,5,0,1],["car_orange",2,0,0,0,-1],["car_red",2,1,0,0,-1],["car_orange",2,1,4,0,1],["car_blue",2,0,5,0,1]],"p":[4,0,1,1,3,2,0,4,3,1,3,0],"l":[[2,0,0],[4,1,1],[2,5,1]],"o":15,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,2,0,1],["bus",3,0,3,0,1],["oneway",2,1,1,1,0],["oneway",2,0,0,-1,0],["car_pink",2,1,0,0,1],["car_red",2,1,3,0,1],["car_red",2,0,5,0,-1],["car_red",2,0,1,0,1],["car_pink",2,1,1,0,1],["car_red",2,0,0,0,1],["car_teal",2,0,4,0,1]],"p":[4,1,3,2,4,0,1,2,4,0,2,2],"l":[[0,2,1],[5,4,0],[5,5,1]],"o":15,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,-1],["bus",3,1,1,0,-1],["bus",3,0,1,0,1],["oneway",2,0,0,-1,0],["oneway",2,1,0,-1,0],["car_teal",2,0,5,0,1],["car_teal",2,0,5,0,-1],["car_pink",2,1,3,0,1],["car_teal",2,1,0,0,1],["car_red",2,1,5,0,-1],["car_blue",2,1,2,0,-1],["car_orange",2,0,4,0,-1]],"p":[4,2,2,4,1,2,4,2,4,3,3,3],"l":[[2,2,1],[0,3,1],[0,0,1]],"o":15,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,1,0,-1],["car_green",2,1,2,0,1],["bus",3,1,0,0,-1],["oneway",2,0,5,1,0],["oneway",2,0,4,1,0],["car_teal",2,0,0,0,-1],["car_pink",2,1,5,0,1],["car_teal",2,0,4,0,1],["car_red",2,1,3,0,-1],["car_green",2,0,3,0,-1],["car_teal",2,1,5,0,-1]],"p":[4,0,2,0,3,3,3,0,0,2,0,4],"l":[[4,1,1],[2,0,0],[1,5,1]],"o":15,"e":2,"s":2},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,1,0,-1],["bus",3,1,0,0,1],["oneway",2,0,0,-1,0],["car_orange",2,1,5,0,1],["car_pink",2,0,4,0,-1],["car_orange",2,1,2,0,-1],["car_pink",2,1,4,0,-1],["car_orange",2,1,2,0,-1],["car_red",2,1,3,0,-1]],"p":[4,1,1,3,0,1,0,4,2,1],"l":[[3,3,0],[4,1,0]],"o":16,"e":2,"s":3},{"c":[["ambulance",2,0,2,0,1],["bus",3,1,0,0,-1],["car_orange",2,1,2,0,-1],["bus",3,0,5,0,1],["oneway",2,1,1,1,0],["oneway",2,0,0,1,0],["car_green",2,1,2,0,-1],["car_blue",2,1,3,0,-1],["car_teal",2,1,4,0,-1],["car_green",2,0,5,0,1],["car_teal",2,0,4,0,-1],["car_pink",2,1,3,0,1]],"p":[4,2,2,1,2,0,0,3,3,4,1,0],"l":[[3,2,0],[5,4,1],[5,0,0]],"o":17,"e":2,"s":2},{"c":[["ambulance",2,0,3,0,1],["bus",3,1,0,0,-1],["car_red",2,1,1,0,-1],["bus",3,0,2,0,-1],["oneway",2,0,4,1,0],["oneway",2,1,4,-1,0],["car_orange",2,0,5,0,-1],["car_pink",2,0,1,0,-1],["car_blue",2,1,3,0,1],["car_green",2,1,2,0,-1],["car_orange",2,0,5,0,1],["car_teal",2,0,0,0,1]],"p":[4,1,2,3,2,0,0,1,0,2,4,1],"l":[[3,3,0],[0,0,0],[5,0,1]],"o":17,"e":3,"s":2},{"c":[["ambulance",2,0,3,0,-1],["bus",3,1,1,0,1],["car_blue",2,1,2,0,1],["bus",3,0,0,0,-1],["oneway",2,1,0,1,0],["oneway",2,1,5,1,0],["car_pink",2,0,1,0,1],["car_pink",2,0,5,0,1],["car_teal",2,0,4,0,-1],["car_teal",2,1,3,0,1],["car_pink",2,1,0,0,-1],["car_red",2,1,4,0,-1]],"p":[4,2,2,2,4,4,1,2,3,2,2,1],"l":[[4,5,1],[3,1,0],[1,5,0]],"o":17,"e":3,"s":2},{"c":[["ambulance",2,0,3,0,1],["bus",3,1,2,0,1],["car_pink",2,1,0,0,1],["bus",3,0,4,0,-1],["oneway",2,1,5,1,0],["oneway",2,1,0,-1,0],["car_teal",2,1,1,0,1],["car_pink",2,1,1,0,1],["car_blue",2,0,5,0,1],["car_teal",2,1,3,0,1],["car_red",2,0,1,0,-1],["car_teal",2,0,0,0,-1]],"p":[4,1,3,2,1,1,1,4,3,2,3,0],"l":[[1,3,0],[3,0,0],[5,0,0]],"o":20,"e":3,"s":2},{"c":[["ambulance",2,0,3,0,1],["bus",3,1,1,0,-1],["bus",3,0,1,0,-1],["oneway",2,1,5,-1,0],["oneway",2,1,0,1,0],["car_pink",2,0,0,0,1],["car_blue",2,1,3,0,-1],["car_red",2,0,5,0,1],["car_orange",2,0,2,0,-1],["car_red",2,1,2,0,1],["car_green",2,1,4,0,-1],["car_teal",2,1,0,0,1]],"p":[4,2,2,0,1,2,3,2,4,3,4,3],"l":[[5,5,0],[2,2,0],[0,5,0]],"o":20,"e":3,"s":2},{"c":[["ambulance",2,0,3,0,1],["bus",3,1,1,0,-1],["car_orange",2,1,0,0,-1],["bus",3,0,1,0,-1],["oneway",2,0,0,-1,0],["oneway",2,0,4,1,0],["car_red",2,0,5,0,1],["car_blue",2,1,5,0,-1],["car_blue",2,1,4,0,-1],["car_blue",2,1,3,0,-1],["car_red",2,1,0,0,-1],["car_pink",2,0,5,0,-1]],"p":[4,2,3,1,3,3,0,4,1,2,0,3],"l":[[2,3,1],[5,2,0],[1,0,1]],"o":20,"e":3,"s":2},{"c":[["ambulance",2,0,3,0,-1],["bus",3,1,1,0,-1],["bus",3,0,1,0,1],["oneway",2,0,0,1,0],["oneway",2,1,2,-1,0],["car_teal",2,0,2,0,-1],["car_teal",2,1,0,0,1],["car_green",2,1,5,0,-1],["car_teal",2,0,5,0,1],["car_blue",2,0,0,0,1],["car_green",2,0,5,0,-1],["car_green",2,1,3,0,1]],"p":[4,1,3,4,4,2,3,4,3,1,0,3],"l":[[2,3,1],[3,0,1],[0,1,0]],"o":27,"e":3,"s":2}]/*END*/;
var N = 6, CARS = ['car_red', 'car_blue', 'car_green', 'car_orange', 'car_pink', 'car_teal'];
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var Logic = {
  /* 第 m 步时某灯格是否为红灯 */
  red: function (L, m) { return !!(L.r0 ^ (Math.floor(m / 2) % 2)); },
  cells: function (c, pos) { var o = []; for (var i = 0; i < c.len; i++) o.push(c.h ? [c.fix, pos + i] : [pos + i, c.fix]); return o; },
  grid: function (cars, P) { var g = []; for (var r = 0; r < N; r++) { g.push([]); for (var k = 0; k < N; k++) g[r].push(-1); } cars.forEach(function (c, i) { Logic.cells(c, P[i]).forEach(function (q) { g[q[0]][q[1]] = i; }); }); return g; },
  lightAt: function (lights, r, c) { for (var i = 0; i < lights.length; i++) if (lights[i].r === r && lights[i].c === c) return lights[i]; return null; },
  /* 车辆 i 在当前局面可到达的位置区间 [lo, hi] */
  range: function (cars, P, i, lights, m, g) {
    var c = cars[i], lo = P[i], hi = P[i], blocked = function (r, k) { if (r < 0 || k < 0 || r >= N || k >= N) return true; if (g[r][k] !== -1 && g[r][k] !== i) return true; var L = Logic.lightAt(lights, r, k); return L && Logic.red(L, m); };
    var canNeg = !c.dir || c.dir < 0, canPos = !c.dir || c.dir > 0;
    if (canNeg) while (true) { var p = lo - 1, cell = c.h ? [c.fix, p] : [p, c.fix]; if (blocked(cell[0], cell[1])) break; lo = p; }
    if (canPos) while (true) { var p2 = hi + c.len, cell2 = c.h ? [c.fix, p2] : [p2, c.fix]; if (blocked(cell2[0], cell2[1])) break; hi++; }
    return [lo, hi];
  },
  won: function (cars, P) { return P[0] === 0; },
  /* 广度优先搜索：状态 = 各车位置 + 步数对 4 取模（灯相位）；返回最短步数和第一步 */
  solve: function (cars, P0, lights, m0, cap) {
    var key = function (P, m) { return P.join(',') + '|' + (m % 4); };
    var q = [{ P: P0.slice(), m: m0, d: 0, first: null }], seen = {}, head = 0; seen[key(P0, m0)] = 1;
    if (Logic.won(cars, P0)) return { ok: true, d: 0, first: null, nodes: 1 };
    while (head < q.length) {
      var s = q[head++]; if (head > (cap || 200000)) break;
      var g = Logic.grid(cars, s.P);
      for (var i = 0; i < cars.length; i++) {
        var rg = Logic.range(cars, s.P, i, lights, s.m, g);
        for (var p = rg[0]; p <= rg[1]; p++) {
          if (p === s.P[i]) continue;
          var P = s.P.slice(); P[i] = p; var k = key(P, s.m + 1); if (seen[k]) continue; seen[k] = 1;
          var f = s.first || { i: i, p: p };
          if (Logic.won(cars, P)) return { ok: true, d: s.d + 1, first: f, nodes: head };
          q.push({ P: P, m: s.m + 1, d: s.d + 1, first: f });
        }
      }
    }
    return { ok: false, d: -1, first: null, nodes: head };
  },
  decode: function (e) { return { cars: e.c.map(function (a) { var c = { kind: a[0], len: a[1], h: !!a[2], fix: a[3] }; if (a[4]) c.dir = a[4]; else c.face = a[5] || 1; return c; }), P: e.p.slice(), lights: e.l.map(function (x) { return { r: x[0], c: x[1], r0: x[2] }; }), opt: e.o, limit: e.o + e.s, ec: e.e }; },
  level: function (lv) { if (LEVELS[lv - 1]) return Logic.decode(LEVELS[lv - 1]); Logic.fast = true; var L = Logic.gen(lv, Math.random); Logic.fast = false; return L; },
  params: function (lv) { return { cars: Math.min(11, 5 + lv), buses: lv < 3 ? 1 : 2, oneway: lv < 2 ? 0 : lv < 5 ? 1 : 2, lights: lv < 3 ? 1 : lv < 7 ? 2 : 3, target: Math.min(13, 3 + lv), slack: lv <= 2 ? 4 : lv <= 6 ? 3 : 2 }; },
  gen: function (lv, rnd) {
    var Pm = Logic.params(lv), best = null;
    var maxAt = Logic.fast ? 50 : 260, cap = Logic.fast ? 12000 : 60000;
    for (var at = 0; at < maxAt; at++) {
      var ec = rnd() < 0.5 ? 2 : 3, cars = [{ len: 2, h: false, fix: ec, kind: 'ambulance' }], P = [4], g, ok = true;
      var occ = function () { return Logic.grid(cars, P); };
      var place = function (c) {
        for (var t = 0; t < 40; t++) {
          c.h = rnd() < 0.5; c.fix = Math.floor(rnd() * N); var pos = Math.floor(rnd() * (N - c.len + 1));
          if (c.blockCol != null) { c.h = true; c.fix = Math.floor(rnd() * 3); pos = Math.max(0, Math.min(N - c.len, c.blockCol - Math.floor(rnd() * c.len))); }
          if (!c.h && c.fix === ec && c.blockCol == null) continue;
          var gg = occ(), clash = false; Logic.cells(c, pos).forEach(function (q) { if (gg[q[0]][q[1]] !== -1) clash = true; });
          if (!clash) { cars.push(c); P.push(pos); return true; }
        }
        return false;
      };
      /* 先放挡在救护车前方的横车 */
      var nb = 1 + Math.floor(rnd() * 2);
      for (var b = 0; b < nb; b++) place({ len: b === 0 && Pm.buses ? 3 : 2, kind: b === 0 && Pm.buses ? 'bus' : CARS[Math.floor(rnd() * CARS.length)], blockCol: ec });
      var nBus = Pm.buses - (cars.some(function (c) { return c.kind === 'bus'; }) ? 1 : 0);
      for (b = 0; b < nBus; b++) place({ len: 3, kind: 'bus' });
      for (b = 0; b < Pm.oneway; b++) { var c1 = { len: 2, kind: 'oneway' }; if (place(c1)) c1.dir = rnd() < 0.5 ? -1 : 1; }
      while (cars.length < Pm.cars + 1) { if (!place({ len: 2, kind: CARS[Math.floor(rnd() * CARS.length)] })) break; }
      cars.forEach(function (c) { delete c.blockCol; if (!c.dir) c.face = rnd() < 0.5 ? -1 : 1; });
      /* 红绿灯：至少一个在救护车前方的空格上 */
      g = occ(); var lights = [], empt = [];
      for (var r = 0; r < N; r++) for (var k = 0; k < N; k++) if (g[r][k] === -1) empt.push([r, k]);
      var front = empt.filter(function (q) { return q[1] === ec && q[0] < 4; });
      var pick = function (arr) { if (!arr.length) return false; var q = arr.splice(Math.floor(rnd() * arr.length), 1)[0]; lights.push({ r: q[0], c: q[1], r0: rnd() < 0.5 ? 1 : 0 }); empt = empt.filter(function (e) { return e[0] !== q[0] || e[1] !== q[1]; }); return true; };
      if (!pick(front)) pick(empt);
      while (lights.length < Pm.lights && empt.length) pick(empt);
      var res = Logic.solve(cars, P, lights, 0, cap);
      if (!res.ok) continue;
      var lvl = { cars: cars, P: P, lights: lights, opt: res.d, limit: res.d + Pm.slack, nodes: res.nodes, ec: ec };
      if (!best || res.d > best.opt) best = lvl;
      if (res.d >= Pm.target) return lvl;
    }
    return best;
  }
};
var Game = {
  init: function () { this.lvl = PF.store.get('lvl', 1); this.waves = []; for (var i = 0; i < 16; i++) this.waves.push({ x: Math.random() * 720, y: 0.55 + Math.random() * 0.4, p: Math.random() * 6 }); this.stars = PF.store.get('stars', {}); },
  layout: function () {
    var top = SAFE_TOP + 200, bot = SAFE_BOTTOM - 170;
    this.CS = Math.min(108, (bot - top) / (N + 0.6), 660 / N); this.bw = this.CS * N;
    this.bx = W / 2 - this.bw / 2; this.by = top + this.CS * 0.6 + Math.max(0, (bot - top - this.CS * (N + 0.6)) / 2);
    this.toolY = SAFE_BOTTOM - 130;
  },
  start: function (opt) {
    this.layout(); this.level = (opt && opt.level) || this.lvl || 1;
    var L = Logic.level(this.level); this.cars = L.cars; this.P = L.P; this.lights = L.lights; this.opt = L.opt; this.limit = L.limit; this.ec = L.ec;
    var side = PF.store.get('side_day', '') === new Date().toDateString(); if (side) this.limit += 2;
    this.m = 0; this.hist = []; this.drag = null; this.vis = this.P.slice(); this.hint = null; this.hintFree = 1; this.undoFree = 2; this.busy = false; this.out = 0; this.revived = false;
    this.tut = this.level === 1 && !PF.store.get('tut', 0) ? 1 : 0; this.banner = { s: '第 ' + this.level + ' 关', t: 0 }; this.pop = 0; tween(this, { pop: 1 }, 0.5, 'outBack', 0.1);
    E.score = 0; sfx('siren', 0.5); this.refreshBtns();
  },
  buttons: function () {
    var self = this, y = this.toolY, sz = 104, gap = 90;
    this.bUndo = Button({ name: 'tool_undo', x: W / 2 - sz - gap / 2, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '退一步', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: W / 2 + gap / 2, y: y, w: sz, h: sz, round: true, color: 'orange', icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy - s * 0.08, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); rrect(x - s * 0.13, yy + s * 0.2, s * 0.26, s * 0.16, 4); ctx.fill(); ctx.stroke(); }, toolLabel: '提示', onTap: function () { self.useHint(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  cx: function (k) { return this.bx + k * this.CS; }, cy: function (r) { return this.by + r * this.CS; },
  carRect: function (i, pos) { var c = this.cars[i], s = this.CS; pos = pos == null ? this.vis[i] : pos; return c.h ? { x: this.cx(pos), y: this.cy(c.fix), w: s * c.len, h: s } : { x: this.cx(c.fix), y: this.cy(pos), w: s, h: s * c.len }; },
  carAt: function (p) { for (var i = 0; i < this.cars.length; i++) { var r = this.carRect(i); if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return i; } return -1; },
  touchStart: function (p) {
    if (this.busy || E.scene !== 'play') return; var i = this.carAt(p); if (i < 0) return;
    var g = Logic.grid(this.cars, this.P), rg = Logic.range(this.cars, this.P, i, this.lights, this.m, g);
    this.drag = { i: i, x0: p.x, y0: p.y, p0: this.P[i], rg: rg, moved: false }; sfx('click', 0.4);
  },
  touchMove: function (p) {
    var d = this.drag; if (!d) return; var c = this.cars[d.i], delta = (c.h ? p.x - d.x0 : p.y - d.y0) / this.CS, want = d.p0 + delta;
    var v = clamp(want, d.rg[0], d.rg[1]); if (Math.abs(want - v) > 0.35 && !d.bumped) { d.bumped = true; shake(3); sfx('bump', 0.6); var why = this.whyBlocked(d.i, want > v ? 1 : -1); if (why) toast(why); }
    this.vis[d.i] = v; if (Math.abs(delta) > 0.15) d.moved = true;
  },
  whyBlocked: function (i, dir) {
    var c = this.cars[i]; if (c.dir && c.dir !== dir) return '单向车只能朝箭头方向开';
    var P = this.P[i], nxt = dir > 0 ? (this.drag ? this.drag.rg[1] : P) + c.len : (this.drag ? this.drag.rg[0] : P) - 1, cell = c.h ? [c.fix, nxt] : [nxt, c.fix];
    if (cell[0] < 0 || cell[1] < 0 || cell[0] >= N || cell[1] >= N) return null;
    var L = Logic.lightAt(this.lights, cell[0], cell[1]); if (L && Logic.red(L, this.m)) return '红灯！等绿灯再过（每 2 步切换一次）';
    return null;
  },
  touchEnd: function (p) {
    var d = this.drag; if (!d) return; this.drag = null;
    var np = Math.round(this.vis[d.i]); np = clamp(np, d.rg[0], d.rg[1]);
    tween(this.vis, (function () { var o = {}; o[d.i] = np; return o; })(), 0.12, 'outCubic');
    if (np === d.p0) { if (!d.moved) { sfx('horn', 0.5); var car = this.cars[d.i]; if (car.dir) toast('单向车：只能朝箭头方向开'); } return; }
    this.doMove(d.i, np);
  },
  doMove: function (i, np) {
    var self = this; this.hist.push({ i: i, p: this.P[i] }); this.P[i] = np; this.m++; this.hint = null; sfx('move', 0.8);
    if (this.tut) { this.tut = 0; PF.store.set('tut', 1); }
    var r = this.carRect(i, np); burst(r.x + r.w / 2, r.y + r.h / 2, 8, ['#fff', '#cfd6e6'], 120, 5, 0);
    if (this.m % 2 === 0) { sfx('light', 0.7); this.lightFlash = 1; tween(this, { lightFlash: 0 }, 0.5); }
    if (Logic.won(this.cars, this.P)) { this.winSeq(); return; }
    if (this.left() <= 0) { this.busy = true; sfx('warn'); setTimeout(function () { self.busy = false; self.fail(); }, 500); return; }
    if (this.left() <= 2) sfx('warn', 0.5);
  },
  left: function () { return this.limit - this.m; },
  winSeq: function () {
    var self = this; this.busy = true; sfx('siren'); sfx('exit', 0.8);
    tween(this.vis, { 0: -3.5 }, 0.9, 'inQuad', 0.1);
    for (var k = 0; k < 6; k++) setTimeout(function () { var r = self.carRect(0); burst(r.x + r.w / 2, r.y + r.h, 6, ['#fff', '#ff5a5a', '#5aa8ff'], 160, 6, 0); }, k * 120);
    var stars = this.m <= this.opt ? 3 : this.m <= this.opt + Math.ceil((this.limit - this.opt) / 2) ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level + Math.max(0, this.limit - this.m) * 20 + stars * 50;
    if (this.level >= this.lvl) { this.lvl = this.level + 1; PF.store.set('lvl', this.lvl); }
    this.stars[this.level] = Math.max(this.stars[this.level] || 0, stars); PF.store.set('stars', this.stars);
    setTimeout(function () { self.busy = false; levelWin({ title: '救护车顺利出发！', stars: stars, lines: ['用了 ' + self.m + ' 步（最少 ' + self.opt + ' 步）', '本关得分 ' + E.score], next: true, nextLabel: '下一关', nextOpt: { level: self.level + 1 }, replayOpt: { level: self.level } }); }, 1200);
  },
  fail: function () { E.score = 10 * this.level; gameOver({ title: '救护车被耽误了', scoreLabel: '本关得分', againLabel: '再试一次', againOpt: { level: this.level }, extra: this.overExtra.bind(this) }); },
  revive: function () { this.limit += 3; this.revived = true; this.busy = false; floatText(W / 2, this.by - 20, '多给 3 步！', '#f25f5c', 44); sfx('siren'); },
  canRevive: function () { return true; },
  restartOpt: function () { return { level: this.level }; },
  undo: function () {
    var self = this, h = this.hist[this.hist.length - 1]; if (!h || this.busy) { toast('还没有可以退回的步数'); return; }
    var go = function () { self.hist.pop(); self.P[h.i] = h.p; self.m--; tween(self.vis, (function () { var o = {}; o[h.i] = h.p; return o; })(), 0.2, 'outCubic'); sfx('move', 0.5); self.hint = null; self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能退一步'); }); else toast('退一步次数用完了');
    this.refreshBtns();
  },
  useHint: function () {
    var self = this; if (this.busy) return;
    var go = function () { var r = Logic.solve(self.cars, self.P, self.lights, self.m, 120000); if (!r.ok || !r.first) { toast('这样走不出去了，试试退一步'); return; } self.hint = r.first; toast('试试挪这辆车（最少还要 ' + r.d + ' 步）'); sfx('click'); };
    if (this.hintFree > 0) { this.hintFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能获得提示'); }); else toast('提示次数用完了');
    this.refreshBtns();
  },
  update: function (dt) { if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.6) this.banner = null; } },
  idle: function () {},
  overExtra: function (x, y) { T('第 ' + this.level + ' 关 · 最少需要 ' + this.opt + ' 步', x, y, 28, '#2d3047', 'center', false); },
  drawCar: function (i, t) {
    var c = this.cars[i], r = this.carRect(i), im = IMG[c.kind], s = this.CS, ang = c.h ? (c.dir ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.face > 0 ? Math.PI / 2 : -Math.PI / 2)) : (c.dir ? (c.dir > 0 ? Math.PI : 0) : (c.face > 0 ? Math.PI : 0));
    if (c.kind === 'ambulance') ang = 0;
    var len = s * c.len - 12, wid = s - 16, k = 0.7 + 0.3 * EASE.outBack(clamp(this.pop * 1.4 - i * 0.04, 0, 1));
    ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.save(); ctx.rotate(ang); rrect(-wid / 2 + 4, -len / 2 + 8, wid, len, 18); ctx.fill(); ctx.restore();
    ctx.rotate(ang); var iw = Math.min(wid, len * im.width / im.height); drawImg(im, 0, 0, iw, len); ctx.restore();
    if (c.kind === 'ambulance') { var a = Math.sin(t * 10) > 0; ctx.fillStyle = a ? 'rgba(255,60,60,0.55)' : 'rgba(60,140,255,0.55)'; ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + s * 0.62, 30 + 6 * Math.sin(t * 10), 0, 7); ctx.fill(); }
    if (this.hint && this.hint.i === i) { ctx.strokeStyle = 'rgba(255,210,63,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 7; rrect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, 18); ctx.stroke(); var tr = this.carRect(i, this.hint.p); ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(255,210,63,0.9)'; ctx.lineWidth = 4; rrect(tr.x + 8, tr.y + 8, tr.w - 16, tr.h - 16, 14); ctx.stroke(); ctx.setLineDash([]); }
  },
  render: function (t) {
    drawCover(IMG.bg_game, 0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(0, 0, W, H);
    var s = this.CS, bx = this.bx, by = this.by, left = this.left();
    /* 顶部信息 */
    T('第 ' + this.level + ' 关', W / 2, SAFE_TOP + 40, 46, '#fff', 'center', '#2d3047');
    var warn = left <= 2, bw = 360, chipY = SAFE_TOP + 86;
    ctx.fillStyle = warn ? 'rgba(242,95,92,' + (0.85 + 0.15 * Math.sin(t * 10)) + ')' : 'rgba(45,48,71,0.85)'; rrect(W / 2 - bw / 2, chipY, bw, 64, 32); ctx.fill();
    drawImg(IMG.ambulance, W / 2 - bw / 2 + 40, chipY + 32, 26, 52, Math.PI / 2);
    T('救护车还剩 ' + Math.max(0, left) + ' 步', W / 2 + 20, chipY + 33, 30, '#fff', 'center', false);
    /* 路面 */
    ctx.fillStyle = '#2d3047'; rrect(bx - 18, by - 18, this.bw + 36, this.bw + 36, 28); ctx.fill();
    ctx.fillStyle = '#3a3e5c'; rrect(bx - 8, by - 8, this.bw + 16, this.bw + 16, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2;
    for (var k = 1; k < N; k++) { ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(bx + k * s, by); ctx.lineTo(bx + k * s, by + this.bw); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx, by + k * s); ctx.lineTo(bx + this.bw, by + k * s); ctx.stroke(); } ctx.setLineDash([]);
    /* 出口 */
    var ex = this.cx(this.ec); ctx.fillStyle = '#9be564'; rrect(ex + 6, by - 30, s - 12, 40, 12); ctx.fill();
    T('出口', ex + s / 2, by - 54, 26, '#fff', 'center', '#2d3047'); for (var a = 0; a < 3; a++) { ctx.globalAlpha = 0.4 + 0.6 * ((Math.sin(t * 5 - a) + 1) / 2); T('▲', ex + s / 2, by - 12 + a * 0 - a * 0, 22, '#2d3047', 'center', false); } ctx.globalAlpha = 1;
    /* 红绿灯 */
    for (var i = 0; i < this.lights.length; i++) {
      var L = this.lights[i], lx = this.cx(L.c), ly = this.cy(L.r), red = Logic.red(L, this.m), nextRed = Logic.red(L, this.m + (2 - this.m % 2));
      ctx.fillStyle = red ? 'rgba(242,95,92,0.32)' : 'rgba(155,229,100,0.28)'; rrect(lx + 4, ly + 4, s - 8, s - 8, 12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (var z = 0; z < 5; z++) ctx.fillRect(lx + 12 + z * (s - 24) / 5, ly + 14, (s - 24) / 10, s - 28);
      var cxl = lx + s - 22, cyl = ly + 22, glow = this.lightFlash ? 1 + this.lightFlash * 0.6 : 1;
      ctx.fillStyle = '#1b1d2e'; rrect(cxl - 16, cyl - 16, 32, 32, 9); ctx.fill(); ctx.fillStyle = red ? '#f25f5c' : '#9be564'; ctx.beginPath(); ctx.arc(cxl, cyl, 11 * glow, 0, 7); ctx.fill();
      if (this.m % 2 === 1) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); T('1', lx + 22, ly + s - 22, 22, '#fff', 'center', '#1b1d2e'); ctx.globalAlpha = 1; }
    }
    /* 车 */
    for (i = 1; i < this.cars.length; i++) this.drawCar(i, t);
    this.drawCar(0, t);
    if (this.tut) { var ar = this.carRect(1), ox = Math.sin(t * 3) * 30; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4); T('按住车辆沿车身方向拖动，给救护车让出路来', W / 2, by + this.bw + 46, 26, '#fff', 'center', '#2d3047'); ctx.globalAlpha = 1; }
    var bs = [this.bUndo, this.bHint]; for (i = 0; i < 2; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 16, 22, '#fff', 'center', '#2d3047');
    if (this.banner) { var b = this.banner, ba = clamp(Math.min(b.t / 0.25, (1.6 - b.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(b.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, by + this.bw / 2); ctx.scale(bk, bk); ctx.fillStyle = 'rgba(45,48,71,0.9)'; rrect(-220, -70, 440, 140, 30); ctx.fill(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke(); T(b.s, 0, -18, 50, '#ffd23f', 'center', false); T(this.limit + ' 步内让救护车开出去', 0, 34, 26, '#fff', 'center', false, 'normal'); ctx.restore(); ctx.globalAlpha = 1; }
  },
  titleDecor: function (t) { for (var i = 0; i < this.waves.length; i++) { var w = this.waves[i], x = (w.x + t * 12) % 760 - 20, y = H * w.y; ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 2 + w.p); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } ctx.globalAlpha = 1; },
  playLabel: function () { return '出发 · 第 ' + this.lvl + ' 关'; },
  bestText: function () { return this.lvl > 1 ? '已通过 ' + (this.lvl - 1) + ' 关' : ''; },
  restartLabel: '重来本关',
  codexLabel: '选关',
  codexCells: function () { var out = [], n = Math.max(30, LEVELS.length), cw = 116, gx = 16, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(116, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('选择关卡', W / 2, SAFE_TOP + 46, 54, '#fff', 'center', '#2d3047'); T('已通过 ' + (this.lvl - 1) + ' 关', W / 2, SAFE_TOP + 104, 26, '#ffd23f', 'center', '#2d3047');
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = EASE.outBack(clamp(k * 1.8 - i * 0.02, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? '#ffd23f' : '#3bb4f2') : 'rgba(45,48,71,0.6)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
      T(open ? '' + lv : '锁', 0, -10, open ? 40 : 28, open ? '#2d3047' : 'rgba(255,255,255,0.6)', 'center', false);
      if (open) for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#f25f5c' : 'rgba(45,48,71,0.25)'; ctx.beginPath(); ctx.arc((j - 1) * 22, c.h / 2 - 20, 8, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先通过前面的关卡'); } }); }); },
  info: function () { return this.cars ? { level: this.level, m: this.m, left: this.left(), opt: this.opt, limit: this.limit, cars: this.cars.length, lights: this.lights.length, oneway: this.cars.filter(function (c) { return c.dir; }).length, amb: this.P[0] } : null; },
  bot: function (mode) {
    if (this.busy || !this.cars || E.scene !== 'play') return null;
    var mv;
    if (mode === 'bad') { var g = Logic.grid(this.cars, this.P), opts = []; for (var i = 1; i < this.cars.length; i++) { var rg = Logic.range(this.cars, this.P, i, this.lights, this.m, g); for (var p = rg[0]; p <= rg[1]; p++) if (p !== this.P[i]) opts.push({ i: i, p: p }); } if (!opts.length) return null; mv = opts[Math.floor(Math.random() * opts.length)]; }
    else { var r = Logic.solve(this.cars, this.P, this.lights, this.m, 150000); if (!r.ok) return null; mv = r.first; }
    var a = this.carRect(mv.i), b = this.carRect(mv.i, mv.p), x0 = a.x + a.w / 2, y0 = a.y + a.h / 2, x1 = b.x + b.w / 2, y1 = b.y + b.h / 2;
    return { a: 'drag', pts: [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]] };
  },
  /* 验证器：1~15 关各生成 4 局，BFS 确认有解、最少步数 ≤ 步数限制，且第 1 关含红绿灯与限时救护车 */
  verify: function () {
    var tot = 0, ok = 0, optSum = 0, t0 = Date.now(), byLv = [], l1 = true;
    for (var lv = 1; lv <= LEVELS.length; lv++) { var L = Logic.decode(LEVELS[lv - 1]), r = Logic.solve(L.cars, L.P, L.lights, 0, 400000); tot++; if (r.ok && r.d === L.opt && r.d <= L.limit) ok++; optSum += L.opt; byLv.push(L.opt); if (lv === 1 && (!L.lights.length || L.cars[0].kind !== 'ambulance')) l1 = false; }
    var fb = 0; for (var k = 0; k < 3; k++) { Logic.fast = true; var G = Logic.gen(LEVELS.length + 1 + k, RNG(99 + k)); Logic.fast = false; if (G && Logic.solve(G.cars, G.P, G.lights, 0, 400000).ok) fb++; }
    return { ok: tot >= 20 && ok === tot && l1 && fb === 3, built_in_levels: tot, solvable_within_limit: ok, level1_has_light_and_ambulance: l1, fallback_generated_ok: fb + '/3', avg_opt_moves: +(optSum / Math.max(1, tot)).toFixed(1), opt_by_level: byLv, ms: Date.now() - t0 };
  }
};

boot();
