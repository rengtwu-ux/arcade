/* 狮舞抢桩记 V1.0 - web */
var GAME_CFG = {"slug": "shiwu-qiangzhuang", "title": "狮舞抢桩记", "ruanzhu_name": "狮舞抢桩记游戏软件", "short_name": "狮舞抢桩记", "version": "1.0", "versionCode": 1, "package": "com.shiwu.qiangzhuang.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "shiwu-qiangzhuang", "menuBg": "bg_menu", "images": ["ball.png", "bg_game.jpg", "bg_menu.jpg", "cracker.png", "drum.png", "gong.png", "lantern.png", "lion_green.png", "lion_red.png", "logo.png", "pile.png", "pile_gold.png"], "audio": ["best", "bgm", "click", "confetti", "drum_hi", "drum_lo", "fall", "gong", "jump", "land", "lock", "over", "perfect", "warn", "win"], "about": "庙会夜晚，两头醒狮在梅花桩上斗舞。跟着鼓点跳向空桩并锁住它：轻鼓只能跳邻近的桩，重鼓可以跨过一桩。把对手逼到无桩可落，它就会滑稽地摔进彩带；踩准鼓点还能拿高星级。", "ads": {}, "intro16": "鼓点跳桩，把对手逼进彩带", "intro60": "轮流跳向空桩并锁住，轻鼓跳邻近、重鼓可跨桩；对手无桩可落就摔进彩带，踩准鼓点拿三星，共 30 关。", "genre": "休闲竞技", "theme": {"ink": "#4a0f0a", "panel": ["#fff6e0", "#ffe3a8"], "splash": ["#8a1c14", "#2a0a1e"], "shade": "30,8,24", "accent": "#e8302a", "accent2": "#f7b32b", "text": "#4a0f0a", "textSub": "#8a4a2a", "textStrong": "#e8302a", "titleTint": "rgba(255,255,255,0.0)", "chip": "rgba(74,15,10,0.85)", "glow": "rgba(247,179,43,0.75)", "toast": "rgba(74,15,10,0.92)", "clear": "#19a974", "codexTint": "rgba(30,8,24,0.55)", "overTitle": ["#ff8a6a", "#d8301f"], "winTitle": ["#ffe27a", "#f7b32b"], "splashTitle": "#f7b32b", "btn": {"orange": ["#ffe27a", "#f7b32b", "#b57a00"], "blue": ["#7fd0fa", "#2a8fd0", "#1a5a90"], "green": ["#6be8b8", "#19a974", "#0d6a48"], "pink": ["#ff9a88", "#e8302a", "#9a1a14"], "purple": ["#a07a98", "#6a3a60", "#3a1a34"], "white": ["#fffaf0", "#ffe9c0", "#b08a60"]}}, "ageText": "本游戏适合12岁以上用户。游戏为南狮庙会题材的卡通休闲竞技玩法：两头醒狮在梅花桩上轮流跳桩，失败时只会滑稽地摔进彩带，无血腥暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 12, "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 狮舞抢桩记：梅花桩上的南狮对决。每手按鼓点（轻鼓=跳邻近桩，重鼓=可跨一桩）跳向空桩并锁住它；对手无桩可落就会摔进彩带 ===== */
var LEVELS = /*LEVELS*/[{"c":5,"r":5,"p":[[2,0],[2,1],[1,2],[2,2],[4,2],[2,3],[3,3],[4,3],[0,4],[1,4]],"a":5,"b":4,"pat":"LL","d":1,"e":0.48,"bpm":100,"f":0.75},{"c":5,"r":5,"p":[[3,0],[4,0],[4,1],[1,2],[2,2],[4,2],[0,3],[1,3],[1,4],[2,4]],"a":7,"b":4,"pat":"LL","d":1,"e":0.46,"bpm":104,"f":0.75},{"c":5,"r":5,"p":[[3,0],[4,0],[2,1],[0,2],[1,2],[2,2],[4,2],[0,3],[1,3],[1,4]],"a":7,"b":2,"pat":"LL","d":1,"e":0.43,"bpm":108,"f":0.75},{"c":5,"r":6,"p":[[1,0],[3,0],[4,0],[4,1],[0,2],[1,2],[1,3],[2,3],[4,3],[0,4],[3,4]],"a":7,"b":3,"pat":"LL","d":1,"e":0.41,"bpm":112,"f":0.67},{"c":5,"r":6,"p":[[0,1],[4,1],[0,2],[1,2],[3,2],[1,3],[2,3],[3,3],[0,4],[1,4],[3,4]],"a":9,"b":4,"pat":"LL","d":1,"e":0.39,"bpm":96,"f":0.67},{"c":5,"r":6,"p":[[0,0],[2,0],[3,0],[3,1],[1,2],[2,2],[2,3],[3,3],[1,4],[4,4],[0,5],[3,5]],"a":7,"b":1,"pat":"LL","d":2,"e":0.37,"bpm":100,"f":0.67},{"c":5,"r":6,"p":[[0,0],[4,0],[1,1],[3,1],[4,1],[0,3],[3,3],[1,4],[2,4],[3,4],[0,5],[4,5]],"a":9,"b":0,"pat":"LLL","d":2,"e":0.35,"bpm":104,"f":0.67},{"c":5,"r":6,"p":[[1,0],[3,0],[1,1],[0,2],[1,2],[1,3],[2,3],[4,3],[2,4],[3,4],[4,4],[0,5]],"a":8,"b":2,"pat":"LL","d":2,"e":0.32,"bpm":108,"f":0.67},{"c":5,"r":6,"p":[[2,0],[0,1],[1,1],[3,1],[4,2],[2,3],[3,3],[4,3],[0,4],[2,4],[4,4],[2,5],[4,5]],"a":9,"b":1,"pat":"LLL","d":2,"e":0.3,"bpm":112,"f":0.67},{"c":5,"r":6,"p":[[1,0],[2,0],[3,0],[1,1],[2,1],[0,2],[1,2],[2,2],[3,2],[4,2],[1,3],[3,4],[3,5]],"a":10,"b":9,"pat":"LL","d":2,"e":0.28,"bpm":96,"f":0.67},{"c":5,"r":6,"p":[[0,0],[1,0],[3,0],[0,2],[1,2],[3,2],[1,3],[3,3],[0,4],[1,4],[2,4],[4,4],[2,5],[3,5]],"a":10,"b":3,"pat":"LLH","d":2,"e":0.26,"bpm":100,"f":0.6},{"c":5,"r":7,"p":[[2,0],[4,0],[0,1],[1,1],[4,1],[3,2],[4,2],[0,3],[2,3],[3,3],[1,4],[1,5],[4,5],[4,6]],"a":10,"b":7,"pat":"LH","d":3,"e":0.24,"bpm":104,"f":0.5},{"c":5,"r":7,"p":[[2,0],[1,1],[3,1],[4,2],[1,3],[2,3],[3,3],[2,4],[4,4],[1,5],[3,5],[4,5],[1,6],[2,6]],"a":7,"b":6,"pat":"LLH","d":3,"e":0.21,"bpm":108,"f":0.5},{"c":5,"r":7,"p":[[0,0],[1,0],[3,0],[0,2],[1,2],[2,2],[1,3],[3,3],[1,4],[2,4],[4,4],[1,5],[2,5],[3,5],[3,6]],"a":10,"b":3,"pat":"LLH","d":3,"e":0.19,"bpm":112,"f":0.5},{"c":5,"r":7,"p":[[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[2,2],[3,2],[4,2],[0,3],[3,3],[4,4],[2,5],[0,6],[1,6]],"a":14,"b":1,"pat":"LLH","d":3,"e":0.17,"bpm":96,"f":0.5},{"c":5,"r":7,"p":[[2,0],[1,1],[3,1],[0,2],[3,2],[0,3],[2,3],[4,3],[1,4],[2,4],[4,4],[0,5],[1,5],[4,5],[1,6],[3,6]],"a":8,"b":4,"pat":"LHH","d":3,"e":0.15,"bpm":100,"f":0.4},{"c":5,"r":7,"p":[[0,0],[2,0],[4,0],[3,1],[3,2],[4,2],[3,3],[4,3],[2,4],[1,5],[2,5],[4,5],[0,6],[1,6],[2,6],[3,6]],"a":10,"b":6,"pat":"LLH","d":3,"e":0.13,"bpm":104,"f":0.4},{"c":5,"r":7,"p":[[0,1],[1,1],[2,1],[3,1],[4,1],[0,2],[3,2],[4,2],[1,3],[2,4],[3,4],[4,4],[3,5],[0,6],[2,6],[4,6]],"a":10,"b":0,"pat":"LLH","d":4,"e":0.1,"bpm":108,"f":0.33},{"c":5,"r":7,"p":[[4,0],[2,1],[3,1],[4,2],[0,3],[1,3],[2,3],[3,3],[0,4],[2,4],[0,5],[2,5],[4,5],[0,6],[2,6],[3,6],[4,6]],"a":8,"b":6,"pat":"LHH","d":4,"e":0.08,"bpm":112,"f":0.33},{"c":5,"r":7,"p":[[1,0],[0,1],[1,1],[1,2],[2,2],[3,2],[4,2],[1,3],[4,3],[0,4],[4,4],[0,5],[1,5],[3,5],[4,5],[0,6],[2,6]],"a":11,"b":8,"pat":"LHH","d":4,"e":0.06,"bpm":96,"f":0.33},{"c":5,"r":7,"p":[[0,0],[1,0],[2,0],[4,0],[0,1],[0,2],[3,2],[1,3],[2,3],[3,3],[4,3],[2,4],[3,4],[4,4],[3,5],[4,5],[0,6],[2,6]],"a":15,"b":9,"pat":"LLH","d":4,"e":0.04,"bpm":100,"f":0.33},{"c":5,"r":7,"p":[[0,1],[1,1],[2,1],[3,1],[4,1],[2,2],[3,2],[0,3],[3,3],[4,3],[0,4],[2,4],[4,4],[2,5],[0,6],[2,6],[3,6],[4,6]],"a":12,"b":3,"pat":"HLL","d":4,"e":0.02,"bpm":104,"f":0.29},{"c":5,"r":7,"p":[[2,0],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[2,3],[4,3],[0,4],[2,4],[3,4],[4,4],[0,5],[2,5],[0,6],[4,6]],"a":12,"b":9,"pat":"HLL","d":4,"e":0,"bpm":108,"f":0.29},{"c":5,"r":7,"p":[[1,0],[2,0],[0,1],[3,1],[4,1],[3,2],[1,3],[2,3],[3,3],[4,3],[3,4],[4,4],[0,5],[2,5],[4,5],[0,6],[1,6],[2,6],[4,6]],"a":11,"b":1,"pat":"LHLL","d":5,"e":0,"bpm":112,"f":0.25},{"c":5,"r":7,"p":[[3,0],[3,1],[4,1],[0,2],[1,2],[3,2],[4,2],[1,3],[3,3],[4,3],[0,4],[1,4],[2,4],[4,4],[1,5],[2,5],[3,5],[4,5],[3,6]],"a":11,"b":9,"pat":"LLH","d":5,"e":0,"bpm":96,"f":0.2},{"c":5,"r":7,"p":[[0,0],[4,0],[0,1],[1,1],[4,1],[0,2],[4,2],[0,3],[2,3],[4,3],[0,4],[1,4],[4,4],[0,5],[1,5],[3,5],[0,6],[2,6],[3,6],[4,6]],"a":18,"b":5,"pat":"HLLH","d":5,"e":0,"bpm":100,"f":0.2},{"c":5,"r":7,"p":[[2,0],[4,0],[0,1],[2,1],[4,1],[2,2],[3,2],[4,2],[2,3],[4,3],[0,4],[1,4],[3,4],[4,4],[0,5],[2,5],[3,5],[4,5],[2,6],[3,6]],"a":19,"b":8,"pat":"HLLH","d":5,"e":0,"bpm":104,"f":0.17},{"c":5,"r":7,"p":[[1,0],[3,0],[0,1],[1,1],[2,1],[4,1],[2,2],[0,3],[1,3],[2,3],[3,3],[0,4],[1,4],[2,4],[4,4],[0,5],[2,5],[4,5],[3,6],[4,6]],"a":17,"b":9,"pat":"HLLH","d":5,"e":0,"bpm":108,"f":0.17},{"c":5,"r":7,"p":[[3,0],[4,0],[1,1],[2,1],[0,2],[1,2],[4,2],[0,3],[2,3],[3,3],[4,3],[0,4],[1,4],[0,5],[1,5],[3,5],[4,5],[0,6],[1,6],[2,6],[3,6]],"a":19,"b":2,"pat":"HLLH","d":5,"e":0,"bpm":112,"f":0.13},{"c":5,"r":7,"p":[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[3,1],[4,1],[0,2],[2,2],[4,2],[3,3],[0,4],[2,4],[3,4],[4,4],[0,5],[3,5],[4,5],[1,6],[4,6]],"a":15,"b":7,"pat":"HLLH","d":5,"e":0,"bpm":96,"f":0.14}]/*END*/;
/*LOGIC*/
var R1 = 1.5, R2 = 2.3;
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var Logic = {
  /* 关卡数据：{c:列数, r:行数, p:[[x,y]..], a:玩家起点, b:对手起点, pat:'LH' 鼓点(L轻鼓=只能跳邻近桩, H重鼓=可跨一桩), d:AI深度, e:AI失误率, bpm} */
  decode: function (e) {
    var L = { c: e.c, r: e.r, p: e.p, a: e.a, b: e.b, pat: e.pat, dep: e.d, err: e.e, bpm: e.bpm || 100, n: e.p.length, near: [], far: [], memo: {}, nodes: 0 };
    for (var i = 0; i < L.n; i++) { L.near.push([]); L.far.push([]); for (var j = 0; j < L.n; j++) { if (i === j) continue; var dx = e.p[i][0] - e.p[j][0], dy = e.p[i][1] - e.p[j][1], d = Math.sqrt(dx * dx + dy * dy); if (d <= R1) L.near[i].push(j); if (d <= R2) L.far[i].push(j); } }
    return L;
  },
  type: function (L, ply) { return L.pat.charAt(ply % L.pat.length); },
  moves: function (L, mask, pos, ty) { var arr = ty === 'H' ? L.far[pos] : L.near[pos], o = []; for (var k = 0; k < arr.length; k++) if (!((mask >>> arr[k]) & 1)) o.push(arr[k]); return o; },
  /* 精确求解：玩家(A)先手，鼓点按手数循环；返回 A 是否必胜（超过节点上限则抛出 'cap'） */
  win: function (L, mask, a, b, ply, cap) {
    var per = L.pat.length % 2 ? 2 * L.pat.length : L.pat.length, key = mask + ',' + a + ',' + b + ',' + (ply % per), m = L.memo[key];
    if (m !== undefined) return m;
    if (++L.nodes > cap) throw 'cap';
    var aTurn = ply % 2 === 0, mv = Logic.moves(L, mask, aTurn ? a : b, Logic.type(L, ply)), res;
    if (!mv.length) res = !aTurn;
    else if (aTurn) { res = false; for (var i = 0; i < mv.length; i++) if (Logic.win(L, mask | (1 << mv[i]), mv[i], b, ply + 1, cap)) { res = true; break; } }
    else { res = true; for (var j = 0; j < mv.length; j++) if (!Logic.win(L, mask | (1 << mv[j]), a, mv[j], ply + 1, cap)) { res = false; break; } }
    L.memo[key] = res; return res;
  },
  /* 玩家最佳落点列表：必胜手（空数组=已处于必败局面）；cap 超限返回 null */
  winningMoves: function (L, mask, a, b, ply, cap) {
    L.nodes = 0; var mv = Logic.moves(L, mask, a, Logic.type(L, ply)), o = [];
    try { for (var i = 0; i < mv.length; i++) if (Logic.win(L, mask | (1 << mv[i]), mv[i], b, ply + 1, cap)) o.push(mv[i]); } catch (e) { if (e === 'cap') return null; throw e; }
    return o;
  },
  /* 对手 AI：深度受限的 alpha-beta，评估 = 己方可落点 - 玩家可落点；err 概率随机走 */
  aiMove: function (L, mask, a, b, ply, rnd) {
    var mv = Logic.moves(L, mask, b, Logic.type(L, ply)); if (!mv.length) return -1;
    if (rnd() < L.err) return mv[Math.floor(rnd() * mv.length)];
    var best = -1e9, pick = [];
    for (var i = 0; i < mv.length; i++) { var v = -Logic.ab(L, mask | (1 << mv[i]), mv[i], a, ply + 1, L.dep - 1, -1e9, 1e9); if (v > best + 1e-9) { best = v; pick = [mv[i]]; } else if (Math.abs(v - best) < 1e-9) pick.push(mv[i]); }
    return pick[Math.floor(rnd() * pick.length)];
  },
  /* me 为即将行动者，me/opp 的位置分别为 pm/po；返回对 me 的评分 */
  ab: function (L, mask, po, pm, ply, depth, al, be) {
    /* 参数含义：po=刚走完者(对 me 而言的对手)位置；此处 pm 是即将行动者位置 */
    var mv = Logic.moves(L, mask, pm, Logic.type(L, ply));
    if (!mv.length) return -1000 - depth;
    if (depth <= 0) return mv.length - Logic.moves(L, mask, po, Logic.type(L, ply + 1)).length;
    var best = -1e9;
    for (var i = 0; i < mv.length; i++) { var v = -Logic.ab(L, mask | (1 << mv[i]), mv[i], po, ply + 1, depth - 1, -be, -al); if (v > best) best = v; if (best > al) al = best; if (al >= be) break; }
    return best;
  },
  firstMask: function (L) { return (1 << L.a) | (1 << L.b); }
};
/*ENDLOGIC*/
var INK = '#4a0f0a', GOLD = '#f7b32b', RED = '#e8302a', JADE = '#19a974', CREAM = '#fff3d6', CONF = ['#ff4a3a', '#ffd23f', '#19c98a', '#4aa8ff', '#ff7ac8', '#fff3d6'];
function fallbackLevel(lv) {
  var rnd = RNG(5000 + lv * 31), pats = ['LH', 'LLH', 'LHH', 'LHLLH', 'HLLH'], best = null;
  for (var at = 0; at < 80; at++) {
    var cols = 5, rows = 7, cells = []; for (var x = 0; x < cols; x++) for (var y = 0; y < rows; y++) cells.push([x, y]);
    for (var i = cells.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    var p = cells.slice(0, 20).sort(function (u, v) { return u[1] - v[1] || u[0] - v[0]; }), lo = [], hi = [];
    for (i = 0; i < p.length; i++) (p[i][1] >= 3.5 ? lo : hi).push(i);
    var e = { c: cols, r: rows, p: p, a: lo[Math.floor(rnd() * lo.length)], b: hi[Math.floor(rnd() * hi.length)], pat: pats[Math.floor(rnd() * pats.length)], d: 5, e: 0, bpm: 108 };
    var L = Logic.decode(e), wm = Logic.winningMoves(L, Logic.firstMask(L), L.a, L.b, 0, 40000);
    if (wm && wm.length) { best = e; break; }
  }
  return best || LEVELS[(lv - 1) % LEVELS.length];
}
var Game = {
  init: function () { this.lvl = PF.store.get('lvl', 1); this.stars = PF.store.get('stars', {}); this.lant = []; for (var i = 0; i < 7; i++) this.lant.push({ x: Math.random() * 720, y: Math.random(), s: 0.6 + Math.random() * 0.6, p: Math.random() * 6 }); this.fx = []; },
  levelData: function (lv) { var e = LEVELS[lv - 1] || fallbackLevel(lv); return Logic.decode(e); },
  layout: function () {
    var top = SAFE_TOP + 292, bot = SAFE_BOTTOM - 186, L = this.L || this.levelData(1);
    this.S = Math.min((bot - top) / L.r, (W - 90) / L.c, 124); this.bw = this.S * L.c; this.bh = this.S * L.r;
    this.bx = W / 2 - this.bw / 2; this.by = top + Math.max(0, (bot - top - this.bh) / 2); this.toolY = SAFE_BOTTOM - 150;
  },
  px: function (i) { return this.bx + (this.L.p[i][0] + 0.5) * this.S; }, py: function (i) { return this.by + (this.L.p[i][1] + 0.5) * this.S; },
  mask: function () { var m = 0; for (var i = 0; i < this.L.n; i++) if (this.owner[i]) m |= (1 << i); return m; },
  start: function (opt) {
    this.level = (opt && opt.level) || this.lvl || 1; this.L = this.levelData(this.level); this.layout(); var L = this.L;
    this.owner = []; for (var i = 0; i < L.n; i++) this.owner.push(0); this.owner[L.a] = 1; this.owner[L.b] = 2;
    this.pa = L.a; this.pb = L.b; this.ply = 0; this.turn = 'me'; this.hist = []; this.moves = 0; this.perfects = 0; this.hint = null; this.hintFree = 1; this.undoFree = 2; this.revived = false; this.ended = false;
    this.lions = [{ x: this.px(L.a), y: this.py(L.a), z: 0, rot: 0, sc: 0, a: 1 }, { x: this.px(L.b), y: this.py(L.b), z: 0, rot: 0, sc: 0, a: 1 }];
    this.lions.forEach(function (l, k) { tween(l, { sc: 1 }, 0.5, 'outBack', 0.15 + k * 0.12); });
    this.bt = 0; this.pulse = 0; this.fx = []; this.timer = null; this.rnd = RNG((Date.now() % 100000) + 7); this.pop = { v: 0 };
    this.tut = this.level === 1 && !PF.store.get('tut', 0); this.banner = { t: 0 }; this.msg = ''; this.perfLast = 0;
    E.score = 0; sfx('gong', 0.6); this.refreshBtns();
  },
  buttons: function () {
    var self = this, y = this.toolY, sz = 104, gap = 90;
    this.bUndo = Button({ name: 'tool_undo', x: W / 2 - sz - gap / 2, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '悔一回合', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: W / 2 + gap / 2, y: y, w: sz, h: sz, round: true, color: 'orange', icon: function (x, yy, s) { T('?', x, yy + 2, s * 0.8, '#fff', 'center', '#7a3b00', '900'); }, toolLabel: '落点提示', onTap: function () { self.useHint(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  type: function () { return Logic.type(this.L, this.ply); },
  reach: function (pos, ty) { return Logic.moves(this.L, this.mask(), pos, ty); },
  pileAt: function (p) { var best = -1, bd = this.S * 0.55; for (var i = 0; i < this.L.n; i++) { var d = Math.hypot(p.x - this.px(i), p.y - this.py(i) + this.S * 0.08); if (d < bd) { bd = d; best = i; } } return best; },
  beatP: function () { return 60 / this.L.bpm; },
  /* 离最近一个鼓点的秒数 */
  beatDist: function () { var P = this.beatP(), u = this.bt % P; return Math.min(u, P - u); },
  touchStart: function (p) {
    if (E.scene !== 'play' || this.turn !== 'me') return; var j = this.pileAt(p); if (j < 0) return;
    var ty = this.type(), ok = this.reach(this.pa, ty).indexOf(j) >= 0;
    if (ok) { this.playerMove(j, this.beatDist() <= 0.1); return; }
    sfx('click', 0.4); shake(2);
    if (this.owner[j]) toast(j === this.pa ? '你就站在这根桩上' : this.owner[j] === 1 ? '这根桩已被你锁住，不能再落' : j === this.pb ? '对手站在这里' : '这根桩被对手锁住了');
    else if (this.reach(this.pa, 'H').indexOf(j) >= 0) toast('这拍是轻鼓，只能跳邻近的桩');
    else toast('太远了，跳不到');
  },
  touchMove: function () {}, touchEnd: function () {},
  snapshot: function () { return { owner: this.owner.slice(), pa: this.pa, pb: this.pb, ply: this.ply, moves: this.moves, perfects: this.perfects }; },
  jump: function (k, j, cb) {
    var l = this.lions[k], x0 = l.x, y0 = l.y, x1 = this.px(j), y1 = this.py(j), self = this, o = { t: 0 }, hh = this.S * (this.type() === 'H' ? 1.0 : 0.7);
    sfx('jump', 0.6); l.cur = o;
    tween(o, { t: 1 }, 0.38, 'linear', 0, function () { l.x = x1; l.y = y1; l.z = 0; l.sc = 1; l.rot = 0; l.cur = null; cb(); });
    l.upd = function () { var t = o.t; l.x = x0 + (x1 - x0) * t; l.y = y0 + (y1 - y0) * t; l.z = Math.sin(Math.PI * t) * hh; l.rot = (k ? -1 : 1) * Math.sin(Math.PI * t) * 0.35; l.sc = 1 + 0.18 * Math.sin(Math.PI * t); };
  },
  land: function (k, j, perfect) {
    var l = this.lions[k], col = k ? JADE : RED; l.upd = null; shake(perfect ? 9 : 6); buzz();
    sfx(this.type() === 'H' ? 'drum_hi' : 'drum_lo', 0.9); sfx('land', 0.6);
    ring(l.x, l.y, 20, this.S * 0.9, perfect ? GOLD : col, 0.5, 10); burst(l.x, l.y, 12, [GOLD, '#fff', col], 220, 7, 260, true);
    tween(l, { sc: 0.78 }, 0.07, 'outCubic', 0, function () { tween(l, { sc: 1 }, 0.25, 'outElastic'); });
    this.owner[j] = k ? 2 : 1; this.lockFx = this.lockFx || {}; this.lockFx[j] = { t: 0 };
    sfx('lock', 0.5); this.pulse = 1;
    if (!k) { if (perfect) { this.perfects++; sfx('perfect', 0.8); floatText(l.x, l.y - this.S * 0.9, '踩点！', GOLD, 46); burst(l.x, l.y - 30, 18, [GOLD, '#fff6c0'], 300, 8, 200, true); E.score += 30; } E.score += 10; }
  },
  playerMove: function (j, perfect) {
    var self = this; this.turn = 'anim'; this.hint = null; this.hist.push(this.snapshot()); this.moves++; this.perfLast = perfect;
    if (this.tut) { this.tut = false; PF.store.set('tut', 1); }
    var from = this.pa; this.pa = j;
    this.jump(0, j, function () {
      self.land(0, j, perfect); self.ply++;
      if (!Logic.moves(self.L, self.mask(), self.pb, self.type()).length) { self.fall(1); return; }
      self.turn = 'ai'; self.timer = { t: 0.75, f: function () { self.aiTurn(); } };
    });
  },
  aiTurn: function () {
    var self = this, j = Logic.aiMove(this.L, this.mask(), this.pa, this.pb, this.ply, this.rnd); if (j < 0) { this.fall(1); return; }
    this.turn = 'anim'; this.pb = j;
    this.jump(1, j, function () {
      self.land(1, j, false); self.ply++;
      if (!Logic.moves(self.L, self.mask(), self.pa, self.type()).length) { self.fall(0); return; }
      self.turn = 'me';
    });
  },
  /* 被困的狮子滑稽地摔进彩带：晃 → 腾空 → 变成彩带，无血腥、无伤害 */
  fall: function (k) {
    var self = this, l = this.lions[k]; this.turn = 'end'; this.ended = true; this.loser = k; sfx('warn', 0.5);
    floatText(l.x, l.y - this.S, k ? '对手无桩可落！' : '你被困住了！', k ? GOLD : '#fff', 40);
    var o = { w: 0 };
    tween(o, { w: 1 }, 0.55, 'linear', 0, function () {
      sfx('fall', 0.9);
      tween(l, { z: self.S * 1.6, sc: 1.25 }, 0.3, 'outCubic', 0, function () { tween(l, { z: -self.S * 0.5, sc: 0.3, rot: 6 }, 0.35, 'inQuad', 0, function () { self.confetti(l.x, l.y); l.a = 0; l.dead = true; sfx('confetti', 0.9); sfx('gong', 0.7); shake(12); self.after(k); }); });
    }.bind(this));
    l.upd = null; this.wobble = { k: k, t: 0 };
    tween(l, { rot: 0.5 }, 0.14, 'inOutSine', 0, function () { tween(l, { rot: -0.5 }, 0.2, 'inOutSine', 0, function () { tween(l, { rot: 0 }, 0.14, 'inOutSine'); }); });
  },
  confetti: function (x, y) {
    burst(x, y, 40, CONF, 420, 9, 320, true); ring(x, y, 10, this.S * 1.6, GOLD, 0.6, 12);
    for (var i = 0; i < 46; i++) this.fx.push({ x: x + (Math.random() - 0.5) * 30, y: y - 20, vx: (Math.random() - 0.5) * 520, vy: -300 - Math.random() * 500, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, c: CONF[i % CONF.length], w: 8 + Math.random() * 10, h: 22 + Math.random() * 30, ph: Math.random() * 6, life: 2.6 + Math.random() });
  },
  after: function (k) {
    var self = this, w = 1 - k, wl = this.lions[w];
    if (k === 1) {
      /* 玩家获胜：星级按踩点比例 */
      var ratio = this.moves ? this.perfects / this.moves : 0, stars = ratio >= 0.75 ? 3 : ratio >= 0.5 ? 2 : 1; if (this.revived) stars = Math.min(stars, 2);
      E.score = 100 * this.level + this.perfects * 30 + stars * 50;
      if (this.level >= this.lvl) { this.lvl = this.level + 1; PF.store.set('lvl', this.lvl); }
      this.stars[this.level] = Math.max(this.stars[this.level] || 0, stars); PF.store.set('stars', this.stars);
      sfx('win', 0.9); tween(wl, { z: this.S * 0.8 }, 0.25, 'outCubic', 0, function () { tween(wl, { z: 0 }, 0.25, 'inQuad', 0, function () { tween(wl, { z: this.S * 0.6 }, 0.2, 'outCubic', 0, function () { tween(wl, { z: 0 }, 0.2, 'inQuad'); }); }.bind(self)); }.bind(self));
      for (var q = 0; q < 8; q++) setTimeout(function () { burst(80 + Math.random() * 560, self.by + Math.random() * 200, 10, CONF, 300, 7, 260, true); }, q * 130);
      setTimeout(function () { levelWin({ title: '对手摔进彩带啦！', stars: stars, lines: ['踩准鼓点 ' + self.perfects + ' / ' + self.moves + ' 次', '本关得分 ' + E.score], next: true, nextLabel: '下一关', nextOpt: { level: self.level + 1 }, replayOpt: { level: self.level } }); }, 1500);
    } else {
      E.score = 10 * this.level; setTimeout(function () { gameOver({ title: '被对手困住了', scoreLabel: '本关得分', againLabel: '再试一次', againOpt: { level: self.level }, extra: self.overExtra.bind(self) }); }, 1000);
    }
  },
  after_: null,
  revive: function () {
    /* 复活：退回到你最近一次落桩之前 */
    var h = this.hist.pop(); if (h) this.restore(h); this.revived = true; this.ended = false; this.turn = 'me'; this.lions[0].a = 1; this.lions[0].dead = false;
    floatText(W / 2, this.by - 10, '再来一次！', GOLD, 46); sfx('lock');
  },
  restore: function (h) {
    this.owner = h.owner.slice(); this.pa = h.pa; this.pb = h.pb; this.ply = h.ply; this.moves = h.moves; this.perfects = h.perfects; this.hint = null; this.lockFx = {};
    var L = this.L, a = this.lions[0], b = this.lions[1]; a.upd = b.upd = null; a.x = this.px(this.pa); a.y = this.py(this.pa); b.x = this.px(this.pb); b.y = this.py(this.pb); a.z = b.z = 0; a.rot = b.rot = 0; a.sc = b.sc = 1; a.a = b.a = 1; a.dead = b.dead = false; this.timer = null; this.fx = [];
  },
  canRevive: function () { return true; },
  restartOpt: function () { return { level: this.level }; }, restartLabel: '重来本关',
  undo: function () {
    var self = this; if (this.turn !== 'me' || !this.hist.length) { toast(this.turn === 'me' ? '还没有可以悔的回合' : '等对手跳完再悔'); return; }
    var go = function () { self.restore(self.hist.pop()); self.turn = 'me'; sfx('click', 0.6); self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能悔棋'); }); else toast('悔棋次数用完了');
    this.refreshBtns();
  },
  useHint: function () {
    var self = this; if (this.turn !== 'me') return;
    var go = function () {
      var wm = Logic.winningMoves(self.L, self.mask(), self.pa, self.pb, self.ply, 300000);
      if (!wm || !wm.length) { toast('这局很难翻盘了，试试悔一回合'); return; }
      self.hint = wm[0]; toast('金光闪烁的桩，是稳赢的落点'); sfx('lock', 0.5);
    };
    if (this.hintFree > 0) { this.hintFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能获得提示'); }); else toast('提示次数用完了');
    this.refreshBtns();
  },
  update: function (dt) {
    this.bt += dt; var P = this.beatP(); if (Math.floor(this.bt / P) !== Math.floor((this.bt - dt) / P)) this.pulse = Math.max(this.pulse, 0.6);
    this.pulse = Math.max(0, this.pulse - dt * 2.4);
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.6) this.banner = null; }
    if (this.timer) { this.timer.t -= dt; if (this.timer.t <= 0) { var f = this.timer.f; this.timer = null; f(); } }
    if (this.lions) this.lions.forEach(function (l) { if (l.upd) l.upd(); });
    for (var i = this.fx.length - 1; i >= 0; i--) { var f2 = this.fx[i]; f2.life -= dt; f2.vy += 520 * dt; f2.vx *= 0.995; f2.x += (f2.vx + Math.sin(f2.life * 6 + f2.ph) * 60) * dt; f2.y += f2.vy * dt * (f2.vy > 0 ? 0.55 : 1); f2.r += f2.vr * dt; if (f2.life <= 0) this.fx.splice(i, 1); }
    if (this.lockFx) for (var k in this.lockFx) { this.lockFx[k].t += dt; }
  },
  idle: function () {},
  overExtra: function (x, y) { T('第 ' + this.level + ' 关 · 共 ' + this.L.n + ' 根桩', x, y, 28, INK, 'center', false); },
  drawPile: function (i, t) {
    var s = this.S, x = this.px(i), y = this.py(i), o = this.owner[i], lf = this.lockFx && this.lockFx[i], sunk = o ? s * 0.06 : 0, w = s * 0.92;
    var col = o === 1 ? RED : o === 2 ? JADE : null;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + s * 0.34, s * 0.4, s * 0.13, 0, 0, 7); ctx.fill();
    if (col) { ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 3 + i); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y + s * 0.3, s * 0.5, s * 0.2, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    var im = o === 1 ? IMG.pile_gold : IMG.pile; drawImg(im, x, y - s * 0.05 + sunk, w, w * im.height / im.width);
    if (o === 2) { ctx.globalAlpha = 0.38; ctx.fillStyle = '#0a5a3a'; ctx.beginPath(); ctx.ellipse(x, y - s * 0.12, s * 0.36, s * 0.3, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    if (lf && lf.t < 0.6) { var k = lf.t / 0.6; ctx.globalAlpha = 1 - k; ctx.strokeStyle = GOLD; ctx.lineWidth = 8 * (1 - k); ctx.beginPath(); ctx.arc(x, y, s * (0.35 + 0.5 * k), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  },
  drawLion: function (k, t) {
    var l = this.lions[k]; if (l.a <= 0) return; var s = this.S, im = k ? IMG.lion_green : IMG.lion_red, w = s * 1.12, h = w * im.height / im.width, bob = (this.turn === (k ? 'ai' : 'me')) ? Math.sin(t * 6) * 3 : 0;
    ctx.save(); ctx.translate(l.x, l.y - s * 0.3 - l.z + bob); ctx.rotate(l.rot); ctx.scale(l.sc * (k ? -1 : 1) * 1, l.sc); ctx.globalAlpha = l.a;
    if (this.turn === (k ? 'ai' : 'me') && !this.ended) { ctx.globalAlpha = 0.35; ctx.fillStyle = k ? JADE : GOLD; ctx.beginPath(); ctx.arc(0, -h * 0.05, w * 0.62, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    drawImg(im, 0, -h * 0.2, w, h); ctx.restore();
  },
  render: function (t) {
    var L = this.L, s = this.S; drawCover(IMG.bg_game, 1, 0); ctx.fillStyle = 'rgba(20,10,40,0.18)'; ctx.fillRect(0, 0, W, H);
    /* 顶部：关卡 + 鼓点序列 */
    T('第 ' + this.level + ' 关', W / 2, SAFE_TOP + 42, 46, '#fff', 'center', INK);
    var n = 6, gap = 84, x0 = W / 2 - (n - 1) * gap / 2, cy = SAFE_TOP + 132; ctx.fillStyle = 'rgba(40,10,10,0.6)'; rrect(x0 - 62, cy - 56, (n - 1) * gap + 124, 112, 30); ctx.fill();
    for (var q = 0; q < n; q++) {
      var ty = Logic.type(L, this.ply + q), mine = (this.ply + q) % 2 === 0, cx = x0 + q * gap, big = ty === 'H', r = big ? 30 : 22, a = q === 0 ? 1 : 0.8, pls = q === 0 ? 1 + this.pulse * 0.2 : 1;
      ctx.globalAlpha = a; ctx.fillStyle = mine ? 'rgba(232,48,42,0.9)' : 'rgba(25,169,116,0.9)'; ctx.beginPath(); ctx.arc(cx, cy - 6, (r + 8) * pls, 0, 7); ctx.fill();
      if (q === 0) { ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke(); }
      drawImg(IMG.drum, cx, cy - 6, r * 2 * pls, r * 2 * pls * IMG.drum.height / IMG.drum.width);
      T(big ? '重' : '轻', cx, cy + 36, 22, '#fff', 'center', INK); ctx.globalAlpha = 1;
    }
    var mymove = this.turn === 'me', msg = this.ended ? '' : mymove ? ('轮到你 · ' + (this.type() === 'H' ? '重鼓：可跳邻近桩，或跨过一桩' : '轻鼓：只能跳邻近的桩')) : '对手行动中…';
    if (msg) T(msg, W / 2, SAFE_TOP + 222, 28, '#fff', 'center', INK);
    /* 木台 */
    var pad = s * 0.35; ctx.fillStyle = 'rgba(30,10,30,0.42)'; rrect(this.bx - pad * 0.5, this.by - pad * 0.3, this.bw + pad, this.bh + pad * 0.6, 36); ctx.fill();
    ctx.strokeStyle = 'rgba(247,179,43,0.5)'; ctx.lineWidth = 4; ctx.stroke();
    var ty0 = this.type(), reach = mymove && !this.ended ? this.reach(this.pa, ty0) : [], near = mymove && !this.ended ? this.reach(this.pa, 'L') : [];
    /* 桩（按 y 排序，对手/玩家狮子夹在中间画） */
    var order = []; for (var i = 0; i < L.n; i++) order.push(i); order.sort(function (u, v) { return L.p[u][1] - L.p[v][1]; });
    var drawnL = [false, false];
    for (var oi = 0; oi < order.length; oi++) {
      i = order[oi]; this.drawPile(i, t);
      if (reach.indexOf(i) >= 0) {
        var isNear = near.indexOf(i) >= 0, x = this.px(i), y = this.py(i), p = 0.5 + 0.5 * Math.sin(t * 6);
        ctx.strokeStyle = this.hint === i ? '#fff' : (isNear ? GOLD : '#ffe9a0'); ctx.lineWidth = this.hint === i ? 8 : 5; ctx.globalAlpha = 0.5 + 0.5 * p; if (!isNear) ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.ellipse(x, y + s * 0.18, s * 0.5 + p * 4, s * 0.3 + p * 2, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        if (this.hint === i) { drawImg(IMG.ball, x, y - s * 0.7 + Math.sin(t * 8) * 6, s * 0.45, s * 0.45); }
      }
    }
    for (var k = 0; k < 2; k++) this.drawLion(k, t);
    /* 鼓点圈：套在玩家狮子脚下，收缩到金圈=踩点 */
    if (mymove && !this.ended) {
      var P = this.beatP(), ph = (this.bt % P) / P, rr = s * (1.0 - 0.58 * ph), px = this.lions[0].x, py = this.lions[0].y, good = this.beatDist() <= 0.1;
      ctx.strokeStyle = good ? GOLD : 'rgba(255,255,255,0.7)'; ctx.lineWidth = good ? 9 : 4; ctx.beginPath(); ctx.ellipse(px, py + s * 0.2, rr, rr * 0.55, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(247,179,43,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px, py + s * 0.2, s * 0.42, s * 0.42 * 0.55, 0, 0, 7); ctx.stroke();
    }
    /* 彩带 */
    for (i = 0; i < this.fx.length; i++) { var f = this.fx[i]; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r); ctx.globalAlpha = Math.min(1, f.life); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2 * Math.abs(Math.cos(f.r * 2)), f.w, f.h * Math.abs(Math.cos(f.r * 2)) + 2); ctx.restore(); }
    /* 桩数统计 */
    var mine = 0, their = 0; for (i = 0; i < L.n; i++) { if (this.owner[i] === 1) mine++; else if (this.owner[i] === 2) their++; }
    var free = L.n - mine - their, by = this.by + this.bh + s * 0.45;
    T('我 ' + mine + ' 桩', W / 2 - 200, by, 26, '#ffb4a8', 'center', INK); T('空桩 ' + free, W / 2, by, 26, '#fff', 'center', INK); T('对手 ' + their + ' 桩', W / 2 + 200, by, 26, '#9cf0cf', 'center', INK);
    if (this.tut) { ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 4); T('点发光的桩跳过去；鼓圈缩到金圈时点，叫“踩点”', W / 2, SAFE_TOP + 262, 24, CREAM, 'center', INK); ctx.globalAlpha = 1; }
    var bs = [this.bUndo, this.bHint]; for (i = 0; i < 2; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 18, 22, '#fff', 'center', INK);
    if (this.banner) { var b = this.banner, ba = clamp(Math.min(b.t / 0.25, (1.6 - b.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(b.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, this.by + this.bh / 2); ctx.scale(bk, bk); ctx.fillStyle = 'rgba(74,15,10,0.92)'; rrect(-250, -80, 500, 160, 34); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.stroke(); T('第 ' + this.level + ' 关', 0, -22, 54, GOLD, 'center', INK); T(L.pat.length > 1 && L.pat.indexOf('H') >= 0 ? '留意鼓点：重鼓可以跨桩' : '轻鼓：一步一桩', 0, 38, 28, CREAM, 'center', false); ctx.restore(); ctx.globalAlpha = 1; }
  },
  titleDecor: function (t) { for (var i = 0; i < this.lant.length; i++) { var l = this.lant[i], y = H * (((l.y - t * 0.02) % 1 + 1) % 1), x = l.x + Math.sin(t * 0.8 + l.p) * 24; ctx.globalAlpha = 0.9; drawImg(IMG.lantern, x, y, 70 * l.s, 70 * l.s * IMG.lantern.height / IMG.lantern.width, Math.sin(t + l.p) * 0.2); } ctx.globalAlpha = 1; },
  playLabel: function () { return '开舞 · 第 ' + this.lvl + ' 关'; },
  bestText: function () { return this.lvl > 1 ? '已通过 ' + (this.lvl - 1) + ' 关' : ''; },
  codexLabel: '选关',
  codexCells: function () { var out = [], n = Math.max(30, LEVELS.length), cw = 116, gx = 16, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(116, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('选择关卡', W / 2, SAFE_TOP + 46, 54, '#fff', 'center', INK); T('已通过 ' + (this.lvl - 1) + ' 关', W / 2, SAFE_TOP + 104, 26, GOLD, 'center', INK);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = EASE.outBack(clamp(k * 1.8 - i * 0.02, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? GOLD : '#c8281f') : 'rgba(40,20,20,0.6)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CREAM; ctx.stroke();
      T(open ? '' + lv : '锁', 0, -10, open ? 40 : 28, open ? (lv === this.lvl ? INK : '#fff') : 'rgba(255,255,255,0.6)', 'center', false);
      if (open) for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? GOLD : 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc((j - 1) * 22, c.h / 2 - 20, 8, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先通过前面的关卡'); } }); }); },
  info: function () { return this.L ? { level: this.level, ply: this.ply, turn: this.turn, mine: this.owner.filter(function (o) { return o === 1; }).length, theirs: this.owner.filter(function (o) { return o === 2; }).length, moves: this.moves, perfects: this.perfects, n: this.L.n, pat: this.L.pat, ended: this.ended } : null; },
  bot: function (mode) {
    if (!this.L || E.scene !== 'play' || this.turn !== 'me') return null;
    var mv = this.reach(this.pa, this.type()), j = -1; if (!mv.length) return null;
    if (mode === 'bad') { j = mv[Math.floor(Math.random() * mv.length)]; }
    else {
      if (mode === 'perfect' && this.beatDist() > 0.07) return null;
      var wm = Logic.winningMoves(this.L, this.mask(), this.pa, this.pb, this.ply, 300000);
      if (wm && wm.length) j = wm[0]; else { var bestN = -1; mv.forEach(function (c) { var n = Game.L.near[c].length; if (n > bestN) { bestN = n; j = c; } }); }
    }
    return { a: 'tap', x: this.px(j), y: this.py(j) };
  },
  /* 验证器：全部内置关卡用精确求解器确认玩家先手必胜；用"必胜策略玩家"对战 AI 全胜；随机玩家对战 AI 统计难度曲线；检查关卡互不相同、后备关卡可生成 */
  verify: function () {
    var t0 = Date.now(), tot = 0, solved = 0, simWin = 0, seen = {}, dup = 0, patOK = 0, fr = [], randWin = [];
    for (var lv = 1; lv <= LEVELS.length; lv++) {
      var L = Logic.decode(LEVELS[lv - 1]); tot++; var key = JSON.stringify(LEVELS[lv - 1].p) + LEVELS[lv - 1].a + LEVELS[lv - 1].b; if (seen[key]) dup++; seen[key] = 1; if (L.pat.indexOf('L') >= 0) patOK++;
      var wm = Logic.winningMoves(L, Logic.firstMask(L), L.a, L.b, 0, 800000); if (wm && wm.length) solved++;
      var tm = Logic.moves(L, Logic.firstMask(L), L.a, Logic.type(L, 0)).length; fr.push(+(wm ? wm.length / Math.max(1, tm) : 0).toFixed(2));
      /* 必胜策略玩家 vs AI */
      var rnd = RNG(lv * 13 + 1), mask = Logic.firstMask(L), a = L.a, b = L.b, ply = 0, won = false;
      for (var g = 0; g < 60; g++) {
        if (ply % 2 === 0) { var w2 = Logic.winningMoves(L, mask, a, b, ply, 800000); if (!w2 || !w2.length) break; a = w2[0]; mask |= 1 << a; }
        else { var j = Logic.aiMove(L, mask, a, b, ply, rnd); if (j < 0) { won = true; break; } b = j; mask |= 1 << b; }
        ply++; if (ply % 2 === 0 && !Logic.moves(L, mask, a, Logic.type(L, ply)).length) break;
      }
      if (won) simWin++;
      /* 随机玩家 vs AI，各 12 局 */
      var rw = 0; for (var r = 0; r < 12; r++) { var rn = RNG(lv * 101 + r), m2 = Logic.firstMask(L), a2 = L.a, b2 = L.b, p2 = 0, w3 = false; for (var g2 = 0; g2 < 60; g2++) { var mvs = Logic.moves(L, m2, p2 % 2 === 0 ? a2 : b2, Logic.type(L, p2)); if (!mvs.length) { w3 = p2 % 2 === 1; break; } if (p2 % 2 === 0) { a2 = mvs[Math.floor(rn() * mvs.length)]; m2 |= 1 << a2; } else { var jj = Logic.aiMove(L, m2, a2, b2, p2, rn); b2 = jj; m2 |= 1 << b2; } p2++; } if (w3) rw++; }
      randWin.push(+(rw / 12).toFixed(2));
    }
    var fb = 0; for (var k = 0; k < 3; k++) { var e = fallbackLevel(LEVELS.length + 1 + k), L2 = Logic.decode(e), w4 = Logic.winningMoves(L2, Logic.firstMask(L2), L2.a, L2.b, 0, 800000); if (w4 && w4.length) fb++; }
    var avg = function (a, f, t) { var s = 0; for (var i = f; i < t; i++) s += a[i]; return +(s / (t - f)).toFixed(2); };
    var easier = avg(fr, 0, 10) > avg(fr, 20, 30), rwEasy = avg(randWin, 0, 10) > avg(randWin, 20, 30);
    return { ok: tot >= 30 && solved === tot && simWin === tot && dup === 0 && patOK === tot && fb === 3 && easier && rwEasy, levels: tot, solver_forced_win: solved, solver_bot_beats_ai: simWin, duplicates: dup, fallback_ok: fb + '/3', winning_first_move_ratio_by_level: fr, random_player_winrate_vs_ai_by_level: randWin, difficulty_curve_ok: easier && rwEasy, ms: Date.now() - t0 };
  }
};

boot();
