/* 掐点涮火锅 V1.0 - web */
var GAME_CFG = {"slug": "qiadian-shuanguo", "title": "掐点涮火锅", "ruanzhu_name": "掐点涮火锅游戏软件", "short_name": "掐点涮火锅", "version": "1.0", "versionCode": 1, "package": "com.qiadian.shuanguo.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "qiadian-shuanguo", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "bubble", "bump", "click", "dip", "drop", "feast", "go", "over", "ready", "serve", "tap", "warn", "win"], "about": "冬夜的火锅小馆，九宫格铜锅咕嘟咕嘟。每做一个动作——下锅、捞起或等一拍——锅里所有食材就一起煮 1 拍。每样菜要煮的拍数不同，红汤格火旺时间减半，熟了下一拍就得捞，否则煮老。一只手一次只能做一件事，看着火候表把每样菜错开熟，在限定拍数里把一桌菜全部上齐。", "ads": {}, "intro16": "一动一拍，错开火候上齐菜", "intro60": "每个动作都让整锅煮 1 拍。肥牛 2 拍、虾滑 3 拍、毛肚七上八下，错开熟的拍子，限拍上齐一桌火锅。共 30 桌。", "genre": "休闲益智", "theme": {"ink": "#3b1d14", "panel": ["#fff8ec", "#ffe6c2"], "splash": ["#a8261a", "#3b1d14"], "shade": "40,12,6", "accent": "#ffc531", "accent2": "#ff5a2a", "text": "#3b1d14", "textSub": "#8a5a3a", "textStrong": "#c8231b", "titleTint": "rgba(40,12,6,0.0)", "chip": "rgba(59,29,20,0.86)", "glow": "rgba(255,120,40,0.6)", "toast": "rgba(59,29,20,0.94)", "clear": "#2a0e08", "codexTint": "rgba(40,12,6,0.5)", "footer": "40,12,6", "overTitle": ["#c9c0b8", "#7a6a60"], "winTitle": ["#ffd27a", "#ff7a2a"], "splashTitle": "#ffc531", "btn": {"orange": ["#ffcf7a", "#ff8a2a", "#b8561a"], "blue": ["#8fd0e8", "#2f7fa8", "#1d4e6a"], "green": ["#b8ec8a", "#4cae4c", "#2a6e2a"], "pink": ["#ffb0a0", "#e8503a", "#9a2a1a"], "purple": ["#e0c0e8", "#a060b0", "#62306e"], "white": ["#ffffff", "#fff3e0", "#c9a888"]}}, "ageText": "本游戏适合8岁以上用户。游戏为火锅小馆题材的卡通休闲益智玩法：安排食材下锅和捞起的先后顺序，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月14日", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 掐点涮火锅：回合制火候排程 · 九宫格锅 ===== */
/*LOGIC_BEGIN*/
/* 规则（回合制火候排程）：每做一个动作（下锅 / 捞起 / 等一拍）= 过 1 拍，锅里所有食材一起煮 1 拍。
   食材在清汤格要煮 t 拍，红汤格只要 ceil(t/2) 拍；煮够就"熟了"，必须在熟透窗口内捞起（多数食材窗口 1 拍＝熟了下一拍就得捞，耐煮食材窗口 2 拍），
   超过窗口就煮老了（失败）。一只手一次只能做一件事，所以两样食材不能同时到"最后一拍"。
   毛肚、鸭肠要涮好几下（七上八下）：捞起后回到菜盘，再下锅，次数够了才算上桌。全部上桌即过关；拍数有上限，拍数越少星越多。 */
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var FOOD = {
  qc: { n: '青菜', t: 1 }, mz: { n: '毛肚', t: 1, dip: 3 }, yc: { n: '鸭肠', t: 1, dip: 2 }, fn: { n: '肥牛', t: 2 }, yr: { n: '羊肉卷', t: 2 },
  dp: { n: '豆皮', t: 2 }, xh: { n: '虾滑', t: 3 }, wc: { n: '午餐肉', t: 3 }, xg: { n: '香菇', t: 3, w: 2 }, yw: { n: '鱼丸', t: 4 },
  yx: { n: '鸭血', t: 4 }, ou: { n: '藕片', t: 4, w: 2 }, dan: { n: '鹌鹑蛋', t: 5 }, tb: { n: '土豆片', t: 5, w: 2 }, ym: { n: '玉米', t: 6, w: 2 }
};
var Logic = {
  build: function (D) {
    var L = { g: D.g, it: D.it.slice(), n: D.it.length, opt: D.o, budget: D.k, sol: (D.s || []).slice(), name: D.name || '', cells: [] };
    for (var j = 0; j < 9; j++) if (D.g[j] !== '.') L.cells.push(j);
    L.need = 0; L.dips = L.it.map(function (k) { var d = FOOD[k].dip || 1; L.need += d; return d; });
    return L;
  },
  time: function (L, i, j) { var t = FOOD[L.it[i]].t; return L.g[j] === 'h' ? Math.ceil(t / 2) : t; },
  win: function (L, i) { return FOOD[L.it[i]].w || 1; },
  fresh: function (L) { return { loc: L.it.map(function () { return -1; }), r: L.it.map(function () { return 0; }), dl: L.dips.slice(), tick: 0, hist: [] }; },  // loc: -1 菜盘 / 0..8 锅格 / -2 已上桌
  clone: function (S) { return { loc: S.loc.slice(), r: S.r.slice(), dl: S.dl.slice(), tick: S.tick, hist: S.hist.slice() }; },
  cellFree: function (L, S, j) { if (L.g[j] === '.') return false; for (var i = 0; i < S.loc.length; i++) if (S.loc[i] === j) return false; return true; },
  ready: function (L, S, i) { return S.loc[i] >= 0 && S.r[i] <= 0; },
  lastCall: function (L, S, i) { return S.loc[i] >= 0 && S.r[i] <= -(Logic.win(L, i) - 1); },   // 这一拍不捞就煮老
  urgent: function (L, S) { var u = []; for (var i = 0; i < S.loc.length; i++) if (Logic.lastCall(L, S, i)) u.push(i); return u; },
  /* 校验动作：返回 null=合法，否则返回原因 */
  check: function (L, S, a) {
    if (a.a === 'd') { if (S.loc[a.i] !== -1) return 'notplate'; if (!Logic.cellFree(L, S, a.j)) return 'full'; }
    else if (a.a === 'f') { if (S.loc[a.i] < 0) return 'notpot'; if (S.r[a.i] > 0) return 'raw'; }
    else if (a.a !== 'w') return 'bad';
    var u = Logic.urgent(L, S); for (var k = 0; k < u.length; k++) if (!(a.a === 'f' && a.i === u[k])) return 'urgent';
    return null;
  },
  /* 执行动作并过 1 拍；ev 记录事件。返回 false=非法 */
  apply: function (L, S, a, ev, force) {
    var why = Logic.check(L, S, a); if (why && !(force && why === 'urgent')) return false;
    if (a.a === 'd') { S.loc[a.i] = a.j; S.r[a.i] = Logic.time(L, a.i, a.j); if (ev) ev.push({ k: 'drop', i: a.i, j: a.j }); }
    else if (a.a === 'f') { var j0 = S.loc[a.i]; S.dl[a.i]--; S.loc[a.i] = S.dl[a.i] > 0 ? -1 : -2; S.r[a.i] = 0; if (ev) ev.push({ k: 'fish', i: a.i, j: j0, served: S.loc[a.i] === -2 }); }
    else if (ev) ev.push({ k: 'wait' });
    for (var i = 0; i < S.loc.length; i++) if (S.loc[i] >= 0) {
      S.r[i]--; if (ev && S.r[i] === 0) ev.push({ k: 'ready', i: i });
      if (S.r[i] < -(Logic.win(L, i) - 1)) { S.burnt = i; if (ev) ev.push({ k: 'burnt', i: i }); }
    }
    S.tick++; S.hist.push(Logic.enc(a)); return true;
  },
  enc: function (a) { return a.a === 'd' ? 'd' + a.i + '.' + a.j : a.a === 'f' ? 'f' + a.i : 'w'; },
  dec: function (s) { if (s[0] === 'd') { var p = s.slice(1).split('.'); return { a: 'd', i: +p[0], j: +p[1] }; } if (s[0] === 'f') return { a: 'f', i: +s.slice(1) }; return { a: 'w' }; },
  done: function (L, S) { for (var i = 0; i < S.loc.length; i++) if (S.loc[i] !== -2) return false; return true; },
  served: function (L, S) { var n = 0; for (var i = 0; i < S.loc.length; i++) if (S.loc[i] === -2) n++; return n; },
  status: function (L, S, budget) { if (S.burnt != null) return 'burnt'; if (Logic.done(L, S)) return 'win'; if (S.tick >= (budget || L.budget)) return 'out'; return 'play'; },
  key: function (L, S) {   // 同种食材、同类锅格互相等价
    var a = []; for (var i = 0; i < S.loc.length; i++) a.push(L.it[i] + (S.loc[i] < 0 ? S.loc[i] : L.g[S.loc[i]] + S.r[i]) + ':' + S.dl[i]); a.sort(); return a.join(',');
  },
  moves: function (L, S) {   // 候选动作（同种食材/同类空格只取一个代表）
    var out = [], u = Logic.urgent(L, S), i, j;
    if (u.length) { if (u.length === 1) out.push({ a: 'f', i: u[0] }); return out; }
    var seenF = {}; for (i = 0; i < S.loc.length; i++) if (Logic.ready(L, S, i)) { var kf = L.it[i] + S.r[i] + L.g[S.loc[i]] + S.dl[i]; if (!seenF[kf]) { seenF[kf] = 1; out.push({ a: 'f', i: i }); } }
    var free = {}; for (var c = 0; c < L.cells.length; c++) { j = L.cells[c]; if (Logic.cellFree(L, S, j) && free[L.g[j]] == null) free[L.g[j]] = j; }
    var seenD = {}; for (i = 0; i < S.loc.length; i++) if (S.loc[i] === -1) { var kd = L.it[i] + ':' + S.dl[i]; if (seenD[kd]) continue; seenD[kd] = 1; for (var tp in free) out.push({ a: 'd', i: i, j: free[tp] }); }
    var inPot = false; for (i = 0; i < S.loc.length; i++) if (S.loc[i] >= 0) inPot = true;
    if (inPot) out.push({ a: 'w' });
    return out;
  },
  /* 下界：剩余动作数 与 单个食材自身最短链 取大 */
  h: function (L, S) {
    var sum = 0, mx = 0;
    for (var i = 0; i < S.loc.length; i++) {
      var dl = S.dl[i]; if (S.loc[i] === -2) continue;
      var tmin = Math.min(FOOD[L.it[i]].t, L.g.indexOf('h') >= 0 ? Math.ceil(FOOD[L.it[i]].t / 2) : 99);
      if (S.loc[i] === -1) { sum += 2 * dl; mx = Math.max(mx, dl * (tmin + 1)); }
      else { sum += 1 + 2 * (dl - 1); mx = Math.max(mx, Math.max(S.r[i], 0) + 1 + (dl - 1) * (tmin + 1)); }
    }
    return Math.max(sum, mx);
  },
  /* IDA* + 置换表：最少拍数通关（返回动作串）。cap=最多展开节点数 */
  solve: function (L, S0, cap, maxB) {
    var start = Logic.clone(S0); start.hist = []; if (Logic.done(L, start)) return { ok: true, path: [], nodes: 0 };
    if (start.burnt != null) return { ok: false, nodes: 0 };
    var nodes = 0, bound = Logic.h(L, start), lim = cap || 400000, found = null, tt;
    function dfs(S, g) {
      var f = g + Logic.h(L, S); if (f > bound) return f;
      if (Logic.done(L, S)) { found = S.hist.slice(); return -1; }
      var k = Logic.key(L, S); if (tt[k] != null && tt[k] <= g) return 1e9; tt[k] = g;
      if (++nodes > lim) return -2;
      var ms = Logic.moves(L, S), mn = 1e9;
      for (var m = 0; m < ms.length; m++) {
        var T = Logic.clone(S); if (!Logic.apply(L, T, ms[m]) || T.burnt != null) continue;
        var r = dfs(T, g + 1); if (r < 0) return r; if (r < mn) mn = r;
      }
      return mn;
    }
    while (bound <= (maxB || 80)) {
      tt = {}; var r = dfs(start, 0);
      if (r === -1) return { ok: true, path: found, nodes: nodes };
      if (r === -2) return { ok: false, cap: true, nodes: nodes };
      if (r >= 1e9) return { ok: false, nodes: nodes };
      bound = r;
    }
    return { ok: false, nodes: nodes };
  }
};
/*LOGIC_END*/

var LEVELS = [{"g":"....q....","it":["fn"],"o":3,"k":5,"s":["d0.4","w","f0"],"name":"加班的小王"},{"g":".q..q....","it":["xh","qc"],"o":4,"k":6,"s":["d0.1","d1.4","f1","f0"],"name":"放学的兄妹"},{"g":".q..q....","it":["fn","xh","qc"],"o":7,"k":9,"s":["d0.1","d1.4","f0","w","f1","d2.1","f2"],"name":"晨跑的阿姨"},{"g":".q.hq....","it":["xh","yw","qc"],"o":6,"k":8,"s":["d0.3","d1.1","f0","d2.3","f2","f1"],"name":"考完试的同桌"},{"g":".h.qq....","it":["xh","yw","dan","dan"],"o":8,"k":10,"s":["d2.1","d1.3","d3.4","f2","d0.1","f1","f0","f3"],"name":"下夜班的护士"},{"g":".q.qq....","it":["xg","xg","yw","yw"],"o":8,"k":10,"s":["d0.1","d2.3","d3.4","f0","d1.1","f2","f3","f1"],"name":"外卖小哥"},{"g":".h.qq....","it":["dan","ou","yx","dan"],"o":8,"k":10,"s":["d0.1","d1.3","d2.4","f0","d3.1","f1","f2","f3"],"name":"爷爷奶奶"},{"g":".q.qh....","it":["ou","dan","tb","dan","wc"],"o":10,"k":12,"s":["d1.1","d0.4","d2.3","f0","d3.4","f1","d4.1","f3","f2","f4"],"name":"篮球队"},{"g":".q..q....","it":["mz","xh","fn"],"o":11,"k":13,"s":["d0.1","f0","d0.1","f0","d0.1","f0","d1.1","w","d2.4","f1","f2"],"name":"毛肚爱好者"},{"g":".q.qh....","it":["mz","yw","dan","wc"],"o":12,"k":14,"s":["d0.1","f0","d0.1","f0","d1.1","d2.3","d0.4","f0","f1","d3.4","f2","f3"],"name":"重庆来的表哥"},{"g":".q.qq....","it":["yr","dan","yx","xh","tb"],"o":10,"k":12,"s":["d1.1","d0.3","d4.4","f0","d2.3","f1","d3.1","f4","f2","f3"],"name":"相亲的两位"},{"g":".q.qh....","it":["mz","ym","dan","ym","yw"],"o":14,"k":16,"s":["d0.1","f0","d0.1","f0","d1.1","d3.4","d0.3","f0","d2.3","f3","d4.4","f1","f4","f2"],"name":"毕业聚餐"},{"g":".q.hh....","it":["dan","ym","yx","yr","tb"],"o":10,"k":11,"s":["d0.1","d2.3","d1.4","f2","d4.3","f0","f1","f4","d3.3","f3"],"name":"漫展归来"},{"g":".h.qqq...","it":["mz","dan","tb","dan","ou"],"o":14,"k":15,"s":["d0.1","f0","d0.1","f0","d1.1","d3.3","d2.4","f1","d0.1","f0","f3","d4.1","f2","f4"],"name":"程序员三人组"},{"g":".q.qh....","it":["wc","dan","yx","xh","yc"],"o":12,"k":13,"s":["d0.1","d1.3","d2.4","f0","f2","d3.4","f1","f3","d4.1","f4","d4.1","f4"],"name":"鸭肠控"},{"g":".h.qhq...","it":["xh","yx","yw","ym","ym","tb"],"o":12,"k":13,"s":["d0.1","d1.3","f0","d3.1","d4.4","f1","f3","d5.1","f4","d2.4","f5","f2"],"name":"广场舞队"},{"g":".q.qh....","it":["mz","xh","dan","yx","yc"],"o":16,"k":17,"s":["d0.1","f0","d0.1","f0","d0.1","f0","d1.4","d2.1","f1","d3.3","d4.4","f4","f2","f3","d4.1","f4"],"name":"留学生回国"},{"g":".q.hqq...","it":["yx","xh","ou","xg","yw","ym"],"o":12,"k":13,"s":["d0.1","d1.3","d2.4","f1","f0","d3.1","d4.5","f2","d5.3","f3","f4","f5"],"name":"婚宴后场"},{"g":".h.qq....","it":["wc","xg","yw","ym","wc","yc"],"o":14,"k":15,"s":["d0.1","d1.3","f0","d2.1","f1","f2","d3.1","d5.3","f5","f3","d4.3","d5.1","f5","f4"],"name":"春运返乡人"},{"g":".q.qqq.h.","it":["mz","ym","dan","yw","ym","dan"],"o":16,"k":17,"s":["d0.1","f0","d0.1","f0","d0.1","f0","d1.1","d2.3","d3.7","d4.4","f3","d5.7","f2","f1","f5","f4"],"name":"公司年会"},{"g":".q.hhq...","it":["ou","mz","yx","dan","dan","yc"],"o":18,"k":19,"s":["d0.1","d1.3","f1","d2.3","f0","f2","d1.1","f1","d1.1","f1","d3.1","d4.3","d5.4","f5","f4","f3","d5.1","f5"],"name":"火锅探店博主"},{"g":".q.qq....","it":["yr","ou","ym","xg","yx","yr"],"o":12,"k":13,"s":["d0.1","d1.3","f0","d4.1","d2.4","f1","d3.3","f4","d5.1","f3","f5","f2"],"name":"写春联的老先生"},{"g":".q.qhq.h.","it":["ym","yr","yx","dan","tb","dan","yc"],"o":16,"k":17,"s":["d0.1","d1.3","d2.4","f1","f2","d3.3","f0","d4.4","d6.1","f6","f3","f4","d5.4","d6.1","f6","f5"],"name":"舞狮队收工"},{"g":".h.qqh...","it":["mz","dan","tb","ou","yx","yx"],"o":16,"k":17,"s":["d0.1","f0","d0.1","f0","d0.1","f0","d1.1","d2.3","d3.5","f1","f3","d4.4","d5.1","f2","f5","f4"],"name":"包饺子的一家"},{"g":".q.qqh...","it":["fn","mz","ym","tb","yx","ym","yc"],"o":20,"k":21,"s":["d0.1","d2.3","f0","d1.1","f1","d1.1","f1","f2","d1.1","f1","d3.1","d4.3","d5.4","d6.5","f6","f4","f3","d6.1","f6","f5"],"name":"守岁的发小"},{"g":".q.qh....","it":["tb","xg","ym","xh","qc","ou","dan"],"o":14,"k":15,"s":["d0.1","d1.3","d4.4","f4","f1","f0","d2.1","d5.4","d3.3","f5","d6.4","f3","f2","f6"],"name":"庙会摊主"},{"g":".h.qqq.h.","it":["tb","mz","dan","tb","wc","wc","yc"],"o":20,"k":21,"s":["d0.1","d1.3","f1","f0","d1.1","f1","d1.1","f1","d2.1","d3.3","d4.4","f2","d5.1","f4","f5","f3","d6.1","f6","d6.1","f6"],"name":"冰灯游客"},{"g":".q.qqq.h.","it":["yx","dan","fn","tb","xh","tb","mz","dan"],"o":20,"k":21,"s":["d0.1","d1.3","d2.7","f2","f0","d3.1","f1","d4.3","d5.4","d7.7","f4","f3","f7","f5","d6.1","f6","d6.1","f6","d6.1","f6"],"name":"拜年的亲戚"},{"g":".q.hqq...","it":["mz","yx","yc","qc","ym","dan","dp","dan"],"o":22,"k":23,"s":["d0.1","f0","d0.1","f0","d0.1","f0","d1.1","d2.3","f2","d4.3","f1","d2.1","f2","f4","d5.1","d7.3","d3.4","f3","f7","f5","d6.3","f6"],"name":"元宵灯会"},{"g":"qq.qhq.h.","it":["dan","mz","yc","yw","tb","yx","ou","yc"],"o":24,"k":25,"s":["d0.0","d1.1","f1","d1.1","f1","f0","d1.0","f1","d2.0","f2","d2.0","f2","d3.0","d4.1","d5.3","d6.4","f3","f6","f5","f4","d7.0","f7","d7.0","f7"],"name":"团圆年夜饭"}];


var INK = '#3b1d14';
var ZOD = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
/* 春节（正月初一）日期表；生肖按日期计算，不写死 */
var LNY = { 2024: [2, 10], 2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28] };
var NUMCN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五'];
function festInfo(now) {
  now = now || new Date(); var day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000, y = now.getFullYear();
  function lny(Y) { var d = LNY[Y]; return d ? Date.UTC(Y, d[0] - 1, d[1]) / 86400000 : null; }
  function zz(Y) { return ZOD[((Y - 4) % 12 + 12) % 12]; }
  var cur = lny(y);
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: zz(Yf), show: zz(Yf), text: zz(Yf) + '年 · 火锅天天开涮', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1, start = lny(Y), nxt = lny(Y + 1), zod = zz(Y), nz = zz(Y + 1);
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 年夜饭涮起来', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · 涮出红火' + nz + '年', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年围炉涮锅', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 火锅天天开涮', phase: 'year', days: -1 };
}

