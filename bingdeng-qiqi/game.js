/* 冰灯砌砌乐 V1.0 - web */
var GAME_CFG = {"slug": "bingdeng-qiqi", "title": "冰灯砌砌乐", "ruanzhu_name": "冰灯砌砌乐游戏软件", "short_name": "冰灯砌砌乐", "version": "1.0", "versionCode": 1, "package": "com.bingdeng.qiqi.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "bingdeng-qiqi", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "click", "go", "leave", "lift", "light", "over", "place", "stuck", "warn", "win"], "about": "冬夜冰雪节，雪团小工们拉着雪橇来搭冰灯。点一下队首的小工，他会把雪橇上那一摞冰砖从上往下，砌到下方已有支撑的同色格子里；顶上那块砌不上，整摞就只能在工位上干等。安排好派工顺序，别让工位挤满，把一座座冰灯砌完点亮。", "ads": {}, "intro16": "派雪团小工，自下而上砌冰灯", "intro60": "点队首小工派工，冰砖按叠放顺序砌到有支撑的同色格；顶砖砌不上就占工位，工位挤满即失败。共 30 关。", "genre": "休闲益智", "theme": {"ink": "#16325e", "panel": ["#f4fbff", "#d6f0ff"], "splash": ["#123a6b", "#071634"], "shade": "8,20,50", "accent": "#ff7eb6", "accent2": "#7fd8ff", "text": "#16325e", "textSub": "#4f77a8", "textStrong": "#d4468a", "titleTint": "rgba(255,255,255,0.0)", "chip": "rgba(22,50,94,0.85)", "glow": "rgba(127,216,255,0.75)", "toast": "rgba(22,50,94,0.92)", "clear": "#0b2147", "codexTint": "rgba(8,20,50,0.45)", "overTitle": ["#ff9fc8", "#d4468a"], "winTitle": ["#9ff0ff", "#3fb3e8"], "splashTitle": "#bff4ff", "btn": {"orange": ["#ffe9a0", "#ffc94d", "#c48a0e"], "blue": ["#a9e8ff", "#3fb3e8", "#1f6fa8"], "green": ["#a6f5d8", "#3fcf9f", "#1f8a66"], "pink": ["#ffc2dc", "#ff7eb6", "#b8407a"], "purple": ["#d8c4ff", "#a07cf0", "#5f3fb0"], "white": ["#ffffff", "#e6f6ff", "#8fb8d8"]}}, "ageText": "本游戏适合8岁以上用户。游戏为冬季冰灯题材的卡通休闲益智玩法：派小工把冰砖砌成冰灯，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 冰灯砌砌乐：排队派工 · 自下而上砌冰灯 ===== */
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
/* 6 种冰砖：[高光, 主色, 暗边]，每种带一个小纹样，色弱玩家也能分辨 */
var ICE = [
  { n: '冰蓝', c: ['#e9fbff', '#7fd8ff', '#2f86cf'], m: 'flake' },
  { n: '樱粉', c: ['#fff0f7', '#ff8cc4', '#d4468a'], m: 'heart' },
  { n: '薄荷', c: ['#ecfff7', '#6fe6c0', '#1f9c7d'], m: 'leaf' },
  { n: '紫晶', c: ['#f5efff', '#b893ff', '#7148d0'], m: 'gem' },
  { n: '柠黄', c: ['#fffbe3', '#ffe066', '#cf9b0e'], m: 'star' },
  { n: '橘光', c: ['#fff2e6', '#ffab66', '#d0631f'], m: 'dot' }
];
/* 冰灯造型（字母 = 色区，. = 空）。自下而上砌：格子下面是空白或已砌好的砖，才能砌 */
var SHAPES = [
  { n: '小冰墩', r: ['.aaa.', 'abbba', 'abbba', 'aaaaa'] },
  { n: '小冰灯', r: ['..a..', '.bbb.', 'babab', 'babab', '.bbb.', 'aaaaa'] },
  { n: '冰灯笼', r: ['...a...', '..bbb..', '.bcccb.', 'bcccccb', 'bcdddcb', 'bcccccb', '.bcccb.', '..bbb..', '.aaaaa.'] },
  { n: '冰宝塔', r: ['...a...', '..bbb..', '.ccccc.', '..ddd..', '.bbbbb.', 'ccccccc', '.ddddd.', '.daead.', 'eeeeeee'] },
  { n: '雪团团', r: ['..aaa..', '.aaaaa.', '..bbb..', '.bcbcb.', '.bbbbb.', '.ddddd.', 'bbbbbbb', 'bbbebbb', '.bbbbb.'] },
  { n: '冰城门', r: ['a.a.a.a', 'bbbbbbb', 'bcbbbcb', 'bbbbbbb', 'bbdddbb', 'bdeeedb', 'bdeeedb', 'bdeeedb', 'ccccccc'] },
  { n: '冰松树', r: ['...a...', '..bbb..', '.bbcbb.', '..bbb..', '.bcbdb.', 'bbbbcbb', '..ddd..', '..ded..', '.eeeee.'] },
  { n: '冰花钻', r: ['...a...', '..aba..', '.abcba.', 'abcdcba', '.abcba.', '..aba..', '...a...', '..eee..', '.eeeee.'] },
  { n: '冰爱心', r: ['.aa.aa.', 'abbabba', 'abbbbba', 'abcbcba', '.abbba.', '..aba..', '...a...', '..ddd..', '.ddddd.'] },
  { n: '冰拱桥', r: ['aaaaaaa', 'bbbbbbb', 'bcdddcb', 'bc...cb', 'bc...cb', 'ee...ee', 'ee...ee'] },
  { n: '冰灯柱', r: ['.aaaaa.', '..bbb..', '..cdc..', '..cdc..', '..cdc..', '..bbb..', '.aaaaa.', 'eeeeeee'] },
  { n: '冰帆船', r: ['...a...', '...ab..', '..aab..', '.aaabb.', 'aaaabbb', '...c...', 'ddddddd', '.eeeee.'] }
];
var Logic = {
  params: function (lv) {
    return { shape: lv <= 2 ? lv - 1 : 2 + (lv - 3) % (SHAPES.length - 2), colors: lv <= 2 ? 2 : lv <= 6 ? 3 : lv <= 14 ? 4 : 5, stack: lv <= 2 ? 2 : lv <= 20 ? 3 : 0,
      lanes: lv === 1 ? 2 : lv <= 5 ? 3 : 4, slots: lv <= 20 ? 5 : 4, same: lv <= 4 ? 0.55 : 0.3, target: lv <= 1 ? 0.1 : lv <= 4 ? 0.35 : lv <= 10 ? 0.55 : lv <= 20 ? 0.7 : 0.8 };
  },
  /* 只算造型与配色（选关缩略图用，不跑生成器） */
  look: function (lv) {
    var P = Logic.params(lv), sh = SHAPES[P.shape], rnd = RNG(lv * 7919 + 13), perm = [0, 1, 2, 3, 4, 5];
    for (var i = 5; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    var R = sh.r.length, C = sh.r[0].length, col = [];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { var ch = sh.r[r][c]; col.push(ch === '.' ? -1 : perm[(ch.charCodeAt(0) - 97) % P.colors]); }
    return { R: R, C: C, col: col, name: sh.n, P: P };
  },
  base: function (lv) {
    var L = Logic.look(lv); L.lv = lv; L.total = 0; L.order = [];
    for (var i = 0; i < L.col.length; i++) if (L.col[i] >= 0) { L.total++; L.order.push(i); }
    var mid = (L.C - 1) / 2;
    L.order.sort(function (a, b) { var ra = Math.floor(a / L.C), rb = Math.floor(b / L.C); if (ra !== rb) return rb - ra; var da = Math.abs(a % L.C - mid), db = Math.abs(b % L.C - mid); if (da !== db) return da - db; return a - b; });
    L.slots = L.P.slots; return L;
  },
  fresh: function (L) { var f = []; for (var i = 0; i < L.col.length; i++) f.push(0); var sl = []; for (var k = 0; k < 6; k++) sl.push(null); return { f: f, h: L.lanes ? L.lanes.map(function () { return 0; }) : [], sl: sl, n: 0, nid: 0, peak: 0, taps: [] }; },
  clone: function (S) { return { f: S.f.slice(), h: S.h.slice(), sl: S.sl.map(function (s) { return s ? { id: s.id, st: s.st.slice(), lane: s.lane } : null; }), n: S.n, nid: S.nid, peak: S.peak, taps: S.taps.slice() }; },
  supported: function (L, S, i) { var r = Math.floor(i / L.C), c = i % L.C; if (r === L.R - 1) return true; var b = i + L.C; return L.col[b] < 0 || S.f[b] === 1; },
  /* 某色冰砖会砌到哪一格：最低的、靠中间的有支撑空格 */
  target: function (L, S, color) { for (var k = 0; k < L.order.length; k++) { var i = L.order[k]; if (!S.f[i] && L.col[i] === color && Logic.supported(L, S, i)) return i; } return -1; },
  occupied: function (S, n) { var o = 0; for (var i = 0; i < n; i++) if (S.sl[i]) o++; return o; },
  place: function (L, S, i) { S.f[i] = 1; S.n++; },
  resolve: function (L, S, ev, nSlots) {
    var prog = true;
    while (prog) {
      prog = false; var act = [];
      for (var i = 0; i < nSlots; i++) if (S.sl[i]) act.push(i);
      act.sort(function (a, b) { return S.sl[a].id - S.sl[b].id; });
      for (var k = 0; k < act.length; k++) {
        var si = act[k], s = S.sl[si];
        while (s.st.length) { var cell = Logic.target(L, S, s.st[0]); if (cell < 0) break; Logic.place(L, S, cell); if (ev) ev.push({ k: 'fly', id: s.id, si: si, cell: cell, col: s.st[0] }); s.st.shift(); prog = true; }
        if (!s.st.length) { if (ev) ev.push({ k: 'leave', id: s.id, si: si }); S.sl[si] = null; }
      }
    }
  },
  canTap: function (L, S, lane, nSlots) { return S.h[lane] < L.lanes[lane].length && Logic.occupied(S, nSlots) < nSlots; },
  tap: function (L, S, lane, nSlots, ev) {
    if (!Logic.canTap(L, S, lane, nSlots)) return false;
    var si = 0; while (S.sl[si]) si++;
    var w = L.lanes[lane][S.h[lane]++]; S.sl[si] = { id: S.nid++, st: w.slice(), lane: lane }; S.taps.push(lane);
    if (ev) ev.push({ k: 'go', id: S.sl[si].id, si: si, lane: lane });
    Logic.resolve(L, S, ev, nSlots); S.peak = Math.max(S.peak, Logic.occupied(S, nSlots)); return true;
  },
  rotate: function (L, S, nSlots) { var ev = []; for (var i = 0; i < nSlots; i++) { var s = S.sl[i]; if (s && s.st.length > 1) s.st.push(s.st.shift()); } Logic.resolve(L, S, ev, nSlots); return ev; },
  lanesLeft: function (L, S) { var n = 0; for (var i = 0; i < L.lanes.length; i++) n += L.lanes[i].length - S.h[i]; return n; },
  status: function (L, S, nSlots) {
    if (S.n >= L.total) return 'win';
    var o = Logic.occupied(S, nSlots); if (o >= nSlots) return 'stuck';
    if (Logic.lanesLeft(L, S) === 0) return 'stuck';
    return 'play';
  },
  playout: function (L, rnd, nSlots) {
    var S = Logic.fresh(L);
    for (var g = 0; g < 400; g++) {
      var st = Logic.status(L, S, nSlots); if (st !== 'play') return st === 'win';
      var opts = []; for (var i = 0; i < L.lanes.length; i++) if (S.h[i] < L.lanes[i].length) opts.push(i);
      Logic.tap(L, S, opts[Math.floor(rnd() * opts.length)], nSlots);
    }
    return false;
  },
  gen: function (lv, fast) {
    var L = Logic.base(lv), P = L.P, rnd = RNG(lv * 104729 + 7), best = null, tries = fast ? 4 : 10, plays = fast ? 12 : 30;
    var colors = []; L.col.forEach(function (c) { if (c >= 0 && colors.indexOf(c) < 0) colors.push(c); });
    for (var at = 0; at < tries * 3 && (!best || at < tries || best.score > 0.12); at++) {
      var S = Logic.fresh(L), seq = [], last = -1;
      while (S.n < L.total) {
        var av = colors.filter(function (c) { return Logic.target(L, S, c) >= 0; });
        var c = av.indexOf(last) >= 0 && rnd() < P.same ? last : av[Math.floor(rnd() * av.length)];
        Logic.place(L, S, Logic.target(L, S, c)); seq.push(c); last = c;
      }
      var workers = [], p = 0;
      while (p < seq.length) { var sz = P.stack || (rnd() < 0.5 ? 3 : 4); workers.push(seq.slice(p, p + sz)); p += sz; }
      var lanes = [], sol = []; for (var i = 0; i < P.lanes; i++) lanes.push([]);
      var lastLane = -1;
      for (var w = 0; w < workers.length; w++) {
        var ln; do { ln = Math.floor(rnd() * P.lanes); } while (ln === lastLane && rnd() < 0.5);
        var lens = lanes.map(function (a) { return a.length; }), mn = Math.min.apply(null, lens);
        if (lanes[ln].length - mn >= 2) ln = lens.indexOf(mn);
        lanes[ln].push(workers[w]); sol.push(ln); lastLane = ln;
      }
      if (lanes.some(function (a) { return !a.length; })) continue;
      L.lanes = lanes;
      var fails = 0, r2 = RNG(lv * 31 + at); for (var k = 0; k < plays; k++) if (!Logic.playout(L, r2, P.slots)) fails++;
      var fr = fails / plays, score = Math.abs(fr - P.target);
      if (!best || score < best.score) best = { lanes: lanes, sol: sol, fr: fr, score: score, workers: workers.length };
    }
    L.lanes = best.lanes; L.sol = best.sol; L.failRate = best.fr; L.workers = best.workers; return L;
  },
  key: function (S, nSlots) { var a = []; for (var i = 0; i < nSlots; i++) if (S.sl[i]) a.push([S.sl[i].id, S.sl[i].st.join('')]); a.sort(function (x, y) { return x[0] - y[0]; }); return S.f.join('') + '|' + S.h.join(',') + '|' + a.map(function (x) { return x[1]; }).join('/'); },
  /* 深度优先求解（提示 / 机器人用）：先试顶砖马上能砌的队伍 */
  solve: function (L, S0, nSlots, cap) {
    var seen = {}, nodes = 0, path = [];
    function rec(S) {
      var st = Logic.status(L, S, nSlots); if (st === 'win') return true; if (st !== 'play') return false;
      if (++nodes > cap) return false;
      var k = Logic.key(S, nSlots); if (seen[k]) return false; seen[k] = 1;
      var opts = [];
      for (var i = 0; i < L.lanes.length; i++) if (S.h[i] < L.lanes[i].length) {
        var S2 = Logic.clone(S); Logic.tap(L, S2, i, nSlots); var o = Logic.occupied(S2, nSlots);
        opts.push({ i: i, S: S2, sc: o * 10 - (S2.n - S.n) });
      }
      opts.sort(function (a, b) { return a.sc - b.sc; });
      for (var j = 0; j < opts.length; j++) { path.push(opts[j].i); if (rec(opts[j].S)) return true; path.pop(); if (nodes > cap) return false; }
      return false;
    }
    var ok = rec(Logic.clone(S0)); return { ok: ok, path: ok ? path : null, nodes: nodes };
  }
};
var HATS = ['#ff6b6b', '#5fd9c3', '#ffb84d', '#8fa8ff'];
var INK = '#16325e';
/* ---------- 绘制：冰砖 / 纹样 / 雪团小工 ---------- */
function emblem(m, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1.5, s * 0.16); ctx.lineCap = 'round';
  if (m === 'flake') { for (var i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.5, 0); ctx.stroke(); } }
  else if (m === 'heart') { ctx.beginPath(); ctx.moveTo(0, s * 0.45); ctx.bezierCurveTo(-s * 0.7, -s * 0.05, -s * 0.35, -s * 0.6, 0, -s * 0.2); ctx.bezierCurveTo(s * 0.35, -s * 0.6, s * 0.7, -s * 0.05, 0, s * 0.45); ctx.fill(); }
  else if (m === 'leaf') { ctx.rotate(-0.7); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * 0.26, 0, 0, 7); ctx.fill(); }
  else if (m === 'gem') { ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.4, 0); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s * 0.4, 0); ctx.closePath(); ctx.fill(); }
  else if (m === 'star') { starPath(0, 0, s * 0.55, -Math.PI / 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, 0, s * 0.28, 0, 7); ctx.fill(); }
  ctx.lineCap = 'butt'; ctx.restore();
}
function drawBrick(x, y, w, h, ci, a, lit) {
  var c = ICE[ci].c, r = Math.min(w, h) * 0.22; if (a != null) ctx.globalAlpha = a;
  ctx.fillStyle = c[2]; rrect(x, y + h * 0.08, w, h * 0.92, r); ctx.fill();
  var g = ctx.createLinearGradient(0, y, 0, y + h * 0.9); g.addColorStop(0, lit ? '#ffffff' : c[0]); g.addColorStop(0.45, c[1]); g.addColorStop(1, c[1]);
  ctx.fillStyle = g; rrect(x, y, w, h * 0.88, r); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; rrect(x + w * 0.1, y + h * 0.08, w * 0.8, h * 0.24, r * 0.6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x + w * 0.2, y + h * 0.2, Math.max(1.5, w * 0.06), 0, 7); ctx.fill();
  if (w > 26) emblem(ICE[ci].m, x + w / 2, y + h * 0.52, w * 0.32);
  if (lit) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,150,' + (0.35 * lit) + ')'; rrect(x, y, w, h * 0.88, r); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = 1;
}
function drawSnowball(x, y, r, hat, t, mood) {
  ctx.fillStyle = 'rgba(10,30,70,0.22)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.95, r * 0.95, r * 0.25, 0, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fill();
  var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#eef7ff'); g.addColorStop(1, '#bcdcf7');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  var blink = Math.sin(t * 1.7 + x) > 0.97;
  ctx.fillStyle = '#1b2a4a';
  for (var sx = -1; sx <= 1; sx += 2) { if (blink) ctx.fillRect(x + sx * r * 0.36 - r * 0.1, y - r * 0.02, r * 0.2, r * 0.05); else { ctx.beginPath(); ctx.ellipse(x + sx * r * 0.36, y, r * 0.09, r * 0.13, 0, 0, 7); ctx.fill(); } }
  ctx.fillStyle = 'rgba(255,140,180,0.6)'; for (sx = -1; sx <= 1; sx += 2) { ctx.beginPath(); ctx.ellipse(x + sx * r * 0.62, y + r * 0.26, r * 0.14, r * 0.08, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#1b2a4a'; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.beginPath();
  if (mood === 'cold') { ctx.moveTo(x - r * 0.16, y + r * 0.32); for (var k = 1; k <= 4; k++) ctx.lineTo(x - r * 0.16 + k * r * 0.08, y + r * (k % 2 ? 0.26 : 0.32)); }
  else ctx.arc(x, y + r * 0.18, r * 0.16, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(x, y - r * 0.55, r * 0.78, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#fff'; rrect(x - r * 0.86, y - r * 0.68, r * 1.72, r * 0.26, r * 0.12); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - r * 1.38, r * 0.2, 0, 7); ctx.fill(); ctx.stroke();
}
/* 小工 + 雪橇 + 一摞冰砖（下标 0 = 最上面，先砌） */
function drawWorker(x, y, s, stack, hat, t, o) {
  o = o || {}; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  var sx = 22, bw = 34, bh = 26;
  ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx - 26, 34); ctx.lineTo(sx + 22, 34); ctx.quadraticCurveTo(sx + 34, 34, sx + 32, 24); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = '#b8743a'; rrect(sx - 24, 22, 48, 9, 4); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(122,74,36,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(sx - 22, 26); ctx.stroke();
  for (var i = stack.length - 1; i >= 0; i--) {
    var lvl = stack.length - 1 - i, by = 22 - (lvl + 1) * (bh - 2);
    drawBrick(sx - bw / 2, by, bw, bh, stack[i], o.alpha);
    if (i === 0 && o.topGlow) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 3.5; rrect(sx - bw / 2 - 3, by - 3, bw + 6, bh + 4, 9); ctx.stroke(); }
  }
  var wob = o.cold ? Math.sin(t * 40) * 1.6 : 0;
  drawSnowball(-20 + wob, 10, 22, hat, t, o.cold ? 'cold' : 'ok');
  ctx.restore();
}
function stackTop(x, y, s, n) { return { x: x + 22 * s, y: y + (22 - n * 24 + 11) * s }; }

var Game = {
  init: function () {
    this.lvl = PF.store.get('lvl', 1); this.stars = PF.store.get('stars', {}); this.cache = {}; this.looks = {};
    this.snow = []; for (var i = 0; i < 60; i++) this.snow.push({ x: Math.random() * 760 - 20, y: Math.random() * 1600, v: 30 + Math.random() * 60, r: 2 + Math.random() * 4, p: Math.random() * 6 });
  },
  level: function (lv) { if (!this.cache[lv]) this.cache[lv] = Logic.gen(lv); return this.cache[lv]; },
  look: function (lv) { if (!this.looks[lv]) this.looks[lv] = Logic.look(lv); return this.looks[lv]; },
  layout: function () {
    var L = this.L, top = SAFE_TOP + 172;
    var toolY = SAFE_BOTTOM - 128, laneTop = toolY - 270, slotY = laneTop - 140, bpb = slotY - 60;
    var cs = Math.min(L.R <= 6 ? 96 : 84, (bpb - top) / L.R, 620 / L.C), left = Math.max(0, bpb - top - L.R * cs);
    var g = Math.min(70, left * 0.22);            /* 长屏：多出来的高度一部分拉开分区，其余放在图纸上方 */
    this.toolY = toolY; this.laneTop = laneTop - g * 0.3; this.slotY = slotY - g * 0.9; bpb = bpb - g * 1.6;
    this.CS = cs; this.bx = W / 2 - L.C * cs / 2; this.by = bpb - L.R * cs; this.bpb = bpb;
    var spare = this.by - top; if (spare > 0) { this.by -= spare * 0.45; this.bpb -= spare * 0.45; }
    var n = this.nSlots, pw = 104, gap = n >= 6 ? 8 : 14; this.slotX0 = W / 2 - (n * pw + (n - 1) * gap) / 2; this.slotW = pw; this.slotGap = gap;
    var nl = L.lanes.length; this.laneW = Math.min(168, 690 / nl);
  },
  slotPos: function (si) { return { x: this.slotX0 + si * (this.slotW + this.slotGap) + this.slotW / 2, y: this.slotY + 66 }; },
  laneX: function (i) { return W / 2 + (i - (this.L.lanes.length - 1) / 2) * this.laneW; },
  cellXY: function (i) { var L = this.L; return { x: this.bx + (i % L.C) * this.CS, y: this.by + Math.floor(i / L.C) * this.CS }; },
  start: function (opt) {
    this.level_ = (opt && opt.level) || this.lvl || 1; var L = this.L = this.level(this.level_);
    this.nSlots = L.slots; this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString() && this.nSlots < 6; if (this.sideBonus) this.nSlots++;
    this.S = Logic.fresh(L); this.hist = []; this.undoFree = 2; this.hintFree = 1; this.hint = null; this.revived = false; this.ending = false; this.lit = 0;
    this.layout(); this.resetVis();
    this.tut = this.level_ === 1 && !PF.store.get('tut', 0) ? 1 : 0; this.banner = { t: 0 }; this.pop = 0; tween(this, { pop: 1 }, 0.6, 'outBack', 0.1);
    E.score = 0; this.refreshBtns(); sfx('go', 0.4);
  },
  resetVis: function () {
    var self = this; this.clock = 0; this.q = []; this.qEnd = 0; this.flyers = []; this.vw = {}; this.cellVis = this.S.f.slice(); this.cellPop = this.S.f.map(function () { return 1; });
    this.laneShift = this.L.lanes.map(function () { return 0; });
    for (var si = 0; si < 6; si++) { var s = this.S.sl[si]; if (s) { var p = this.slotPos(si); this.vw[s.id] = { x: p.x, y: p.y, s: 1, stack: s.st.slice(), si: si, alpha: 1, hat: HATS[s.lane % 4] }; } }
  },
  buttons: function () {
    var self = this, y = this.toolY, sz = 96, gap = 120;
    this.bUndo = Button({ name: 'tool_undo', x: W / 2 - sz - gap / 2, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '退一步', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: W / 2 + gap / 2, y: y, w: sz, h: sz, round: true, color: 'orange', toolLabel: '提示', onTap: function () { self.useHint(); },
      icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy - s * 0.08, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); rrect(x - s * 0.13, yy + s * 0.2, s * 0.26, s * 0.16, 4); ctx.fill(); ctx.stroke(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  /* ---------- 时间线 ---------- */
  sched: function (d, fn) { var c = Math.max(this.clock, this.qEnd) + d; this.q.push({ at: c, fn: fn }); this.qEnd = c; },
  dispatch: function (lane) {
    var self = this, L = this.L, S = this.S;
    if (this.ending || Logic.status(L, S, this.nSlots) !== 'play') return;
    if (S.h[lane] >= L.lanes[lane].length) { toast('这一队已经派完了'); sfx('stuck', 0.4); return; }
    this.hist.push(Logic.clone(S)); var ev = [], stk = L.lanes[lane][S.h[lane]].slice(), fx = this.laneX(lane), fy = this.laneTop + 74;
    Logic.tap(L, S, lane, this.nSlots, ev); this.hint = null;
    if (this.tut) { this.tut = 0; PF.store.set('tut', 1); }
    this.laneShift[lane] = 1; tween(this.laneShift, (function () { var o = {}; o[lane] = 0; return o; })(), 0.3, 'outCubic');
    sfx('go', 0.8); this.playEvents(ev, stk, fx, fy, HATS[lane % 4]);
  },
  playEvents: function (ev, stk, fx, fy, hat) {
    var self = this;
    ev.forEach(function (e) {
      if (e.k === 'go') {
        var p = self.slotPos(e.si), v = self.vw[e.id] = { x: fx, y: fy, s: 1.2, stack: stk, si: e.si, alpha: 1, hat: hat };
        tween(v, { x: p.x, y: p.y, s: 1 }, 0.28, 'outCubic'); self.qEnd = Math.max(self.qEnd, self.clock + 0.28);
      } else if (e.k === 'fly') {
        self.sched(0.12, function () { var v = self.vw[e.id]; if (!v) return; var st = stackTop(v.x, v.y, v.s, v.stack.length); v.stack = v.stack.slice(1); var c = self.cellXY(e.cell);
          self.flyers.push({ x0: st.x, y0: st.y, x1: c.x + self.CS / 2, y1: c.y + self.CS / 2, t: 0, d: 0.22, col: e.col, cell: e.cell }); sfx('lift', 0.35); });
      } else if (e.k === 'leave') {
        self.sched(0.14, function () { var v = self.vw[e.id]; if (!v) return; v.leaving = true; sfx('leave', 0.5); tween(v, { y: v.y - 40, alpha: 0, s: 0.7 }, 0.35, 'inQuad', 0, function () { delete self.vw[e.id]; }); });
      }
    });
    this.sched(0.26, function () { self.checkEnd(); });
  },
  checkEnd: function () {
    if (this.clock < this.qEnd - 1e-6 || this.ending) return;
    var self = this, st = Logic.status(this.L, this.S, this.nSlots);
    if (st === 'win') { this.ending = true; this.winSeq(); }
    else if (st === 'stuck') { this.ending = true; sfx('stuck'); shake(10); buzz(); for (var k in this.vw) this.vw[k].cold = true; setTimeout(function () { self.fail(); }, 900); }
    else if (Logic.occupied(this.S, this.nSlots) === this.nSlots - 1) { sfx('warn', 0.6); toast('只剩 1 个空工位了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S; sfx('light');
    tween(this, { lit: 1 }, 1.3, 'inOutSine');
    for (var k = 0; k < 8; k++) setTimeout(function () { burst(self.bx + Math.random() * L.C * self.CS, self.by + Math.random() * L.R * self.CS, 10, ['#fff', '#ffe9a8', '#bff4ff'], 260, 6, -40, true); }, 200 + k * 140);
    var stars = S.peak <= 1 ? 3 : S.peak <= 2 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + L.total * 5 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = this.level_ + 1; PF.store.set('lvl', this.lvl); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    setTimeout(function () { levelWin({ title: L.name + '点亮啦！', stars: stars, lines: ['砌好 ' + L.total + ' 块冰砖', '工位最多同时等待 ' + S.peak + ' 位小工'], next: true, nextLabel: '下一关', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); }, 1900);
  },
  fail: function () { E.score = 10 * this.level_ + this.S.n; gameOver({ title: '工位挤满了', scoreLabel: '本关得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) }); },
  overExtra: function (x, y) { T('已砌 ' + this.S.n + ' / ' + this.L.total + ' 块 · 小工们找不到有支撑的位置', x, y, 24, INK, 'center', false); },
  /* 复活：还有人排队 → 多开 1 个工位；队伍已派完 → 所有卡住的小工把顶砖挪到最下面重新试 */
  canRevive: function () { var S = this.S; if (this.nSlots < 6 && Logic.lanesLeft(this.L, S) > 0) return true; for (var i = 0; i < 6; i++) if (S.sl[i] && S.sl[i].st.length > 1) return true; return false; },
  revive: function () {
    var self = this; this.revived = true; this.ending = false; this.q = []; this.qEnd = this.clock;
    if (this.nSlots < 6 && Logic.lanesLeft(this.L, this.S) > 0) {
      this.nSlots++; var old = this.vw; this.layout();
      for (var k in old) { old[k].cold = false; var p = this.slotPos(old[k].si); tween(old[k], { x: p.x, y: p.y }, 0.3, 'outCubic'); }
      floatText(W / 2, this.slotY - 10, '多开 1 个工位！', '#ff7eb6', 44); sfx('light', 0.6); return;
    }
    this.hist.push(Logic.clone(this.S)); var ev = Logic.rotate(this.L, this.S, this.nSlots);
    for (var id in this.vw) { var v = this.vw[id]; v.cold = false; var s2 = this.S.sl[v.si]; if (v.stack.length > 1) v.stack = v.stack.slice(1).concat([v.stack[0]]); }
    floatText(W / 2, this.slotY - 10, '顶砖挪到最下面！', '#ff7eb6', 40); sfx('light', 0.6); this.playEvents(ev, [], 0, 0, HATS[0]); this.sched(0.26, function () { self.checkEnd(); });
  },
  restartOpt: function () { return { level: this.level_ }; },
  undo: function () {
    var self = this; if (this.ending) return; var h = this.hist[this.hist.length - 1]; if (!h) { toast('还没有可以退回的步数'); return; }
    var go = function () { self.hist.pop(); self.S = h; self.hint = null; self.resetVis(); sfx('leave', 0.6); self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能退一步'); }); else toast('退一步次数用完了');
    this.refreshBtns();
  },
  useHint: function () {
    var self = this; if (this.ending) return;
    var go = function () { var r = Logic.solve(self.L, self.S, self.nSlots, 30000); if (!r.ok || !r.path.length) { toast('这样已经砌不完了，退一步试试'); return; } self.hint = r.path[0]; toast('试试派第 ' + (r.path[0] + 1) + ' 队的小工'); sfx('click'); };
    if (this.hintFree > 0) { this.hintFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能获得提示'); }); else toast('提示次数用完了');
    this.refreshBtns();
  },
  sidebarReward: function () { toast('今天每关开局多 1 个工位'); },
  laneAt: function (p) { if (p.y < this.laneTop - 16 || p.y > this.laneTop + 262) return -1; for (var i = 0; i < this.L.lanes.length; i++) if (Math.abs(p.x - this.laneX(i)) <= this.laneW / 2) return i; return -1; },
  touchStart: function (p) { if (E.scene !== 'play') return; var i = this.laneAt(p); if (i >= 0) this.dispatch(i); },
  update: function (dt) {
    this.clock += dt; if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.7) this.banner = null; }
    this.q.sort(function (a, b) { return a.at - b.at; });
    while (this.q.length && this.q[0].at <= this.clock) this.q.shift().fn();
    for (var i = this.flyers.length - 1; i >= 0; i--) {
      var f = this.flyers[i]; f.t += dt;
      if (f.t >= f.d) { this.flyers.splice(i, 1); this.cellVis[f.cell] = 1; this.cellPop[f.cell] = 0; tween(this.cellPop, (function () { var o = {}; o[f.cell] = 1; return o; })(), 0.32, 'outBack');
        var c = ICE[f.col].c; burst(f.x1, f.y1, 7, [c[0], c[1], '#fff'], 150, 5, 120); sfx('place', 0.7); }
    }
    this.updSnow(dt);
  },
  updSnow: function (dt) { for (var i = 0; i < this.snow.length; i++) { var s = this.snow[i]; s.y += s.v * dt; s.p += dt; if (s.y > H + 10) { s.y = -10; s.x = Math.random() * 760 - 20; } } },
  titleUpdate: function (dt) { if (this.snow) this.updSnow(dt); },
  drawSnow: function (a) { ctx.fillStyle = '#fff'; for (var i = 0; i < this.snow.length; i++) { var s = this.snow[i]; ctx.globalAlpha = a * (0.4 + 0.4 * Math.sin(s.p * 2)); ctx.beginPath(); ctx.arc(s.x + Math.sin(s.p) * 12, s.y, s.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
  drawAurora: function (t, y0, a) {
    var cols = [['95,232,200', 0], ['178,141,255', 2.1], ['255,126,182', 4.2]];
    for (var k = 0; k < 3; k++) { ctx.beginPath(); for (var x = VX0; x <= VX1 + 20; x += 20) { var y = y0 + k * 60 + Math.sin(x / 140 + t * 0.4 + cols[k][1]) * 40 + Math.sin(x / 57 + t * 0.7) * 12; if (x === VX0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for (x = VX1 + 20; x >= VX0; x -= 20) { var y2 = y0 + k * 60 + Math.sin(x / 140 + t * 0.4 + cols[k][1]) * 40 + Math.sin(x / 57 + t * 0.7) * 12 - 70; ctx.lineTo(x, y2); }
      ctx.closePath(); var g = ctx.createLinearGradient(0, y0 - 90, 0, y0 + 160); g.addColorStop(0, 'rgba(' + cols[k][0] + ',0)'); g.addColorStop(0.5, 'rgba(' + cols[k][0] + ',' + a + ')'); g.addColorStop(1, 'rgba(' + cols[k][0] + ',0)'); ctx.fillStyle = g; ctx.fill(); }
  },
  titleDecor: function (t) { this.drawAurora(t, H * 0.1, 0.22); this.drawSnow(0.9); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, cs = this.CS, self = this;
    drawCover(IMG.bg_game); this.drawAurora(t, SAFE_TOP + 120, 0.16);
    /* 顶部信息 */
    T('第 ' + this.level_ + ' 关 · ' + L.name, W / 2, SAFE_TOP + 42, 42, '#fff', 'center', INK);
    var bw = 380, by0 = SAFE_TOP + 84; ctx.fillStyle = 'rgba(22,50,94,0.82)'; rrect(W / 2 - bw / 2, by0, bw, 56, 28); ctx.fill();
    var shown = this.cellVis.reduce(function (a, b) { return a + b; }, 0), k = shown / L.total;
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; rrect(W / 2 - bw / 2 + 12, by0 + 36, bw - 24, 10, 5); ctx.fill();
    var g = ctx.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0); g.addColorStop(0, '#7fd8ff'); g.addColorStop(1, '#ff8cc4'); ctx.fillStyle = g; rrect(W / 2 - bw / 2 + 12, by0 + 36, (bw - 24) * k, 10, 5); ctx.fill();
    T('已砌 ' + shown + ' / ' + L.total + ' 块', W / 2, by0 + 19, 24, '#fff', 'center', false);
    /* 冰灯图纸 */
    var pw = L.C * cs + 40, ph = L.R * cs + 40; ctx.fillStyle = 'rgba(10,28,64,0.42)'; rrect(this.bx - 20, this.by - 20, pw, ph, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(214,246,255,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); rrect(this.bx - 20, this.by - 20, pw, ph, 26); ctx.stroke(); ctx.setLineDash([]);
    /* 冰台 */
    var pg = ctx.createLinearGradient(0, this.bpb, 0, this.bpb + 30); pg.addColorStop(0, '#e9f8ff'); pg.addColorStop(1, '#8fc6ea');
    ctx.fillStyle = pg; rrect(this.bx - 30, this.bpb + 4, L.C * cs + 60, 26, 12); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    if (this.lit > 0) { var cx = this.bx + L.C * cs / 2, cy = this.by + L.R * cs / 2, rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, L.R * cs * 0.8); rg.addColorStop(0, 'rgba(255,230,160,' + 0.55 * this.lit + ')'); rg.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = rg; ctx.fillRect(this.bx - 200, this.by - 200, L.C * cs + 400, L.R * cs + 400); }
    var need = {}; for (var si = 0; si < this.nSlots; si++) if (S.sl[si] && S.sl[si].st.length) need[S.sl[si].st[0]] = 1;
    for (var i = 0; i < L.col.length; i++) {
      var ci = L.col[i]; if (ci < 0) continue; var p = this.cellXY(i), m = cs * 0.05;
      var ent = clamp(this.pop * 1.6 - Math.floor(i / L.C) * 0.06, 0, 1);
      if (this.cellVis[i]) {
        var sc = 0.6 + 0.4 * this.cellPop[i], row = Math.floor(i / L.C), litK = this.lit > 0 ? clamp(this.lit * (L.R + 3) - (L.R - 1 - row), 0, 1) : 0;
        ctx.save(); ctx.translate(p.x + cs / 2, p.y + cs / 2); ctx.scale(sc, sc); drawBrick(-cs / 2 + m, -cs / 2 + m, cs - 2 * m, cs - 2 * m, ci, 1, litK); ctx.restore();
      } else {
        var sup = Logic.supported(L, S, i), c = ICE[ci].c;
        ctx.globalAlpha = ent * (sup ? 0.3 + (need[ci] ? 0.14 * (1 + Math.sin(t * 6)) : 0) : 0.12); ctx.fillStyle = c[0]; rrect(p.x + m, p.y + m, cs - 2 * m, cs - 2 * m, cs * 0.2); ctx.fill();
        ctx.globalAlpha = ent * (sup ? 1 : 0.55); ctx.strokeStyle = c[1]; ctx.lineWidth = sup ? 3.5 : 2.5; ctx.setLineDash(sup ? [] : [6, 5]); rrect(p.x + m + 2, p.y + m + 2, cs - 2 * m - 4, cs - 2 * m - 4, cs * 0.18); ctx.stroke(); ctx.setLineDash([]);
        if (cs > 40) { ctx.globalAlpha = ent * (sup ? 0.95 : 0.45); ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(p.x + cs / 2, p.y + cs / 2, cs * 0.2, 0, 7); ctx.fill(); emblem(ICE[ci].m, p.x + cs / 2, p.y + cs / 2, cs * 0.26); }
        ctx.globalAlpha = 1;
      }
    }
    /* 飞行中的冰砖 */
    for (i = 0; i < this.flyers.length; i++) { var f = this.flyers[i], e = EASE.inOutSine(clamp(f.t / f.d, 0, 1)), fx = lerp(f.x0, f.x1, e), fy = lerp(f.y0, f.y1, e) - Math.sin(e * Math.PI) * 90, sz = lerp(30, cs * 0.9, e);
      drawBrick(fx - sz / 2, fy - sz / 2, sz, sz, f.col, 1); }
    /* 工位 */
    var occN = Logic.occupied(S, this.nSlots), full = occN >= this.nSlots - 1; T('工位 ' + occN + ' / ' + this.nSlots + (full ? ' · 快挤满了！' : ' · 挤满就失败'), W / 2, this.slotY + 2, 22, full ? '#ffb3cf' : '#d6f6ff', 'center', INK);
    for (si = 0; si < this.nSlots; si++) {
      var sp = this.slotPos(si), occ = !!S.sl[si];
      ctx.fillStyle = 'rgba(10,28,64,0.5)'; ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 34, 50, 16, 0, 0, 7); ctx.fill();
      var eg = ctx.createLinearGradient(0, sp.y + 20, 0, sp.y + 50); eg.addColorStop(0, '#f4fbff'); eg.addColorStop(1, '#a9d6f2'); ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 30, 48, 14, 0, 0, 7); ctx.fill();
      var vis = false; for (var vid in this.vw) if (this.vw[vid].si === si) vis = true;
      if (!occ && !vis) { ctx.strokeStyle = 'rgba(214,246,255,0.6)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); rrect(sp.x - 46, sp.y - 54, 92, 96, 18); ctx.stroke(); ctx.setLineDash([]); T('空', sp.x, sp.y - 6, 26, 'rgba(214,246,255,0.7)', 'center', false); }
    }
    for (var id in this.vw) {
      var v = this.vw[id], s2 = S.sl[v.si], stuck = !v.leaving && s2 && s2.id == id && s2.st.length && Logic.target(L, S, s2.st[0]) < 0 && this.clock >= this.qEnd;
      drawWorker(v.x, v.y, v.s, v.stack, v.hat, t, { alpha: v.alpha, cold: v.cold || stuck, topGlow: false });
      if (stuck && v.stack.length) { var bx2 = v.x + 24, by2 = v.y - 70 - v.stack.length * 4; ctx.fillStyle = 'rgba(255,255,255,0.95)'; rrect(bx2 - 30, by2 - 22, 60, 40, 14); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx2 - 8, by2 + 18); ctx.lineTo(bx2 - 14, by2 + 28); ctx.lineTo(bx2 + 2, by2 + 18); ctx.fillStyle = '#fff'; ctx.fill(); drawBrick(bx2 - 22, by2 - 13, 22, 20, v.stack[0], 1); T('?', bx2 + 12, by2 - 2, 24, INK, 'center', false); }
    }
    /* 排队区 */
    for (var ln = 0; ln < L.lanes.length; ln++) {
      var lx = this.laneX(ln), lt = this.laneTop, hw = this.laneW / 2 - 6, q = L.lanes[ln], hd = S.h[ln], hint = this.hint === ln;
      var tg = ctx.createLinearGradient(0, lt, 0, lt + 236); tg.addColorStop(0, 'rgba(214,246,255,0.42)'); tg.addColorStop(1, 'rgba(214,246,255,0.08)'); ctx.fillStyle = tg; rrect(lx - hw, lt, hw * 2, 236, 22); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; rrect(lx - hw, lt, hw * 2, 236, 22); ctx.stroke();
      ctx.fillStyle = HATS[ln % 4]; rrect(lx - 22, lt - 12, 44, 24, 12); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); T('' + (ln + 1), lx, lt, 18, '#fff', 'center', INK);
      if (hint) { ctx.strokeStyle = 'rgba(255,224,102,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 6; rrect(lx - hw, lt, hw * 2, 236, 22); ctx.stroke(); T('▼', lx, lt - 30 + Math.sin(t * 6) * 5, 30, '#ffe066', 'center', INK); }
      var sh = this.laneShift[ln];
      for (var j = 2; j >= 0; j--) {
        var w = q[hd + j]; if (!w) continue; var pos = j + sh, yy = lt + 74 + (pos < 1 ? pos * 82 : 82 + (pos - 1) * 58), sc2 = pos < 1 ? lerp(1.2, 0.82, pos) : lerp(0.82, 0.62, pos - 1);
        drawWorker(lx + 4, yy, sc2, w, HATS[ln % 4], t, { alpha: j === 0 ? 1 : 0.8 - j * 0.12, topGlow: j === 0 && !this.ending });
      }
      var left = q.length - hd; T(left > 0 ? '还有 ' + left + ' 位' : '派完了', lx, lt + 252, 20, left > 0 ? '#fff' : 'rgba(255,255,255,0.5)', 'center', INK);
    }
    /* 工具标签 */
    var bs = [this.bUndo, this.bHint]; for (i = 0; i < 2; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 14, 22, '#fff', 'center', INK);
    if (this.tut) { var tx = this.laneX(0), ty = this.laneTop + 70 + Math.sin(t * 5) * 10; var rr = (t * 1.5) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (1 - rr) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(tx, this.laneTop + 70, 20 + rr * 50, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(tx + 30, ty + 30, 22, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(tx + 30, ty + 30, 9, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(22,50,94,0.9)'; rrect(60, this.by - 14 - 76, W - 120, 76, 24); ctx.fill(); T('点队首的小工：他会把雪橇上的冰砖', W / 2, this.by - 14 - 54, 24, '#fff', 'center', false); T('从上往下，砌到下方有支撑的同色格子里', W / 2, this.by - 14 - 24, 24, '#ffe066', 'center', false); }
    if (this.banner) { var b = this.banner, ba = clamp(Math.min(b.t / 0.25, (1.7 - b.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(b.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, this.by + L.R * cs / 2); ctx.scale(bk, bk);
      ctx.fillStyle = 'rgba(22,50,94,0.92)'; rrect(-230, -74, 460, 148, 30); ctx.fill(); ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 5; ctx.stroke(); T('第 ' + this.level_ + ' 关 · ' + L.name, 0, -20, 44, '#fff', 'center', false); T(this.nSlots + ' 个工位 · ' + L.lanes.length + ' 队小工' + (this.sideBonus ? '（含侧边栏奖励）' : ''), 0, 34, 24, '#bff4ff', 'center', false, 'normal'); ctx.restore(); ctx.globalAlpha = 1; }
    this.drawSnow(0.5);
  },
  idle: function (dt) { if (this.snow) this.updSnow(dt); },
  playLabel: function () { return '开砌 · 第 ' + this.lvl + ' 关'; },
  bestText: function () { return this.lvl > 1 ? '已点亮 ' + (this.lvl - 1) + ' 座冰灯' : ''; },
  restartLabel: '重来本关',
  codexLabel: '选关',
  codexCells: function () { var out = [], n = 30, cw = 118, gx = 14, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(124, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    this.drawAurora(t, SAFE_TOP + 60, 0.2);
    T('冰灯图鉴 · 选关', W / 2, SAFE_TOP + 46, 50, '#fff', 'center', INK); T('已点亮 ' + (this.lvl - 1) + ' 座冰灯', W / 2, SAFE_TOP + 102, 26, '#ffe066', 'center', INK);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, done = lv < this.lvl, st = this.stars[lv] || 0, s = EASE.outBack(clamp(k * 1.8 - i * 0.02, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? 'rgba(255,224,102,0.95)' : 'rgba(127,216,255,0.9)') : 'rgba(22,50,94,0.6)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
      if (done) { var lk = this.look(lv), mcs = Math.min((c.w - 30) / lk.C, (c.h - 44) / lk.R); for (var q = 0; q < lk.col.length; q++) if (lk.col[q] >= 0) { ctx.fillStyle = ICE[lk.col[q]].c[1]; ctx.fillRect(-lk.C * mcs / 2 + (q % lk.C) * mcs, -c.h / 2 + 8 + Math.floor(q / lk.C) * mcs, mcs - 1, mcs - 1); }
        T('' + lv, -c.w / 2 + 18, -c.h / 2 + 18, 22, '#fff', 'center', INK); }
      else T(open ? '' + lv : '锁', 0, -10, open ? 40 : 28, open ? INK : 'rgba(255,255,255,0.6)', 'center', false);
      if (open) for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ff7eb6' : 'rgba(22,50,94,0.25)'; starPath((j - 1) * 24, c.h / 2 - 16, 10, -Math.PI / 2); ctx.fill(); }
      ctx.restore();
    }
    this.drawSnow(0.6);
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先点亮前面的冰灯'); } }); }); },
  info: function () { if (!this.S) return null; var S = this.S; return { level: this.level_, n: S.n, total: this.L.total, taps: S.taps.length, occupied: Logic.occupied(S, this.nSlots), slots: this.nSlots, lanes: this.L.lanes.length, left: Logic.lanesLeft(this.L, S), status: Logic.status(this.L, S, this.nSlots), peak: S.peak, ended: this.ending }; },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play') return null; var L = this.L, S = this.S; if (Logic.status(L, S, this.nSlots) !== 'play') return null;
    var lane = -1;
    if (mode === 'bad') { var opts = [], worst = -1, wl = -1; for (var i = 0; i < L.lanes.length; i++) if (S.h[i] < L.lanes[i].length) { var S2 = Logic.clone(S); Logic.tap(L, S2, i, this.nSlots); var o = Logic.occupied(S2, this.nSlots); if (o > worst) { worst = o; wl = i; } } lane = wl; }
    else {
      var canon = S.taps.length < L.sol.length; for (var k = 0; k < S.taps.length && canon; k++) if (S.taps[k] !== L.sol[k]) canon = false;
      if (canon && this.nSlots >= L.slots) lane = L.sol[S.taps.length]; else { var r = Logic.solve(L, S, this.nSlots, 30000); if (!r.ok) return null; lane = r.path[0]; }
    }
    if (lane < 0) return null; return { a: 'tap', x: this.laneX(lane), y: this.laneTop + 80 };
  },
  /* 验证器：1~30 关逐关生成，标准解在工位数限制内通关、DFS 求解器也能独立解出；第 1 关为 2 队教学关 */
  verify: function () {
    var t0 = Date.now(), ok = 0, dfs = 0, fr = [], tot = 30;
    for (var lv = 1; lv <= tot; lv++) { var L = Logic.gen(lv), S = Logic.fresh(L); for (var i = 0; i < L.sol.length; i++) Logic.tap(L, S, L.sol[i], L.slots); if (Logic.status(L, S, L.slots) === 'win' && S.peak === 0) ok++; if (Logic.solve(L, Logic.fresh(L), L.slots, 40000).ok) dfs++; fr.push(Math.round(L.failRate * 100)); }
    var L1 = Logic.gen(1), early = (fr[0] + fr[1] + fr[2]) / 3, late = (fr[25] + fr[26] + fr[27] + fr[28] + fr[29]) / 5;
    return { ok: ok === tot && dfs === tot && L1.lanes.length === 2 && late > early, levels: tot, canonical_win: ok, dfs_solved: dfs, random_fail_pct_by_level: fr, early_avg: Math.round(early), late_avg: Math.round(late), ms: Date.now() - t0 };
  }
};

boot();
