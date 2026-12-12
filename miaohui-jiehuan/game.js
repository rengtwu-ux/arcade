/* 庙会解连环 V1.0 - web */
var GAME_CFG = {"slug": "miaohui-jiehuan", "title": "庙会解连环", "ruanzhu_name": "庙会解连环游戏软件", "short_name": "庙会解连环", "version": "1.0", "versionCode": 1, "package": "com.miaohui.jiehuan.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "miaohui-jiehuan", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "click", "free", "go", "over", "turn", "unlink", "unpeg", "warn", "win"], "about": "春夜庙会，各家摊位挂出一串串相扣的圆环。点一下圆环，它顺时针转一格，此刻还扣着它的环会被带着反着转；缺口转到两环交叉处，这对扣就松开，缺口对准钉子就能脱钉。一个环既没扣也没钉，就会飞上去点亮一盏灯笼。在限定步数里把整串环解开，点亮摊位的灯。", "ads": {}, "intro16": "转一环带一串，松扣点灯笼", "intro60": "点环转动，扣着的环会反着转；缺口对准交叉点就松扣，对准钉子就脱钉。金锁环只能借邻环转动。共 30 关。", "genre": "休闲益智", "theme": {"ink": "#2a1240", "panel": ["#fff6f9", "#ffe1ea"], "splash": ["#3a1555", "#140726"], "shade": "20,6,36", "accent": "#ffbe55", "accent2": "#ff4f7b", "text": "#2a1240", "textSub": "#8a5a9e", "textStrong": "#c22a57", "titleTint": "rgba(20,6,36,0.0)", "chip": "rgba(42,18,64,0.85)", "glow": "rgba(255,79,123,0.7)", "toast": "rgba(42,18,64,0.94)", "clear": "#140726", "codexTint": "rgba(20,6,36,0.5)", "overTitle": ["#ff9dbb", "#c22a57"], "winTitle": ["#ffe39a", "#f0a020"], "splashTitle": "#ffbe55", "btn": {"orange": ["#ffe39a", "#ffbe55", "#b8741a"], "blue": ["#c9b6ff", "#9b7bff", "#5a3fb8"], "green": ["#ffe39a", "#ffbe55", "#b8741a"], "pink": ["#ffc2d6", "#ff4f7b", "#a8234f"], "purple": ["#c9b6ff", "#9b7bff", "#5a3fb8"], "white": ["#ffffff", "#ffeef4", "#c9a0c0"]}}, "ageText": "本游戏适合8岁以上用户。游戏为春节庙会题材的卡通休闲益智玩法：转动圆环、解开连环扣，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月12日", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 庙会解连环：转环联动 · 对缺口松扣 ===== */
/*LOGIC_BEGIN*/
/* 规则：圆环摆在方格上，上下左右相邻的两环互相扣住（每对扣有两个交叉点）。
   点一个环 → 它顺时针转 90°，此刻仍和它扣着的环都逆时针转 90°（咬合联动）。
   任一环的缺口停在某个交叉点上 → 这对扣松开；缺口停在钉子上 → 脱钉。
   一个环既无扣也无钉 → 飞走（点亮一盏灯笼）。金锁环不能直接点，只能被邻环带着转。步数用完还有环 → 失败。 */
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var Logic = {
  /* 12 个槽位：槽 k 在屏幕角度 k*30°（0=正右，顺时针）。右邻交叉点在本环 11/1 槽、在右环 5/7 槽；下邻交叉点在本环 2/4 槽、在下环 8/10 槽 */
  build: function (D) {
    var L = { cols: D.c, rows: D.r, n: D.R.length, pos: [], g0: [], lock: [], pegs: [], links: [], opt: D.o, budget: D.b, sol: D.s || [], name: D.name || '' }, at = {};
    for (var i = 0; i < D.R.length; i++) { var R = D.R[i]; L.pos.push([R[0], R[1]]); L.g0.push(R[2]); L.lock.push(!!R[3]); at[R[0] + ',' + R[1]] = i; }
    for (i = 0; i < L.n; i++) {
      var c = L.pos[i][0], r = L.pos[i][1], j = at[(c + 1) + ',' + r];
      if (j != null) L.links.push({ a: i, b: j, sa: [11, 1], sb: [5, 7] });
      j = at[c + ',' + (r + 1)];
      if (j != null) L.links.push({ a: i, b: j, sa: [2, 4], sb: [8, 10] });
    }
    for (i = 0; i < (D.P || []).length; i++) L.pegs.push({ ring: D.P[i][0], slot: D.P[i][1] });
    L.adj = []; for (i = 0; i < L.n; i++) L.adj.push([]);
    for (i = 0; i < L.links.length; i++) { L.adj[L.links[i].a].push(i); L.adj[L.links[i].b].push(i); }
    L.pegOf = []; for (i = 0; i < L.n; i++) L.pegOf.push([]); for (i = 0; i < L.pegs.length; i++) L.pegOf[L.pegs[i].ring].push(i);
    return L;
  },
  fresh: function (L) { return { g: L.g0.slice(), lk: L.links.map(function () { return 1; }), pg: L.pegs.map(function () { return 1; }), gone: L.g0.map(function () { return 0; }), moves: 0, taps: [] }; },
  clone: function (S) { return { g: S.g.slice(), lk: S.lk.slice(), pg: S.pg.slice(), gone: S.gone.slice(), moves: S.moves, taps: S.taps.slice() }; },
  canTap: function (L, S, i) { return i >= 0 && i < L.n && !S.gone[i] && !L.lock[i]; },
  /* 某环当前仍扣着的邻环 */
  partners: function (L, S, i) { var o = []; for (var k = 0; k < L.adj[i].length; k++) { var li = L.adj[i][k]; if (S.lk[li]) { var l = L.links[li]; o.push(l.a === i ? l.b : l.a); } } return o; },
  tap: function (L, S, i, ev) {
    if (!Logic.canTap(L, S, i)) return false;
    var turn = [{ ring: i, d: 1 }], ps = Logic.partners(L, S, i);
    S.g[i] = (S.g[i] + 3) % 12;
    for (var k = 0; k < ps.length; k++) { S.g[ps[k]] = (S.g[ps[k]] + 9) % 12; turn.push({ ring: ps[k], d: -1 }); }
    if (ev) ev.push({ k: 'turn', list: turn });
    Logic.settle(L, S, ev); S.moves++; S.taps.push(i); return true;
  },
  settle: function (L, S, ev) {
    for (var li = 0; li < L.links.length; li++) {
      if (!S.lk[li]) continue; var l = L.links[li], by = -1, slot = -1;
      if (l.sa.indexOf(S.g[l.a]) >= 0) { by = l.a; slot = S.g[l.a]; } else if (l.sb.indexOf(S.g[l.b]) >= 0) { by = l.b; slot = S.g[l.b]; }
      if (by >= 0) { S.lk[li] = 0; if (ev) ev.push({ k: 'unlink', link: li, by: by, slot: slot }); }
    }
    for (var p = 0; p < L.pegs.length; p++) if (S.pg[p] && S.g[L.pegs[p].ring] === L.pegs[p].slot) { S.pg[p] = 0; if (ev) ev.push({ k: 'unpeg', peg: p, ring: L.pegs[p].ring }); }
    for (var i = 0; i < L.n; i++) {
      if (S.gone[i]) continue; var held = false;
      for (var k = 0; k < L.adj[i].length && !held; k++) if (S.lk[L.adj[i][k]]) held = true;
      for (k = 0; k < L.pegOf[i].length && !held; k++) if (S.pg[L.pegOf[i][k]]) held = true;
      if (!held) { S.gone[i] = 1; if (ev) ev.push({ k: 'free', ring: i }); }
    }
  },
  left: function (S) { var n = 0; for (var i = 0; i < S.gone.length; i++) if (!S.gone[i]) n++; return n; },
  status: function (L, S) { if (Logic.left(S) === 0) return 'win'; if (S.moves >= L.budget) return 'out'; return 'play'; },
  key: function (L, S) {
    var k = 0, i; for (i = 0; i < L.n; i++) k = k * 4 + Math.floor(S.g[i] / 3);
    for (i = 0; i < L.links.length; i++) k = k * 2 + S.lk[i];
    for (i = 0; i < L.pegs.length; i++) k = k * 2 + S.pg[i];
    return k;
  },
  /* 广度优先求最短解；cap = 最多展开的局面数 */
  solve: function (L, S0, cap) {
    cap = cap || 200000; var start = Logic.clone(S0); start.taps = [];
    if (Logic.left(start) === 0) return { ok: true, path: [], nodes: 0 };
    var seen = new Map(); seen.set(Logic.key(L, start), -1); var queue = [start], parents = [{ p: -1, m: -1 }], head = 0;
    while (head < queue.length) {
      if (queue.length > cap) return { ok: false, capped: true, nodes: queue.length };
      var S = queue[head], hi = head; head++;
      for (var i = 0; i < L.n; i++) {
        if (!Logic.canTap(L, S, i)) continue;
        var T = { g: S.g.slice(), lk: S.lk.slice(), pg: S.pg.slice(), gone: S.gone.slice(), moves: 0, taps: [] };
        var turnOk = Logic.tap(L, T, i); if (!turnOk) continue;
        var key = Logic.key(L, T); if (seen.has(key)) continue; seen.set(key, 1);
        queue.push(T); parents.push({ p: hi, m: i });
        if (Logic.left(T) === 0) { var path = [], x = queue.length - 1; while (x > 0) { path.unshift(parents[x].m); x = parents[x].p; } return { ok: true, path: path, nodes: queue.length }; }
      }
    }
    return { ok: false, nodes: queue.length };
  },
  /* ---------- 关卡生成（离线跑，结果写进 LEVELS） ---------- */
  params: function (lv) {
    var n = lv === 1 ? 2 : lv === 2 ? 3 : lv <= 4 ? 4 : lv <= 7 ? 5 : lv <= 11 ? 6 : lv <= 16 ? 7 : lv <= 23 ? 8 : 9;
    var cols = n <= 3 ? 3 : 4, rows = n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 4;
    return { n: n, cols: cols, rows: rows, locks: lv < 6 ? 0 : lv < 12 ? 1 : lv < 20 ? 2 : 3, pegP: lv < 3 ? 0 : lv < 8 ? 0.35 : 0.5, zeroP: lv < 3 ? 0 : 0.25,
      opt: lv === 1 ? [1, 1] : lv === 2 ? [2, 2] : lv <= 4 ? [3, 4] : lv <= 7 ? [4, 5] : lv <= 11 ? [5, 7] : lv <= 16 ? [6, 8] : lv <= 23 ? [7, 10] : [8, 12],
      slack: lv <= 3 ? 3 : 2 };
  },
  genTry: function (lv, rnd) {
    var P = Logic.params(lv), cells = {}, list = [], c0 = Math.floor(rnd() * P.cols), r0 = Math.floor(rnd() * P.rows);
    if (lv <= 2) { for (var x = 0; x < P.n; x++) list.push([x, 0]); }
    else {
      cells[c0 + ',' + r0] = 1; list.push([c0, r0]);
      var guard = 0; while (list.length < P.n && guard++ < 500) {
        var b = list[Math.floor(rnd() * list.length)], d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)], nc = b[0] + d[0], nr = b[1] + d[1];
        if (nc < 0 || nr < 0 || nc >= P.cols || nr >= P.rows || cells[nc + ',' + nr]) continue; cells[nc + ',' + nr] = 1; list.push([nc, nr]);
      }
      if (list.length < P.n) return null;
    }
    var minC = 99, maxC = 0, minR = 99, maxR = 0; list.forEach(function (p) { minC = Math.min(minC, p[0]); maxC = Math.max(maxC, p[0]); minR = Math.min(minR, p[1]); maxR = Math.max(maxR, p[1]); });
    list = list.map(function (p) { return [p[0] - minC, p[1] - minR]; }); list.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    var at = {}; list.forEach(function (p, i) { at[p[0] + ',' + p[1]] = i; });
    var R = [], Pg = [];
    for (var i = 0; i < list.length; i++) {
      var res = rnd() < P.zeroP ? 0 : (rnd() < 0.5 ? 1 : 2);
      R.push([list[i][0], list[i][1], res + 3 * Math.floor(rnd() * 4), 0]);
      if (rnd() < P.pegP) {
        var used = {}; var c = list[i][0], r = list[i][1];
        if (at[(c + 1) + ',' + r] != null) { used[11] = used[1] = used[0] = 1; } if (at[(c - 1) + ',' + r] != null) { used[5] = used[7] = used[6] = 1; }
        if (at[c + ',' + (r + 1)] != null) { used[2] = used[4] = used[3] = 1; } if (at[c + ',' + (r - 1)] != null) { used[8] = used[10] = used[9] = 1; }
        var opts = []; for (var s = res; s < 12; s += 3) if (!used[s]) opts.push(s);
        if (opts.length) Pg.push([i, opts[Math.floor(rnd() * opts.length)]]);
      }
    }
    /* 开局不能已经有缺口压在交叉点/钉子上：每个环在不松扣的朝向里随机挑；挑不到就改成"满环"（余数 0 永远对不上交叉点） */
    var Lb = Logic.build({ c: 4, r: 4, R: R, P: Pg, o: 0, b: 99 });
    for (i = 0; i < R.length; i++) {
      var bad = {}; Lb.adj[i].forEach(function (li) { var l = Lb.links[li]; (l.a === i ? l.sa : l.sb).forEach(function (s) { bad[s] = 1; }); });
      Lb.pegOf[i].forEach(function (pi) { bad[Lb.pegs[pi].slot] = 1; });
      var cand = []; for (var s2 = R[i][2] % 3; s2 < 12; s2 += 3) if (!bad[s2]) cand.push(s2);
      if (!cand.length) { cand = [0, 3, 6, 9].filter(function (s) { return !bad[s]; }); }
      if (!cand.length) return null; R[i][2] = cand[Math.floor(rnd() * cand.length)];
    }
    for (i = 0; i < Lb.links.length; i++) if (R[Lb.links[i].a][2] % 3 === 0 && R[Lb.links[i].b][2] % 3 === 0) return null;   /* 两个满环扣在一起永远解不开 */
    var tries = 0, nl = 0; while (nl < P.locks && tries++ < 50) {
      var k = Math.floor(rnd() * R.length); if (R[k][3]) continue; R[k][3] = 1;
      var Lt = Logic.build({ c: 4, r: 4, R: R, P: Pg, o: 0, b: 99 }), ok = true;
      for (var q = 0; q < Lt.n; q++) if (Lt.lock[q]) { var hasFree = false; for (var z = 0; z < Lt.adj[q].length; z++) { var l = Lt.links[Lt.adj[q][z]], o = l.a === q ? l.b : l.a; if (!Lt.lock[o]) hasFree = true; } if (!hasFree) ok = false; }
      if (!ok) R[k][3] = 0; else nl++;
    }
    var D = { c: maxC - minC + 1, r: maxR - minR + 1, R: R, P: Pg, o: 0, b: 99 }, L = Logic.build(D), S = Logic.fresh(L), S2 = Logic.clone(S);
    Logic.settle(L, S2); if (S2.lk.join() !== S.lk.join() || S2.pg.join() !== S.pg.join() || Logic.left(S2) !== L.n) return null;
    var sol = Logic.solve(L, S, 150000); if (!sol.ok) return null;
    if (sol.path.length < P.opt[0] || sol.path.length > P.opt[1]) return null;
    D.o = sol.path.length; D.b = sol.path.length + P.slack; D.s = sol.path; return D;
  },
  /* 随机乱点在步数内失败的比例（难度参考） */
  failRate: function (D, trials, rnd) {
    var L = Logic.build(D), fail = 0;
    for (var t = 0; t < trials; t++) { var S = Logic.fresh(L); while (Logic.status(L, S) === 'play') { var opts = []; for (var i = 0; i < L.n; i++) if (Logic.canTap(L, S, i)) opts.push(i); if (!opts.length) break; Logic.tap(L, S, opts[Math.floor(rnd() * opts.length)]); } if (Logic.status(L, S) !== 'win') fail++; }
    return fail / trials;
  }
};
/*LOGIC_END*/
/* 30 关：离线生成（tools/tmp/jiehuan_gen.js），每关 BFS 求出最少步数 o、步数上限 b、标准解 s */
var LEVELS = [{"c":2,"r":1,"R":[[0,0,10,0],[1,0,0,0]],"P":[],"o":1,"b":4,"s":[0],"name":"引路灯"},{"c":3,"r":1,"R":[[0,0,2,0],[1,0,2,0],[2,0,2,0]],"P":[],"o":2,"b":5,"s":[2,1],"name":"福字灯"},{"c":2,"r":2,"R":[[0,0,7,0],[1,0,10,0],[0,1,4,0],[1,1,9,0]],"P":[[0,10],[3,0]],"o":3,"b":6,"s":[0,0,3],"name":"春联架"},{"c":2,"r":2,"R":[[0,0,10,0],[1,0,10,0],[0,1,7,0],[1,1,2,0]],"P":[[0,7],[1,1]],"o":4,"b":6,"s":[1,1,1,2],"name":"窗花屏"},{"c":3,"r":2,"R":[[0,0,10,0],[1,0,8,0],[0,1,7,0],[1,1,2,0],[2,1,6,0]],"P":[[2,4],[4,0]],"o":5,"b":7,"s":[0,0,3,3,3],"name":"年糕摊"},{"c":3,"r":2,"R":[[0,0,5,0],[1,0,8,0],[2,0,8,0],[0,1,2,1],[2,1,7,0]],"P":[[1,2],[2,11]],"o":4,"b":6,"s":[0,0,2,2],"name":"饺子铺"},{"c":3,"r":2,"R":[[0,0,0,0],[1,0,10,0],[2,0,10,0],[0,1,7,0],[1,1,9,1]],"P":[[0,6]],"o":5,"b":7,"s":[0,0,0,2,2],"name":"汤圆担"},{"c":4,"r":2,"R":[[0,0,7,0],[1,0,8,1],[2,0,2,0],[3,0,4,0],[0,1,7,0],[1,1,4,0]],"P":[[0,10],[2,8],[4,4],[5,1]],"o":7,"b":9,"s":[0,2,2,2,4,4,4],"name":"糖画摊"},{"c":4,"r":2,"R":[[1,0,5,0],[2,0,11,0],[0,1,9,0],[1,1,4,1],[2,1,0,0],[3,1,8,0]],"P":[[0,8],[1,8],[4,3],[5,2]],"o":7,"b":9,"s":[0,0,2,4,5,5,5],"name":"舞龙队"},{"c":3,"r":3,"R":[[0,0,5,0],[1,0,2,1],[2,0,11,0],[0,1,5,0],[2,1,0,0],[2,2,2,0]],"P":[[0,8],[2,8],[3,2]],"o":6,"b":8,"s":[0,0,0,4,4,4],"name":"糖葫芦"},{"c":3,"r":2,"R":[[0,0,8,0],[1,0,3,0],[2,0,11,0],[0,1,6,1],[1,1,4,0],[2,1,4,0]],"P":[[2,8]],"o":5,"b":7,"s":[2,4,1,1,1],"name":"走马灯"},{"c":3,"r":3,"R":[[1,0,9,1],[2,0,1,0],[0,1,3,0],[1,1,1,1],[0,2,5,0],[1,2,2,0],[2,2,9,0]],"P":[[0,6],[2,6],[4,2],[6,0]],"o":7,"b":9,"s":[1,1,2,2,2,6,5],"name":"剪纸铺"},{"c":3,"r":3,"R":[[0,0,0,1],[1,0,8,0],[2,0,6,0],[0,1,5,0],[1,1,4,0],[2,1,11,1],[2,2,2,0]],"P":[[6,5]],"o":6,"b":8,"s":[1,1,1,3,6,6],"name":"中国结"},{"c":3,"r":4,"R":[[1,0,10,0],[2,0,10,0],[1,1,11,1],[1,2,7,0],[0,3,8,0],[1,3,2,0],[2,3,6,1]],"P":[[3,1],[4,5]],"o":6,"b":8,"s":[0,3,3,4,4,4],"name":"皮影戏"},{"c":3,"r":4,"R":[[0,0,3,1],[1,0,10,0],[1,1,7,0],[0,2,3,1],[1,2,1,0],[1,3,6,0],[2,3,8,0]],"P":[[2,1],[3,6],[5,3]],"o":6,"b":8,"s":[2,2,4,4,4,5],"name":"套圈摊"},{"c":2,"r":4,"R":[[0,0,7,0],[1,0,11,1],[0,1,7,1],[1,1,2,0],[0,2,11,0],[0,3,2,0],[1,3,1,0]],"P":[[0,10],[1,8],[4,5],[5,5]],"o":6,"b":8,"s":[0,0,0,3,5,5],"name":"猜灯谜"},{"c":3,"r":3,"R":[[0,0,5,0],[1,0,4,1],[2,0,1,0],[0,1,6,0],[2,1,1,1],[0,2,2,0],[1,2,8,0],[2,2,1,0]],"P":[[4,7],[6,2],[7,4]],"o":7,"b":9,"s":[2,0,3,3,0,7,7],"name":"锣鼓台"},{"c":3,"r":3,"R":[[0,0,7,0],[1,0,10,0],[2,0,10,0],[0,1,5,1],[1,1,9,1],[2,1,4,0],[0,2,9,0],[1,2,4,0]],"P":[[2,1],[6,6]],"o":9,"b":11,"s":[0,0,0,2,1,5,5,7,7],"name":"风车摊"},{"c":4,"r":4,"R":[[0,0,8,1],[1,0,10,0],[2,0,2,0],[3,0,8,0],[0,1,9,0],[0,2,11,1],[0,3,5,0],[1,3,8,0]],"P":[[0,5],[1,4],[2,8],[3,2],[4,6],[5,5],[6,2]],"o":10,"b":12,"s":[3,1,3,4,1,4,4,6,6,6],"name":"面人摊"},{"c":3,"r":4,"R":[[2,0,11,0],[1,1,5,0],[2,1,9,1],[0,2,4,0],[1,2,9,0],[2,2,1,0],[1,3,5,1],[2,3,0,1]],"P":[[1,8],[2,0],[6,2]],"o":7,"b":9,"s":[0,1,1,5,4,4,4],"name":"花灯桥"},{"c":3,"r":4,"R":[[0,0,10,0],[1,0,10,0],[0,1,5,1],[1,1,6,1],[2,1,8,0],[0,2,9,0],[1,2,1,0],[0,3,2,1]],"P":[[0,7],[1,1],[4,2]],"o":10,"b":12,"s":[1,4,4,4,5,0,1,1,1,5],"name":"秧歌队"},{"c":4,"r":3,"R":[[0,0,8,0],[1,0,6,1],[2,0,4,0],[0,1,2,0],[1,1,11,0],[1,2,7,1],[2,2,8,0],[3,2,8,1]],"P":[[0,5],[1,9],[2,10],[6,2]],"o":8,"b":10,"s":[2,2,3,0,6,6,4,0],"name":"年画铺"},{"c":3,"r":3,"R":[[0,0,10,1],[1,0,1,1],[0,1,7,0],[1,1,6,0],[2,1,11,0],[0,2,2,0],[1,2,4,1],[2,2,1,0]],"P":[[1,10],[4,8],[5,5]],"o":7,"b":9,"s":[2,3,3,3,4,5,5],"name":"茶汤摊"},{"c":4,"r":3,"R":[[0,0,8,1],[1,0,8,0],[2,0,10,0],[3,0,11,0],[0,1,5,1],[1,1,9,0],[2,1,2,1],[3,1,11,0],[1,2,7,0]],"P":[[3,8],[4,2],[8,1]],"o":9,"b":11,"s":[1,1,1,2,2,3,5,5,5],"name":"灯谜廊"},{"c":3,"r":4,"R":[[0,0,7,1],[1,0,11,0],[1,1,1,1],[0,2,7,0],[1,2,0,0],[2,2,10,0],[0,3,7,0],[1,3,2,1],[2,3,4,0]],"P":[[0,4],[3,10],[5,1],[8,1]],"o":9,"b":11,"s":[1,1,3,3,3,4,4,5,5],"name":"大戏台"},{"c":4,"r":3,"R":[[0,0,10,0],[1,0,10,0],[2,0,8,0],[0,1,7,0],[1,1,4,1],[2,1,6,0],[3,1,10,1],[2,2,2,0],[3,2,4,1]],"P":[[0,7],[2,11],[3,4],[7,5],[8,1]],"o":9,"b":11,"s":[0,0,0,2,2,7,5,7,7],"name":"钟鼓楼"},{"c":3,"r":4,"R":[[1,0,5,0],[2,0,2,1],[0,1,5,0],[1,1,1,0],[0,2,7,1],[1,2,0,1],[2,2,1,0],[1,3,4,0],[2,3,2,0]],"P":[[0,8],[2,8]],"o":12,"b":14,"s":[0,0,2,2,2,3,3,3,6,6,7,7],"name":"石牌坊"},{"c":3,"r":3,"R":[[0,0,7,1],[1,0,10,1],[2,0,8,0],[0,1,7,0],[1,1,6,1],[2,1,11,0],[0,2,7,0],[1,2,4,0],[2,2,2,0]],"P":[[2,11],[6,4],[8,11]],"o":10,"b":12,"s":[2,2,2,3,5,5,5,7,3,7],"name":"老庙门"},{"c":4,"r":4,"R":[[0,0,8,1],[0,1,5,0],[2,1,5,0],[0,2,1,1],[2,2,5,0],[3,2,2,1],[0,3,5,0],[1,3,10,0],[2,3,2,0]],"P":[[0,5],[1,11],[6,2],[7,4],[8,11]],"o":8,"b":10,"s":[1,1,4,4,7,7,6,6],"name":"灯山会"},{"c":3,"r":4,"R":[[0,0,1,1],[2,0,7,0],[0,1,11,0],[2,1,7,0],[0,2,9,1],[1,2,8,1],[2,2,3,0],[0,3,5,0],[2,3,4,0]],"P":[[0,10],[2,5],[3,1],[4,6],[6,0],[8,7]],"o":10,"b":12,"s":[2,2,2,3,3,7,8,6,6,6],"name":"烟花台"}];
/* ===== 画面与交互 ===== */
var INK = '#2a1240';
var GOLD = ['#fff1c2', '#ffbe55', '#b8741a'], ROSE = ['#ffe1ea', '#ff4f7b', '#a8234f'];
var HALF_GAP = 0.23;          /* 缺口半宽（弧度） */
var ZOD = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
/* 春节（正月初一）日期表；生肖按日期计算，不写死 */
var LNY = { 2024: [2, 10], 2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28] };
var NUMCN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五'];
function festInfo(now) {
  now = now || new Date(); var day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000, y = now.getFullYear();
  function lny(Y) { var d = LNY[Y]; return d ? Date.UTC(Y, d[0] - 1, d[1]) / 86400000 : null; }
  var cur = lny(y), nxt;
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: ZOD[((Yf - 4) % 12 + 12) % 12], show: ZOD[((Yf - 4) % 12 + 12) % 12], text: ZOD[((Yf - 4) % 12 + 12) % 12] + '年 · 庙会天天开', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1; var start = lny(Y); nxt = lny(Y + 1);
  var zod = ZOD[((Y - 4) % 12 + 12) % 12], nz = ZOD[((Y + 1 - 4) % 12 + 12) % 12];
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 明天就是' + nz + '年', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · ' + nz + '年将至', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年大吉', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 庙会天天开', phase: 'year', days: -1 };
}
function linkCross(l) {   /* 返回两个交叉点：[{a 槽, b 槽, over:'a'|'b'}] */
  return l.sa[0] === 11 ? [{ sa: 11, sb: 7, over: 'a' }, { sa: 1, sb: 5, over: 'b' }] : [{ sa: 2, sb: 10, over: 'a' }, { sa: 4, sb: 8, over: 'b' }];
}
/* 圆环主体：从缺口一端画到另一端 */
function ringArc(x, y, r, a0, a1, th, col, alpha) {
  ctx.lineCap = 'butt';
  ctx.strokeStyle = INK; ctx.lineWidth = th + 7; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
  ctx.strokeStyle = col[2]; ctx.lineWidth = th; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
  ctx.strokeStyle = col[1]; ctx.lineWidth = th * 0.62; ctx.beginPath(); ctx.arc(x, y - th * 0.08, r, a0, a1); ctx.stroke();
}
function drawRing(x, y, r, ang, col, o) {
  o = o || {}; var th = r * 0.2, a0 = ang + HALF_GAP, a1 = ang - HALF_GAP + Math.PI * 2;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.glow) { ctx.strokeStyle = o.glow; ctx.lineWidth = th + 22; ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * 0.35; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; }
  ringArc(x, y, r, a0, a1, th, col);
  ctx.strokeStyle = col[0]; ctx.lineWidth = th * 0.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - th * 0.12, r + th * 0.12, a0 + 0.35, a0 + 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - th * 0.12, r + th * 0.12, a0 + 3.3, a0 + 3.9); ctx.stroke(); ctx.lineCap = 'butt';
  for (var k = 0; k < 2; k++) {   /* 缺口两端的圆珠 */
    var a = k ? a1 : a0, bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(bx, by, th * 0.66, 0, 7); ctx.fill();
    ctx.fillStyle = col[1]; ctx.beginPath(); ctx.arc(bx, by, th * 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = col[0]; ctx.beginPath(); ctx.arc(bx - th * 0.15, by - th * 0.17, th * 0.17, 0, 7); ctx.fill();
  }
  ctx.restore();
}
/* 交叉点上方的一小段（做出两环互相穿过的编织效果） */
function drawRingSeg(x, y, r, slot, col) { var th = r * 0.2, a = slot * Math.PI / 6; ringArc(x, y, r, a - 0.2, a + 0.2, th, col); }
function drawPeg(x, y, s, alive, t) {
  ctx.save(); ctx.globalAlpha = alive ? 1 : 0.45;
  ctx.strokeStyle = '#ff4f7b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(t * 2 + x) * 4, y + s * 1.2, x + Math.sin(t * 2 + x) * 6, y + s * 2.1); ctx.stroke();
  ctx.fillStyle = '#ff4f7b'; rrect(x - s * 0.28 + Math.sin(t * 2 + x) * 6, y + s * 1.9, s * 0.56, s * 0.9, s * 0.2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(x + 2, y + 4, s * 0.62, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, s * 0.62, 0, 7); ctx.fill();
  var g = ctx.createRadialGradient(x - s * 0.2, y - s * 0.2, 1, x, y, s * 0.5); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, '#d08a22');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 0.48, 0, 7); ctx.fill();
  ctx.restore();
}
function drawLantern(x, y, s, lit, t, sway) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + x * 0.05) * (sway || 0.06));
  if (lit) { var g = ctx.createRadialGradient(0, s * 0.5, 2, 0, s * 0.5, s * 1.4); g.addColorStop(0, 'rgba(255,120,160,' + 0.55 * lit + ')'); g.addColorStop(1, 'rgba(255,120,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, s * 0.5, s * 1.4, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,238,244,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -s * 0.3); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = lit ? '#ffbe55' : 'rgba(255,190,85,0.35)'; rrect(-s * 0.24, -s * 0.06, s * 0.48, s * 0.14, 3); ctx.fill(); rrect(-s * 0.24, s * 0.86, s * 0.48, s * 0.14, 3); ctx.fill();
  ctx.fillStyle = lit ? '#ff4f7b' : 'rgba(80,40,110,0.85)'; ctx.beginPath(); ctx.ellipse(0, s * 0.47, s * 0.5, s * 0.42, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = lit ? '#c22a57' : 'rgba(155,123,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, s * 0.47, s * 0.26, s * 0.42, 0, 0, 7); ctx.stroke();
  if (lit) { ctx.fillStyle = 'rgba(255,230,240,0.6)'; ctx.beginPath(); ctx.ellipse(-s * 0.2, s * 0.32, s * 0.1, s * 0.14, 0, 0, 7); ctx.fill(); T('福', 0, s * 0.5, s * 0.42, '#ffe39a', 'center', false); }
  ctx.strokeStyle = lit ? '#ffbe55' : 'rgba(255,190,85,0.35)'; ctx.lineWidth = 2; for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * s * 0.08, s); ctx.lineTo(k * s * 0.1, s * 1.3); ctx.stroke(); }
  ctx.restore();
}
function drawLock(x, y, s) {
  ctx.strokeStyle = INK; ctx.lineWidth = s * 0.3; ctx.beginPath(); ctx.arc(x, y - s * 0.2, s * 0.45, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#ffbe55'; ctx.lineWidth = s * 0.16; ctx.beginPath(); ctx.arc(x, y - s * 0.2, s * 0.45, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = INK; rrect(x - s * 0.72, y - s * 0.26, s * 1.44, s * 1.1, s * 0.22); ctx.fill();
  ctx.fillStyle = '#ffbe55'; rrect(x - s * 0.6, y - s * 0.16, s * 1.2, s * 0.9, s * 0.18); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.2, s * 0.14, 0, 7); ctx.fill(); ctx.fillRect(x - s * 0.06, y + s * 0.2, s * 0.12, s * 0.3);
}
function drawSpin(x, y, s, a) {   /* 顺时针箭头小标 */
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffe39a'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, s * 0.5, -2.6, 1.2); ctx.stroke();
  var ex = x + Math.cos(1.2) * s * 0.5, ey = y + Math.sin(1.2) * s * 0.5; ctx.fillStyle = '#ffe39a'; ctx.beginPath(); ctx.moveTo(ex + s * 0.28, ey - s * 0.05); ctx.lineTo(ex - s * 0.18, ey + s * 0.25); ctx.lineTo(ex - s * 0.08, ey - s * 0.28); ctx.closePath(); ctx.fill(); ctx.restore();
}
function drawRoundel(x, y, r, ch, t) {   /* 剪纸窗花圆章 */
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8) * 0.05);
  ctx.fillStyle = '#ff4f7b'; ctx.beginPath(); for (var i = 0; i < 24; i++) { var a = i * Math.PI / 12, rr = i % 2 ? r * 0.9 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffbe55'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,238,244,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  T(ch, 0, 2, r * 0.9, '#fff7e0', 'center', '#a8234f', '900'); ctx.restore();
}
var LV = LEVELS.map(function (D) { return Logic.build(D); });