/* ---------- 食材绘制（程序绘制，s=尺寸，ck=熟度 0..1，burnt=煮老） ---------- */
function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function f(c) { return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
function mixc(a, b, k) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); function c(s) { return Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k); } return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')'; }
function blob(n, r, wob, ph) { ctx.beginPath(); for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, rr = r * (1 + Math.sin(a * 5 + ph) * wob); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
function inkFill(fill, lw) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw || 3; ctx.strokeStyle = INK; ctx.stroke(); }
function drawFood(k, x, y, s, o) {
  o = o || {}; var ck = o.ck || 0, bt = o.burnt ? 1 : 0; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); var sc = s / 100; ctx.scale(sc, sc); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  var lw = 3.2 / Math.max(0.5, sc) * 0.9; if (lw > 5) lw = 5;
  function C(raw, cooked) { var c = mixc(raw, cooked, ck); return bt ? mixc(raw, '#3a2a20', 0.75) : c; }
  ctx.fillStyle = 'rgba(30,10,5,0.25)'; ctx.beginPath(); ctx.ellipse(4, 30, 40, 14, 0, 0, 7); ctx.fill();
  if (k === 'qc') { // 青菜：油亮叶片 + 白梗
    for (var i = -1; i <= 1; i++) { ctx.save(); ctx.rotate(i * 0.45); ctx.beginPath(); ctx.ellipse(0, -14, 17, 30, 0, 0, 7); inkFill(C('#5ccf6a', '#2f9a4a'), lw); ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -34); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 20, 13, 16, 0, 0, 7); inkFill(C('#f4f7e6', '#d9e8b8'), lw);
  } else if (k === 'mz') { // 毛肚：米灰色褶皱片
    ctx.beginPath(); for (var a = 0; a <= 40; a++) { var px = -38 + a * 1.9, py = -24 + Math.sin(a * 1.3) * 4; ctx.lineTo(px, py); } for (a = 40; a >= 0; a--) { px = -38 + a * 1.9; py = 22 + Math.sin(a * 1.3 + 1) * 4; ctx.lineTo(px, py); } ctx.closePath(); inkFill(C('#d9cfb8', '#efe6d0'), lw);
    ctx.fillStyle = C('#b8ab90', '#d8ccb0'); for (var yy = -14; yy <= 14; yy += 9) for (var xx = -30; xx <= 30; xx += 9) { ctx.beginPath(); ctx.arc(xx + (yy % 2 ? 4 : 0), yy, 2.6, 0, 7); ctx.fill(); }
  } else if (k === 'yc') { // 鸭肠：卷曲长条
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.beginPath(); for (a = 0; a <= 30; a++) { var t2 = a / 30 * Math.PI * 3.4; ctx.lineTo(-34 + a * 2.3, Math.sin(t2) * 18); } ctx.stroke();
    ctx.strokeStyle = C('#f2c2b0', '#f7e2d2'); ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineCap = 'butt';
  } else if (k === 'fn' || k === 'yr') { // 肥牛 / 羊肉卷：大理石纹肉卷
    var meat = k === 'fn' ? ['#e8536a', '#a8644e'] : ['#c2343e', '#8a4a3a'];
    ctx.save(); ctx.rotate(-0.25); ctx.beginPath(); ctx.ellipse(0, 0, 40, 26, 0, 0, 7); inkFill(C(meat[0], meat[1]), lw);
    ctx.strokeStyle = C('#fff4f0', '#f3e2d6'); ctx.lineWidth = 5; ctx.beginPath(); for (a = 0; a < 26; a++) { var rr = 4 + a * 1.2, an = a * 0.55; ctx.lineTo(Math.cos(an) * rr * 1.45, Math.sin(an) * rr * 0.9); } ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-14, -12, 12, 5, -0.3, 0, 7); ctx.fill(); ctx.restore();
  } else if (k === 'dp') { // 豆皮结
    ctx.beginPath(); ctx.ellipse(-12, 0, 24, 14, 0.6, 0, 7); inkFill(C('#f6d36b', '#e8b84a'), lw); ctx.beginPath(); ctx.ellipse(12, 0, 24, 14, -0.6, 0, 7); inkFill(C('#f6d36b', '#e8b84a'), lw);
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 14, 0, 0, 7); inkFill(C('#e9be4d', '#d6a238'), lw);
  } else if (k === 'xh') { // 虾滑：粉色橄榄形 + 橙色纹
    ctx.beginPath(); ctx.ellipse(0, 0, 38, 24, 0.2, 0, 7); inkFill(C('#ffc0c8', '#ff9a80'), lw);
    ctx.strokeStyle = C('#ff8a6a', '#ff6a3a'); ctx.lineWidth = 4; for (i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 12, -2, 14, 0.6 * Math.PI, 0.95 * Math.PI); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-12, -10, 12, 5, 0.2, 0, 7); ctx.fill();
  } else if (k === 'wc') { // 午餐肉
    rrect(-34, -24, 68, 48, 10); inkFill(C('#f59aa0', '#e37f6a'), lw); ctx.fillStyle = C('#ffd6d8', '#f6b7a6'); for (i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-24 + (i * 23) % 50, -14 + (i * 13) % 30, 3, 0, 7); ctx.fill(); }
  } else if (k === 'xg') { // 香菇：十字花刀
    ctx.beginPath(); ctx.ellipse(0, 10, 10, 16, 0, 0, 7); inkFill(C('#f2e3c6', '#e0caa0'), lw);
    ctx.beginPath(); ctx.ellipse(0, -4, 38, 28, 0, Math.PI, 0); ctx.ellipse(0, -4, 38, 10, 0, 0, Math.PI); inkFill(C('#8a5a3a', '#6a3f24'), lw);
    ctx.strokeStyle = '#f6e7c8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-16, -22); ctx.lineTo(16, -6); ctx.moveTo(16, -22); ctx.lineTo(-16, -6); ctx.stroke();
  } else if (k === 'yw') { // 鱼丸三颗
    [[-18, 6], [18, 6], [0, -14]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 19, 0, 7); inkFill(C('#fbfbf6', '#f1ead8'), lw); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(p[0] - 6, p[1] - 7, 5, 0, 7); ctx.fill(); });
  } else if (k === 'yx') { // 鸭血块
    [[-16, 6], [16, 8], [0, -14]].forEach(function (p, j) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(j * 0.3 - 0.3); rrect(-15, -15, 30, 30, 6); inkFill(C('#8a1e2a', '#5a1418'), lw); ctx.fillStyle = 'rgba(255,255,255,0.25)'; rrect(-11, -11, 12, 6, 3); ctx.fill(); ctx.restore(); });
  } else if (k === 'ou') { // 藕片
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); inkFill(C('#f4ead2', '#e6d6b0'), lw); ctx.fillStyle = C('#c9b48a', '#b39a6a');
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); for (i = 0; i < 7; i++) { var aa = i / 7 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(aa) * 22, Math.sin(aa) * 22, 6.5, 0, 7); ctx.fill(); }
  } else if (k === 'dan') { // 鹌鹑蛋
    [[-14, 4, -0.3], [14, 0, 0.3]].forEach(function (p) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]); ctx.beginPath(); ctx.ellipse(0, 0, 18, 24, 0, 0, 7); inkFill(C('#f7efe0', '#f0e2c0'), lw); ctx.fillStyle = C('#8a6a4a', '#9a7a52'); for (var q = 0; q < 6; q++) { ctx.beginPath(); ctx.arc(-8 + (q * 7) % 16, -12 + q * 4.5, 2.6, 0, 7); ctx.fill(); } ctx.restore(); });
  } else if (k === 'tb') { // 土豆片
    [[-12, 6], [10, -4]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], 28, 22, 0.2, 0, 7); inkFill(C('#ffe39a', '#f5c860'), lw); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(p[0] - 8, p[1] - 8, 9, 4, 0.2, 0, 7); ctx.fill(); });
  } else if (k === 'ym') { // 玉米段
    rrect(-24, -32, 48, 64, 18); inkFill(C('#ffd23f', '#f2b72a'), lw); ctx.fillStyle = C('#fff0a0', '#ffd860');
    for (var r2 = 0; r2 < 6; r2++) for (var c2 = 0; c2 < 4; c2++) { rrect(-19 + c2 * 10, -27 + r2 * 9.5, 8, 7.5, 3); ctx.fill(); }
  }
  if (bt) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#1a0e08'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); }
  ctx.restore();
}
/* 筷子 */
function drawChop(x, y, a, len, open) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round';
  for (var s = -1; s <= 1; s += 2) { ctx.save(); ctx.rotate(s * (0.04 + open * 0.12)); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len); ctx.stroke(); ctx.strokeStyle = '#d8a35a'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#b83a2a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -len * 0.72); ctx.lineTo(0, -len); ctx.stroke(); ctx.restore(); }
  ctx.lineCap = 'butt'; ctx.restore();
}
function drawLock(x, y, s) { ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.arc(x, y - s * 0.45, s * 0.38, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#ffd27a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 1.0, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.14, 0, 7); ctx.fill(); ctx.fillRect(x - s * 0.05, y + s * 0.05, s * 0.1, s * 0.25); }
var LV = LEVELS.map(function (D) { return Logic.build(D); });
function timeTxt(L, i) { var f = FOOD[L.it[i]], t = f.t, h = Math.ceil(t / 2); return L.g.indexOf('h') >= 0 && h !== t ? '清' + t + ' 红' + h : t + '拍'; }

var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    this.steam = []; for (var i = 0; i < 18; i++) this.steam.push({ x: Math.random() * 720, y: Math.random() * 1500, v: 30 + Math.random() * 40, s: 30 + Math.random() * 50, p: Math.random() * 6 });
    var ks = Object.keys(FOOD); this.floaters = []; for (i = 0; i < 12; i++) this.floaters.push({ x: Math.random() * 760 - 20, y: Math.random() * 1700, v: 26 + Math.random() * 30, s: 46 + Math.random() * 26, p: Math.random() * 6, k: ks[i % ks.length] });
    this.fest = festInfo();
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); this.hist = []; this.undoFree = 3; this.hintFree = 2; this.hint = null; this.revived = false; this.ending = false; this.busy = 0; this.clock = 0; this.sel = -1; this.feast = null; this.dead = false;
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 2 : 0);
    var has = function (k) { return L.it.indexOf(k) >= 0; }, soft = L.it.some(function (k) { return FOOD[k].w; });
    this.tip = null;
    if (this.level_ <= 2 && !PF.store.get('tut' + this.level_, 0)) this.tip = 'tut' + this.level_;
    else if (L.g.indexOf('h') >= 0 && !PF.store.get('seen_red', 0)) this.tip = 'red';
    else if (soft && !PF.store.get('seen_soft', 0)) this.tip = 'soft';
    else if (has('mz') && !PF.store.get('seen_mz', 0)) this.tip = 'mz';
    else if (has('yc') && !PF.store.get('seen_yc', 0)) this.tip = 'yc';
    this.fest = festInfo(); this.layout(); this.resetVis(); this.q = []; this.chop = null; this.pulse = 0;
    this.banner = { t: 0 }; this.pop = 0; tween(this, { pop: 1 }, 0.7, 'outBack', 0.05);
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 128;
    var n = L.n, rows = n > 4 ? 2 : 1, cols = rows === 2 ? Math.ceil(n / 2) : n;
    this.slotW = Math.min(150, Math.floor(640 / cols)); this.slotH = rows === 2 ? 92 : 112;
    this.trayH = rows * this.slotH + 28; this.trayY = this.toolY - 44 - this.trayH;
    var top = SAFE_TOP + 270 + (this.tip ? 92 : 0), bot = this.trayY - 16, ah = bot - top;
    this.D = Math.min(620, ah, 660); this.cx = W / 2; this.cy = top + ah / 2;
    this.grid = this.D * 0.64; this.cs = this.grid / 3;
    this.slots = []; for (var i = 0; i < n; i++) { var r = rows === 2 ? (i < cols ? 0 : 1) : 0, c = rows === 2 ? (r ? i - cols : i) : i, inRow = rows === 2 ? (r ? n - cols : cols) : n;
      this.slots.push({ x: W / 2 + (c - (inRow - 1) / 2) * this.slotW, y: this.trayY + 14 + this.slotH * (r + 0.5) }); }
  },
  cellXY: function (j) { return { x: this.cx + ((j % 3) - 1) * this.cs, y: this.cy + (((j / 3) | 0) - 1) * this.cs }; },
  homeXY: function (i) { var S = this.S; if (S.loc[i] >= 0) return this.cellXY(S.loc[i]); return this.slots[i]; },
  resetVis: function () { var self = this; this.vis = this.L.it.map(function (k, i) { var p = self.homeXY(i); return { x: p.x, y: p.y, s: 1, rot: 0, ck: 0, a: 1, lift: 0, bob: Math.random() * 6 }; }); this.syncCook(true); },
  syncCook: function (instant) { var L = this.L, S = this.S; for (var i = 0; i < L.n; i++) { var v = this.vis[i], tgt = 0; if (S.loc[i] >= 0) { var T = Logic.time(L, i, S.loc[i]); tgt = clamp(1 - S.r[i] / T, 0, 1); } else if (S.loc[i] === -2) tgt = 1; if (instant) v.ck = tgt; else tween(v, { ck: tgt }, 0.4); } },
  buttons: function () {
    var self = this, y = this.toolY, sz = 96, gap = 150, x0 = W / 2 - gap * 1.5 - sz / 2;
    this.bUndo = Button({ name: 'tool_undo', x: x0, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '退一步', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: x0 + gap, y: y, w: sz, h: sz, round: true, color: 'orange', toolLabel: '提示', onTap: function () { self.useHint(); },
      icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy - s * 0.08, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); rrect(x - s * 0.13, yy + s * 0.2, s * 0.26, s * 0.16, 4); ctx.fill(); ctx.stroke(); } });
    this.bWait = Button({ name: 'tool_wait', x: x0 + gap * 2, y: y, w: sz, h: sz, round: true, color: 'green', toolLabel: '等一拍', onTap: function () { self.act({ a: 'w' }); },
      icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy, s * 0.36, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy - s * 0.24); ctx.moveTo(x, yy); ctx.lineTo(x + s * 0.17, yy + s * 0.08); ctx.stroke(); ctx.lineCap = 'butt'; } });
    this.bRe = Button({ name: 'tool_restart', x: x0 + gap * 3, y: y, w: sz, h: sz, round: true, color: 'pink', toolLabel: '重来', onTap: function () { if (!self.ending) startRun({ level: self.level_ }); },
      icon: function (x, yy, s) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, yy, s * 0.3, 0.6, 5.6); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * 0.18, yy - s * 0.42); ctx.lineTo(x + s * 0.42, yy - s * 0.2); ctx.lineTo(x + s * 0.12, yy - s * 0.1); ctx.closePath(); ctx.fill(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint, this.bWait, this.bRe];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  stat: function () { return Logic.status(this.L, this.S, this.budget); },
  sched: function (d, fn) { this.q.push({ at: this.clock + d, fn: fn }); },
  /* ---------- 输入 ---------- */
  hitItem: function (p) { var L = this.L, S = this.S, best = -1, bd = 1e9; for (var i = 0; i < L.n; i++) { if (S.loc[i] === -2) continue; var h = this.homeXY(i), r = S.loc[i] >= 0 ? this.cs * 0.48 : Math.min(this.slotW, this.slotH) * 0.5, d = Math.hypot(p.x - h.x, p.y - h.y); if (d < r && d < bd) { bd = d; best = i; } } return best; },
  hitCell: function (p) { for (var c = 0; c < this.L.cells.length; c++) { var j = this.L.cells[c], q = this.cellXY(j); if (Math.abs(p.x - q.x) < this.cs * 0.5 && Math.abs(p.y - q.y) < this.cs * 0.5) return j; } return -1; },
  touchStart: function (p) {
    if (E.scene !== 'play' || this.ending || this.clock < this.busy) return; var L = this.L, S = this.S;
    var i = this.hitItem(p);
    if (i >= 0 && S.loc[i] >= 0) { // 锅里的食材：熟了就捞
      if (S.r[i] > 0) { toast(FOOD[L.it[i]].n + '还要煮 ' + S.r[i] + ' 拍'); this.wobble(i); sfx('bump', 0.4); return; }
      this.act({ a: 'f', i: i }); return;
    }
    if (i >= 0 && S.loc[i] === -1) { // 菜盘里的食材：选中
      if (this.sel === i) { this.sel = -1; sfx('tap', 0.4); return; }
      var free = this.freeCells(); if (!free.length) { toast('锅里没有空格了，先捞起熟了的'); sfx('bump', 0.4); this.wobble(i); return; }
      this.sel = i; sfx('tap', 0.6); tween(this.vis[i], { lift: 1 }, 0.25, 'outBack');
      var types = {}; free.forEach(function (j) { types[L.g[j]] = j; }); var tk = Object.keys(types);
      if (tk.length === 1) { this.act({ a: 'd', i: i, j: free[0] }); }
      return;
    }
    var j = this.hitCell(p);
    if (j >= 0 && this.sel >= 0) { if (Logic.cellFree(L, S, j)) this.act({ a: 'd', i: this.sel, j: j }); else toast('这一格有食材了'); return; }
  },
  freeCells: function () { var L = this.L, S = this.S; return L.cells.filter(function (j) { return Logic.cellFree(L, S, j); }); },
  wobble: function (i) { var v = this.vis[i]; v.rot = 0.3; tween(v, { rot: 0 }, 0.5, 'outElastic'); },
  act: function (a) {
    var self = this, L = this.L, S = this.S; if (this.ending || this.stat() !== 'play' || this.clock < this.busy) return false;
    var why = Logic.check(L, S, a);
    if (why === 'urgent') { var u = Logic.urgent(L, S); if (!(u.length > 1 && a.a === 'f')) { toast(FOOD[L.it[u[0]]].n + '熟透了，这一拍必须先捞！'); this.wobble(u[0]); sfx('warn', 0.6); this.flashUrg = 1; tween(this, { flashUrg: 0 }, 0.8); return false; } }
    else if (why) { if (why === 'raw') toast('还没熟'); else if (why === 'full') toast('这一格有食材了'); return false; }
    if (a.a === 'w' && !S.loc.some(function (x) { return x >= 0; })) { toast('锅里还没有食材，先点菜盘下锅'); return false; }
    var before = Logic.clone(S), ev = [];
    Logic.apply(L, S, a, ev, true);
    this.hist.push(before); this.hint = null; this.sel = -1;
    if (this.tip && this.tip.indexOf('tut') !== 0) { PF.store.set('seen_' + this.tip, 1); this.tip = null; this.layout(); this.snapVis(before, a); }
    else if (this.tip && S.tick >= 3) { PF.store.set(this.tip, 1); this.tip = null; this.layout(); this.snapVis(before, a); }
    this.playEvents(ev, before); this.checkDead(); return true;
  },
  snapVis: function (S0) { var self = this; this.vis.forEach(function (v, i) { var p = S0.loc[i] >= 0 ? self.cellXY(S0.loc[i]) : self.slots[i]; v.x = p.x; v.y = p.y; }); },
  checkDead: function () { var st = this.stat(); if (st !== 'play') { this.dead = false; return; } var r = Logic.solve(this.L, this.S, 40000, this.budget - this.S.tick); this.dead = !(r.ok && r.path.length <= this.budget - this.S.tick) && !r.cap; },
  playEvents: function (ev, S0) {
    var self = this, L = this.L, S = this.S, dur = 0.32;
    this.pulse = 1; tween(this, { pulse: 0 }, 0.5, 'outCubic');
    ev.forEach(function (e) {
      if (e.k === 'drop') { var v = self.vis[e.i], c = self.cellXY(e.j); sfx('drop', 0.8); v.lift = 0;
        tween(v, { x: c.x, y: c.y }, 0.3, 'inOutSine', 0, function () { ring(c.x, c.y, 10, self.cs * 0.55, 'rgba(255,240,200,0.9)', 0.45, 6); burst(c.x, c.y, 10, ['#fff3d0', '#ffd27a', '#ff8a5a'], 220, 5, 0); v.s = 0.8; tween(v, { s: 1 }, 0.35, 'outBack'); });
        v.arc = { t: 0 }; tween(v.arc, { t: 1 }, 0.3, 'linear'); }
      else if (e.k === 'fish') { var v2 = self.vis[e.i], c2 = self.cellXY(e.j), home = self.slots[e.i];
        self.chop = { x: c2.x + 30, y: c2.y - 20, a: 0.5, open: 1, t: 0 }; tween(self.chop, { open: 0 }, 0.15); tween(self.chop, { y: c2.y - 120, x: c2.x + 60 }, 0.3, 'outCubic', 0.15, function () { self.chop = null; });
        sfx(e.served ? 'serve' : 'dip', 0.8); burst(c2.x, c2.y, 12, ['#fff', '#ffe2a0', '#ff9a5a'], 260, 5, 200);
        if (e.served) { floatText(c2.x, c2.y - 40, '刚刚好！', '#fff2c0', 34, 0.9); tween(v2, { x: home.x, y: home.y }, 0.42, 'inOutSine', 0.12); }
        else { var dn = L.dips[e.i] - S.dl[e.i], tx = L.it[e.i] === 'mz' ? ['七上', '八下', '再一下'][Math.min(2, dn - 1)] : '涮一下'; floatText(c2.x, c2.y - 40, tx + ' ' + dn + '/' + L.dips[e.i], '#ffffff', 32, 0.9); tween(v2, { x: home.x, y: home.y }, 0.4, 'inOutSine', 0.12); }
        dur = 0.5; }
      else if (e.k === 'wait') { sfx('bubble', 0.7); }
      else if (e.k === 'ready') { (function (i) { self.sched(0.3, function () { var c3 = self.cellXY(S.loc[i] >= 0 ? S.loc[i] : 4); if (S.loc[i] >= 0) { floatText(c3.x, c3.y - 50, '熟了！', '#ffe14d', 34, 0.8); ring(c3.x, c3.y, 20, self.cs * 0.6, '#ffe14d', 0.5, 6); sfx('ready', 0.6); } }); })(e.i); }
      else if (e.k === 'burnt') { (function (i) { self.sched(0.35, function () { var c4 = self.cellXY(S.loc[i]); floatText(c4.x, c4.y - 50, '煮老了…', '#cccccc', 36, 1.2); burst(c4.x, c4.y, 18, ['#555', '#888', '#333'], 200, 9, -120); shake(10); }); })(e.i); }
    });
    this.sched(0.05, function () { self.syncCook(false); });
    this.busy = this.clock + Math.min(0.28, dur);
    this.sched(dur + 0.05, function () { self.checkEnd(); });
  },
  checkEnd: function () {
    if (this.ending) return; var st = this.stat(), self = this;
    if (st === 'win') { this.ending = true; this.winSeq(); }
    else if (st === 'out' || st === 'burnt') { this.ending = true; sfx('over', 0.6); shake(10); buzz(); self.sched(1.0, function () { self.fail(st); }); }
    else if (this.budget - this.S.tick === 2) { sfx('warn', 0.5); toast('只剩 2 拍了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    var stars = S.tick <= L.opt ? 3 : S.tick <= L.opt + 1 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.tick) * 20 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    this.feast = { k: 0, t: 0 }; tween(this.feast, { k: 1 }, 0.7, 'outBack', 0.2); sfx('feast', 0.8);
    this.sched(0.3, function () { burst(self.cx, self.cy, 46, ['#ff5a3a', '#ffd27a', '#fff', '#7fd36a'], 460, 7, 160, true); ring(self.cx, self.cy, 30, self.D * 0.6, '#fff', 0.7, 10); flash(0.4); });
    var wish = ['热气腾腾', '红红火火', '团团圆圆', '吃好喝好', '暖暖和和', '万事顺意'][this.level_ % 6]; if (this.fest.phase !== 'year') wish = this.fest.show + '年' + wish;
    var last = this.level_ >= LV.length;
    this.sched(2.2, function () { levelWin({ title: '这桌上齐啦', stars: stars, lines: [L.name + ' · ' + wish, '用了 ' + S.tick + ' 拍（最少 ' + L.opt + ' 拍）'], next: !last, nextLabel: '下一桌', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); });
  },
  fail: function (st) { this.failSt = st; E.score = 10 * this.level_ + Logic.served(this.L, this.S) * 10; gameOver({ title: st === 'burnt' ? '食材煮老了' : '客人等不及了', scoreLabel: '本桌得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) }); },
  overExtra: function (x, y) { T('上桌 ' + Logic.served(this.L, this.S) + ' / ' + this.L.n + ' 样 · 最少 ' + this.L.opt + ' 拍可上齐', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () {   // 回到还来得及的那一拍，再多给 3 拍
    this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0;
    while (this.hist.length) { var ok = this.S.burnt == null && Logic.solve(this.L, this.S, 60000, this.budget - this.S.tick).ok; if (ok) break; this.S = this.hist.pop(); }
    this.S.burnt = null; this.resetVis(); this.checkDead(); floatText(W / 2, this.cy, '多给 3 拍！', '#ffe14d', 44); sfx('serve', 0.5);
  },
  restartOpt: function () { return { level: this.level_ }; },
  undo: function () {
    var self = this; if (this.ending) return; var h = this.hist[this.hist.length - 1]; if (!h) { toast('还没有可以退回的动作'); return; }
    var go = function () { self.hist.pop(); self.S = h; self.hint = null; self.sel = -1; self.q = []; self.busy = 0; self.resetVis(); self.checkDead(); sfx('dip', 0.4); self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能退一步'); }); else toast('退一步次数用完了');
    this.refreshBtns();
  },
  nextBest: function () {
    var L = this.L, S = this.S, h = S.hist.join(' '), sol = L.sol.join(' ');
    if (sol.indexOf(h) === 0 && S.hist.length < L.sol.length && (h === '' || sol.length === h.length || sol[h.length] === ' ')) return Logic.dec(L.sol[S.hist.length]);
    var r = Logic.solve(L, S, 200000, this.budget - S.tick); return r.ok && r.path.length ? Logic.dec(r.path[0]) : null;
  },
  actText: function (a) { var L = this.L; if (a.a === 'w') return '点「等一拍」让锅再煮一拍'; if (a.a === 'f') return '把' + FOOD[L.it[a.i]].n + '捞起来'; return '把' + FOOD[L.it[a.i]].n + '下到' + (L.g[a.j] === 'h' ? '红汤' : '清汤') + '格'; },
  useHint: function () {
    var self = this; if (this.ending) return;
    var go = function () { var a = self.nextBest(); if (!a) { toast('这样上不齐了，退一步试试'); return; } self.hint = a; toast('试试：' + self.actText(a)); sfx('click'); };
    if (this.hintFree > 0) { this.hintFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能获得提示'); }); else toast('提示次数用完了');
    this.refreshBtns();
  },
  sidebarReward: function () { toast('今天每桌多 2 拍'); },
  update: function (dt) {
    this.clock += dt; if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.8) this.banner = null; }
    if (this.feast) this.feast.t += dt;
    this.q.sort(function (a, b) { return a.at - b.at; }); while (this.q.length && this.q[0].at <= this.clock) this.q.shift().fn();
    this.updAmb(dt);
  },
  idle: function (dt) { this.updAmb(dt); if (this.feast) this.feast.t += dt; },
  updAmb: function (dt) {
    if (!this.steam) return; for (var i = 0; i < this.steam.length; i++) { var p = this.steam[i]; p.y -= p.v * dt; p.p += dt; if (p.y < -80) { p.y = H + 60; p.x = Math.random() * 720; } }
    for (i = 0; i < this.floaters.length; i++) { var f = this.floaters[i]; f.y += f.v * dt; f.p += dt; if (f.y > H + 60) { f.y = -60; f.x = Math.random() * 760 - 20; } }
  },
  titleUpdate: function (dt) { this.updAmb(dt); },
  titleDecor: function (t) {
    for (var i = 0; i < this.floaters.length; i++) { var f = this.floaters[i]; drawFood(f.k, f.x + Math.sin(f.p) * 16, f.y, f.s, { rot: Math.sin(f.p * 0.7) * 0.4, alpha: 0.5 }); }
    this.drawSteam(0.5);
    var fs = this.fest || festInfo(), ly = Math.max(SAFE_TOP + 230, H * 0.27), by = Math.min(H * 0.6, H - 430) - 92, y = (ly + 150 + by) / 2;
    ctx.font = 'bold 28px ' + FONT; var tw = ctx.measureText(fs.text).width, w = tw + 130, x0 = W / 2 - w / 2;
    ctx.fillStyle = 'rgba(59,29,20,0.86)'; rrect(x0, y - 32, w, 64, 32); ctx.fill(); ctx.strokeStyle = 'rgba(255,196,80,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#d8281c'; ctx.beginPath(); ctx.arc(x0 + 38, y, 24, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 3; ctx.stroke(); T(fs.show, x0 + 38, y + 1, 26, '#fff', 'center', false);
    T(fs.text, x0 + 86 + tw / 2, y + 1, 28, '#fff3dc', 'center', false);
  },
  drawSteam: function (a) { for (var i = 0; i < this.steam.length; i++) { var p = this.steam[i], k = clamp(1 - p.y / H, 0, 1); ctx.globalAlpha = a * 0.18 * Math.sin(k * Math.PI); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.p) * 30, p.y, p.s * (0.6 + k), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再涮 · 第 ' + this.lvl + ' 桌' : '开涮 · 第 ' + this.lvl + ' 桌'; },
  bestText: function () { var n = 0, s = 0; for (var k in this.stars) { n++; s += this.stars[k]; } return n ? '已招待 ' + n + ' 桌 · 共 ' + s + ' 颗星' : ''; },
  restartLabel: '重来本桌',
  codexLabel: '选桌',
  codexCells: function () { var out = [], n = LV.length, cw = 122, gx = 12, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(130, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('选桌 · 今晚的客人', W / 2, SAFE_TOP + 46, 50, '#fff', 'center', INK); var n = 0; for (var q in this.stars) n++; T('已招待 ' + n + ' / ' + LV.length + ' 桌', W / 2, SAFE_TOP + 102, 26, '#ffd27a', 'center', INK);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = EASE.outBack(clamp(k * 1.8 - i * 0.02, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? 'rgba(216,40,28,0.95)' : 'rgba(255,243,220,0.95)') : 'rgba(59,29,20,0.72)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? INK : 'rgba(255,255,255,0.3)'; ctx.stroke();
      if (open) { var L = LV[i], cur = lv === this.lvl; drawFood(L.it[L.it.length - 1], 0, -c.h * 0.14, c.h * 0.5, { ck: st ? 1 : 0 });
        T('' + lv, -c.w / 2 + 20, -c.h / 2 + 20, 22, '#fff', 'center', INK);
        T(L.name.length > 5 ? L.name.slice(0, 5) : L.name, 0, c.h * 0.17, 19, cur ? '#fff' : INK, 'center', false);
        for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ffc531' : (cur ? 'rgba(255,255,255,0.35)' : 'rgba(59,29,20,0.22)'); starPath((j - 1) * 24, c.h / 2 - 15, 10, -Math.PI / 2); ctx.fill(); } }
      else drawLock(0, 4, 24);
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先招待好前面的客人'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, self = this, i;
    drawCover(IMG.bg_game); this.drawSteam(0.35);
    T('第 ' + this.level_ + ' 桌 · ' + L.name, W / 2, this.hudY + 42, 38, '#fff', 'center', INK);
    /* 拍数 + 上桌 */
    var y0 = this.hudY + 92, left = this.budget - S.tick, warn = left <= 2 && !this.ending;
    ctx.fillStyle = warn ? 'rgba(200,40,30,0.94)' : 'rgba(59,29,20,0.88)'; rrect(36, y0, 420, 66, 33); ctx.fill(); ctx.strokeStyle = warn ? '#ffd27a' : 'rgba(255,196,80,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    T('已用 ' + S.tick + ' / ' + this.budget + ' 拍', 168, y0 + 34, 27, '#fff3dc', 'center', false);
    ctx.fillStyle = '#ffc531'; starPath(318, y0 + 33, 15, -Math.PI / 2); ctx.fill(); T(L.opt + ' 拍', 378, y0 + 34, 25, '#ffd27a', 'center', false);
    ctx.fillStyle = 'rgba(255,243,220,0.94)'; rrect(468, y0, 216, 66, 33); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    var sv = Logic.served(L, S); T('上桌 ' + sv + ' / ' + L.n, 576, y0 + 34, 26, INK, 'center', false);
    this.drawTimeline(t);
    if (this.dead && !this.ending) { var dy = this.hudY + 252; ctx.fillStyle = 'rgba(200,40,30,0.95)'; rrect(W / 2 - 200, dy, 400, 36, 18); ctx.fill(); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2; ctx.stroke(); T('照这样拍数不够了，退一步试试', W / 2, dy + 19, 21, '#fff', 'center', false); }
    /* 锅 */
    var k = this.pop, D = this.D, cx = this.cx, cy = this.cy, R = D / 2, pu = this.pulse || 0;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); ctx.translate(cx, cy); var ks = (0.9 + 0.1 * clamp(k, 0, 1.1)) * (1 + pu * 0.012); ctx.scale(ks, ks); ctx.translate(-cx, -cy);
    ctx.fillStyle = 'rgba(20,6,2,0.45)'; ctx.beginPath(); ctx.ellipse(cx + 10, cy + 22, R + 14, R + 8, 0, 0, 7); ctx.fill();
    for (var e2 = -1; e2 <= 1; e2 += 2) { ctx.fillStyle = INK; rrect(cx + e2 * (R + 4) - 30, cy - 20, 60, 40, 14); ctx.fill(); ctx.fillStyle = '#c98a3a'; rrect(cx + e2 * (R + 4) - 24, cy - 14, 48, 28, 10); ctx.fill(); }
    var gp = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.2, cx, cy, R + 8); gp.addColorStop(0, '#e8b05a'); gp.addColorStop(0.7, '#b8742c'); gp.addColorStop(1, '#6a3a14');
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, 7); ctx.fill(); ctx.fillStyle = gp; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a120a'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * 0.88, 0, 7); ctx.clip();
    var gs = this.grid, cs = this.cs, gx0 = cx - gs / 2, gy0 = cy - gs / 2;
    // 汤底：九宫格外圈是铜锅底的红油（装饰），格子里按类型画清汤/红汤/铜盖
    var gr = ctx.createRadialGradient(cx, cy, 10, cx, cy, R); gr.addColorStop(0, '#6a3a1a'); gr.addColorStop(1, '#2a1208'); ctx.fillStyle = gr; ctx.fillRect(cx - R, cy - R, D, D);
    for (var j = 0; j < 9; j++) this.drawCell(j, t);
    // 九宫格隔板
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath();
    for (var g2 = 0; g2 <= 3; g2++) { ctx.moveTo(gx0 + g2 * cs, gy0 - (g2 % 3 ? R : 0)); ctx.lineTo(gx0 + g2 * cs, gy0 + gs + (g2 % 3 ? R : 0)); ctx.moveTo(gx0 - (g2 % 3 ? R : 0), gy0 + g2 * cs); ctx.lineTo(gx0 + gs + (g2 % 3 ? R : 0), gy0 + g2 * cs); }
    ctx.stroke(); ctx.strokeStyle = '#d9a25a'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineCap = 'butt';
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,230,170,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R - 6, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
    ctx.restore();
    /* 菜盘托 */
    var ty = this.trayY; ctx.fillStyle = 'rgba(20,6,2,0.35)'; rrect(28, ty + 8, W - 56, this.trayH, 28); ctx.fill();
    var gt = ctx.createLinearGradient(0, ty, 0, ty + this.trayH); gt.addColorStop(0, '#8a5530'); gt.addColorStop(1, '#5e3418'); ctx.fillStyle = INK; rrect(22, ty - 4, W - 44, this.trayH + 8, 30); ctx.fill(); ctx.fillStyle = gt; rrect(28, ty, W - 56, this.trayH, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.18)'; ctx.lineWidth = 2; for (i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(40, ty + i * this.trayH / 6); ctx.lineTo(W - 40, ty + i * this.trayH / 6 + 4); ctx.stroke(); }
    for (i = 0; i < L.n; i++) this.drawSlot(i, t);
    /* 食材 */
    var order = []; for (i = 0; i < L.n; i++) order.push(i); order.sort(function (a, b) { return (self.vis[a].lift || 0) - (self.vis[b].lift || 0); });
    order.forEach(function (i) { self.drawItem(i, t); });
    for (i = 0; i < L.n; i++) this.drawSlotLabel(i);
    if (this.chop) drawChop(this.chop.x, this.chop.y, this.chop.a, 150, this.chop.open);
    /* 工具按钮文字 */
    var bs = [this.bUndo, this.bHint, this.bWait, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 14, 22, '#fff', 'center', INK);
    if (this.hint && this.hint.a === 'w' && !this.ending) { var b = this.bWait; ctx.strokeStyle = 'rgba(255,225,77,' + (0.5 + 0.5 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 12, 0, 7); ctx.stroke(); }
    /* 新手 / 新食材提示 */
    var tipY = SAFE_TOP + 270 + 86;
    var TIPS = { tut1: ['点菜盘里的肥牛下锅；每做一个动作＝过 1 拍', '肥牛要煮 2 拍：没事做就点「等一拍」，熟了点它捞起'],
      tut2: ['一只手一次只能做一件事：下锅、捞起、等一拍', '先下煮得久的，再下煮得快的，让它们错开熟'],
      red: ['新锅格 · 红汤（红色格）：火更旺，时间减半', '同一样菜放清汤还是红汤，熟的拍子不一样'],
      soft: ['新食材 · 耐煮（带「耐」字）：熟了可以多等 1 拍', '其它食材熟了下一拍就得捞，不然煮老'],
      mz: ['新食材 · 毛肚：七上八下，要涮 3 次才上桌', '每次 1 拍就熟，捞起后回菜盘，再下锅'],
      yc: ['新食材 · 鸭肠：要涮 2 次才上桌', '每次 1 拍就熟，拿来填空档正合适'] };
    if (this.tip && TIPS[this.tip]) this.tipBox(tipY, TIPS[this.tip][0], TIPS[this.tip][1]);
    if (this.tip && this.tip.indexOf('tut') === 0 && !this.ending && !this.hint) { var a0 = this.nextBest(); if (a0) this.drawHand(a0, t); }
    if (this.hint && this.hint.a !== 'w' && !this.ending) this.drawHand(this.hint, t);
    /* 上齐了：一桌人开吃 */
    if (this.feast) { var fe = this.feast, fk = fe.k; ctx.save(); ctx.globalAlpha = clamp(fk, 0, 1); ctx.fillStyle = 'rgba(59,29,20,0.9)'; rrect(W / 2 - 230, cy - 70, 460, 140, 34); ctx.fill(); ctx.strokeStyle = '#ffc531'; ctx.lineWidth = 5; ctx.stroke(); ctx.translate(W / 2, cy); ctx.scale(fk, fk); T('上齐啦 · 开吃！', 0, -14, 50, '#ffe14d', 'center', INK); T('火候刚刚好', 0, 40, 28, '#fff3dc', 'center', false); ctx.restore(); }
    if (this.banner) { var bn = this.banner, ba = clamp(Math.min(bn.t / 0.25, (1.8 - bn.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(bn.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, this.cy); ctx.scale(bk, bk);
      ctx.fillStyle = 'rgba(59,29,20,0.94)'; rrect(-260, -76, 520, 152, 30); ctx.fill(); ctx.strokeStyle = '#ffc531'; ctx.lineWidth = 5; ctx.stroke(); T('第 ' + this.level_ + ' 桌 · ' + L.name, 0, -22, 42, '#fff', 'center', false); T(L.n + ' 样菜 · 最少 ' + L.opt + ' 拍上齐', 0, 34, 28, '#ffd27a', 'center', false); ctx.restore(); ctx.globalAlpha = 1; }
  },
  drawCell: function (j, t) {
    var L = this.L, S = this.S, c = this.cellXY(j), cs = this.cs, x = c.x - cs / 2, y = c.y - cs / 2, tp = L.g[j];
    if (tp === '.') { var gl = ctx.createLinearGradient(x, y, x, y + cs); gl.addColorStop(0, '#7a4a22'); gl.addColorStop(1, '#4a2a12'); ctx.fillStyle = gl; ctx.fillRect(x, y, cs, cs); ctx.strokeStyle = 'rgba(255,220,160,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.x, c.y, cs * 0.28, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,220,160,0.35)'; ctx.beginPath(); ctx.arc(c.x, c.y, cs * 0.07, 0, 7); ctx.fill(); return; }
    var red = tp === 'h', g = ctx.createRadialGradient(c.x - cs * 0.2, c.y - cs * 0.2, 4, c.x, c.y, cs * 0.75);
    if (red) { g.addColorStop(0, '#ff5a2a'); g.addColorStop(0.6, '#d0281a'); g.addColorStop(1, '#8a140c'); } else { g.addColorStop(0, '#fff0c4'); g.addColorStop(0.6, '#f4cd78'); g.addColorStop(1, '#d6a04a'); }
    ctx.fillStyle = g; ctx.fillRect(x, y, cs, cs);
    var seed = j * 7.3, occ = S.loc.indexOf(j) >= 0, boil = occ ? 1 : 0.5;
    for (var b = 0; b < 7; b++) { var ph = (t * (0.6 + boil * 0.6) + b * 0.37 + seed) % 1, bx = x + ((b * 37 + j * 23) % 100) / 100 * cs * 0.8 + cs * 0.1, by = y + cs * (0.9 - ph * 0.8), br = (3 + (b % 3) * 2.5) * (0.5 + ph) * (red ? 1 : 0.9);
      ctx.globalAlpha = 0.65 * Math.sin(ph * Math.PI); ctx.strokeStyle = red ? 'rgba(255,190,140,0.9)' : 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (red) { // 辣椒段、花椒
      for (b = 0; b < 4; b++) { var ax = x + cs * (0.18 + ((b * 29 + j * 11) % 64) / 100), ay = y + cs * (0.2 + ((b * 41 + j * 7) % 60) / 100) + Math.sin(t * 1.5 + b + j) * 2; ctx.save(); ctx.translate(ax, ay); ctx.rotate(b + j); ctx.fillStyle = '#7a0a06'; rrect(-9, -4, 18, 8, 4); ctx.fill(); ctx.fillStyle = '#3a6a1a'; ctx.fillRect(7, -2, 4, 4); ctx.restore(); }
      ctx.fillStyle = '#4a1a0a'; for (b = 0; b < 5; b++) { ctx.beginPath(); ctx.arc(x + cs * (0.15 + ((b * 53 + j * 5) % 70) / 100), y + cs * (0.15 + ((b * 31 + j * 13) % 70) / 100), 2.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,200,80,0.25)'; ctx.beginPath(); ctx.ellipse(c.x - cs * 0.15, c.y - cs * 0.22, cs * 0.2, cs * 0.06, -0.3, 0, 7); ctx.fill();
    } else { // 枸杞、葱花、红枣
      for (b = 0; b < 4; b++) { ctx.fillStyle = b % 2 ? '#e8402a' : '#5cb04a'; ctx.beginPath(); ctx.ellipse(x + cs * (0.18 + ((b * 37 + j * 19) % 64) / 100), y + cs * (0.18 + ((b * 23 + j * 29) % 64) / 100) + Math.sin(t * 1.3 + b) * 2, b % 2 ? 5 : 4, b % 2 ? 3.5 : 4, b, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(c.x - cs * 0.15, c.y - cs * 0.22, cs * 0.2, cs * 0.06, -0.3, 0, 7); ctx.fill();
    }
    // 选中食材时：空格亮起并显示这一格要煮几拍
    if (this.sel >= 0 && !occ) { var tt = Logic.time(L, this.sel, j), pa = 0.55 + 0.45 * Math.sin(t * 6); ctx.strokeStyle = 'rgba(255,255,255,' + pa + ')'; ctx.lineWidth = 6; ctx.setLineDash([12, 8]); ctx.strokeRect(x + 10, y + 10, cs - 20, cs - 20); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(59,29,20,0.82)'; rrect(c.x - 44, c.y - 22, 88, 44, 22); ctx.fill(); T(tt + ' 拍熟', c.x, c.y + 1, 24, '#fff', 'center', false); }
    if (this.hint && this.hint.a === 'd' && this.hint.j === j) { ctx.strokeStyle = 'rgba(255,225,77,' + (0.5 + 0.5 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 7; ctx.strokeRect(x + 6, y + 6, cs - 12, cs - 12); }
    // 角标：清/红
    ctx.fillStyle = red ? 'rgba(90,10,6,0.75)' : 'rgba(120,80,20,0.6)'; rrect(x + 8, y + 8, 34, 26, 8); ctx.fill(); T(red ? '红' : '清', x + 25, y + 22, 18, '#fff', 'center', false);
  },
  drawSlot: function (i, t) {
    var L = this.L, S = this.S, s = this.slots[i], w = this.slotW - 12, h = this.slotH - 10, x = s.x - w / 2, y = s.y - h / 2;
    ctx.fillStyle = 'rgba(20,6,2,0.3)'; ctx.beginPath(); ctx.ellipse(s.x + 3, s.y + 6, w * 0.46, h * 0.42, 0, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(s.x, s.y, w * 0.47 + 3, h * 0.43 + 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = S.loc[i] === -2 ? '#f6e3c0' : '#fffaf0'; ctx.beginPath(); ctx.ellipse(s.x, s.y, w * 0.47, h * 0.43, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2f7fa8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(s.x, s.y, w * 0.4, h * 0.36, 0, 0, 7); ctx.stroke();
  },
  drawSlotLabel: function (i) {
    var L = this.L, S = this.S, s = this.slots[i], w = this.slotW - 12, h = this.slotH - 10, y = s.y - h / 2, f = FOOD[L.it[i]];
    var lab = f.n + (f.w ? '·耐' : '') + ((f.dip || 1) > 1 ? '×' + S.dl[i] : ''); T(lab, s.x, y + h - 4, 18, '#fff', 'center', INK);
    ctx.fillStyle = S.loc[i] === -2 ? '#2bb24c' : '#d8281c'; ctx.font = 'bold 17px ' + FONT; var tt = S.loc[i] === -2 ? '已上桌' : timeTxt(L, i), tw = ctx.measureText(tt).width + 18; rrect(s.x - tw / 2, y - 6, tw, 26, 13); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke(); T(tt, s.x, y + 7, 17, '#fff', 'center', false);
  },
  drawItem: function (i, t) {
    var L = this.L, S = this.S, v = this.vis[i], k = L.it[i], inPot = S.loc[i] >= 0, served = S.loc[i] === -2, sz;
    if (served && !this.feast) { drawFood(k, v.x, v.y - 4, Math.min(this.slotH * 0.55, 62), { ck: 1, alpha: 0.95 }); ctx.fillStyle = '#2bb24c'; ctx.beginPath(); ctx.arc(v.x + this.slotW * 0.28, v.y - 8, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(v.x + this.slotW * 0.28 - 6, v.y - 8); ctx.lineTo(v.x + this.slotW * 0.28 - 1, v.y - 3); ctx.lineTo(v.x + this.slotW * 0.28 + 7, v.y - 14); ctx.stroke(); return; }
    if (served) return;
    var bob = inPot ? Math.sin(t * 3 + v.bob) * 3 : 0, lift = (v.lift || 0) * -16, arcY = v.arc && v.arc.t < 1 ? -Math.sin(v.arc.t * Math.PI) * 90 : 0;
    sz = inPot ? this.cs * 0.62 : Math.min(this.slotH * 0.62, 70); if (v.arc && v.arc.t < 1) sz = lerp(Math.min(this.slotH * 0.62, 70), this.cs * 0.62, v.arc.t);
    var x = v.x, y = v.y + bob + lift + arcY - (inPot ? 0 : 6);
    var urg = inPot && Logic.lastCall(L, S, i) && !this.ending, rdy = inPot && S.r[i] <= 0;
    if (rdy) { ctx.fillStyle = urg ? 'rgba(255,90,40,' + (0.35 + 0.25 * Math.sin(t * 10)) + ')' : 'rgba(255,225,77,0.35)'; ctx.beginPath(); ctx.arc(x, y, sz * 0.62 + Math.sin(t * 8) * 3, 0, 7); ctx.fill(); }
    if (this.sel === i) { ctx.strokeStyle = 'rgba(255,225,77,0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, sz * 0.66, 0, 7); ctx.stroke(); }
    if (this.hint && this.hint.i === i && this.hint.a !== 'w') { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, sz * 0.7, 0, 7); ctx.stroke(); }
    drawFood(k, x, y, sz, { ck: v.ck, rot: v.rot, burnt: S.burnt === i, alpha: v.a });
    if (inPot) { // 火候圈：每拍一格
      var T0 = Logic.time(L, i, S.loc[i]), done = T0 - Math.max(0, S.r[i]), rr = sz * 0.6;
      for (var q = 0; q < T0; q++) { var a0 = -Math.PI / 2 + q / T0 * Math.PI * 2 + 0.08, a1 = -Math.PI / 2 + (q + 1) / T0 * Math.PI * 2 - 0.08; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(x, y, rr, a0, a1); ctx.stroke(); ctx.strokeStyle = q < done ? (rdy ? '#7fe06a' : '#ffc531') : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, rr, a0, a1); ctx.stroke(); }
      var lbl = rdy ? (urg ? '快捞！' : '可以捞') : '还差 ' + S.r[i] + ' 拍'; ctx.font = 'bold 19px ' + FONT; var lw2 = ctx.measureText(lbl).width + 18;
      ctx.fillStyle = urg ? '#d8281c' : rdy ? '#2bb24c' : 'rgba(59,29,20,0.85)'; rrect(x - lw2 / 2, y + rr - 2, lw2, 28, 14); ctx.fill(); T(lbl, x, y + rr + 12, 19, '#fff', 'center', false);
    }
  },
  /* 火候表：未来几拍各食材什么时候熟、哪一拍必须捞（撞拍会标红） */
  drawTimeline: function (t) {
    var L = this.L, S = this.S, y = this.hudY + 176, x0 = 36, w = W - 72, h = 76, N = 9, sw = (w - 70) / N, i;
    ctx.fillStyle = 'rgba(59,29,20,0.86)'; rrect(x0, y, w, h, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,196,80,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    T('火候表', x0 + 36, y + 26, 19, '#ffd27a', 'center', false); T('拍', x0 + 36, y + 52, 17, 'rgba(255,243,220,0.7)', 'center', false);
    var marks = {}, must = {};
    for (i = 0; i < L.n; i++) if (S.loc[i] >= 0) { var a = Math.max(0, S.r[i]), b = S.r[i] + Logic.win(L, i) - 1; (marks[a] = marks[a] || []).push({ i: i, last: a === b }); if (b !== a && b >= 0) (marks[b] = marks[b] || []).push({ i: i, last: true, ghost: true }); (must[b] = must[b] || []).push(i); }
    var prev = []; if (this.sel >= 0) { var seen = {}; this.freeCells().forEach(function (j) { var tt = Logic.time(L, this.sel, j); if (!seen[tt]) { seen[tt] = 1; prev.push({ at: tt, red: L.g[j] === 'h' }); } }, this); }
    for (var q = 0; q < N; q++) {
      var sx = x0 + 70 + q * sw, cxq = sx + sw / 2, clash = (must[q] || []).length > 1;
      ctx.fillStyle = clash ? 'rgba(216,40,28,0.9)' : q === 0 ? 'rgba(255,243,220,0.22)' : 'rgba(255,243,220,0.08)'; rrect(sx + 3, y + 8, sw - 6, h - 16, 10); ctx.fill();
      T(q === 0 ? '现在' : '+' + q, cxq, y + h - 16, 15, 'rgba(255,243,220,0.75)', 'center', false);
      var ms = marks[q] || []; for (var m = 0; m < ms.length; m++) { var mk = ms[m], ox = (m - (ms.length - 1) / 2) * 16; drawFood(L.it[mk.i], cxq + ox, y + 30, 30, { ck: 1, alpha: mk.ghost ? 0.5 : 1 }); if (mk.last) { ctx.strokeStyle = '#ff6a3a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cxq + ox, y + 30, 15, 0, 7); ctx.stroke(); } }
      prev.forEach(function (p) { if (p.at === q) { ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 6); drawFood(L.it[this.sel], cxq, y + 30, 30, { ck: 1 }); ctx.globalAlpha = 1; ctx.strokeStyle = p.red ? '#ff5a2a' : '#fff0c4'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cxq, y + 30, 17, 0, 7); ctx.stroke(); ctx.setLineDash([]); } }, this);
      if (clash) T('撞拍', cxq, y + 10, 14, '#fff', 'center', false);
    }
  },
  drawHand: function (a, t) {
    var p, ph = (t * 1.2) % 1, S = this.S;
    if (a.a === 'd') p = this.sel === a.i ? this.cellXY(a.j) : this.slots[a.i];
    else if (a.a === 'f') p = this.cellXY(S.loc[a.i]);
    else { var b = this.bWait; p = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    var hx = p.x + 26, hy = p.y + 30 - Math.sin(ph * Math.PI) * 14;
    ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(hx, hy); ctx.rotate(-0.35);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(-9, -34, 18, 40, 9); ctx.fill(); ctx.stroke(); rrect(-20, 0, 46, 40, 16); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,225,77,' + (1 - ph) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, 20 + ph * 30, 0, 7); ctx.stroke();
  },
  tipBox: function (y, a, b) { ctx.fillStyle = 'rgba(59,29,20,0.93)'; rrect(36, y - 80, W - 72, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,196,80,0.85)'; ctx.lineWidth = 3; ctx.stroke(); T(a, W / 2, y - 57, 23, '#fff', 'center', false); T(b, W / 2, y - 25, 23, '#ffd27a', 'center', false); },
  info: function () { if (!this.S) return null; var S = this.S, L = this.L; return { level: this.level_, n: L.n, served: Logic.served(L, S), tick: S.tick, moves: S.tick, budget: this.budget, opt: L.opt, status: this.stat(), ended: this.ending, sel: this.sel, busy: this.clock < this.busy, dead: this.dead }; },
  /* 测试机器人：返回一次点击 */
  tapFor: function (a) {
    if (a.a === 'w') return { a: 'btn', name: 'tool_wait' };
    if (a.a === 'f') { var c = this.cellXY(this.S.loc[a.i]); return { a: 'tap', x: c.x, y: c.y }; }
    if (this.sel === a.i) { var c2 = this.cellXY(a.j); return { a: 'tap', x: c2.x, y: c2.y }; }
    var s = this.slots[a.i]; return { a: 'tap', x: s.x, y: s.y };
  },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.stat() !== 'play' || this.clock < this.busy) return null; var L = this.L, S = this.S, a = null;
    if (mode === 'bad') { // 只会傻等：先随便下一样，然后一直等（熟了被迫捞），直到拍数用完
      var u = Logic.urgent(L, S); if (u.length) a = { a: 'f', i: u[0] };
      else if (!S.loc.some(function (x) { return x >= 0; })) { for (var i = 0; i < L.n; i++) if (S.loc[i] === -1) { var fr = this.freeCells(); if (fr.length) { a = { a: 'd', i: i, j: fr[0] }; break; } } }
      else a = { a: 'w' };
      if (a && a.a === 'd' && this.sel >= 0 && this.sel !== a.i) this.sel = -1;
    } else a = this.nextBest();
    if (a && a.a !== 'd' && this.sel >= 0) this.sel = -1;
    return a ? this.tapFor(a) : null;
  },
  /* 验证器：30 关逐关用 IDA* 重新求最少拍数，必须等于记录值；标准解在拍数上限内上齐且不会煮老；生肖按日期计算 */
  verify: function () {
    var ok = 0, opt = 0, opts = [], ns = [], tot = LV.length, noBurn = 0;
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L), good = true;
      for (var k = 0; k < L.sol.length; k++) { if (!Logic.apply(L, S, Logic.dec(L.sol[k]))) { good = false; break; } if (S.burnt != null) good = false; }
      if (good) noBurn++;
      if (good && Logic.done(L, S) && S.tick === L.opt && L.opt <= L.budget) ok++;
      var r = Logic.solve(L, Logic.fresh(L), 3000000, 60); if (r.ok && r.path.length === L.opt) opt++;
      opts.push(L.opt); ns.push(L.n);
    }
    var f1 = festInfo(new Date(2026, 11, 14)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 53 && f2.phase === 'eve' && f2.show === '羊' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: ok === tot && opt === tot && noBurn === tot && LV[0].n === 1 && festOk, levels: tot, canonical_win: ok, solver_optimal_match: opt, no_burn: noBurn, opt_by_level: opts, items_by_level: ns, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], festOk: festOk };
  }
};

boot();
