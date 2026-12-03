/* 早茶连连叠 V1.0 - web */
var GAME_CFG = {"slug": "zaocha-tiles", "title": "早茶连连叠", "ruanzhu_name": "早茶连连叠游戏软件", "short_name": "早茶连连叠", "version": "1.0", "versionCode": 1, "package": "com.zaocha.lianliandie.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "zaocha-tiles", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "d01.png", "d02.png", "d03.png", "d04.png", "d05.png", "d06.png", "d07.png", "d08.png", "d09.png", "d10.png", "d11.png", "d12.png", "d13.png", "d14.png", "d15.png", "logo.png", "steamer.png", "tea.png", "teapot.png"], "audio": ["best", "bgm", "click", "combo", "match", "over", "pick", "steam", "teapot", "undo", "warn", "win"], "about": "一桌热腾腾的早茶点心层层叠起：点选没被压住的点心放进托盘，凑齐三件就吃掉。蒸笼要多消几次才会蒸熟揭开，连续消除还能给茶壶蓄力，帮你自动找齐点心。", "ads": {}, "intro16": "层叠点心凑三件，蒸笼茶壶添妙趣", "intro60": "点选层叠的早茶点心放进 7 格托盘，三件相同即可消除；蒸笼盖需多次消除才揭开，连消蓄满茶壶可自动找齐一组，每桌都保证有解。", "genre": "休闲益智", "theme": {"ink": "#5a3a26", "panel": ["#fff7e6", "#f4e6cc"], "splash": ["#a8dcc6", "#4f9a7e"], "shade": "60,40,20", "accent": "#e0785a", "accent2": "#8fd3b6", "text": "#5a3a26", "textSub": "#8a6a4a", "textStrong": "#7a4e35", "titleTint": "rgba(255,247,230,0.05)", "chip": "rgba(122,78,53,0.85)", "glow": "rgba(143,211,182,0.7)", "toast": "rgba(90,58,38,0.9)", "clear": "#e8f4ea", "codexTint": "rgba(232,244,234,0.6)", "overTitle": ["#f08a6a", "#c0583a"], "winTitle": ["#8fd3b6", "#3f8f72"], "splashTitle": "#fff7e6", "btn": {"orange": ["#ffd6c2", "#f0987a", "#b85a3a"], "green": ["#b8ecd6", "#6cc4a0", "#3f8f72"], "blue": ["#bfe6f0", "#6cb8d0", "#3a7f98"], "pink": ["#ffd0dc", "#f0889f", "#b8506a"], "white": ["#fffdf6", "#fff7e6", "#c9a47a"], "purple": ["#d8c8f0", "#a88ad8", "#6a50a0"]}}, "ageText": "本游戏适合8岁以上用户。游戏为水彩风格的早茶点心层叠消除玩法，无暴力血腥内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 早茶连连叠：层叠点心三消 + 7 格托盘；蒸笼盖需 N 次消除才揭开；连消蓄满茶壶，茶壶自动找齐点心 ===== */
var DIMS = [
  { id: 'd01', name: '虾饺', desc: '早茶里最有名的点心之一。澄面皮晶莹透亮，能隐约看到里面粉红的虾仁，讲究的师傅会捏出十几道褶子。' },
  { id: 'd02', name: '烧卖', desc: '开口的面皮包着猪肉和虾仁，顶上点缀一点蟹籽或胡萝卜粒，蒸好后油润饱满。' },
  { id: 'd03', name: '叉烧包', desc: '面皮发得松软，蒸好后顶部自然裂开，露出甜咸适口的叉烧馅，看起来像在咧嘴笑。' },
  { id: 'd04', name: '蛋挞', desc: '酥皮层层分明，蛋浆嫩滑，刚出炉时最香，是茶楼里很受小朋友欢迎的甜点。' },
  { id: 'd05', name: '肠粉', desc: '米浆在布上蒸成薄薄的粉皮，卷入虾仁、牛肉或叉烧，淋上豉油，口感爽滑。' },
  { id: 'd06', name: '马拉糕', desc: '一种蓬松的蒸蛋糕，用红糖调味，切开能看到细密的气孔，口感松软有弹性。' },
  { id: 'd07', name: '流沙包', desc: '咸蛋黄做成的馅料受热后会像流沙一样流出来，吃的时候要小心烫口。' },
  { id: 'd08', name: '萝卜糕', desc: '用白萝卜丝和米浆蒸成，切片后煎到两面金黄，外脆里嫩，很多人家过年都会做。' },
  { id: 'd09', name: '春卷', desc: '薄薄的面皮包着蔬菜和肉丝，炸到金黄酥脆，名字里带着迎接春天的意思。' },
  { id: 'd10', name: '糯米鸡', desc: '用荷叶包着糯米、鸡肉、冬菇等馅料蒸熟，打开时满是荷叶的清香。' },
  { id: 'd11', name: '煎堆', desc: '外面裹满芝麻的炸糯米球，中间是空心的，寓意团团圆圆、生活美满。' },
  { id: 'd12', name: '豉汁排骨', desc: '排骨斩成小块，用豆豉和蒜蓉调味后蒸制，肉质鲜嫩，是茶楼常见的蒸品。' },
  { id: 'd13', name: '紫薯糕', desc: '用紫薯泥和糯米粉做成，颜色漂亮，口感软糯香甜。' },
  { id: 'd14', name: '绿茶糕', desc: '加入茶粉的软糕，切成小方块，带着淡淡的茶香，清爽不腻。' },
  { id: 'd15', name: '金鱼酥', desc: '做成小金鱼形状的酥点，寓意“年年有余”，常在节日茶点中出现。' }
];
var SLOTS = 7;
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var Logic = {
  params: function (lv) { return { types: Math.min(15, 4 + lv), layers: Math.min(6, 1 + Math.ceil(lv / 2)), triples: Math.min(32, 4 + lv * 3), chunk: lv <= 3 ? 6 : 9, lids: Math.min(6, 1 + Math.floor(lv / 2)), lidMax: lv <= 2 ? 2 : lv <= 6 ? 3 : 4 }; },
  covers: function (a, b) { return a.l > b.l && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2; },
  free: function (tiles, t) { if (!t.on) return false; for (var i = 0; i < tiles.length; i++) { var o = tiles[i]; if (o.on && o !== t && Logic.covers(o, t)) return false; } return true; },
  gen: function (lv, rnd) {
    var P = Logic.params(lv), N = P.triples * 3;
    for (var attempt = 0; attempt < 40; attempt++) {
      var tiles = [], per = [], rest = N, wsum = 0, l;
      for (l = 0; l < P.layers; l++) { per.push(P.layers - l + 1); wsum += P.layers - l + 1; }
      for (l = 0; l < P.layers; l++) per[l] = l === P.layers - 1 ? rest : Math.min(rest, Math.round(N * per[l] / wsum)), rest -= per[l];
      for (l = 0; l < P.layers; l++) {
        var off = l % 2 ? [1, 1] : [0, 0], cand = [];
        for (var gy = off[1]; gy <= 14 - (off[1] ? 1 : 0); gy += 2) for (var gx = off[0]; gx <= 12 - (off[0] ? 1 : 0); gx += 2) cand.push({ x: gx, y: gy, d: Math.abs(gx - 6) * 0.9 + Math.abs(gy - 7) * 0.7 + rnd() * 5 });
        cand.sort(function (a, b) { return a.d - b.d; });
        for (var i = 0; i < per[l] && i < cand.length; i++) tiles.push({ x: cand[i].x, y: cand[i].y, l: l, on: true, lid: 0 });
      }
      if (tiles.length !== N) continue;
      /* 随机可行拿取顺序 */
      var order = [], left = tiles.length;
      while (left) { var fr = tiles.filter(function (t) { return Logic.free(tiles, t); }); var p = fr[Math.floor(rnd() * fr.length)]; p.on = false; order.push(p); left--; }
      /* 按顺序每 chunk 张分配 2~3 种点心（每种 3 张，块内打乱） */
      var pool = []; for (var k = 0; k < P.types; k++) pool.push(k);
      for (var c = 0; c < order.length; c += P.chunk) {
        var seg = order.slice(c, c + P.chunk), nt = seg.length / 3, ty = [], used = {};
        while (ty.length < nt) { var tt = pool[Math.floor(rnd() * pool.length)]; if (!used[tt]) { used[tt] = 1; ty.push(tt); } }
        var lst = []; ty.forEach(function (x) { lst.push(x, x, x); });
        for (var j = lst.length - 1; j > 0; j--) { var r = Math.floor(rnd() * (j + 1)), tmp = lst[j]; lst[j] = lst[r]; lst[r] = tmp; }
        seg.forEach(function (t, i) { t.t = lst[i]; });
      }
      /* 计划顺序下，每张牌之前已完成的消除次数 → 决定蒸笼盖可放的位置 */
      var cnt = {}, el = 0; order.forEach(function (t, i) { t.ord = i; t.eb = el; cnt[t.t] = (cnt[t.t] || 0) + 1; if (cnt[t.t] === 3) { cnt[t.t] = 0; el++; } });
      tiles.forEach(function (t) { t.on = true; });
      var tops = tiles.filter(function (t) { return Logic.free(tiles, t) && t.eb >= 2; }), others = tiles.filter(function (t) { return t.eb >= 2 && tops.indexOf(t) < 0; });
      var lidC = tops.concat(others), placed = 0;
      for (var q = 0; q < lidC.length && placed < P.lids; q++) { var t2 = lidC[q], v = Math.min(P.lidMax, t2.eb, 2 + Math.floor(rnd() * (P.lidMax - 1))); if (v >= 2) { t2.lid = v; placed++; } }
      var res = Logic.solve(tiles, [], 0, 60000);
      if (res.ok) { tiles.forEach(function (t, i) { t.id = i; delete t.d; }); return { tiles: tiles, P: P, nodes: res.nodes }; }
    }
    return null;
  },
  /* 深度优先求解器：考虑 7 格托盘与蒸笼盖（需 lid 次消除后才能拿） */
  solve: function (tiles, trayTypes, elims, cap, holdTypes) {
    var n = tiles.length, on = tiles.map(function (t) { return t.on; }), cnt = {}, size = 0, nodes = 0, seen = {}, path = [];
    trayTypes.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; size++; });
    var hold = (holdTypes || []).slice();
    function freeIdx(i) { var t = tiles[i]; if (!on[i] || t.lid > elims) return false; for (var j = 0; j < n; j++) if (on[j] && j !== i && Logic.covers(tiles[j], t)) return false; return true; }
    function key() { var s = ''; for (var i = 0; i < n; i++) s += on[i] ? 1 : 0; var ks = Object.keys(cnt).filter(function (k) { return cnt[k]; }).sort().map(function (k) { return k + ':' + cnt[k]; }).join(','); return s + '|' + ks + '|' + hold.join(','); }
    function done() { if (size || hold.length) return false; for (var i = 0; i < n; i++) if (on[i]) return false; return true; }
    function rec() {
      if (done()) return true; if (++nodes > cap) return false;
      var k = key(); if (seen[k]) return false; seen[k] = 1;
      var moves = [];
      for (var i = 0; i < n; i++) if (freeIdx(i)) moves.push({ i: i, t: tiles[i].t });
      for (var h = 0; h < hold.length; h++) moves.push({ h: h, t: hold[h] });
      moves.forEach(function (m) { var c = cnt[m.t] || 0; m.s = c === 2 ? 0 : c === 1 ? 1 : 2 + Math.random(); });
      moves.sort(function (a, b) { return a.s - b.s; });
      for (var q = 0; q < moves.length; q++) {
        var m = moves[q], c = cnt[m.t] || 0, el = false;
        if (c < 2 && size + 1 >= SLOTS) continue;
        if (m.h != null) hold.splice(m.h, 1); else on[m.i] = false;
        if (c === 2) { cnt[m.t] = 0; size -= 2; elims++; el = true; } else { cnt[m.t] = c + 1; size++; }
        path.push(m);
        if (rec()) return true;
        path.pop();
        if (el) { cnt[m.t] = 2; size += 2; elims--; } else { cnt[m.t] = c; size--; }
        if (m.h != null) hold.splice(m.h, 0, m.t); else on[m.i] = true;
      }
      return false;
    }
    var ok = rec(); return { ok: ok, nodes: nodes, first: path[0] || null };
  }
};
var Game = {
  init: function () {
    this.dims = PF.store.get('dims', []); this.lvl = PF.store.get('lvl', 1);
    this.steam = []; for (var i = 0; i < 18; i++) this.steam.push({ x: Math.random() * 720, p: Math.random() * 6, s: 20 + Math.random() * 30, v: 30 + Math.random() * 30 });
  },
  layout: function () {
    this.toolY = SAFE_BOTTOM - 120; this.trayY = this.toolY - 140; this.holdY = this.trayY - 96;
    var top = SAFE_TOP + 150, avail = this.holdY - 16 - top;
    this.U = Math.min(48, avail / 16.4, 680 / 14); this.TS = this.U * 2 - 4;
    this.bx = W / 2 - this.U * 7; this.by = top + Math.max(0, (avail - this.U * 16.4) / 2) + 8;
    this.slotW = 92;
  },
  start: function (opt) {
    this.layout();
    this.level = (opt && opt.level) || this.lvl || 1;
    var g = Logic.gen(this.level, Math.random); this.P = g.P; this.tiles = g.tiles; this.fitBoard();
    var self = this; this.tiles.forEach(function (t) { t.px = self.tx(t); t.py = self.ty(t); t.sc = 0; t.home = true; tween(t, { sc: 1 }, 0.4, 'outBack', 0.15 + t.l * 0.12 + Math.random() * 0.15); });
    this.tray = []; this.hold = []; this.hist = []; this.elims = 0; this.combo = 0; this.maxCombo = 0; this.sinceElim = 99; this.pot = 0; this.potReady = false;
    this.toolsUsed = 0; this.undoFree = 1; this.outFree = 1; this.fx = []; this.time = 0; this.busy = false; this.revived = false;
    this.tut = this.level === 1 ? 1 : 0; this.banner = { s: '第 ' + this.level + ' 桌', t: 0 };
    var side = PF.store.get('side_day', '') === new Date().toDateString(); if (side) this.undoFree++;
    E.score = 0; this.refreshBtns();
  },
  fitBoard: function () {
    var mnx = 99, mxx = -1, mny = 99, mxy = -1, ml = 0; this.tiles.forEach(function (t) { mnx = Math.min(mnx, t.x); mxx = Math.max(mxx, t.x); mny = Math.min(mny, t.y); mxy = Math.max(mxy, t.y); ml = Math.max(ml, t.l); });
    var spanX = mxx - mnx + 2, spanY = mxy - mny + 2, top = SAFE_TOP + 150, avail = this.holdY - 30 - top;
    this.U = Math.min(58, 660 / spanX, (avail - ml * 6) / spanY); this.TS = this.U * 2 - 4;
    this.bx = W / 2 - this.U * (spanX / 2) - mnx * this.U; this.by = top + 10 + (avail - spanY * this.U) / 2 + ml * 3 - mny * this.U;
    this.frame = { x: W / 2 - this.U * spanX / 2 - 16, y: this.by + mny * this.U - ml * 6 - 18, w: this.U * spanX + 32, h: this.U * spanY + ml * 6 + 36 };
  },
  tx: function (t) { return this.bx + t.x * this.U + this.U; }, ty: function (t) { return this.by + t.y * this.U + this.U - t.l * 6; },
  slotX: function (i) { return W / 2 + (i - 3) * this.slotW; }, slotY: function () { return this.trayY + 56; },
  buttons: function () {
    var self = this, y = this.toolY, sz = 104, gap = 70, x0 = W / 2 - sz * 1.5 - gap;
    this.bUndo = Button({ name: 'tool_undo', x: x0, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '撤回', onTap: function () { self.undo(); } });
    this.bOut = Button({ name: 'tool_out', x: x0 + sz + gap, y: y, w: sz, h: sz, round: true, color: 'orange', icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; for (var i = 0; i < 3; i++) { rrect(x - s * 0.42 + i * s * 0.3, yy - s * 0.12 - i * 4, s * 0.26, s * 0.34, 5); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x - s * 0.1, yy - s * 0.32); ctx.lineTo(x, yy - s * 0.46); ctx.lineTo(x + s * 0.1, yy - s * 0.32); ctx.stroke(); }, toolLabel: '移出', onTap: function () { self.moveOut(); } });
    this.bPot = Button({ name: 'tool_pot', x: x0 + (sz + gap) * 2, y: y, w: sz, h: sz, round: true, color: 'green', icon: function (x, yy, s) { drawImg(IMG.teapot, x, yy, s * 1.05, s * 1.05); }, toolLabel: '茶壶', onTap: function () { self.usePot(); } });
    this.refreshBtns(); return [this.bUndo, this.bOut, this.bPot];
  },
  refreshBtns: function () {
    if (!this.bUndo) return;
    this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bOut.badge = this.outFree > 0 ? this.outFree : '+';
    this.bPot.badge = this.potReady ? '满' : this.pot + '/3'; this.bPot.pulse = this.potReady; this.bPot.color = this.potReady ? 'pink' : 'green';
  },
  isFree: function (t) { return Logic.free(this.tiles, t) && !(t.lid > 0); },
  tileAt: function (p) {
    var best = null, h = this.TS / 2;
    for (var i = 0; i < this.tiles.length; i++) { var t = this.tiles[i]; if (!t.on) continue; if (Math.abs(p.x - this.tx(t)) < h && Math.abs(p.y - this.ty(t)) < h && (!best || t.l > best.l)) best = t; }
    return best;
  },
  touchStart: function (p) {},
  touchEnd: function (p) {
    if (this.busy || E.scene !== 'play') return;
    for (var i = 0; i < this.hold.length; i++) { var hx = this.holdX(i); if (Math.abs(p.x - hx) < 44 && Math.abs(p.y - (this.holdY + 40)) < 44) { this.fromHold(i); return; } }
    var t = this.tileAt(p); if (!t) return;
    if (t.lid > 0 && Logic.free(this.tiles, t)) { toast('蒸笼还没熟：再消除 ' + t.lid + ' 次就能揭开'); shake(3); sfx('click'); t.wob = 1; tween(t, { wob: 0 }, 0.4); return; }
    if (!this.isFree(t)) { toast('被压住了，先拿上面的点心'); sfx('click'); return; }
    this.pick(t, false);
  },
  holdX: function (i) { return W / 2 + (i - 1) * 100; },
  insertTray: function (t) {
    var at = this.tray.length; for (var i = this.tray.length - 1; i >= 0; i--) if (this.tray[i].t === t.t) { at = i + 1; break; }
    this.tray.splice(at, 0, t); this.layoutTray();
  },
  layoutTray: function () { var self = this; this.tray.forEach(function (t, i) { tween(t, { px: self.slotX(i), py: self.slotY(), sc: 0.95 }, 0.22, 'outCubic'); }); },
  pick: function (t, fromPot) {
    t.on = false; t.home = false; this.hist.push({ t: t, el: false }); sfx('pick', 0.8); if (this.tut) this.tut = 0;
    this.insertTray(t); this.sinceElim++;
    this.afterAdd(fromPot);
  },
  fromHold: function (i) { var t = this.hold.splice(i, 1)[0]; sfx('pick'); this.insertTray(t); this.sinceElim++; this.hist = []; this.afterAdd(false); },
  afterAdd: function (fromPot) {
    var self = this, c = {}; this.tray.forEach(function (t) { c[t.t] = (c[t.t] || 0) + 1; });
    var m = null; for (var k in c) if (c[k] >= 3) m = +k;
    if (m != null) { setTimeout(function () { self.eliminate(m); }, 230); this.busy = true; setTimeout(function () { self.busy = false; }, 240); }
    else if (this.tray.length >= SLOTS) { this.busy = true; sfx('warn'); setTimeout(function () { self.busy = false; self.lose(); }, 450); }
    else if (this.tray.length >= SLOTS - 2) sfx('warn', 0.4);
    E.score = E.score; this.refreshBtns();
  },
  eliminate: function (type) {
    var self = this, got = [], i;
    for (i = this.tray.length - 1; i >= 0 && got.length < 3; i--) if (this.tray[i].t === type) got.push(this.tray.splice(i, 1)[0]);
    var cx = 0; got.forEach(function (t) { cx += t.px; }); cx /= got.length; var cy = this.slotY();
    got.forEach(function (t) { self.fx.push({ t: t, k: 0 }); });
    this.elims++; if (this.hist.length) this.hist[this.hist.length - 1].el = true; this.hist = [];
    this.combo = this.sinceElim <= 3 ? this.combo + 1 : 1; this.sinceElim = 0; this.maxCombo = Math.max(this.maxCombo, this.combo);
    var pts = 30 + (this.combo - 1) * 15; E.score += pts;
    burst(cx, cy, 26, ['#8fd3b6', '#f6c1a8', '#fff7e6', '#ffd27a'], 320, 7, 260, true); ring(cx, cy, 20, 140, '#8fd3b6', 0.4, 8);
    floatText(cx, cy - 70, '+' + pts, '#7a4e35', 38); sfx('match');
    if (this.combo >= 2) {
      floatText(W / 2, this.holdY - 40, '连消 ×' + this.combo, '#e0785a', 50, 1.1); sfx('combo', 0.9); shake(5);
      if (!this.potReady) { this.pot = Math.min(3, this.pot + 1); if (this.pot >= 3) { this.potReady = true; sfx('teapot'); toast('茶壶蓄满了！点茶壶自动找齐一组点心'); burst(this.bPot.x + 52, this.bPot.y + 52, 30, ['#8fd3b6', '#fff'], 260, 6, 0, true); } }
    }
    if (this.dims.indexOf(DIMS[type].id) < 0) { this.dims.push(DIMS[type].id); PF.store.set('dims', this.dims); floatText(W / 2, this.holdY - 90, '图鉴解锁：' + DIMS[type].name, '#3f8f72', 30, 1.2); }
    /* 蒸笼计数 */
    this.tiles.forEach(function (t) { if (t.on && t.lid > 0) { t.lid--; if (t.lid === 0) { sfx('steam'); var x = self.tx(t), y = self.ty(t); for (var j = 0; j < 14; j++) burst(x, y - 20, 1, ['rgba(255,255,255,0.9)'], 120, 14, -200); ring(x, y, 10, 80, '#fff', 0.5, 6); floatText(x, y - 50, '蒸好啦', '#fff', 28); } else { t.wob = 1; tween(t, { wob: 0 }, 0.4); } } });
    this.layoutTray(); this.refreshBtns();
    if (!this.tiles.some(function (t) { return t.on; }) && !this.tray.length && !this.hold.length) this.win();
  },
  undo: function () {
    var self = this, h = this.hist[this.hist.length - 1];
    if (!h || h.el) { toast('现在没有可以撤回的点心'); return; }
    var go = function () { self.hist.pop(); var t = h.t, i = self.tray.indexOf(t); if (i < 0) return; self.tray.splice(i, 1); t.on = true; t.home = true; tween(t, { px: self.tx(t), py: self.ty(t), sc: 1 }, 0.25, 'outCubic'); self.layoutTray(); self.toolsUsed++; sfx('undo'); self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); }
    else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能撤回'); });
    else toast('撤回次数用完了');
  },
  moveOut: function () {
    var self = this; if (this.hold.length) { toast('上方暂放区还有点心，先放回托盘'); return; } if (!this.tray.length) { toast('托盘是空的'); return; }
    var go = function () { var mv = self.tray.splice(0, Math.min(3, self.tray.length)); mv.forEach(function (t, i) { self.hold.push(t); tween(t, { px: self.holdX(i), py: self.holdY + 40, sc: 0.9 }, 0.3, 'outBack'); }); self.hist = []; self.layoutTray(); self.toolsUsed++; sfx('undo'); self.refreshBtns(); };
    if (this.outFree > 0) { this.outFree--; go(); }
    else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能移出'); });
    else toast('移出次数用完了');
  },
  usePot: function () {
    if (!this.potReady) { toast('连续消除可以给茶壶蓄力（' + this.pot + '/3）'); return; }
    if (this.busy) return;
    var c = {}, self = this, best = null; this.tray.forEach(function (t) { c[t.t] = (c[t.t] || 0) + 1; });
    for (var k in c) if (best == null || c[k] > c[best]) best = +k;
    if (best == null) { var fr = this.tiles.filter(function (t) { return self.isFree(t); }); if (!fr.length) return; best = fr[0].t; c[best] = 0; }
    var need = 3 - (c[best] || 0), src = this.hold.filter(function (t) { return t.t === best; }).slice(0, need);
    src.forEach(function (t) { self.hold.splice(self.hold.indexOf(t), 1); });
    var bt = this.tiles.filter(function (t) { return t.on && t.t === best; }).sort(function (a, b) { return b.l - a.l; });
    while (src.length < need && bt.length) { var t = bt.shift(); t.on = false; t.home = false; t.lid = 0; src.push(t); }
    if (src.length < need) { toast('暂时找不到能配对的点心'); return; }
    this.potReady = false; this.pot = 0; this.toolsUsed += 0; sfx('teapot'); flash(0.2);
    var px = this.bPot.x + 52, py = this.bPot.y; this.potFx = { t: 0, x: px, y: py };
    src.forEach(function (t) { burst(t.px, t.py, 10, ['#fff', '#8fd3b6'], 180, 6, -100); self.tray.push(t); });
    this.hist = []; this.layoutTray(); this.sinceElim = 0; this.afterAdd(true);
  },
  lose: function () { gameOver({ title: '托盘满啦', scoreLabel: '本桌得分', againLabel: '再开一桌', againOpt: { level: this.level }, extra: this.overExtra.bind(this) }); },
  win: function () {
    var self = this, stars = this.toolsUsed === 0 && !this.revived ? 3 : this.toolsUsed <= 1 ? 2 : 1, bonus = 200 + Math.max(0, 300 - Math.floor(this.time)) ; E.score += bonus;
    if (this.level >= this.lvl) { this.lvl = this.level + 1; PF.store.set('lvl', this.lvl); }
    var mm = Math.floor(this.time / 60), ss = Math.floor(this.time % 60);
    this.busy = true;
    setTimeout(function () { self.busy = false; levelWin({ title: '第 ' + self.level + ' 桌 吃光啦！', stars: stars, lines: ['用时 ' + mm + ' 分 ' + (ss < 10 ? '0' : '') + ss + ' 秒', '最大连消 ×' + self.maxCombo, '本桌得分 ' + E.score], next: true, nextLabel: '下一桌', nextOpt: { level: self.level + 1 }, replayOpt: { level: self.level } }); }, 700);
  },
  revive: function () {
    var self = this, back = this.tray.splice(Math.max(0, this.tray.length - 3), 3);
    back.forEach(function (t) { t.on = true; t.home = true; tween(t, { px: self.tx(t), py: self.ty(t), sc: 1 }, 0.35, 'outBack'); });
    this.revived = true; this.busy = false; this.layoutTray(); sfx('steam'); ring(W / 2, this.slotY(), 30, 300, '#8fd3b6', 0.6, 12);
  },
  canRevive: function () { return true; },
  restartOpt: function () { return { level: this.level }; },
  update: function (dt) {
    if (E.scene === 'play' && !E.modal) this.time += dt;
    for (var i = this.fx.length - 1; i >= 0; i--) { this.fx[i].k += dt * 3; if (this.fx[i].k >= 1) this.fx.splice(i, 1); }
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.6) this.banner = null; }
    if (this.potFx) { this.potFx.t += dt; if (this.potFx.t > 1) this.potFx = null; }
  },
  idle: function () {},
  overExtra: function (x, y) { T('第 ' + this.level + ' 桌 · 还剩 ' + this.tiles.filter(function (t) { return t.on; }).length + ' 件点心', x, y, 28, '#7a4e35', 'center', false); },
  drawTile: function (t, x, y, s, covered) {
    var h = s / 2, k = t.sc == null ? 1 : t.sc, wob = t.wob ? Math.sin(t.wob * 20) * 0.08 * t.wob : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.scale(k, k);
    ctx.fillStyle = '#c9a47a'; rrect(-h, -h + 8, s, s, 16); ctx.fill();
    ctx.fillStyle = '#fff7e6'; rrect(-h, -h, s, s, 16); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#8fd3b6'; rrect(-h + 3, -h + 3, s - 6, s - 6, 13); ctx.stroke();
    if (t.lid > 0 && t.home) {
      drawImg(IMG.steamer, 0, 0, s * 0.98, s * 0.98);
      ctx.fillStyle = '#e0785a'; ctx.beginPath(); ctx.arc(h - 12, -h + 12, 18, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); T('' + t.lid, h - 12, -h + 13, 22, '#fff', 'center', false);
    } else drawImg(IMG[DIMS[t.t].id], 0, 0, s * 0.86, s * 0.86);
    if (covered) { ctx.fillStyle = 'rgba(70,45,25,0.48)'; rrect(-h, -h, s, s + 8, 16); ctx.fill(); }
    ctx.restore();
  },
  render: function (t) {
    drawCover(IMG.bg_game, 0, 0, W, H); ctx.fillStyle = 'rgba(232,244,234,0.35)'; ctx.fillRect(0, 0, W, H);
    var s = this.TS, self = this;
    /* 顶部 */
    T('第 ' + this.level + ' 桌', W / 2, SAFE_TOP + 40, 44, '#7a4e35', 'center', '#fff7e6');
    var left = this.tiles.filter(function (q) { return q.on; }).length + this.tray.length + this.hold.length;
    T('剩余点心 ' + left, W / 2, SAFE_TOP + 92, 26, '#3f8f72', 'center', '#fff7e6', 'normal');
    T(E.score + ' 分', W - 80, SAFE_TOP + 40, 30, '#7a4e35', 'center', '#fff7e6');
    /* 桌面 */
    var fr0 = this.frame; ctx.fillStyle = 'rgba(255,247,230,0.55)'; rrect(fr0.x, fr0.y, fr0.w, fr0.h, 30); ctx.fill(); ctx.strokeStyle = 'rgba(143,211,182,0.8)'; ctx.lineWidth = 4; ctx.stroke();
    var list = this.tiles.filter(function (q) { return q.on && q.home; }).sort(function (a, b) { return a.l - b.l || a.y - b.y || a.x - b.x; });
    for (var i = 0; i < list.length; i++) { var q = list[i]; this.drawTile(q, q.px, q.py, s, !Logic.free(this.tiles, q)); }
    if (this.tut) { var ft = this.tiles.filter(function (q) { return self.isFree(q); })[0]; if (ft) { var a = 0.5 + 0.5 * Math.sin(t * 5); ctx.strokeStyle = 'rgba(224,120,90,' + a + ')'; ctx.lineWidth = 6; rrect(ft.px - s / 2 - 6, ft.py - s / 2 - 6, s + 12, s + 20, 18); ctx.stroke(); T('点亮着的点心放进托盘，凑齐 3 个相同就吃掉', W / 2, this.holdY + 20, 26, '#7a4e35', 'center', '#fff7e6'); } }
    /* 暂放区 */
    if (this.hold.length) { ctx.fillStyle = 'rgba(143,211,182,0.35)'; rrect(W / 2 - 160, this.holdY, 320, 80, 20); ctx.fill(); T('暂放区（点击放回托盘）', W / 2, this.holdY - 12, 20, '#3f8f72', 'center', '#fff7e6', 'normal'); }
    for (i = 0; i < this.hold.length; i++) { var hq = this.hold[i]; this.drawTile(hq, hq.px, hq.py, 80, false); }
    /* 托盘 */
    var ty = this.trayY, tw = this.slotW * 7 + 30, full = this.tray.length >= SLOTS - 1;
    var g = ctx.createLinearGradient(0, ty, 0, ty + 112); g.addColorStop(0, '#9a6a48'); g.addColorStop(1, '#6a4028'); ctx.fillStyle = g; rrect(W / 2 - tw / 2, ty, tw, 112, 26); ctx.fill();
    ctx.strokeStyle = full ? 'rgba(255,90,70,' + (0.6 + 0.4 * Math.sin(t * 10)) + ')' : '#c9a47a'; ctx.lineWidth = 5; ctx.stroke();
    for (i = 0; i < SLOTS; i++) { ctx.fillStyle = 'rgba(255,247,230,0.22)'; rrect(this.slotX(i) - 42, ty + 14, 84, 84, 14); ctx.fill(); }
    for (i = 0; i < this.tray.length; i++) { var tq = this.tray[i]; this.drawTile(tq, tq.px, tq.py, 84, false); }
    for (i = 0; i < this.fx.length; i++) { var f = this.fx[i]; ctx.globalAlpha = 1 - f.k; f.t.sc = 1 + f.k * 0.6; this.drawTile(f.t, f.t.px, f.t.py - f.k * 30, 84, false); ctx.globalAlpha = 1; }
    /* 飞行中的牌（离开桌面但还没到位）已在托盘列表里绘制 */
    /* 道具标签与茶壶蓄力 */
    var bs = [this.bUndo, this.bOut, this.bPot];
    for (i = 0; i < 3; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 16, 22, '#7a4e35', 'center', '#fff7e6');
    if (this.bPot) { var px = this.bPot.x + 52, py = this.bPot.y + 52; ctx.strokeStyle = '#3f8f72'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(px, py, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (this.potReady ? 1 : this.pot / 3)); ctx.stroke(); if (this.potReady) for (var j = 0; j < 3; j++) { ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 3 + j); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - 10 + j * 10, py - 60 - ((t * 30 + j * 12) % 30), 6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    if (this.banner) { var b = this.banner, ba = clamp(Math.min(b.t / 0.25, (1.6 - b.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(b.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, this.frame.y + this.frame.h / 2); ctx.scale(bk, bk); ctx.fillStyle = 'rgba(122,78,53,0.88)'; rrect(-190, -56, 380, 112, 30); ctx.fill(); T(b.s + ' 开席', 0, 2, 50, '#fff7e6', 'center', false); ctx.restore(); ctx.globalAlpha = 1; }
  },
  titleDecor: function (t) {
    for (var i = 0; i < this.steam.length; i++) { var m = this.steam[i], y = H - ((t * m.v + m.p * 200) % (H * 0.7)); ctx.globalAlpha = 0.18 * Math.sin(Math.PI * clamp((H - y) / (H * 0.7), 0, 1)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(m.x + Math.sin(t + m.p) * 20, y, m.s, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  },
  playLabel: function () { return '开席 · 第 ' + this.lvl + ' 桌'; },
  bestText: function () { return E.best > 0 ? '最高单桌  ' + E.best + ' 分' : ''; },
  restartLabel: '重开本桌',
  codexLabel: '点心谱',
  codexCells: function () { var out = [], cw = 200, ch = 168, gx = 20, x0 = W / 2 - (cw * 3 + gx * 2) / 2, y0 = SAFE_TOP + 150, gy = Math.min(16, (SAFE_BOTTOM - y0 - 80 - ch * 5) / 4); if (gy < 4) { ch = (SAFE_BOTTOM - y0 - 80 - 16) / 5; gy = 4; } for (var i = 0; i < 15; i++) out.push({ x: x0 + (i % 3) * (cw + gx), y: y0 + Math.floor(i / 3) * (ch + gy), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('点心谱', W / 2, SAFE_TOP + 46, 54, '#7a4e35', 'center', '#fff7e6'); T('已品尝 ' + this.dims.length + ' / 15', W / 2, SAFE_TOP + 102, 26, '#3f8f72', 'center', '#fff7e6');
    var cs = this.codexCells();
    for (var i = 0; i < 15; i++) {
      var c = cs[i], open = this.dims.indexOf(DIMS[i].id) >= 0, s = EASE.outBack(clamp(k * 1.6 - i * 0.04, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s); ctx.translate(-c.w / 2, -c.h / 2);
      ctx.fillStyle = open ? '#fff7e6' : 'rgba(255,247,230,0.5)'; rrect(0, 0, c.w, c.h, 20); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? '#8fd3b6' : 'rgba(143,211,182,0.4)'; ctx.stroke();
      var im = Math.min(100, c.h - 56);
      if (open) drawImg(IMG[DIMS[i].id], c.w / 2, c.h / 2 - 16, im, im); else { ctx.globalAlpha = 0.3; ctx.filter = 'brightness(0)'; drawImg(IMG[DIMS[i].id], c.w / 2, c.h / 2 - 16, im, im); ctx.filter = 'none'; ctx.globalAlpha = 1; }
      T(open ? DIMS[i].name : '？？？', c.w / 2, c.h - 24, 26, open ? '#7a4e35' : '#a89070', 'center', false);
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (self.dims.indexOf(DIMS[i].id) >= 0) openModal(textModal(DIMS[i].name, DIMS[i].desc)); else toast('在游戏里消除一次就能解锁'); } }); }); },
  info: function () { return this.tiles ? { level: this.level, left: this.tiles.filter(function (t) { return t.on; }).length, tray: this.tray.length, hold: this.hold.length, elims: this.elims, combo: this.combo, pot: this.pot, potReady: this.potReady, lids: this.tiles.filter(function (t) { return t.on && t.lid > 0; }).length, maxCombo: this.maxCombo } : null; },
  bot: function (mode) {
    if (this.busy || !this.tiles || E.scene !== 'play') return null;
    var self = this, fr = this.tiles.filter(function (t) { return self.isFree(t); }), c = {}; this.tray.forEach(function (t) { c[t.t] = (c[t.t] || 0) + 1; });
    if (mode === 'bad') { var nw = fr.filter(function (t) { return !c[t.t]; }); var b = nw[0] || fr[0]; return b ? { a: 'tap', x: this.tx(b), y: this.ty(b) } : null; }
    if (this.potReady && this.tray.length >= 4) return { a: 'btn', name: 'tool_pot' };
    var tt = this.tray.map(function (t) { return t.t; }), res = Logic.solve(this.tiles.map(function (t) { return { x: t.x, y: t.y, l: t.l, t: t.t, lid: t.lid, on: t.on }; }), tt, 0, 4000, this.hold.map(function (t) { return t.t; }));
    var m = res.first;
    if (m && m.h != null) return { a: 'tap', x: this.holdX(m.h), y: this.holdY + 40 };
    var pick = m ? this.tiles[m.i] : null;
    if (!pick) { fr.sort(function (a, b) { return (c[b.t] || 0) - (c[a.t] || 0); }); pick = fr[0]; }
    return pick ? { a: 'tap', x: this.tx(pick), y: this.ty(pick) } : null;
  },
  /* 验证器：1~12 桌各生成 5 副，求解器确认每副在 7 格托盘与蒸笼规则下有解（不用任何道具） */
  verify: function () {
    var total = 0, ok = 0, nodes = 0, tiles = 0, lids = 0, t0 = Date.now();
    for (var lv = 1; lv <= 12; lv++) for (var s = 1; s <= 5; s++) {
      var g = Logic.gen(lv, RNG(lv * 1000 + s)); total++;
      if (g) { var r = Logic.solve(g.tiles.map(function (t) { return { x: t.x, y: t.y, l: t.l, t: t.t, lid: t.lid, on: true }; }), [], 0, 200000); if (r.ok) ok++; nodes += r.nodes; tiles += g.tiles.length; lids += g.tiles.filter(function (t) { return t.lid; }).length; }
    }
    return { ok: ok === total, boards: total, solvable: ok, avg_tiles: +(tiles / total).toFixed(1), avg_lids: +(lids / total).toFixed(1), avg_solver_nodes: Math.round(nodes / total), ms: Date.now() - t0 };
  }
};

boot();