var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    this.petals = []; for (var i = 0; i < 36; i++) this.petals.push({ x: Math.random() * 760 - 20, y: Math.random() * 1700, v: 26 + Math.random() * 40, s: 5 + Math.random() * 6, p: Math.random() * 6, c: Math.random() < 0.5 ? '#ffc2d6' : '#ffb0c8' });
    this.fw = []; this.fwT = 0; this.fest = festInfo();
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); this.hist = []; this.undoFree = 3; this.hintFree = 2; this.hint = -1; this.revived = false; this.ending = false; this.busy = 0; this.clock = 0;
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 2 : 0);
    this.tut = this.level_ === 1 && !PF.store.get('tut', 0) ? 1 : 0;
    this.tip = null; if (L.pegs.length && !PF.store.get('seen_peg', 0)) this.tip = 'peg'; else if (L.lock.indexOf(true) >= 0 && !PF.store.get('seen_lock', 0)) this.tip = 'lock';
    this.fest = festInfo(); this.layout(); this.resetVis();
    this.banner = { t: 0 }; this.pop = 0; tween(this, { pop: 1 }, 0.7, 'outBack', 0.05); this.q = []; this.fx2 = []; this.shakeR = {};
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 128;
    var top = SAFE_TOP + 250 + (this.tut || this.tip ? 96 : 0), bot = this.toolY - 56, aw = 640, ah = bot - top;
    var r = Math.min(124, aw / (2.6 + (L.cols - 1) * 1.732), ah / (2.9 + (L.rows - 1) * 1.732));
    this.R = r; this.D = r * 1.732; this.cx = W / 2; this.cy = top + ah / 2;
    this.boardW = (L.cols - 1) * this.D + r * 2.9; this.boardH = (L.rows - 1) * this.D + r * 3.1;
  },
  ringXY: function (i) { var p = this.L.pos[i]; return { x: this.cx + (p[0] - (this.L.cols - 1) / 2) * this.D, y: this.cy + (p[1] - (this.L.rows - 1) / 2) * this.D }; },
  slotXY: function (i, slot, rr) { var c = this.ringXY(i), a = slot * Math.PI / 6, r = rr || this.R; return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }; },
  lanternXY: function (i) { var n = this.L.n, gap = Math.min(68, 560 / n); return { x: W / 2 + (i - (n - 1) / 2) * gap, y: this.hudY + 92 }; },
  resetVis: function () {
    var L = this.L, S = this.S; this.vis = [];
    for (var i = 0; i < L.n; i++) { var p = this.ringXY(i); this.vis.push({ x: p.x, y: p.y, ang: S.g[i] * Math.PI / 6, s: 1, alpha: S.gone[i] ? 0 : 1, flying: false, gone: !!S.gone[i], spin: 0, arrow: 0, dir: 0 }); }
    this.lit = L.pos.map(function (_, i) { return S.gone[i] ? 1 : 0; }); this.litOrder = [];
    var k = 0; for (i = 0; i < L.n; i++) if (S.gone[i]) this.litOrder.push(k++);
    this.nLit = k;
  },
  buttons: function () {
    var self = this, y = this.toolY, sz = 96;
    this.bUndo = Button({ name: 'tool_undo', x: W / 2 - 48 - 170, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '退一步', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: W / 2 - 48, y: y, w: sz, h: sz, round: true, color: 'orange', toolLabel: '提示', onTap: function () { self.useHint(); },
      icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy - s * 0.08, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); rrect(x - s * 0.13, yy + s * 0.2, s * 0.26, s * 0.16, 4); ctx.fill(); ctx.stroke(); } });
    this.bRe = Button({ name: 'tool_restart', x: W / 2 - 48 + 170, y: y, w: sz, h: sz, round: true, color: 'pink', toolLabel: '重来', onTap: function () { if (!self.ending) startRun({ level: self.level_ }); },
      icon: function (x, yy, s) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, yy, s * 0.3, 0.6, 5.6); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * 0.18, yy - s * 0.42); ctx.lineTo(x + s * 0.42, yy - s * 0.2); ctx.lineTo(x + s * 0.12, yy - s * 0.1); ctx.closePath(); ctx.fill(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint, this.bRe];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  stat: function () { if (Logic.left(this.S) === 0) return 'win'; if (this.S.moves >= this.budget) return 'out'; return 'play'; },
  sched: function (d, fn) { this.q.push({ at: this.clock + d, fn: fn }); },
  ringAt: function (p) {
    var best = -1, bd = 1e9; for (var i = 0; i < this.L.n; i++) { if (this.S.gone[i]) continue; var c = this.ringXY(i), d = Math.hypot(p.x - c.x, p.y - c.y); if (d < this.R * 1.12 && d < bd) { bd = d; best = i; } }
    return best;
  },
  touchStart: function (p) {
    if (E.scene !== 'play' || this.ending) return; var i = this.ringAt(p); if (i < 0) return;
    if (this.clock < this.busy) return;
    if (this.L.lock[i]) { this.shakeR[i] = 1; tween(this.shakeR, (function () { var o = {}; o[i] = 0; return o; })(), 0.45, 'outCubic'); sfx('warn', 0.5); toast('金锁环不能直接转，点扣着它的环带它转'); return; }
    this.tapRing(i);
  },
  tapRing: function (i) {
    var self = this, L = this.L, S = this.S; if (this.stat() !== 'play' || !Logic.canTap(L, S, i)) return false;
    this.hist.push(Logic.clone(S)); var ev = []; Logic.tap(L, S, i, ev); this.hint = -1;
    if (this.tut) { this.tut = 0; PF.store.set('tut', 1); }
    if (this.tip) { PF.store.set(this.tip === 'peg' ? 'seen_peg' : 'seen_lock', 1); this.tip = null; }
    this.busy = this.clock + 0.36; this.playEvents(ev); return true;
  },
  playEvents: function (ev) {
    var self = this, delay = 0.3, freed = [];
    ev.forEach(function (e) {
      if (e.k === 'turn') { sfx('turn', 0.8); e.list.forEach(function (tr) { var v = self.vis[tr.ring]; tween(v, { ang: v.ang + tr.d * Math.PI / 2 }, 0.32, 'outBack'); v.arrow = 1; v.dir = tr.d; tween(v, { arrow: 0 }, 0.7, 'inQuad', 0.1); }); }
      else if (e.k === 'unlink') { self.sched(delay, function () { var c = self.slotXY(e.by, e.slot); burst(c.x, c.y, 14, ['#ffe39a', '#fff', '#ff9dbb'], 240, 6, 0, true); ring(c.x, c.y, 6, 46, '#ffe39a', 0.4, 6); sfx('unlink', 0.8); floatText(c.x, c.y - 20, '松扣', '#ffe39a', 30, 0.8); }); }
      else if (e.k === 'unpeg') { self.sched(delay, function () { var pg = self.L.pegs[e.peg], c = self.slotXY(pg.ring, pg.slot); burst(c.x, c.y, 10, ['#ffbe55', '#fff'], 200, 5, 200); sfx('unpeg', 0.9); floatText(c.x, c.y - 20, '脱钉', '#ffbe55', 28, 0.8); }); }
      else if (e.k === 'free') freed.push(e.ring);
    });
    freed.forEach(function (ri, k) { self.sched(delay + 0.18 + k * 0.12, function () { self.flyAway(ri); }); });
    var endAt = delay + (freed.length ? 0.18 + freed.length * 0.12 + 0.75 : 0.05);
    this.busy = Math.max(this.busy, this.clock + Math.min(endAt, 0.5));
    this.sched(endAt, function () { self.checkEnd(); });
  },
  flyAway: function (ri) {
    var self = this, v = this.vis[ri], slot = this.nLit++, tgt = this.lanternXY(slot); v.flying = true; sfx('free', 0.8);
    burst(v.x, v.y, 18, ['#ffbe55', '#ff4f7b', '#fff'], 300, 7, 0, true);
    tween(v, { x: tgt.x, y: tgt.y + 20, s: 0.18, spin: 6 }, 0.7, 'inOutSine', 0, function () { v.gone = true; v.alpha = 0; self.lit[slot] = 0.01; tween(self.lit, (function () { var o = {}; o[slot] = 1; return o; })(), 0.4, 'outBack'); burst(tgt.x, tgt.y + 20, 16, ['#ff4f7b', '#ffe39a', '#fff'], 220, 6, 120, true); });
    E.score += 10;
  },
  checkEnd: function () {
    if (this.ending) return; var st = this.stat(), self = this;
    if (st === 'win') { this.ending = true; this.winSeq(); }
    else if (st === 'out') { this.ending = true; sfx('over', 0.6); shake(10); buzz(); setTimeout(function () { self.fail(); }, 900); }
    else if (this.budget - this.S.moves === 1) { sfx('warn', 0.6); toast('只剩最后 1 步了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    for (var k = 0; k < 7; k++) setTimeout(function () { if (E.scene === 'play') self.firework(rnd(120, W - 120), rnd(self.cy - 260, self.cy + 60)); }, 150 + k * 170);
    var stars = S.moves <= L.opt ? 3 : S.moves <= L.opt + 1 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.moves) * 20 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    var wish = ['福气满满', '万事如意', '吉祥如意', '年年有余', '花开富贵', '岁岁平安'][this.level_ % 6]; if (this.fest.phase === 'new' || this.fest.phase === 'eve' || this.fest.phase === 'before') wish = this.fest.show + '年' + wish;
    var last = this.level_ >= LV.length;
    setTimeout(function () { levelWin({ title: L.name + '的灯亮啦', stars: stars, lines: [wish, '用了 ' + S.moves + ' 步（最少 ' + L.opt + ' 步）'], next: !last, nextLabel: '下一关', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); }, 1700);
  },
  firework: function (x, y) { var cols = [['#ff4f7b', '#ffc2d6'], ['#ffbe55', '#fff1c2'], ['#9b7bff', '#e0d4ff']][Math.floor(Math.random() * 3)]; burst(x, y, 34, [cols[0], cols[1], '#fff'], 420, 7, 160, true); ring(x, y, 10, 120, cols[0], 0.6, 6); sfx('unpeg', 0.3); },
  fail: function () { E.score = 10 * this.level_ + (this.L.n - Logic.left(this.S)) * 10; gameOver({ title: '步数用完了', scoreLabel: '本关得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) }); },
  overExtra: function (x, y) { T('解开 ' + (this.L.n - Logic.left(this.S)) + ' / ' + this.L.n + ' 个环 · 最少 ' + this.L.opt + ' 步可解', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () { this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0; floatText(W / 2, this.hudY + 200, '多给 3 步！', '#ff4f7b', 44); sfx('free', 0.5); },
  restartOpt: function () { return { level: this.level_ }; },
  undo: function () {
    var self = this; if (this.ending) return; var h = this.hist[this.hist.length - 1]; if (!h) { toast('还没有可以退回的步数'); return; }
    var go = function () { self.hist.pop(); self.S = h; self.hint = -1; self.q = []; self.busy = 0; self.resetVis(); sfx('turn', 0.6); self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能退一步'); }); else toast('退一步次数用完了');
    this.refreshBtns();
  },
  useHint: function () {
    var self = this; if (this.ending) return;
    var go = function () { var r = Logic.solve(self.L, self.S, 150000); if (!r.ok || !r.path.length) { toast('这样解不开了，退一步试试'); return; }
      if (r.path.length > self.budget - self.S.moves) toast('剩下的步数不够了，退一步或重来'); else toast('试试转这个环（还差 ' + r.path.length + ' 步）');
      self.hint = r.path[0]; sfx('click'); };
    if (this.hintFree > 0) { this.hintFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能获得提示'); }); else toast('提示次数用完了');
    this.refreshBtns();
  },
  sidebarReward: function () { toast('今天每关多 2 步'); },
  update: function (dt) {
    this.clock += dt; if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.8) this.banner = null; }
    this.q.sort(function (a, b) { return a.at - b.at; }); while (this.q.length && this.q[0].at <= this.clock) this.q.shift().fn();
    this.updPetals(dt);
  },
  idle: function (dt) { this.updPetals(dt); },
  updPetals: function (dt) { if (!this.petals) return; for (var i = 0; i < this.petals.length; i++) { var p = this.petals[i]; p.y += p.v * dt; p.p += dt; if (p.y > H + 20) { p.y = -20; p.x = Math.random() * 760 - 20; } } },
  drawPetals: function (a) { for (var i = 0; i < this.petals.length; i++) { var p = this.petals[i]; ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x + Math.sin(p.p) * 18, p.y); ctx.rotate(p.p * 1.3); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7); ctx.fill(); ctx.restore(); } },
  titleUpdate: function (dt) { this.updPetals(dt); this.fwT -= dt; if (this.fwT <= 0) { this.fwT = 1.6 + Math.random() * 1.6; var x = rnd(100, W - 100), y = rnd(SAFE_TOP + 80, H * 0.2); burst(x, y, 30, ['#ff4f7b', '#ffbe55', '#fff'], 360, 6, 120, true); ring(x, y, 8, 90, '#ffbe55', 0.6, 5); } },
  titleDecor: function (t) {
    this.drawPetals(0.9);
    var f = this.fest || festInfo(), ly = Math.max(SAFE_TOP + 230, H * 0.27), by = Math.min(H * 0.6, H - 430) - 92, y = (ly + 150 + by) / 2;
    ctx.font = 'bold 28px ' + FONT; var tw = ctx.measureText(f.text).width, w = tw + 130, x0 = W / 2 - w / 2;
    ctx.fillStyle = 'rgba(38,16,63,0.78)'; rrect(x0, y - 32, w, 64, 32); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,85,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    drawRoundel(x0 + 38, y, 40, f.show, t); T(f.text, x0 + 86 + tw / 2, y + 1, 28, '#ffeef4', 'center', false);
  },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再逛 · 第 ' + this.lvl + ' 关' : '开解 · 第 ' + this.lvl + ' 关'; },
  bestText: function () { var n = 0; for (var k in this.stars) n++; return n ? '已点亮 ' + n + ' 处摊位的灯' : ''; },
  restartLabel: '重来本关',
  codexLabel: '选关',
  codexCells: function () { var out = [], n = LV.length, cw = 118, gx = 14, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(124, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('逛庙会 · 选关', W / 2, SAFE_TOP + 46, 50, '#fff', 'center', INK); var n = 0; for (var q in this.stars) n++; T('已点亮 ' + n + ' / ' + LV.length + ' 处摊位', W / 2, SAFE_TOP + 102, 26, '#ffbe55', 'center', INK);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = EASE.outBack(clamp(k * 1.8 - i * 0.02, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? 'rgba(255,79,123,0.95)' : 'rgba(255,190,85,0.92)') : 'rgba(38,16,63,0.7)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? '#fff' : 'rgba(255,255,255,0.35)'; ctx.stroke();
      if (open) { T('' + lv, 0, -c.h * 0.16, 38, '#fff', 'center', INK); T(LV[i].name, 0, c.h * 0.14, 20, INK, 'center', false); for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#fff1c2' : 'rgba(42,18,64,0.3)'; starPath((j - 1) * 24, c.h / 2 - 14, 10, -Math.PI / 2); ctx.fill(); } }
      else { drawLock(0, -4, 16); }
      ctx.restore();
    }
    this.drawPetals(0.6);
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先解开前面的摊位'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, R = this.R, self = this;
    drawCover(IMG.bg_game);
    /* 顶部：关卡名 + 灯笼进度 + 步数 */
    T('第 ' + this.level_ + ' 关 · ' + L.name, W / 2, this.hudY + 40, 40, '#fff', 'center', INK);
    var lg = Math.min(68, 560 / L.n); ctx.strokeStyle = 'rgba(255,238,244,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - (L.n / 2) * lg - 20, this.hudY + 90); ctx.quadraticCurveTo(W / 2, this.hudY + 104, W / 2 + (L.n / 2) * lg + 20, this.hudY + 90); ctx.stroke();
    for (var i = 0; i < L.n; i++) { var lp = this.lanternXY(i); drawLantern(lp.x, lp.y, 40, this.lit[i] || 0, t, this.lit[i] ? 0.1 : 0.03); }
    var left = this.budget - S.moves, warn = left <= 1 && !this.ending, cw = 300, cy0 = this.hudY + 162;
    ctx.fillStyle = warn ? 'rgba(168,35,79,0.92)' : 'rgba(38,16,63,0.85)'; rrect(W / 2 - cw / 2, cy0, cw, 54, 27); ctx.fill(); ctx.strokeStyle = warn ? '#ffc2d6' : 'rgba(255,190,85,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    T('剩余 ' + Math.max(0, left) + ' 步 · 最少 ' + L.opt + ' 步', W / 2, cy0 + 28, 26, warn ? '#fff' : '#ffeef4', 'center', false);
    /* 漆木台面 */
    var bw = this.boardW, bh = this.boardH, bx = this.cx - bw / 2, by = this.cy - bh / 2, k = this.pop;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
    ctx.fillStyle = 'rgba(10,2,20,0.45)'; rrect(bx + 6, by + 12, bw, bh, 34); ctx.fill();
    var g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#4b1a5e'); g.addColorStop(1, '#2c0f42'); ctx.fillStyle = g; rrect(bx, by, bw, bh, 34); ctx.fill();
    ctx.strokeStyle = '#ffbe55'; ctx.lineWidth = 4; rrect(bx, by, bw, bh, 34); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,85,0.35)'; ctx.lineWidth = 2; rrect(bx + 12, by + 12, bw - 24, bh - 24, 26); ctx.stroke();
    for (var cx2 = 0; cx2 < 4; cx2++) { var qx = cx2 % 2 ? bx + bw - 30 : bx + 30, qy = cx2 > 1 ? by + bh - 30 : by + 30; ctx.fillStyle = '#ff4f7b'; ctx.beginPath(); for (var pi = 0; pi < 8; pi++) { var pa = pi * Math.PI / 4 + Math.PI / 8, prr = pi % 2 ? 6 : 12; ctx.lineTo(qx + Math.cos(pa) * prr, qy + Math.sin(pa) * prr); } ctx.closePath(); ctx.fill(); }
    ctx.restore();
    /* 圆环 */
    var order = []; for (i = 0; i < L.n; i++) order.push(i);
    for (i = 0; i < L.n; i++) {
      var v = this.vis[i]; if (v.gone || v.flying) continue; var c = this.ringXY(i), sh = this.shakeR[i] ? Math.sin(t * 60) * 8 * this.shakeR[i] : 0, ent = EASE.outBack(clamp(k * 1.4 - i * 0.05, 0, 1));
      ctx.save(); ctx.translate(c.x + sh, c.y); ctx.scale(ent, ent);
      var col = L.lock[i] ? ROSE : GOLD, hint = this.hint === i;
      /* 缺口能停的 4 个位置（小点） */
      var res = L.g0[i] % 3; for (var s2 = res; s2 < 12; s2 += 3) { var da = s2 * Math.PI / 6; ctx.fillStyle = 'rgba(255,238,244,0.28)'; ctx.beginPath(); ctx.arc(Math.cos(da) * (R - R * 0.34), Math.sin(da) * (R - R * 0.34), 4.5, 0, 7); ctx.fill(); }
      drawRing(0, 0, R, v.ang, col, { glow: hint ? 'rgba(255,241,194,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')' : (v.arrow > 0.05 ? (v.dir > 0 ? 'rgba(255,190,85,' + v.arrow + ')' : 'rgba(155,123,255,' + v.arrow + ')') : null) });
      if (L.lock[i]) drawLock(0, 0, R * 0.2); else drawSpin(0, 0, R * 0.36, 0.45 + (hint ? 0.5 * Math.sin(t * 8) : 0));
      if (v.arrow > 0.05) { ctx.save(); ctx.globalAlpha = v.arrow; ctx.strokeStyle = v.dir > 0 ? '#ffe39a' : '#c9b6ff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; var ar = R + R * 0.36, a0 = -Math.PI / 2 - 0.7, a1 = -Math.PI / 2 + 0.7; ctx.beginPath(); ctx.arc(0, 0, ar, a0, a1); ctx.stroke();
        var ea = v.dir > 0 ? a1 : a0, ex = Math.cos(ea) * ar, ey = Math.sin(ea) * ar, tx = -Math.sin(ea) * v.dir, ty = Math.cos(ea) * v.dir; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(ex + tx * 16, ey + ty * 16); ctx.lineTo(ex - tx * 4 + Math.cos(ea) * 12, ey - ty * 4 + Math.sin(ea) * 12); ctx.lineTo(ex - tx * 4 - Math.cos(ea) * 12, ey - ty * 4 - Math.sin(ea) * 12); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
    /* 编织：仍扣着的交叉点，按规则让一个环压在另一个上面 */
    for (var li = 0; li < L.links.length; li++) {
      if (!S.lk[li]) continue; var l = L.links[li], va = this.vis[l.a], vb = this.vis[l.b]; if (va.gone || vb.gone || va.flying || vb.flying) continue; if (k < 0.95) continue;
      var cr = linkCross(l);
      for (var ci = 0; ci < 2; ci++) { var x = cr[ci]; if (x.over === 'a') { var pa2 = this.ringXY(l.a); drawRingSeg(pa2.x, pa2.y, R, x.sa, L.lock[l.a] ? ROSE : GOLD); } else { var pb2 = this.ringXY(l.b); drawRingSeg(pb2.x, pb2.y, R, x.sb, L.lock[l.b] ? ROSE : GOLD); } }
    }
    /* 钉子 */
    for (var p = 0; p < L.pegs.length; p++) { var pg = L.pegs[p]; if (!S.pg[p] && this.vis[pg.ring].gone) continue; var pp = this.slotXY(pg.ring, pg.slot); drawPeg(pp.x, pp.y, Math.max(16, R * 0.24), !!S.pg[p], t); }
    /* 飞走中的环 */
    for (i = 0; i < L.n; i++) { var fv = this.vis[i]; if (!fv.flying || fv.gone) continue; ctx.save(); ctx.translate(fv.x, fv.y); ctx.scale(fv.s, fv.s); drawRing(0, 0, R, fv.ang + fv.spin, L.lock[i] ? ROSE : GOLD, { glow: 'rgba(255,190,85,0.8)' }); ctx.restore(); }
    /* 工具按钮下的文字 */
    var bs = [this.bUndo, this.bHint, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 14, 22, '#fff', 'center', INK);
    /* 教学 / 新玩法提示 */
    var tipY = Math.max(by - 14, this.hudY + 318);
    if (this.tut) {
      var tc = this.ringXY(0), tr = (t * 1.5) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (1 - tr) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(tc.x, tc.y, 20 + tr * 60, 0, 7); ctx.stroke();
      var hy = tc.y + 30 + Math.sin(t * 5) * 10; ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(tc.x + 26, hy, 22, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#ff4f7b'; ctx.beginPath(); ctx.arc(tc.x + 26, hy, 9, 0, 7); ctx.fill();
      this.tipBox(tipY, '点一下圆环：它顺时针转，扣着的环会反着转', '缺口转到两环的交叉处，这对扣就松开');
    } else if (this.tip === 'peg') this.tipBox(tipY, '新机关 · 钉子：环挂在钉子上', '缺口要转到钉子那里，环才能脱钉');
    else if (this.tip === 'lock') this.tipBox(tipY, '新机关 · 金锁环（粉色带锁）不能直接点', '只能点扣着它的环，带着它反着转');
    if (this.banner) { var b = this.banner, ba = clamp(Math.min(b.t / 0.25, (1.8 - b.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(b.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, this.cy); ctx.scale(bk, bk);
      ctx.fillStyle = 'rgba(38,16,63,0.93)'; rrect(-240, -76, 480, 152, 30); ctx.fill(); ctx.strokeStyle = '#ffbe55'; ctx.lineWidth = 5; ctx.stroke(); T('第 ' + this.level_ + ' 关 · ' + L.name, 0, -22, 44, '#fff', 'center', false); T(L.n + ' 个环 · ' + this.budget + ' 步内解开' + (this.sideBonus ? '（含侧边栏奖励）' : ''), 0, 34, 24, '#ffc2d6', 'center', false, 'normal'); ctx.restore(); ctx.globalAlpha = 1; }
    this.drawPetals(0.5);
  },
  tipBox: function (y, a, b) { ctx.fillStyle = 'rgba(38,16,63,0.92)'; rrect(50, y - 80, W - 100, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,85,0.7)'; ctx.lineWidth = 3; ctx.stroke(); T(a, W / 2, y - 57, 24, '#fff', 'center', false); T(b, W / 2, y - 25, 24, '#ffbe55', 'center', false); },
  info: function () { if (!this.S) return null; var S = this.S; return { level: this.level_, n: this.L.n, left: Logic.left(S), moves: S.moves, budget: this.budget, opt: this.L.opt, status: this.stat(), ended: this.ending, links: S.lk.reduce(function (a, b) { return a + b; }, 0), busy: this.clock < this.busy }; },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.stat() !== 'play' || this.clock < this.busy) return null; var L = this.L, S = this.S, ring = -1, i;
    if (mode === 'bad') {
      for (i = 0; i < L.n && ring < 0; i++) if (Logic.canTap(L, S, i)) { var S2 = Logic.clone(S); var ev = []; Logic.tap(L, S2, i, ev); if (ev.length === 1) ring = i; }
      if (ring < 0) for (i = 0; i < L.n; i++) if (Logic.canTap(L, S, i)) { ring = i; break; }
    } else {
      var canon = S.taps.length < L.sol.length; for (var k = 0; k < S.taps.length && canon; k++) if (S.taps[k] !== L.sol[k]) canon = false;
      if (canon) ring = L.sol[S.taps.length]; else { var r = Logic.solve(L, S, 150000); if (!r.ok) return null; ring = r.path[0]; }
    }
    if (ring < 0) return null; var c = this.ringXY(ring); return { a: 'tap', x: c.x, y: c.y };
  },
  /* 验证器：30 关逐关用 BFS 重新求最短解，必须等于记录的最少步数；标准解在步数限制内通关；第 1 关为 2 环教学关 */
  verify: function () {
    var t0 = Date.now(), ok = 0, bfs = 0, opts = [], ns = [], tot = LV.length, mono = true;
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L); for (var k = 0; k < L.sol.length; k++) Logic.tap(L, S, L.sol[k]);
      if (Logic.left(S) === 0 && S.moves === L.opt && L.opt <= L.budget) ok++;
      var r = Logic.solve(L, Logic.fresh(L), 400000); if (r.ok && r.path.length === L.opt) bfs++;
      opts.push(L.opt); ns.push(L.n); if (i && L.n < LV[i - 1].n) mono = false;
    }
    var f1 = festInfo(new Date(2026, 11, 12)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 55 && f2.phase === 'eve' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: ok === tot && bfs === tot && LV[0].n === 2 && mono && festOk, levels: tot, canonical_win: ok, bfs_optimal_match: bfs, opt_by_level: opts, rings_by_level: ns, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], ms: Date.now() - t0 };
  }
};

boot();
