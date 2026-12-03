/* 小县令批红 V1.0 - web */
var GAME_CFG = {"slug": "xianling-pihong", "title": "小县令批红", "ruanzhu_name": "小县令批红游戏软件", "short_name": "小县令批红", "version": "1.0", "versionCode": 1, "package": "com.xianling.pihong.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "xianling-pihong", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "brush.png", "g_grain.png", "g_order.png", "g_people.png", "g_silver.png", "lantern.png", "logo.png", "p_child.png", "p_clerk.png", "p_constable.png", "p_farmer.png", "p_fisher.png", "p_granny.png", "p_merchant.png", "p_shopkeeper.png", "p_teacher.png", "scroll.png", "seal_ink.png", "seal_red.png"], "audio": ["approve", "best", "bgm", "click", "down", "over", "reject", "seal", "season", "swipe", "up", "warn"], "about": "当一回小县城的父母官：左右滑动批阅乡亲们送来的公文，修渠、办学、巡夜、开集市，平衡民心、粮仓、库银、治安四项县情。二十四节气轮流登场，每个节气都有不同的规则。", "ads": {}, "intro16": "滑卡批公文，四季治小县", "intro60": "左右滑动批阅民生公文，平衡民心、粮仓、库银、治安；二十四节气轮换规则，朱印让效果翻倍，墨印可暂缓，看你能在任多久。", "genre": "休闲益智", "theme": {"ink": "#1f1a17", "panel": ["#fbf3e0", "#f0e0bc"], "splash": ["#c23a30", "#7a1a14"], "shade": "60,20,10", "accent": "#b8322a", "accent2": "#4f7a5a", "text": "#1f1a17", "textSub": "#7a5a3a", "textStrong": "#b8322a", "titleTint": "rgba(243,230,200,0.05)", "chip": "rgba(184,50,42,0.88)", "glow": "rgba(184,50,42,0.5)", "toast": "rgba(31,26,23,0.9)", "clear": "#f3e6c8", "codexTint": "rgba(243,230,200,0.55)", "overTitle": ["#d8473c", "#8a1f18"], "splashTitle": "#fbe6b0", "btn": {"pink": ["#e2574c", "#b8322a", "#7a1a14"], "white": ["#fffaf0", "#f0e0bc", "#b8322a"], "orange": ["#f0c46a", "#c9a45c", "#8a6a2a"], "green": ["#7aa884", "#4f7a5a", "#2f4a36"], "blue": ["#7a8fc8", "#5b6fa8", "#3a4a78"], "purple": ["#a07ab8", "#6f4f8a", "#4a3060"]}}, "ageText": "本游戏适合8岁以上用户。游戏以剪纸风格表现虚构古代小县城的日常民生事务（修渠、办学、集市、巡夜等），无暴力血腥内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 小县令批红：左右滑动批阅民生公文，平衡四项县情；二十四节气轮换规则 + 朱印翻倍/墨印暂缓 ===== */
var GA = [
  { k: 'p', name: '民心', img: 'g_people', col: '#c8423a' },
  { k: 'g', name: '粮仓', img: 'g_grain', col: '#c9a45c' },
  { k: 's', name: '库银', img: 'g_silver', col: '#7d8794' },
  { k: 'o', name: '治安', img: 'g_order', col: '#4f7a5a' }
];
var PEOPLE = {
  p_farmer: '老农 王伯', p_merchant: '布商 钱掌柜', p_teacher: '私塾 周先生', p_constable: '捕头 赵大哥', p_shopkeeper: '饭铺 孙掌柜',
  p_child: '孩童 小石头', p_clerk: '书吏 小李', p_fisher: '渔夫 阿海', p_granny: '刘婆婆'
};
/* 公文卡：p 人物, t 内容, L/R [批语, 效果], tag 类别（农/商/学/安/民） */
var CARDS = [
  { p: 'p_farmer', t: '今年雨水多，村口水渠淤住了，想请县衙拨银疏通。', L: ['让村里自己修', { p: -6, g: -4 }], R: ['拨银修渠', { s: -10, g: 8, p: 4 }], tag: '农' },
  { p: 'p_farmer', t: '春耕缺种子，能不能先借县仓的粮种，秋后归还？', L: ['仓粮不能动', { p: -8, g: 2 }], R: ['借出粮种', { g: -8, p: 6 }], tag: '农' },
  { p: 'p_farmer', t: '城北有块荒地没人种，乡亲们想开垦，求免两年田租。', L: ['照常收租', { s: 4, p: -6 }], R: ['免租开荒', { s: -6, g: 10, p: 3 }], tag: '农' },
  { p: 'p_farmer', t: '蝗虫从邻县飞过来了！请县里组织大家捕蝗。', L: ['先看看再说', { g: -12, p: -2 }], R: ['全县捕蝗', { s: -6, g: 4, p: 4 }], tag: '农' },
  { p: 'p_farmer', t: '今年收成不错！乡亲们想在打谷场办一场丰收会。', L: ['节省为上', { p: -5, s: 3 }], R: ['县衙出钱同乐', { s: -8, p: 10, o: -3 }], tag: '农' },
  { p: 'p_farmer', t: '粮仓里的老鼠太多了，想养几只猫看仓。', L: ['猫也要吃饭', { g: -6 }], R: ['养猫护粮', { s: -2, g: 6 }], tag: '农' },
  { p: 'p_merchant', t: '我想在城东开一间布庄，求县衙这一年少收些商税。', L: ['照章纳税', { s: 4, p: -3 }], R: ['减税招商', { s: -6, p: 6 }], tag: '商' },
  { p: 'p_merchant', t: '外地商队想来赶集，可官道坑坑洼洼，车马难走。', L: ['路还能走', { s: 2, o: -4 }], R: ['修整官道', { s: -9, p: 5, o: 3 }], tag: '商' },
  { p: 'p_merchant', t: '集市上有人缺斤短两，请县衙统一校秤。', L: ['买卖自便', { p: -6, o: -4 }], R: ['统一校秤', { s: -4, p: 6, o: 4 }], tag: '商' },
  { p: 'p_merchant', t: '我想包下县里所有盐铺，每年多交三成银子。', L: ['不能一家独占', { s: -2, p: 4 }], R: ['准了', { s: 12, p: -9 }], tag: '商' },
  { p: 'p_merchant', t: '我愿捐银修城门楼，只求在门楼上刻个名字。', L: ['婉言谢绝', { p: 2, s: -1 }], R: ['收下捐银', { s: 10, p: -3 }], tag: '商' },
  { p: 'p_merchant', t: '外地粮商想低价收购县里的余粮。', L: ['留着备荒', { s: -3, g: 4 }], R: ['卖出余粮', { g: -12, s: 12 }], tag: '商' },
  { p: 'p_teacher', t: '私塾屋顶漏雨，孩子们没地方读书，请拨银修缮。', L: ['暂无余银', { p: -6 }], R: ['修缮学堂', { s: -8, p: 8 }], tag: '学' },
  { p: 'p_teacher', t: '想办一场讲学会，请县令出几道题给孩子们助兴。', L: ['公务繁忙', { p: -4 }], R: ['亲自出题', { p: 8, o: 2, s: -3 }], tag: '学' },
  { p: 'p_teacher', t: '城里识字的人少，可否开夜课教大人们认字记账？', L: ['白天还要干活', { g: 2, p: -3 }], R: ['开办夜课', { s: -6, p: 5, o: 3 }], tag: '学' },
  { p: 'p_teacher', t: '有个寒门学子要去府城读书，缺盘缠。', L: ['自己想办法', { p: -5 }], R: ['县里资助', { s: -6, p: 8 }], tag: '学' },
  { p: 'p_constable', t: '最近夜里常有小偷，想加派人手巡夜。', L: ['人手够了', { o: -10 }], R: ['加派巡夜', { s: -8, o: 10 }], tag: '安' },
  { p: 'p_constable', t: '城隍庙会人山人海，要不要派衙役维持秩序？', L: ['百姓自觉', { o: -8, p: 2 }], R: ['派人维持', { s: -4, o: 8, p: 2 }], tag: '安' },
  { p: 'p_constable', t: '抓到一个偷馒头的孩子，他家里很穷。怎么处置？', L: ['罚他扫街三天', { o: 4, p: -4 }], R: ['送粮到他家', { g: -5, p: 8, o: -2 }], tag: '安' },
  { p: 'p_constable', t: '城外山路有野猪出没，想组织猎户巡山。', L: ['提醒绕行', { o: -6, p: -2 }], R: ['组织巡山', { s: -6, o: 8, p: 2 }], tag: '安' },
  { p: 'p_constable', t: '县牢年久失修，墙上都裂缝了。', L: ['再撑一年', { o: -8 }], R: ['修补牢墙', { s: -10, o: 8 }], tag: '安' },
  { p: 'p_constable', t: '城门晚上关得太早，赶路的人进不了城。', L: ['照旧关门', { o: 5, p: -5 }], R: ['晚关一个时辰', { p: 6, o: -6, s: 2 }], tag: '安' },
  { p: 'p_shopkeeper', t: '饭铺门前天天堵满车马，能不能划块地方专门停车马？', L: ['各家自己管', { o: -4, p: -2 }], R: ['划出车马场', { s: -5, o: 5, p: 3 }], tag: '商' },
  { p: 'p_shopkeeper', t: '大伙想在河边开夜市，热闹热闹。', L: ['早点歇息', { p: -5, o: 3 }], R: ['开办夜市', { s: 8, p: 6, o: -8 }], tag: '商' },
  { p: 'p_shopkeeper', t: '今年粮价涨了，小饭铺快撑不住，求县里平价卖粮。', L: ['随行就市', { p: -6, s: 3 }], R: ['开仓平价卖粮', { g: -12, s: 6, p: 6 }], tag: '农' },
  { p: 'p_shopkeeper', t: '县衙门口的告示写得太难懂，能不能写成大白话？', L: ['规矩如此', { p: -4 }], R: ['改写白话', { p: 6, o: 2, s: -2 }], tag: '民' },
  { p: 'p_child', t: '县令大人，河边的小桥坏了，我们上学要绕好远！', L: ['大人在忙', { p: -6 }], R: ['马上修桥', { s: -10, p: 10 }], tag: '学' },
  { p: 'p_child', t: '我们想在县衙门口的空地上放风筝，可以吗？', L: ['衙门要清净', { p: -4, o: 3 }], R: ['可以！', { p: 6, o: -3 }], tag: '学' },
  { p: 'p_child', t: '我捡到一个钱袋，交给县衙！', L: ['收入库房', { s: 5, p: -4 }], R: ['张榜寻失主', { p: 8, o: 3 }], tag: '安' },
  { p: 'p_child', t: '先生说今年要评“勤学童子”，奖品是什么呀？', L: ['奖一张红纸', { p: 2, s: 1 }], R: ['奖一套笔墨', { s: -4, p: 6 }], tag: '学' },
  { p: 'p_clerk', t: '各村田亩账册乱了，要不要重新丈量一遍？', L: ['照旧册收', { s: -4, p: -3 }], R: ['重新丈量', { s: -6, g: 6, p: 4 }], tag: '农' },
  { p: 'p_clerk', t: '库房账上多出一笔银子，查不到是谁的。', L: ['先放着', { o: -4, s: 4 }], R: ['查清楚再说', { p: 6, o: 4, s: -4 }], tag: '安' },
  { p: 'p_clerk', t: '各村想要一份新的水利图，请画师要花银子。', L: ['不急', { g: -4 }], R: ['请人绘图', { s: -6, g: 8 }], tag: '农' },
  { p: 'p_clerk', t: '冬天快到了，要不要提前给孤寡老人采买炭火？', L: ['明年再说', { p: -8 }], R: ['采买炭火', { s: -8, p: 10 }], tag: '民' },
  { p: 'p_fisher', t: '河里鱼多了，渔民们想在码头边摆摊卖鱼。', L: ['码头要通行', { o: 3, p: -4 }], R: ['准许摆摊', { s: 5, p: 4, o: -3 }], tag: '商' },
  { p: 'p_fisher', t: '上游染坊往河里倒染缸水，鱼都翻肚皮了。', L: ['小事一桩', { p: -8, g: -3 }], R: ['责令整改', { p: 8, s: -3, o: 3 }], tag: '安' },
  { p: 'p_fisher', t: '汛期快到了，渔民们想一起加固河堤。', L: ['堤坝还牢', { g: -10, o: -3 }], R: ['拨银固堤', { s: -12, g: 6, o: 4 }], tag: '农' },
  { p: 'p_fisher', t: '端午想办龙舟赛，请县令来敲开场锣。', L: ['太费钱了', { p: -6, s: 3 }], R: ['亲自开锣', { s: -6, p: 10, o: -2 }], tag: '民' },
  { p: 'p_granny', t: '我儿子在外做工，家里屋顶漏雨没人修……', L: ['请邻居帮忙', { p: -4 }], R: ['派衙役去修', { s: -3, p: 7, o: -1 }], tag: '民' },
  { p: 'p_granny', t: '城里老人越来越多，能不能开一间养济院？', L: ['银子紧', { p: -8 }], R: ['开养济院', { s: -12, p: 12 }], tag: '民' },
  { p: 'p_granny', t: '今年冬天冷，想讨点粮食煮粥施给穷人。', L: ['仓粮有数', { p: -6 }], R: ['设粥棚', { g: -10, p: 10 }], tag: '民' },
  { p: 'p_clerk', t: '秋后各村的田税该收了，要不要按时足额征收？', L: ['缓收一个月', { p: 5, s: -4 }], R: ['按时征收', { s: 12, p: -5 }], tag: '农' },
  { p: 'p_fisher', t: '码头来往船多，可以收一点泊船钱，攒着修码头。', L: ['不收了', { p: 2, s: -2 }], R: ['收泊船钱', { s: 8, p: -3, o: 2 }], tag: '商' },
  { p: 'p_shopkeeper', t: '城里新开了几家铺子，想请县衙发营业的木牌，愿交工本费。', L: ['不必发牌', { o: -3, p: 1 }], R: ['统一发牌', { s: 7, o: 3, p: -2 }], tag: '商' },
  { p: 'p_granny', t: '我会做一种防虫的草药包，想教给乡亲们。', L: ['不必了', { g: -3 }], R: ['请她传授', { s: -2, g: 6, p: 4 }], tag: '农' }
];
/* 二十四节气：每个节气持续 5 份公文（约 15 天），带一条特殊规则 */
var TERMS = [
  ['立春', '农事公文效果翻倍', { t: 'tag', tag: '农', f: 2 }], ['雨水', '雨润田野：每批一份公文，粮仓 +1', { t: 'tick', k: 'g', v: 1 }],
  ['惊蛰', '春雷惊虫：治安变化 ×1.5', { t: 'mul', k: 'o', f: 1.5 }], ['春分', '昼夜平分：每批一份公文，民心 +1', { t: 'tick', k: 'p', v: 1 }],
  ['清明', '踏青扫墓：民生公文效果 ×1.5', { t: 'tag', tag: '民', f: 1.5 }], ['谷雨', '雨生百谷：粮仓变化 ×1.5', { t: 'mul', k: 'g', f: 1.5 }],
  ['立夏', '集市兴旺：商事公文效果 ×1.5', { t: 'tag', tag: '商', f: 1.5 }], ['小满', '夏税入库：每批一份公文，库银 +1', { t: 'tick', k: 's', v: 1 }],
  ['芒种', '抢收抢种：农事公文效果 ×1.5', { t: 'tag', tag: '农', f: 1.5 }], ['夏至', '天热人躁：每批一份公文，治安 -1', { t: 'tick', k: 'o', v: -1 }],
  ['小暑', '人心浮动：民心变化 ×1.5', { t: 'mul', k: 'p', f: 1.5 }], ['大暑', '暑热易霉：每批一份公文，粮仓 -1', { t: 'tick', k: 'g', v: -1 }],
  ['立秋', '秋收在望：农事公文效果 ×1.5', { t: 'tag', tag: '农', f: 1.5 }], ['处暑', '暑气消退：每批一份公文，治安 +1', { t: 'tick', k: 'o', v: 1 }],
  ['白露', '秋凉好读书：学堂公文效果翻倍', { t: 'tag', tag: '学', f: 2 }], ['秋分', '秋收入仓：每批一份公文，粮仓 +2', { t: 'tick', k: 'g', v: 2 }],
  ['寒露', '秋税结算：库银变化 ×1.5', { t: 'mul', k: 's', f: 1.5 }], ['霜降', '天气转寒：每批一份公文，民心 -1', { t: 'tick', k: 'p', v: -1 }],
  ['立冬', '备冬济贫：民生公文效果翻倍', { t: 'tag', tag: '民', f: 2 }], ['小雪', '添置冬衣：每批一份公文，库银 -1', { t: 'tick', k: 's', v: -1 }],
  ['大雪', '雪夜难巡：治安变化 ×1.5', { t: 'mul', k: 'o', f: 1.5 }], ['冬至', '冬至团圆：每批一份公文，民心 +1', { t: 'tick', k: 'p', v: 1 }],
  ['小寒', '天寒耗粮：每批一份公文，粮仓 -1', { t: 'tick', k: 'g', v: -1 }], ['大寒', '年关将近：治安公文效果翻倍', { t: 'tag', tag: '安', f: 2 }]
];
var PER_TERM = 5, DAYS_PER_CARD = 3;
/* 结局：任一县情降到 0 或升到 100，任期结束 */
var ENDINGS = [
  { id: 'p0', k: 'p', hi: false, name: '民怨难平', text: '百姓的难处一件件没被照顾到，乡亲们联名写信到府城。上级请你去乡下住一年，好好体察民情。' },
  { id: 'p100', k: 'p', hi: true, name: '万民伞', text: '百姓们凑钱做了一把万民伞送到县衙。府城请你去给各县新任县令讲讲怎么做事，任期圆满结束。' },
  { id: 'g0', k: 'g', hi: false, name: '仓廪空空', text: '粮仓见了底，青黄不接的时候只能向邻县借粮。你被调去学习农事，从种地开始重新学起。' },
  { id: 'g100', k: 'g', hi: true, name: '粮堆成山', text: '粮仓堆得冒了尖，底下的粮食受潮发了霉。府城派你去管理全府的粮仓，专门研究怎么储粮。' },
  { id: 's0', k: 's', hi: false, name: '库银见底', text: '库房里一两银子也没有了，连衙役的工钱都发不出。你只好卷起铺盖，回老家教书去了。' },
  { id: 's100', k: 's', hi: true, name: '银库满溢', text: '库银多得放不下，可路没修、桥没补。府城派你去外县主持修桥铺路，把银子花在刀刃上。' },
  { id: 'o0', k: 'o', hi: false, name: '鸡犬不宁', text: '夜里小偷小摸越来越多，百姓晚上都不敢出门。你被调去当捕快，跟着赵大哥巡夜学本事。' },
  { id: 'o100', k: 'o', hi: true, name: '冷冷清清', text: '规矩定得太严，集市没人敢摆摊，街上冷冷清清。你被请去城隍庙会帮忙张罗，学学怎么让县城热闹起来。' }
];
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var Logic = {
  term: function (n) { return TERMS[Math.floor(n / PER_TERM) % 24]; },
  eff: function (card, side, term, red) {
    var e = card[side][1], m = term[2], out = {};
    GA.forEach(function (a) {
      var v = e[a.k] || 0;
      if (v) { if (m.t === 'mul' && m.k === a.k) v *= m.f; if (m.t === 'tag' && m.tag === card.tag) v *= m.f; if (red) v *= 2; v = Math.round(v); }
      if (m.t === 'tick' && m.k === a.k) v += m.v;
      out[a.k] = v;
    });
    return out;
  },
  apply: function (gs, d) { var o = {}; GA.forEach(function (a) { o[a.k] = gs[a.k] + d[a.k]; }); return o; },
  dead: function (gs) { for (var i = 0; i < GA.length; i++) { var v = gs[GA[i].k]; if (v <= 0) return GA[i].k + '0'; if (v >= 100) return GA[i].k + '100'; } return null; },
  danger: function (gs) { var m = 0; GA.forEach(function (a) { m = Math.max(m, Math.abs(gs[a.k] - 50)); }); return m; },
  /* 贪心：选让四项县情离中线最远的那项更近的一边 */
  choose: function (gs, card, term, red) {
    var a = Logic.apply(gs, Logic.eff(card, 'L', term, red)), b = Logic.apply(gs, Logic.eff(card, 'R', term, red));
    var da = Logic.dead(a) ? 999 : Logic.danger(a), db = Logic.dead(b) ? 999 : Logic.danger(b);
    return da < db ? 'L' : 'R';
  },
  worst: function (gs, card, term) { var a = Logic.danger(Logic.apply(gs, Logic.eff(card, 'L', term))), b = Logic.danger(Logic.apply(gs, Logic.eff(card, 'R', term))); return a > b ? 'L' : 'R'; },
  deck: function (rnd) { var d = CARDS.map(function (c, i) { return i; }); for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
};
var Game = {
  init: function () {
    this.endings = PF.store.get('endings', []);
    this.petals = []; for (var i = 0; i < 26; i++) this.petals.push({ x: Math.random() * 720, y: Math.random() * 1600, s: 8 + Math.random() * 10, p: Math.random() * 6, v: 20 + Math.random() * 30 });
  },
  layout: function () {
    this.hudY = SAFE_TOP + 30; this.gy = SAFE_TOP + 150;
    this.btnY = SAFE_BOTTOM - 120; this.sealY = SAFE_BOTTOM - 250;
    var top = this.gy + 120, bot = this.sealY - 20;
    this.ch = Math.min(760, bot - top); this.cw = 540; this.ccx = W / 2; this.ccy = top + (bot - top) / 2;
  },
  start: function (opt) {
    this.layout();
    var side = PF.store.get('side_day', '') === new Date().toDateString() ? 1 : 0;
    this.gs = { p: 50, g: 50, s: 50, o: 50 }; this.shown = { p: 50, g: 50, s: 50, o: 50 };
    this.n = 0; this.red = 1 + side; this.ink = 1; this.armed = false; this.adRed = false; this.dead = null; this.busy = false;
    this.deckL = Logic.deck(Math.random); this.deferred = []; this.recent = [];
    this.drag = null; this.cdx = 0; this.cin = 0; this.flash = {}; this.stamp = null; this.tut = PF.store.get('tut_done', 0) ? 0 : 1;
    this.banner = { term: Logic.term(0), t: 0 }; sfx('season', 0.8);
    this.next(true);
  },
  next: function (first) {
    var idx;
    for (var i = 0; i < this.deferred.length; i++) if (this.deferred[i].at <= this.n) { idx = this.deferred.splice(i, 1)[0].i; break; }
    if (idx == null) { if (!this.deckL.length) this.deckL = Logic.deck(Math.random); idx = this.deckL.pop(); if (this.recent.indexOf(idx) >= 0 && this.deckL.length) { this.deckL.unshift(idx); idx = this.deckL.pop(); } }
    this.recent.push(idx); if (this.recent.length > 8) this.recent.shift();
    this.ci = idx; this.card = CARDS[idx]; this.cdx = 0; this.cin = 0; tween(this, { cin: 1 }, 0.45, 'outBack', first ? 0.2 : 0);
    this.refreshBtns();
  },
  term: function () { return Logic.term(this.n); },
  days: function () { return this.n * DAYS_PER_CARD + 1; },
  buttons: function () {
    var self = this, y = this.btnY, bw = 300, bh = 96, sy = this.sealY;
    this.bL = Button({ name: 'left', x: W / 2 - bw - 12, y: y, w: bw, h: bh, label: '驳回', color: 'white', size: 30, onTap: function () { self.decide('L'); } });
    this.bR = Button({ name: 'right', x: W / 2 + 12, y: y, w: bw, h: bh, label: '准了', color: 'pink', size: 30, onTap: function () { self.decide('R'); } });
    this.bRed = Button({ name: 'seal_red', x: W / 2 - 130, y: sy, w: 104, h: 104, round: true, color: 'pink', icon: function (x, yy, s) { drawImg(IMG.seal_red, x, yy, s * 1.05, s * 1.05); }, toolLabel: '朱印',
      onTap: function () { self.tapRed(); } });
    this.bInk = Button({ name: 'seal_ink', x: W / 2 + 26, y: sy, w: 104, h: 104, round: true, color: 'white', icon: function (x, yy, s) { drawImg(IMG.seal_ink, x, yy, s * 1.05, s * 1.05); }, toolLabel: '墨印',
      onTap: function () { self.tapInk(); } });
    this.refreshBtns(); return [this.bL, this.bR, this.bRed, this.bInk];
  },
  refreshBtns: function () {
    if (!this.bL || !this.card) return;
    this.bL.label = this.card.L[0]; this.bR.label = this.card.R[0];
    this.bL.size = this.card.L[0].length > 6 ? 28 : 32; this.bR.size = this.card.R[0].length > 6 ? 28 : 32;
    this.bRed.badge = this.armed ? '盖' : this.red; this.bInk.badge = this.ink; this.bRed.color = this.armed ? 'orange' : 'pink';
  },
  tapRed: function () {
    var self = this; if (this.busy) return;
    if (this.armed) { this.armed = false; toast('已收起朱印'); this.refreshBtns(); return; }
    if (this.red > 0) { this.armed = true; sfx('seal', 0.6); toast('朱印已备好：这份公文的效果翻倍'); this.refreshBtns(); return; }
    if (!this.adRed && PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) { self.adRed = true; self.red++; self.refreshBtns(); toast('朱印 +1'); } else toast('完整观看视频才能获得朱印'); });
    else toast('朱印用完了，每到新节气会补充');
  },
  tapInk: function () {
    if (this.busy) return;
    if (this.ink <= 0) { toast('墨印用完了，每两个节气补充一枚'); return; }
    this.ink--; this.armed = false; this.busy = true; sfx('seal'); this.stamp = { img: 'seal_ink', t: 0, txt: '暂缓' };
    this.deferred.push({ i: this.ci, at: this.n + 3 }); var self = this;
    floatText(this.ccx, this.ccy - 60, '暂缓 3 份公文后再批', '#2b2b2b', 34);
    setTimeout(function () { tween(self, { cdx: -900 }, 0.3, 'inQuad'); }, 350);
    setTimeout(function () { self.busy = false; self.stamp = null; var d0 = { p: 0, g: 0, s: 0, o: 0 }, m = self.term()[2]; if (m.t === 'tick') d0[m.k] = m.v; self.advance(d0, true); }, 700);
  },
  decide: function (side) {
    if (this.busy || E.scene !== 'play' || this.dead) return;
    var term = this.term(), d = Logic.eff(this.card, side, term, this.armed), self = this, used = this.armed;
    this.busy = true; if (this.tut) { this.tut = 0; PF.store.set('tut_done', 1); }
    if (used) { this.red--; this.armed = false; this.stamp = { img: 'seal_red', t: 0, txt: '朱批' }; sfx('seal'); shake(10); flash(0.15); burst(this.ccx, this.ccy, 30, ['#b8322a', '#e2574c', '#f3e6c8'], 380, 7, 300, true); }
    sfx(side === 'R' ? 'approve' : 'reject', 0.9); sfx('swipe', 0.7);
    tween(this, { cdx: side === 'R' ? 900 : -900 }, 0.32, 'inQuad', used ? 0.35 : 0);
    setTimeout(function () { self.busy = false; self.stamp = null; self.advance(d, false); }, used ? 720 : 360);
  },
  advance: function (d, deferred) {
    var self = this, before = this.gs; this.gs = Logic.apply(this.gs, d); this.n++;
    GA.forEach(function (a, i) {
      var v = d[a.k]; if (!v) return; self.flash[a.k] = { t: 0, v: v };
      var x = self.gx(i); floatText(x, self.gy + 60, (v > 0 ? '+' : '') + v, v > 0 ? '#4f7a5a' : '#b8322a', 30);
      tween(self.shown, (function () { var o = {}; o[a.k] = Math.max(0, Math.min(100, self.gs[a.k])); return o; })(), 0.5, 'outCubic');
      sfx(v > 0 ? 'up' : 'down', 0.5);
    });
    var dd = Logic.dead(this.gs);
    if (dd) { this.end(dd); return; }
    GA.forEach(function (a) { if (self.gs[a.k] <= 15 || self.gs[a.k] >= 85) { if (!(before[a.k] <= 15 || before[a.k] >= 85)) { sfx('warn', 0.6); toast(a.name + (self.gs[a.k] <= 15 ? '快见底了！' : '太满了，物极必反！')); } } });
    if (this.n % PER_TERM === 0) {
      var tm = this.term(); this.banner = { term: tm, t: 0 }; sfx('season');
      this.red++; var msg = '朱印 +1'; if ((this.n / PER_TERM) % 2 === 0) { this.ink++; msg += '  墨印 +1'; }
      floatText(W / 2, this.ccy + 200, msg, '#b8322a', 34, 1.2);
      if (this.n % (PER_TERM * 24) === 0) { floatText(W / 2, this.ccy - 160, '在任满 ' + (this.n / PER_TERM / 24) + ' 年！', '#b8322a', 52, 1.6); burst(W / 2, this.ccy, 60, ['#b8322a', '#c9a45c', '#f3e6c8'], 500, 8, 0, true); sfx('best'); }
    }
    E.score = this.days();
    this.next(false);
  },
  end: function (id) {
    var en = ENDINGS.filter(function (e) { return e.id === id; })[0], self = this; this.dead = en; this.busy = true;
    if (this.endings.indexOf(id) < 0) { this.endings.push(id); PF.store.set('endings', this.endings); this.newEnding = true; } else this.newEnding = false;
    E.score = this.days(); shake(14); buzz(); sfx('over', 0.6);
    setTimeout(function () { self.busy = false; gameOver({ title: en.name, scoreLabel: '在任天数', bestLabel: '最长在任', extra: self.overExtra.bind(self) }); }, 900);
  },
  revive: function () { var en = this.dead; if (en) this.gs[en.k] = 50; this.shown[en.k] = 50; this.dead = null; this.busy = false; this.next(false); ring(W / 2, H / 2, 40, 500, '#c9a45c', 0.6, 16); sfx('season'); },
  canRevive: function () { return true; },
  gx: function (i) { return W / 2 + (i - 1.5) * 160; },
  touchStart: function (p) { if (this.busy || this.dead) return; if (Math.abs(p.x - this.ccx) < this.cw / 2 && Math.abs(p.y - this.ccy) < this.ch / 2) this.drag = { x0: p.x - this.cdx }; },
  touchMove: function (p) { if (this.drag) this.cdx = p.x - this.drag.x0; },
  touchEnd: function (p) {
    if (!this.drag) return; this.drag = null;
    if (this.cdx > 140) this.decide('R'); else if (this.cdx < -140) this.decide('L'); else tween(this, { cdx: 0 }, 0.3, 'outBack');
  },
  update: function (dt) {
    for (var k in this.flash) { this.flash[k].t += dt; if (this.flash[k].t > 1.2) delete this.flash[k]; }
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 2.4) this.banner = null; }
    if (this.stamp) this.stamp.t += dt;
  },
  idle: function () {},
  overExtra: function (x, y) {
    var en = this.dead || ENDINGS[0], ga = GA.filter(function (a) { return a.k === en.k; })[0];
    drawImg(IMG[ga.img], x - 160, y + 14, 64, 64);
    if (this.newEnding) { ctx.fillStyle = '#b8322a'; rrect(x - 200, y - 46, 80, 30, 8); ctx.fill(); T('新结局', x - 160, y - 31, 20, '#fff', 'center', false); }
    var ls = wrapLines(en.text, 21, 290); for (var i = 0; i < ls.length && i < 4; i++) T(ls[i], x - 115, y - 22 + i * 27, 21, '#3a2a1a', 'left', false, 'normal');
  },
  /* ---------- 绘制 ---------- */
  render: function (t) {
    drawCover(IMG.bg_game, 0, 0, W, H);
    ctx.fillStyle = 'rgba(243,230,200,0.35)'; ctx.fillRect(0, 0, W, H);
    this.drawHud(t);
    this.drawCard(t);
    if (this.tut && !this.busy) {
      var a = 0.6 + 0.4 * Math.sin(t * 4), ox = Math.sin(t * 2.4) * 90;
      ctx.globalAlpha = a; T('← 左滑驳回　　右滑准了 →', W / 2, this.ccy + this.ch / 2 + 2, 28, '#b8322a', 'center', '#fff'); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(184,50,42,0.25)'; ctx.beginPath(); ctx.arc(this.ccx + ox, this.ccy + 120, 34, 0, 7); ctx.fill();
    }
    if (this.bRed) { var sy = this.bRed.y + this.bRed.h / 2; T('朱印', this.bRed.x - 70, sy - 14, 26, '#b8322a', 'center', '#fbf3e0'); T('效果翻倍', this.bRed.x - 70, sy + 18, 20, '#7a5a3a', 'center', '#fbf3e0', 'normal');
      T('墨印', this.bInk.x + this.bInk.w + 70, sy - 14, 26, '#1f1a17', 'center', '#fbf3e0'); T('暂缓再批', this.bInk.x + this.bInk.w + 70, sy + 18, 20, '#7a5a3a', 'center', '#fbf3e0', 'normal'); }
    if (this.banner) this.drawBanner(t);
  },
  drawHud: function (t) {
    var tm = this.term(), y = this.hudY + 14;
    T('在任第 ' + this.days() + ' 天', W / 2, y, 40, '#1f1a17', 'center', '#f3e6c8');
    ctx.fillStyle = '#b8322a'; rrect(W / 2 - 150, y + 32, 300, 52, 26); ctx.fill();
    T(tm[0] + ' · ' + tm[1].split('：')[0].replace(/效果.*$/, ''), W / 2, y + 58, 26, '#f3e6c8', 'center', false);
    for (var i = 0; i < GA.length; i++) {
      var a = GA[i], x = this.gx(i), gy = this.gy + 40, v = this.shown[a.k], f = this.flash[a.k], warn = this.gs[a.k] <= 15 || this.gs[a.k] >= 85;
      var bh = 92, bw = 26, bx = x + 42, by = gy - 46;
      var sc = f ? 1 + 0.25 * Math.sin(Math.min(1, f.t * 3) * Math.PI) : 1;
      ctx.fillStyle = 'rgba(255,250,236,0.85)'; rrect(x - 66, gy - 56, 132, 136, 20); ctx.fill(); ctx.strokeStyle = warn ? 'rgba(184,50,42,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')' : 'rgba(184,50,42,0.35)'; ctx.lineWidth = warn ? 5 : 3; ctx.stroke();
      drawImg(IMG[a.img], x - 14, gy - 4, 74 * sc, 74 * sc);
      ctx.fillStyle = 'rgba(31,26,23,0.15)'; rrect(bx, by, bw, bh, 12); ctx.fill();
      var fh = bh * clamp(v / 100, 0, 1); ctx.fillStyle = a.col; rrect(bx, by + bh - fh, bw, Math.max(6, fh), 12); ctx.fill();
      ctx.fillStyle = 'rgba(31,26,23,0.4)'; ctx.fillRect(bx - 4, by + bh * 0.15, bw + 8, 2); ctx.fillRect(bx - 4, by + bh * 0.85, bw + 8, 2);
      T(a.name, x - 14, gy + 58, 24, '#1f1a17', 'center', false);
      var pv = this.preview && this.preview[a.k];
      if (pv) { var up = pv > 0, big = Math.abs(pv) >= 8; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 10); T((up ? '▲' : '▼') + (big ? (up ? '▲' : '▼') : ''), x - 14, gy - 66, 24, up ? '#4f7a5a' : '#b8322a', 'center', '#fff'); ctx.globalAlpha = 1; }
    }
  },
  drawCard: function (t) {
    var c = this.card; if (!c) return;
    var w = this.cw, h = this.ch, k = EASE.outBack(clamp(this.cin, 0, 1));
    /* 下面一张（牌堆） */
    ctx.save(); ctx.translate(this.ccx, this.ccy + 14); ctx.rotate(-0.03); this.paper(-w / 2, -h / 2, w, h, 0.7); ctx.restore();
    var dx = this.cdx, rot = dx / 1400, side = dx > 40 ? 'R' : dx < -40 ? 'L' : null;
    this.preview = side ? Logic.eff(c, side, this.term(), this.armed) : null;
    ctx.save(); ctx.translate(this.ccx + dx, this.ccy + Math.abs(dx) * 0.08); ctx.rotate(rot); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.globalAlpha = clamp(this.cin * 2, 0, 1);
    this.paper(-w / 2, -h / 2, w, h, 1);
    var ty = -h / 2 + Math.max(0, h - 660) * 0.35;
    ctx.save(); ctx.beginPath(); ctx.arc(0, ty + 150, 112, 0, 7); ctx.fillStyle = '#f7ead0'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#b8322a'; ctx.stroke(); ctx.clip();
    drawImg(IMG[c.p], 0, ty + 156, 220, 220); ctx.restore();
    T(PEOPLE[c.p], 0, ty + 300, 32, '#b8322a', 'center', false);
    var tagc = { '农': '#4f7a5a', '商': '#c9a45c', '学': '#5b6fa8', '安': '#1f1a17', '民': '#b8322a' }[c.tag];
    ctx.fillStyle = tagc; rrect(w / 2 - 96, ty + 24, 72, 40, 10); ctx.fill(); T(c.tag + '事', w / 2 - 60, ty + 45, 22, '#fff', 'center', false);
    var ls = wrapLines(c.t, 30, w - 90), lh = 44, sy = ty + 360;
    for (var i = 0; i < ls.length; i++) T(ls[i], 0, sy + i * lh, 30, '#1f1a17', 'center', false, 'normal');
    if (this.armed) { ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 6); drawImg(IMG.seal_red, w / 2 - 70, h / 2 - 70, 110, 110, -0.2); ctx.globalAlpha = 1; }
    if (side) {
      var lab = c[side][0], a = clamp((Math.abs(dx) - 40) / 100, 0, 1);
      ctx.globalAlpha = a; ctx.fillStyle = side === 'R' ? 'rgba(184,50,42,0.92)' : 'rgba(31,26,23,0.85)'; rrect(-w / 2 + 30, h / 2 - 120, w - 60, 84, 18); ctx.fill();
      T(lab, 0, h / 2 - 78, 36, '#f3e6c8', 'center', false); ctx.globalAlpha = 1;
    }
    if (this.stamp) { var st = this.stamp, sk = st.t < 0.18 ? 2.2 - st.t / 0.18 * 1.2 : 1; ctx.globalAlpha = clamp(st.t * 6, 0, 1); drawImg(IMG[st.img], 0, 20, 230 * sk, 230 * sk, -0.15); ctx.globalAlpha = 1; }
    ctx.restore();
  },
  paper: function (x, y, w, h, a) {
    ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(80,30,10,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fbf3e0'; rrect(x, y, w, h, 26); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#b8322a'; ctx.lineWidth = 6; rrect(x + 12, y + 12, w - 24, h - 24, 18); ctx.stroke();
    ctx.lineWidth = 2; rrect(x + 22, y + 22, w - 44, h - 44, 14); ctx.stroke();
    ctx.fillStyle = '#b8322a'; [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 10, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
  },
  drawBanner: function (t) {
    var b = this.banner, bt = b.t, a = clamp(Math.min(bt / 0.25, (2.4 - bt) / 0.4), 0, 1), s = EASE.outBack(clamp(bt / 0.4, 0, 1));
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(31,26,23,0.35)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, this.ccy); ctx.scale(s, s);
    ctx.fillStyle = '#b8322a'; rrect(-260, -130, 520, 260, 30); ctx.fill(); ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 5; rrect(-246, -116, 492, 232, 22); ctx.stroke();
    T('节气 · ' + b.term[0], 0, -50, 64, '#f3e6c8', 'center', '#7a1a14');
    var ls = wrapLines(b.term[1], 30, 440); for (var i = 0; i < ls.length; i++) T(ls[i], 0, 30 + i * 40, 30, '#fff', 'center', false, 'normal');
    ctx.restore(); ctx.globalAlpha = 1;
  },
  titleDecor: function (t) {
    for (var i = 0; i < this.petals.length; i++) { var m = this.petals[i], my = (m.y + t * m.v) % H, mx = m.x + Math.sin(t + m.p) * 30; ctx.save(); ctx.translate(mx, my); ctx.rotate(t * 0.8 + m.p); ctx.globalAlpha = 0.75; ctx.fillStyle = i % 2 ? '#d8473c' : '#e98a7a'; ctx.beginPath(); ctx.ellipse(0, 0, m.s, m.s * 0.55, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = 1;
  },
  playLabel: function () { return '上任'; },
  bestText: function () { return E.best > 0 ? '最长在任  ' + E.best + ' 天' : ''; },
  restartLabel: '重新上任',
  codexLabel: '结局',
  codexCells: function () { var out = [], cw = 300, ch = 150, gx = 24, x0 = W / 2 - cw - gx / 2, y0 = SAFE_TOP + 160, gy = Math.min(26, (SAFE_BOTTOM - y0 - 120 - ch * 4) / 3); for (var i = 0; i < 8; i++) out.push({ x: x0 + (i % 2) * (cw + gx), y: y0 + Math.floor(i / 2) * (ch + gy), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('结局簿', W / 2, SAFE_TOP + 46, 54, '#b8322a', 'center', '#fbf3e0'); T('已解锁 ' + this.endings.length + ' / 8', W / 2, SAFE_TOP + 104, 26, '#1f1a17', 'center', '#fbf3e0');
    var cs = this.codexCells();
    for (var i = 0; i < 8; i++) {
      var c = cs[i], en = ENDINGS[i], open = this.endings.indexOf(en.id) >= 0, ga = GA.filter(function (a) { return a.k === en.k; })[0], s = EASE.outBack(clamp(k * 1.6 - i * 0.06, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s); ctx.translate(-c.w / 2, -c.h / 2);
      ctx.fillStyle = open ? '#fbf3e0' : 'rgba(251,243,224,0.55)'; rrect(0, 0, c.w, c.h, 20); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? '#b8322a' : 'rgba(184,50,42,0.3)'; ctx.stroke();
      if (!open) ctx.globalAlpha = 0.35; drawImg(IMG[ga.img], 66, c.h / 2, 90, 90); ctx.globalAlpha = 1;
      T(ga.name + (en.hi ? ' 满' : ' 空'), 66, c.h - 18, 20, '#7a5a3a', 'center', false, 'normal');
      T(open ? en.name : '？？？', 200, c.h / 2 - 10, 32, open ? '#b8322a' : '#9a8a70', 'center', false);
      T(open ? '点击查看' : '未解锁', 200, c.h / 2 + 32, 20, '#7a5a3a', 'center', false, 'normal');
      ctx.restore();
    }
    T('任一县情降到 0 或升到 100，任期就会结束', W / 2, Math.min(SAFE_BOTTOM - 40, cs[7].y + cs[7].h + 50), 24, '#1f1a17', 'center', '#fbf3e0', 'normal');
  },
  codexButtons: function () {
    var self = this;
    return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { var en = ENDINGS[i]; if (self.endings.indexOf(en.id) >= 0) openModal(textModal(en.name, en.text)); else toast('换一种治县方式，也许会遇到这个结局'); } }); });
  },
  info: function () { return this.gs ? { n: this.n, days: this.days(), gs: this.gs, red: this.red, ink: this.ink, armed: this.armed, term: this.term()[0], card: this.ci, deferred: this.deferred.length } : null; },
  bot: function (mode) {
    if (this.busy || !this.card || this.dead) return null;
    var side = mode === 'bad' ? Logic.worst(this.gs, this.card, this.term()) : Logic.choose(this.gs, this.card, this.term(), this.armed);
    var y = this.ccy + 40, x = this.ccx;
    return { a: 'drag', pts: [[x, y], [x + (side === 'R' ? 120 : -120), y], [x + (side === 'R' ? 300 : -300), y]] };
  },
  /* 验证器：随机批阅 vs 贪心批阅，各 400 局，同一套节气规则 */
  verify: function () {
    function sim(policy, seed) {
      var rnd = RNG(seed), gs = { p: 50, g: 50, s: 50, o: 50 }, deck = [], n = 0;
      while (n < 600) {
        if (!deck.length) deck = Logic.deck(rnd);
        var c = CARDS[deck.pop()], term = Logic.term(n), side = policy === 'rand' ? (rnd() < 0.5 ? 'L' : 'R') : Logic.choose(gs, c, term, false);
        gs = Logic.apply(gs, Logic.eff(c, side, term, false)); n++;
        if (Logic.dead(gs)) return { n: n, end: Logic.dead(gs) };
      }
      return { n: n, end: null };
    }
    var R = { rand: [], greedy: [] }, ends = {};
    for (var s = 1; s <= 400; s++) { R.rand.push(sim('rand', s * 31)); var g = sim('greedy', s * 31); R.greedy.push(g); if (g.end) ends[g.end] = (ends[g.end] || 0) + 1; }
    function avg(a) { return a.reduce(function (x, y) { return x + y.n; }, 0) / a.length; }
    var ra = avg(R.rand), ga = avg(R.greedy), year = R.greedy.filter(function (x) { return x.n >= PER_TERM * 24; }).length / 400;
    var bad = CARDS.filter(function (c) { var l = c.L[1], r = c.R[1]; return JSON.stringify(l) === JSON.stringify(r); }).length;
    return { ok: ra >= 8 && ga >= ra * 2 && ga >= 60 && bad === 0, cards: CARDS.length, terms: TERMS.length, random_avg_cards: +ra.toFixed(1), greedy_avg_cards: +ga.toFixed(1), greedy_full_year_rate: year, random_avg_days: +(ra * DAYS_PER_CARD).toFixed(0), greedy_avg_days: +(ga * DAYS_PER_CARD).toFixed(0), greedy_endings: ends };
  }
};

boot();
