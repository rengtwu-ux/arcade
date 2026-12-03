/* 地宫探灯记 V1.0 - web */
var GAME_CFG = {"slug": "ditan-mine", "title": "地宫探灯记", "ruanzhu_name": "地宫探灯记游戏软件", "short_name": "地宫探灯记", "version": "1.0", "versionCode": 1, "package": "com.ditan.tandengji.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "ditan-mine", "menuBg": "bg_menu", "images": ["amulet.png", "bg_game.jpg", "bg_menu.jpg", "coin.png", "exit.png", "flag.png", "heart.png", "lantern.png", "logo.png", "oil.png", "probe.png", "r_bell.png", "r_compass.png", "r_fire.png", "r_glasses.png", "r_lamp.png", "r_map.png", "r_shield.png", "r_shoes.png", "r_toad.png", "trap.png"], "audio": ["best", "bgm", "click", "coin", "dig", "exit", "flag", "oil", "over", "relic", "reveal", "trap", "warn", "win"], "about": "提着灯笼走进古代地宫：根据石板上的数字推理机关位置，节省灯油，一层层向下探索，收集遗物，看看你能走多深！", "ads": {}, "intro16": "提灯推理探地宫，收集遗物闯深层", "intro60": "点击灯光旁的石板向出口探路，数字表示周围机关数。每揭开一块消耗灯油，通关后三选一遗物，一层层深入地宫。", "genre": "休闲益智", "theme": {"ink": "#0e1a26", "panel": ["#f4ead2", "#e2cfa4"], "splash": ["#1f4058", "#0e1a26"], "shade": "6,12,20", "accent": "#f2a93b", "accent2": "#9fd1c7", "text": "#3a2a18", "textSub": "#8a6a40", "textStrong": "#6a3a10", "titleTint": "rgba(6,12,20,0.22)", "chip": "rgba(14,26,38,0.78)", "glow": "rgba(242,169,59,0.75)", "toast": "rgba(14,26,38,0.92)", "clear": "#0e1a26", "codexTint": "rgba(6,12,20,0.72)", "overTitle": ["#e8865a", "#b8402a"], "splashTitle": "#f2a93b", "btn": {"orange": ["#ffd88a", "#f2a93b", "#a8661a"], "blue": ["#a8ddd2", "#3f8f8a", "#1f5a58"], "purple": ["#a58ae0", "#5b3f8c", "#3a2560"], "green": ["#c0e88a", "#5aa84a", "#2f6a2a"], "pink": ["#ffa494", "#d8584a", "#8a2a2a"], "white": ["#f4ead2", "#e2cfa4", "#8a6a40"]}}, "ageText": "本游戏适合8岁以上用户。游戏为卡通手绘风格的推理益智玩法，地宫与机关均为虚构场景，无血腥恐怖内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 地宫探灯记：网格推理扫雷 + 灯油/视野限制 + 每层三选一遗物（肉鸽成长） ===== */
var COLS = 8, ROWS = 10, CS = 80;
var RELICS = [
  { id: 'r_lamp', name: '大铜灯', desc: '每层开始时，灯油额外 +5。' },
  { id: 'r_toad', name: '金蟾', desc: '捡到的铜钱翻倍。' },
  { id: 'amulet', name: '玉护符', desc: '获得 1 层护盾：踩中机关时由护盾抵挡，不掉生命。' },
  { id: 'heart', name: '红玉心', desc: '生命 +1（最多 5 颗）。' },
  { id: 'r_glasses', name: '明目镜', desc: '每层开始时，自动标出 2 个机关的位置。' },
  { id: 'r_compass', name: '青铜罗盘', desc: '每层探针次数 +1。探针可以安全试探一块石板。' },
  { id: 'r_map', name: '残卷地图', desc: '每层开始时，出口周围的石板自动揭开。' },
  { id: 'r_bell', name: '铜铃', desc: '踩中机关时铃声示警，返还 3 份灯油。' },
  { id: 'r_shoes', name: '云履', desc: '揭开周围没有机关的空地（数字为 0）时，返还 1 份灯油。' },
  { id: 'r_fire', name: '火折子', desc: '每层前 3 次揭开石板不耗灯油。' }
];
function relicById(id) { for (var i = 0; i < RELICS.length; i++) if (RELICS[i].id === id) return RELICS[i]; return null; }
/* 可复现随机数（验证器用） */
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var Logic = {
  /* 生成一层：保证起点安全、出口安全、存在一条不经过机关的路线且长度 ≤ 灯油-4 */
  gen: function (floor, run, rnd) {
    var traps = Math.min(26, 11 + floor * 2), oil0 = 12 + Math.min(floor, 6) + (run.lamp || 0) * 5, tries = 0;
    while (true) {
      tries++;
      var g = []; for (var r = 0; r < ROWS; r++) { g.push([]); for (var c = 0; c < COLS; c++) g[r].push({ t: 0, n: 0, open: false, flag: false, item: null }); }
      var sc = 3 + (rnd() < 0.5 ? 0 : 1), sr = ROWS - 1, ec = Math.floor(rnd() * COLS), er = Math.floor(rnd() * 2);
      var safe = function (r, c) { return Math.abs(r - sr) <= 1 && Math.abs(c - sc) <= 1 || Math.abs(r - er) <= 0 && Math.abs(c - ec) <= 0; };
      var placed = 0;
      while (placed < traps) { var rr = Math.floor(rnd() * ROWS), cc = Math.floor(rnd() * COLS); if (!g[rr][cc].t && !safe(rr, cc)) { g[rr][cc].t = 1; placed++; } }
      g[er][ec].item = 'exit';
      var items = [['oil', 3], ['coin', 5]];
      for (var k = 0; k < items.length; k++) { var cnt = 0, guard = 0; while (cnt < items[k][1] && guard++ < 500) { var r2 = Math.floor(rnd() * ROWS), c2 = Math.floor(rnd() * COLS); if (!g[r2][c2].t && !g[r2][c2].item && !safe(r2, c2) && r2 < ROWS - 1) { g[r2][c2].item = items[k][0]; cnt++; } } }
      for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) g[r][c].n = Logic.count(g, r, c);
      var path = Logic.pathLen(g, sr, sc, er, ec);
      if (path >= 0 && path <= oil0 - 4 || tries > 300) return { g: g, sr: sr, sc: sc, er: er, ec: ec, oil: oil0, path: path, floor: floor, freeOpens: run.fire ? 3 : 0, probes: 1 + (run.compass || 0) };
    }
  },
  count: function (g, r, c) { var n = 0; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var a = r + dr, b = c + dc; if ((dr || dc) && a >= 0 && a < ROWS && b >= 0 && b < COLS && g[a][b].t) n++; } return n; },
  /* 起点 3x3 已揭开后，到出口最少还要揭开几块（8 方向、不踩机关） */
  pathLen: function (g, sr, sc, er, ec) {
    var d = [], q = [], r, c; for (r = 0; r < ROWS; r++) { d.push([]); for (c = 0; c < COLS; c++) d[r].push(-1); }
    for (r = sr - 1; r <= sr + 1; r++) for (c = sc - 1; c <= sc + 1; c++) if (r >= 0 && r < ROWS && c >= 0 && c < COLS) { d[r][c] = 0; q.push([r, c]); }
    while (q.length) { var p = q.shift(); for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var a = p[0] + dr, b = p[1] + dc; if (a >= 0 && a < ROWS && b >= 0 && b < COLS && d[a][b] < 0 && !g[a][b].t) { d[a][b] = d[p[0]][p[1]] + 1; q.push([a, b]); } } }
    return d[er][ec];
  },
  neigh: function (r, c) { var o = []; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var a = r + dr, b = c + dc; if ((dr || dc) && a >= 0 && a < ROWS && b >= 0 && b < COLS) o.push([a, b]); } return o; },
  reachable: function (F, r, c) { if (F.g[r][c].open) return false; var ns = Logic.neigh(r, c); for (var i = 0; i < ns.length; i++) if (F.g[ns[i][0]][ns[i][1]].open) return true; return false; },
  /* 揭开（含空地连锁），返回事件列表 */
  open: function (F, r, c, ev) {
    var cell = F.g[r][c]; if (cell.open) return; cell.open = true; cell.flag = false; ev.push({ k: 'open', r: r, c: c, cell: cell });
    if (cell.t) return;
    if (cell.n === 0) { var ns = Logic.neigh(r, c); for (var i = 0; i < ns.length; i++) { var x = F.g[ns[i][0]][ns[i][1]]; if (!x.open && !x.t) Logic.open(F, ns[i][0], ns[i][1], ev); } }
  },
  /* 推理：返回 {safe:[[r,c]], traps:[[r,c]]} */
  deduce: function (F, known) {
    var safe = {}, traps = {}, changed = true, key = function (r, c) { return r * 16 + c; };
    for (var k in known) traps[k] = 1;
    while (changed) {
      changed = false;
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
        var cell = F.g[r][c]; if (!cell.open || cell.t) continue;
        var ns = Logic.neigh(r, c), hid = [], tr = 0;
        for (var i = 0; i < ns.length; i++) { var x = F.g[ns[i][0]][ns[i][1]], kk = key(ns[i][0], ns[i][1]); if (x.open) { if (x.t) tr++; } else if (traps[kk]) tr++; else if (!safe[kk]) hid.push(kk); }
        if (!hid.length) continue;
        if (tr === cell.n) { hid.forEach(function (h) { safe[h] = 1; }); changed = true; }
        else if (tr + hid.length === cell.n) { hid.forEach(function (h) { traps[h] = 1; }); changed = true; }
      }
    }
    return { safe: safe, traps: traps };
  },
  /* 机器人选格：优先推理出的安全格（离出口近），否则概率最低的可达格 */
  botPick: function (F, known) {
    var d = Logic.deduce(F, known), best = null, bs = 1e9, r, c;
    for (var t in d.traps) known[t] = 1;
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      if (!Logic.reachable(F, r, c) || known[r * 16 + c]) continue;
      var dist = Math.max(Math.abs(r - F.er), Math.abs(c - F.ec)), risk;
      if (d.safe[r * 16 + c]) risk = 0;
      else { risk = 0.3; var ns = Logic.neigh(r, c); for (var i = 0; i < ns.length; i++) { var x = F.g[ns[i][0]][ns[i][1]]; if (x.open && !x.t) { var hid = 0, tr = 0, nn = Logic.neigh(ns[i][0], ns[i][1]); for (var j = 0; j < nn.length; j++) { var y = F.g[nn[j][0]][nn[j][1]]; if (!y.open) { if (known[nn[j][0] * 16 + nn[j][1]]) tr++; else hid++; } else if (y.t) tr++; } risk = Math.max(risk, hid ? (x.n - tr) / hid : 0); } } }
      var score = risk * 100 + dist * (risk === 0 ? 1 : 3);
      if (score < bs) { bs = score; best = { r: r, c: c, risk: risk }; }
    }
    return best;
  }
};
var Game = {
  F: null, run: null, ev: [], probeMode: false, flagMode: false, light: [], known: {}, hold: null, banner: null, motes: [],
  init: function () {
    this.found = PF.store.get('relics', []);
    for (var i = 0; i < 40; i++) this.motes.push({ x: Math.random() * 720, y: Math.random() * 1600, s: Math.random() * 2 + 1, p: Math.random() * 6, v: 8 + Math.random() * 18 });
  },
  layoutPlay: function () {
    var top = SAFE_TOP + 170, bot = SAFE_BOTTOM - 150, avail = bot - top;
    this.bx = (W - COLS * CS) / 2; this.by = top + Math.max(0, (avail - ROWS * CS) / 2); this.toolY = SAFE_BOTTOM - 128;
  },
  start: function (opt) {
    this.layoutPlay();
    var bonus = PF.store.get('side_day', '') === new Date().toDateString() ? 1 : 0;
    this.run = { floor: 1, hearts: 3, shield: 0, coins: 0, relics: [], lamp: 0, toad: 0, glasses: 0, compass: bonus, map: 0, bell: 0, shoes: 0, fire: 0, opens: 0 };
    this.newFloor();
  },
  newFloor: function () {
    var R = this.run; this.F = Logic.gen(R.floor, R, Math.random); this.known = {}; this.probeMode = false; this.flagMode = false; this.boardK = 0; tween(this, { boardK: 1 }, 0.6, 'outBack');
    var ev = [], F = this.F; Logic.open(F, F.sr, F.sc, ev); Logic.neigh(F.sr, F.sc).forEach(function (p) { Logic.open(F, p[0], p[1], ev); });
    if (R.map) { Logic.neigh(F.er, F.ec).forEach(function (p) { if (!F.g[p[0]][p[1]].t) Logic.open(F, p[0], p[1], ev); else F.g[p[0]][p[1]].flag = true; }); }
    if (R.glasses) { var tr = []; for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) if (F.g[r][c].t && !F.g[r][c].flag) tr.push([r, c]); for (var i = 0; i < 2 * R.glasses && tr.length; i++) { var k = Math.floor(Math.random() * tr.length), p = tr.splice(k, 1)[0]; F.g[p[0]][p[1]].flag = true; } }
    ev.forEach(function (e) { if (e.cell.item && e.cell.item !== 'exit') e.cell.item = null; });
    this.banner = { s: '第 ' + R.floor + ' 层', t: 0 }; E.score = R.coins + (R.floor - 1) * 50;
    this.refreshBtns();
  },
  buttons: function () {
    var self = this, y = this.toolY, sz = 104, gap = 44, x0 = W / 2 - (sz * 3 + gap * 2) / 2;
    this.btnFlag = Button({ name: 'tool_flag', x: x0, y: y, w: sz, h: sz, round: true, color: 'orange', icon: function (x, yy, s) { drawImg(IMG.flag, x, yy, s * 0.95, s * 0.95); }, toolLabel: '插旗',
      onTap: function () { self.flagMode = !self.flagMode; self.probeMode = false; toast(self.flagMode ? '插旗模式：点石板插上/拔掉小旗' : '已退出插旗模式'); self.refreshBtns(); } });
    this.btnProbe = Button({ name: 'tool_probe', x: x0 + sz + gap, y: y, w: sz, h: sz, round: true, color: 'blue', icon: function (x, yy, s) { drawImg(IMG.probe, x, yy, s * 0.95, s * 0.95, 0); }, toolLabel: '探针',
      onTap: function () { if (self.F.probes > 0) { self.probeMode = !self.probeMode; self.flagMode = false; if (self.probeMode) toast('点一块灯光旁的石板，安全试探'); self.refreshBtns(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) { self.F.probes++; self.refreshBtns(); toast('探针 +1'); } else toast('完整观看视频才能获得探针'); }); else toast('本层探针已用完'); } });
    this.btnOil = Button({ name: 'tool_oil', x: x0 + (sz + gap) * 2, y: y, w: sz, h: sz, round: true, color: 'purple', icon: function (x, yy, s) { drawImg(IMG.oil, x, yy, s * 0.9, s * 0.9); }, toolLabel: '添油',
      onTap: function () { if (self.run.oilAd) { toast('本局已添过灯油'); return; } if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) { self.run.oilAd = true; self.F.oil += 6; floatText(W / 2, self.by - 20, '灯油 +6', ACC, 40); sfx('oil'); self.refreshBtns(); } else toast('完整观看视频才能添油'); }); else toast('暂时无法添油'); } });
    this.refreshBtns(); return [this.btnFlag, this.btnProbe, this.btnOil];
  },
  refreshBtns: function () {
    if (!this.btnFlag || !this.F) return;
    this.btnFlag.badge = this.flagMode ? '开' : null; this.btnProbe.badge = this.F.probes; this.btnOil.badge = this.run.oilAd ? 0 : 1;
    this.btnProbe.color = this.probeMode ? 'green' : 'blue'; this.btnFlag.color = this.flagMode ? 'green' : 'orange';
  },
  cellAt: function (p) { var c = Math.floor((p.x - this.bx) / CS), r = Math.floor((p.y - this.by) / CS); return r >= 0 && r < ROWS && c >= 0 && c < COLS ? [r, c] : null; },
  cx: function (c) { return this.bx + c * CS + CS / 2; }, cy: function (r) { return this.by + r * CS + CS / 2; },
  touchStart: function (p) { var rc = this.cellAt(p); this.hold = rc ? { rc: rc, t: 0, done: false } : null; },
  touchMove: function (p, d) { if (this.hold) { var rc = this.cellAt(p); if (!rc || rc[0] !== this.hold.rc[0] || rc[1] !== this.hold.rc[1]) this.hold = null; } },
  touchEnd: function (p) { var h = this.hold; this.hold = null; if (!h || h.done) return; this.tapCell(h.rc[0], h.rc[1], false); },
  toggleFlag: function (r, c) { var cell = this.F.g[r][c]; if (cell.open) return; cell.flag = !cell.flag; sfx('flag'); cell.fk = 0; tween(cell, { fk: 1 }, 0.3, 'outBack'); },
  tapCell: function (r, c, fromBot) {
    var F = this.F, cell = F.g[r][c]; if (E.scene !== 'play' || this.busy) return;
    if (this.flagMode && !fromBot) { this.toggleFlag(r, c); return; }
    if (cell.open) return;
    if (cell.flag && !this.probeMode) { toast('这里插了小旗，先拔掉再揭开'); return; }
    if (!Logic.reachable(F, r, c)) { toast('太暗了！只能揭开灯光旁边的石板'); shake(4); sfx('click'); return; }
    if (this.probeMode) {
      this.probeMode = false; F.probes--; this.refreshBtns(); sfx('reveal');
      if (cell.t) { cell.flag = true; cell.fk = 0; tween(cell, { fk: 1 }, 0.3, 'outBack'); floatText(this.cx(c), this.cy(r) - 30, '发现机关！', '#ff7a6a', 34); ring(this.cx(c), this.cy(r), 10, 70, '#9fd1c7', 0.4, 8); this.known[r * 16 + c] = 1; return; }
      this.doOpen(r, c, true); return;
    }
    this.doOpen(r, c, false);
  },
  doOpen: function (r, c, free) {
    var F = this.F, R = this.run, ev = [], self = this;
    if (!free) { if (F.freeOpens > 0) { F.freeOpens--; } else { F.oil--; } }
    Logic.open(F, r, c, ev); R.opens++;
    var hit = false, zeros = 0;
    ev.forEach(function (e, i) {
      var x = self.cx(e.c), y = self.cy(e.r); e.cell.ok = 0; tween(e.cell, { ok: 1 }, 0.35, 'outBack', i * 0.02);
      burst(x, y, 6, ['#6d5a44', '#9c8a6a', '#3a3026'], 160, 5, 300);
      if (!e.cell.t && e.cell.n === 0) zeros++;
      if (e.cell.t) hit = true;
      if (e.cell.item === 'coin') { var g = R.toad ? 20 : 10; R.coins += g; E.score += g; floatText(x, y - 20, '+' + g, ACC, 36); burst(x, y, 16, [ACC, '#fff3b0', '#c98a1a'], 260, 6, 200, true); sfx('coin', 0.8); e.cell.item = 'got'; }
      if (e.cell.item === 'oil') { F.oil += 4; floatText(x, y - 20, '灯油 +4', '#ffcf6a', 34); burst(x, y, 14, ['#f2a93b', '#ffe2a0'], 220, 6, 0); sfx('oil'); e.cell.item = 'got'; }
    });
    if (R.shoes && zeros) { F.oil += zeros > 2 ? 2 : 1; }
    if (ev.length > 1) sfx('reveal', 0.9); else sfx('dig');
    this.light.push({ x: this.cx(c), y: this.cy(r), t: 0 });
    if (hit) {
      var x = this.cx(c), y = this.cy(r); shake(16); flash(0.3); buzz(); sfx('trap'); burst(x, y, 30, ['#ff5a4a', '#ffb06a', '#5a2a1a'], 380, 8, 500);
      if (R.shield > 0) { R.shield--; floatText(x, y - 30, '护盾抵挡！', '#9fd1c7', 38); ring(x, y, 20, 120, '#9fd1c7', 0.5, 10); }
      else { R.hearts--; floatText(x, y - 30, '生命 -1', '#ff6a5a', 40); }
      if (R.bell) { F.oil += 3; floatText(x, y + 20, '铜铃 灯油 +3', '#ffcf6a', 28); }
      this.known[r * 16 + c] = 1;
      if (R.hearts <= 0) { this.deathBy = 'trap'; setTimeout(function () { gameOver({ title: '探险结束', scoreLabel: '本次得分', extra: self.overExtra.bind(self) }); }, 600); return; }
    }
    if (F.g[F.er][F.ec].open) { this.floorClear(); return; }
    if (F.oil <= 0) { this.deathBy = 'oil'; F.oil = 0; floatText(W / 2, H / 2, '灯油耗尽……', '#ffcf6a', 56, 1.4); setTimeout(function () { gameOver({ title: '灯油耗尽', scoreLabel: '本次得分', extra: self.overExtra.bind(self) }); }, 900); return; }
    if (F.oil <= 3) sfx('warn', 0.6);
  },
  floorClear: function () {
    var F = this.F, R = this.run, self = this, x = this.cx(F.ec), y = this.cy(F.er);
    this.busy = true; sfx('exit'); flash(0.6); shake(8); burst(x, y, 70, ['#f2a93b', '#ffe2a0', '#fff', '#9fd1c7'], 520, 9, 0, true); ring(x, y, 20, 300, '#ffe2a0', 0.7, 16);
    var bonus = 50 + F.oil * 5; R.coins += F.oil * 5; E.score = R.coins + R.floor * 50; floatText(W / 2, this.by + 300, '第 ' + R.floor + ' 层 通关！', ACC, 58, 1.4); floatText(W / 2, this.by + 380, '剩余灯油奖励 +' + F.oil * 5, '#fff', 34, 1.4);
    setTimeout(function () { self.busy = false; if (E.scene === 'play') openModal(self.relicModal()); }, 1200);
  },
  pickRelics: function () { var pool = RELICS.slice(), out = []; if (this.run.hearts >= 5) pool = pool.filter(function (r) { return r.id !== 'heart'; }); while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return out; },
  applyRelic: function (rl) {
    var R = this.run; R.relics.push(rl.id);
    var map = { r_lamp: 'lamp', r_toad: 'toad', r_glasses: 'glasses', r_compass: 'compass', r_map: 'map', r_bell: 'bell', r_shoes: 'shoes', r_fire: 'fire' };
    if (map[rl.id]) R[map[rl.id]]++; if (rl.id === 'amulet') R.shield++; if (rl.id === 'heart') R.hearts = Math.min(5, R.hearts + 1);
    if (this.found.indexOf(rl.id) < 0) { this.found.push(rl.id); PF.store.set('relics', this.found); }
  },
  relicModal: function () {
    var self = this, ch = this.pickRelics(), m = { name: 'relic', h: 820 }, y = (H - m.h) / 2;
    m.buttons = ch.map(function (rl, i) { return Button({ name: 'relic' + i, x: 100, y: y + 120 + i * 200, w: W - 200, h: 176, draw: true, rl: rl,
      onTap: function () { self.applyRelic(rl); sfx('relic'); closeModal(function () { self.run.floor++; self.newFloor(); }); burst(W / 2, y + 200 + i * 200, 40, ['#f2a93b', '#9fd1c7', '#fff'], 420, 8, 0, true); } }); });
    m.render = function (t) {
      modalFrame(m, m.h, '选择一件遗物', ['#ffc96a', '#e08a1a']);
      T('第 ' + self.run.floor + ' 层已通关，带走一件宝物继续深入', W / 2, y + 66, 26, TXT, 'center', false, 'normal');
      for (var i = 0; i < m.buttons.length; i++) {
        var b = m.buttons[i], s = b.s * EASE.outBack(clamp(m.t * 3 - i * 0.3, 0, 1)); ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(s, s); ctx.translate(-b.w / 2, -b.h / 2);
        ctx.fillStyle = '#1f3348'; rrect(0, 0, b.w, b.h, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#f2a93b'; ctx.stroke();
        var g2 = ctx.createRadialGradient(90, b.h / 2, 10, 90, b.h / 2, 90); g2.addColorStop(0, 'rgba(242,169,59,0.55)'); g2.addColorStop(1, 'rgba(242,169,59,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, 180, b.h);
        drawImg(IMG[b.rl.id], 90, b.h / 2, 130, 130, Math.sin(t * 2 + i) * 0.08);
        T(b.rl.name, 190, 50, 36, '#ffe2a0', 'left', '#0e1a26');
        var ls = wrapLines(b.rl.desc, 22, b.w - 220); for (var j = 0; j < ls.length && j < 3; j++) T(ls[j], 190, 92 + j * 29, 22, '#d8ece6', 'left', false, 'normal');
        ctx.restore();
      }
      endFrame();
    };
    return m;
  },
  revive: function () { var R = this.run; if (this.deathBy === 'trap') R.hearts = 1; this.F.oil = Math.max(this.F.oil, 6); this.busy = false; ring(W / 2, H / 2, 40, 500, '#9fd1c7', 0.6, 16); sfx('relic'); },
  canRevive: function () { return true; },
  update: function (dt) {
    if (this.hold && !this.hold.done) { this.hold.t += dt; if (this.hold.t > 0.45) { this.hold.done = true; this.toggleFlag(this.hold.rc[0], this.hold.rc[1]); buzz(); } }
    for (var i = this.light.length - 1; i >= 0; i--) { this.light[i].t += dt; if (this.light[i].t > 1) this.light.splice(i, 1); }
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.8) this.banner = null; }
  },
  idle: function (dt) {},
  overExtra: function (x, y) {
    T('到达第 ' + this.run.floor + ' 层', x, y - 10, 30, NAVY, 'center', false);
    var rs = this.run.relics.slice(-6); for (var i = 0; i < rs.length; i++) drawImg(IMG[rs[i]], x - (rs.length - 1) * 34 + i * 68, y + 50, 60, 60);
  },
  drawTile: function (x, y, cell, r, c, t, lit) {
    var F = this.F, s = CS - 6;
    if (!cell.open) {
      var g = ctx.createLinearGradient(x, y, x, y + s); g.addColorStop(0, lit ? '#3d6585' : '#243c52'); g.addColorStop(1, lit ? '#264560' : '#16283a');
      ctx.fillStyle = g; rrect(x, y, s, s, 12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + (lit ? 0.16 : 0.06) + ')'; rrect(x + 5, y + 4, s - 10, 9, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(159,209,199,' + (lit ? 0.35 : 0.12) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2 + 2, 13, 0.3 + (r + c), 5.6 + (r + c)); ctx.stroke(); ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2 + 2, 6, 1 + c, 5 + c); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; rrect(x, y, s, s, 12); ctx.stroke();
      if (lit) { ctx.strokeStyle = 'rgba(242,169,59,' + (0.35 + 0.25 * Math.sin(t * 4 + r + c)) + ')'; ctx.lineWidth = 3; rrect(x + 2, y + 2, s - 4, s - 4, 10); ctx.stroke(); }
      if (cell.flag) { var fk = cell.fk == null ? 1 : cell.fk; drawImg(IMG.flag, x + s / 2, y + s / 2 - 4, 58 * fk, 58 * fk, Math.sin(t * 3 + c) * 0.08); }
      if (r === F.er && c === F.ec) { ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 3); drawImg(IMG.exit, x + s / 2, y + s / 2, 56, 56); ctx.globalAlpha = 1; }
      return;
    }
    var k = cell.ok == null ? 1 : cell.ok; ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.scale(k, k); ctx.translate(-s / 2, -s / 2);
    var g3 = ctx.createLinearGradient(0, 0, 0, s); g3.addColorStop(0, '#4a3e2e'); g3.addColorStop(1, '#30281e'); ctx.fillStyle = g3; rrect(0, 0, s, s, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; rrect(0, 0, s, s, 10); ctx.stroke();
    if (cell.t) drawImg(IMG.trap, s / 2, s / 2, 64, 64);
    else if (cell.item === 'exit') { var gl = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, 46); gl.addColorStop(0, 'rgba(255,220,140,0.9)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = gl; ctx.fillRect(-10, -10, s + 20, s + 20); drawImg(IMG.exit, s / 2, s / 2, 66, 66); }
    else if (cell.n > 0) { var cols = ['', '#9fd1c7', '#b6e07a', '#f2c94c', '#f2a93b', '#ff7a5a', '#ff5a8a', '#c58bff', '#fff']; T('' + cell.n, s / 2, s / 2 + 2, 44, cols[cell.n], '#0e1a26', '900'); }
    else { ctx.fillStyle = 'rgba(255,220,150,0.08)'; ctx.beginPath(); ctx.arc(s / 2, s / 2, 6, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  render: function (t) {
    drawCover(IMG.bg_game);
    var F = this.F, R = this.run; if (!F) return;
    for (var i = 0; i < this.motes.length; i++) { var m = this.motes[i], my = (m.y - t * m.v) % H; if (my < 0) my += H; ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t + m.p); ctx.fillStyle = '#f2c98a'; ctx.beginPath(); ctx.arc(m.x + Math.sin(t * 0.7 + m.p) * 10, my, m.s, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    var bk = this.boardK == null ? 1 : this.boardK, bx = this.bx, by = this.by, bw = COLS * CS, bh = ROWS * CS;
    ctx.save(); ctx.translate(W / 2, by + bh / 2); ctx.scale(0.8 + 0.2 * bk, 0.8 + 0.2 * bk); ctx.globalAlpha = clamp(bk, 0, 1); ctx.translate(-W / 2, -(by + bh / 2));
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rrect(bx - 18, by - 14, bw + 36, bh + 36, 28); ctx.fill();
    var fg = ctx.createLinearGradient(0, by - 18, 0, by + bh + 18); fg.addColorStop(0, '#2f4a5e'); fg.addColorStop(1, '#16283a'); ctx.fillStyle = fg; rrect(bx - 18, by - 18, bw + 36, bh + 36, 28); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#5b7f8f'; rrect(bx - 18, by - 18, bw + 36, bh + 36, 28); ctx.stroke(); ctx.strokeStyle = '#0e1a26'; ctx.lineWidth = 3; rrect(bx - 8, by - 8, bw + 16, bh + 16, 20); ctx.stroke();
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var cell = F.g[r][c]; this.drawTile(bx + c * CS + 3, by + r * CS + 3, cell, r, c, t, !cell.open && Logic.reachable(F, r, c)); }
    // 灯光：已揭开区域外是黑暗，越远越暗
    ctx.save(); ctx.beginPath(); ctx.rect(bx - 8, by - 8, bw + 16, bh + 16); ctx.clip();
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      if (F.g[r][c].open) continue; var dmin = 9; for (var rr = Math.max(0, r - 3); rr <= Math.min(ROWS - 1, r + 3); rr++) for (var cc = Math.max(0, c - 3); cc <= Math.min(COLS - 1, c + 3); cc++) if (F.g[rr][cc].open) dmin = Math.min(dmin, Math.max(Math.abs(rr - r), Math.abs(cc - c)));
      var a = dmin <= 1 ? 0 : dmin === 2 ? 0.35 : 0.62; if (r === F.er && c === F.ec) a *= 0.4;
      if (a) { ctx.fillStyle = 'rgba(5,10,18,' + a + ')'; ctx.fillRect(bx + c * CS, by + r * CS, CS, CS); }
    }
    for (i = 0; i < this.light.length; i++) { var L = this.light[i], la = 1 - L.t; var lg = ctx.createRadialGradient(L.x, L.y, 5, L.x, L.y, 160); lg.addColorStop(0, 'rgba(255,200,110,' + 0.35 * la + ')'); lg.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = lg; ctx.fillRect(L.x - 160, L.y - 160, 320, 320); }
    ctx.restore(); ctx.restore();
    // HUD
    var hy = SAFE_TOP + 42;
    T('第 ' + R.floor + ' 层', W / 2, hy, 46, '#ffe2a0', 'center', '#0e1a26');
    for (i = 0; i < R.hearts; i++) drawImg(IMG.heart, W / 2 - (R.hearts + R.shield - 1) * 22 + i * 44, hy + 50, 40, 40, 0, 1);
    for (i = 0; i < R.shield; i++) drawImg(IMG.amulet, W / 2 - (R.hearts + R.shield - 1) * 22 + (R.hearts + i) * 44, hy + 50, 40, 40);
    var ox = 130, oy = SAFE_TOP + 112, ow = 230, low = F.oil <= 3, ofill = clamp(F.oil / 20, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; rrect(ox, oy - 16, ow, 32, 16); ctx.fill();
    var og = ctx.createLinearGradient(ox, 0, ox + ow, 0); og.addColorStop(0, low ? '#ff5a4a' : '#f2a93b'); og.addColorStop(1, low ? '#ffa06a' : '#ffe08a'); ctx.fillStyle = og; rrect(ox + 3, oy - 13, Math.max(20, (ow - 6) * ofill), 26, 13); ctx.fill();
    drawImg(IMG.lantern, ox - 10, oy - 4, 64, 64, Math.sin(t * 2) * 0.1, low ? 0.6 + 0.4 * Math.sin(t * 10) : 1);
    T('灯油 ' + F.oil + (F.freeOpens ? '（不耗油 ' + F.freeOpens + '）' : ''), ox + ow / 2 + 14, oy + 1, 22, '#fff', 'center', '#0e1a26');
    drawImg(IMG.coin, W - 150, SAFE_TOP + 112, 50, 50); T('' + R.coins, W - 118, SAFE_TOP + 114, 34, ACC, 'left', '#0e1a26');
    T(E.score + ' 分', W - 70, SAFE_TOP + 42, 28, '#fff', 'center', '#0e1a26');
    if (this.btnFlag) for (var k = 0; k < 3; k++) { var tb = [this.btnFlag, this.btnProbe, this.btnOil][k]; T(tb.toolLabel, tb.x + tb.w / 2, tb.y + tb.h + 18, 22, '#fff', 'center', '#0e1a26'); }
    if (this.probeMode) T('探针：点一块亮边石板', W / 2, by - 40, 28, '#9fd1c7', 'center', '#0e1a26');
    else if (this.flagMode) T('插旗模式中', W / 2, by - 40, 28, '#ffcf6a', 'center', '#0e1a26');
    if (E.plays <= 2 && R.floor === 1 && R.opens < 2 && E.scene === 'play') {
      ctx.fillStyle = 'rgba(14,26,38,0.85)'; rrect(60, by + bh / 2 - 90, W - 120, 150, 26); ctx.fill(); ctx.strokeStyle = '#f2a93b'; ctx.lineWidth = 4; ctx.stroke();
      T('点亮边的石板向出口探路', W / 2, by + bh / 2 - 46, 32, '#ffe2a0', false); T('数字 = 周围 8 格里的机关数，长按插旗', W / 2, by + bh / 2, 24, '#d8ece6', false, 'normal'); T('每揭开一块消耗 1 份灯油', W / 2, by + bh / 2 + 36, 24, '#d8ece6', false, 'normal');
    }
    if (this.banner) { var bt = this.banner.t, ba = clamp(Math.min(bt / 0.25, (1.8 - bt) / 0.4), 0, 1), bs2 = EASE.outBack(clamp(bt / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, by + bh * 0.42); ctx.scale(bs2, bs2); ctx.fillStyle = 'rgba(14,26,38,0.85)'; rrect(-200, -60, 400, 120, 30); ctx.fill(); ctx.strokeStyle = '#f2a93b'; ctx.lineWidth = 5; ctx.stroke(); T(this.banner.s, 0, 0, 54, '#ffe2a0', 'center', '#0e1a26'); ctx.restore(); ctx.globalAlpha = 1; }
  },
  titleDecor: function (t) {
    for (var i = 0; i < this.motes.length; i++) { var m = this.motes[i], my = (m.y - t * m.v * 1.5) % H; if (my < 0) my += H; ctx.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(t * 1.3 + m.p)); ctx.fillStyle = i % 3 ? '#ffcf7a' : '#ff9a4a'; ctx.beginPath(); ctx.arc(m.x, my, m.s * 1.3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  },
  playLabel: function () { return '下地宫'; },
  bestText: function () { return E.best > 0 ? '最高分  ' + E.best : ''; },
  codexLabel: '遗物',
  codex: function (t, k) {
    T('遗物图鉴', W / 2, SAFE_TOP + 44, 52, '#ffe2a0', 'center', '#0e1a26'); T('已发现 ' + this.found.length + ' / ' + RELICS.length, W / 2, SAFE_TOP + 100, 26, '#fff', 'center', '#0e1a26');
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], open = this.found.indexOf(RELICS[i].id) >= 0, s = EASE.outBack(clamp(k * 1.6 - i * 0.05, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s); ctx.translate(-c.w / 2, -c.h / 2);
      ctx.fillStyle = open ? 'rgba(31,51,72,0.95)' : 'rgba(255,255,255,0.08)'; rrect(0, 0, c.w, c.h, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? '#f2a93b' : 'rgba(255,255,255,0.25)'; ctx.stroke();
      if (open) drawImg(IMG[RELICS[i].id], c.w / 2, c.h / 2 - 16, 104, 104, Math.sin(t * 2 + i) * 0.08);
      else { ctx.globalAlpha = 0.4; ctx.filter = 'brightness(0)'; drawImg(IMG[RELICS[i].id], c.w / 2, c.h / 2 - 16, 104, 104); ctx.filter = 'none'; ctx.globalAlpha = 1; T('?', c.w / 2, c.h / 2 - 16, 50, '#fff', 'center', false); }
      T(open ? RELICS[i].name : '未发现', c.w / 2, c.h - 26, 26, open ? '#ffe2a0' : 'rgba(255,255,255,0.6)', 'center', false);
      ctx.restore();
    }
    T('通关每一层都能选一件遗物', W / 2, Math.min(SAFE_BOTTOM - 30, cs[cs.length - 1].y + cs[0].h + 50), 24, '#fff', 'center', '#0e1a26', 'normal');
  },
  codexCells: function () {
    var out = [], cw = 200, ch = 180, gx = 20, x0 = W / 2 - (cw * 3 + gx * 2) / 2, y0 = SAFE_TOP + 150, gy = Math.min(22, (SAFE_BOTTOM - y0 - 90 - ch * 4) / 3);
    for (var i = 0; i < RELICS.length; i++) out.push({ x: x0 + (i % 3) * (cw + gx) + (i === 9 ? cw + gx : 0), y: y0 + Math.floor(i / 3) * (ch + gy), w: cw, h: ch });
    return out;
  },
  codexButtons: function () {
    var self = this;
    return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (self.found.indexOf(RELICS[i].id) >= 0) openModal(textModal(RELICS[i].name, RELICS[i].desc + '\n\n每通关一层，可以从三件随机遗物中选择一件，效果可以叠加。')); else toast('继续深入地宫来发现它吧'); } }); });
  },
  info: function () { return this.F ? { floor: this.run.floor, oil: this.F.oil, hearts: this.run.hearts, opens: this.run.opens, coins: this.run.coins } : null; },
  bot: function (mode) {
    if (this.busy || !this.F) return null;
    var F = this.F, pick;
    if (mode === 'bad') { for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) if (F.g[r][c].t && !F.g[r][c].open && !F.g[r][c].flag && Logic.reachable(F, r, c)) return { a: 'tap', x: this.cx(c), y: this.cy(r) }; }
    pick = Logic.botPick(F, this.known);
    if (!pick) return null;
    if (pick.risk > 0 && F.probes > 0 && !this.probeMode) return { a: 'btn', name: 'tool_probe' };
    if (F.g[pick.r][pick.c].flag && !this.probeMode) F.g[pick.r][pick.c].flag = false;
    return { a: 'tap', x: this.cx(pick.c), y: this.cy(pick.r) };
  },
  /* 验证器：同一套规则，纯逻辑跑 400 局，统计通关率与路线保证 */
  verify: function () {
    var runs = 400, f1 = 0, floorsSum = 0, pathOk = 0, gens = 0, maxFloor = 0;
    for (var s = 1; s <= runs; s++) {
      var rnd = RNG(s * 7919), run = { lamp: 0, fire: 0, compass: 0 }, hearts = 3, floor = 1, alive = true;
      while (alive && floor <= 12) {
        var F = Logic.gen(floor, run, rnd), ev = []; gens++; if (F.path >= 0 && F.path <= F.oil - 4) pathOk++;
        Logic.open(F, F.sr, F.sc, ev); Logic.neigh(F.sr, F.sc).forEach(function (p) { Logic.open(F, p[0], p[1], ev); });
        var known = {}, steps = 0;
        while (steps++ < 200) {
          var p = Logic.botPick(F, known); if (!p) { alive = false; break; }
          if (p.risk > 0 && F.probes > 0) { F.probes--; if (F.g[p.r][p.c].t) { known[p.r * 16 + p.c] = 1; continue; } ev = []; Logic.open(F, p.r, p.c, ev); }
          else { F.oil--; ev = []; Logic.open(F, p.r, p.c, ev); }
          for (var i = 0; i < ev.length; i++) { if (ev[i].cell.item === 'oil') F.oil += 4; if (ev[i].cell.t) { hearts--; known[p.r * 16 + p.c] = 1; } }
          if (hearts <= 0) { alive = false; break; }
          if (F.g[F.er][F.ec].open) break;
          if (F.oil <= 0) { alive = false; break; }
        }
        if (!alive) break;
        if (floor === 1) f1++;
        floor++; if (floor % 2 === 0) run.lamp++; else hearts = Math.min(5, hearts + 1);   // 模拟选遗物
      }
      floorsSum += floor - 1; maxFloor = Math.max(maxFloor, floor - 1);
    }
    var r = { ok: false, runs: runs, floor1_clear_rate: f1 / runs, avg_floors: floorsSum / runs, max_floor: maxFloor, path_guarantee_rate: pathOk / gens };
    r.ok = r.path_guarantee_rate === 1 && r.floor1_clear_rate >= 0.85 && r.avg_floors >= 3; return r;
  }
};

boot();
