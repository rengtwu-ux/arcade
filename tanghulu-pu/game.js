/* 冰糖葫芦铺 V1.0 - web */
var GAME_CFG = {"slug": "tanghulu-pu", "title": "冰糖葫芦铺", "ruanzhu_name": "冰糖葫芦铺游戏软件", "short_name": "冰糖葫芦铺", "version": "1.0", "versionCode": 1, "package": "com.tanghulu.pu.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "tanghulu-pu", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "bump", "click", "fanfare", "go", "ink", "merge", "over", "slide", "stamp", "tap", "warn", "win"], "about": "胡同口的冰糖葫芦摊，冬天生意最红火。点一根竹签拿起最上面的果子，再点另一根签子放下；照着订单从下往上的顺序把山楂、葡萄、金桔、青提、草莓、猕猴桃串好，串对了立刻蘸进熬糖锅出摊，签子空出来接着用。草莓和猕猴桃个头大占 2 格，带红牌的小签只能临时放果子。在限定步数里做完这一摊的全部订单。", "ads": {}, "intro16": "照单串果子，蘸糖出摊", "intro60": "点签子挪果子，照订单从下往上串出糖葫芦，串对就蘸糖出摊，空签接着用。大果占 2 格，共 30 个摊位。", "genre": "休闲益智", "theme": {"ink": "#2a1a12", "panel": ["#fff8ec", "#ffe9c4"], "splash": ["#9d0208", "#5c4033"], "shade": "30,16,10", "accent": "#ffb627", "accent2": "#ff6b5b", "text": "#2a1a12", "textSub": "#7a5a3a", "textStrong": "#9d0208", "titleTint": "rgba(30,16,10,0.0)", "chip": "rgba(92,64,51,0.9)", "glow": "rgba(255,182,39,0.6)", "toast": "rgba(92,64,51,0.95)", "clear": "#1e100a", "codexTint": "rgba(30,16,10,0.55)", "footer": "30,16,10", "overTitle": ["#c9c0b8", "#7a6a60"], "winTitle": ["#ffc857", "#e08a10"], "splashTitle": "#ffb627", "btn": {"orange": ["#ffd27a", "#f0a020", "#a8651a"], "blue": ["#9fd8c8", "#3f8f7a", "#245a4a"], "green": ["#b8e86a", "#7cb518", "#4a7a10"], "pink": ["#ff9a8a", "#c8283a", "#7e0a14"], "purple": ["#d6b8ff", "#8a5ad0", "#4a2a8e"], "white": ["#ffffff", "#fff3e0", "#c9a888"]}}, "ageText": "本游戏适合8岁以上用户。游戏为胡同糖葫芦摊题材的卡通休闲益智玩法：在竹签之间挪动果子，按订单串成糖葫芦，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月16日", "privacyPopup": false, "platformBuild": "web"};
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

/*LOGIC*/
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
/* 果子：H 山楂 G 葡萄 J 金桔 Q 青提 占 1 格；C 草莓 M 猕猴桃 占 2 格 */
var SZ = { H: 1, G: 1, J: 1, Q: 1, C: 2, M: 2 };
var FNAME = { H: '山楂', G: '葡萄', J: '金桔', Q: '青提', C: '草莓', M: '猕猴桃' };
var Logic = {
  units: function (s) { var u = 0; for (var i = 0; i < s.length; i++) u += SZ[s[i]]; return u; },
  fresh: function (L) { return { st: L.st.slice(), sv: L.ord.map(function () { return 0; }), moves: 0 }; },
  clone: function (S) { return { st: S.st.slice(), sv: S.sv.slice(), moves: S.moves }; },
  /* 当前挂出来的订单：未完成队列的前 A 张 */
  active: function (L, S) { var o = []; for (var i = 0; i < L.ord.length && o.length < L.A; i++) if (!S.sv[i]) o.push(i); return o; },
  can: function (L, S, f, t) { if (f === t || f < 0 || t < 0) return false; var a = S.st[f]; if (!a.length) return false; return this.units(S.st[t]) + SZ[a[a.length - 1]] <= L.caps[t]; },
  /* 上串：签子上的果子从下到上正好等于一张挂出的订单 -> 蘸糖出摊，签子空出来 */
  serve: function (L, S, ev) {
    var n = 0, again = true;
    while (again) {
      again = false; var act = this.active(L, S);
      for (var i = 0; i < S.st.length && !again; i++) {
        if (!S.st[i]) continue;
        for (var k = 0; k < act.length; k++) if (L.ord[act[k]] === S.st[i]) { if (ev) ev.push({ stick: i, ord: act[k], fr: S.st[i], slot: k }); S.sv[act[k]] = 1; S.st[i] = ''; n++; again = true; break; }
      }
    }
    return n;
  },
  apply: function (L, S, mv, ev) { var a = S.st[mv.f], c = a[a.length - 1]; S.st[mv.f] = a.slice(0, -1); S.st[mv.t] += c; S.moves++; return this.serve(L, S, ev); },
  done: function (S) { for (var i = 0; i < S.sv.length; i++) if (!S.sv[i]) return false; return true; },
  moves: function (L, S) { var o = []; for (var f = 0; f < S.st.length; f++) { if (!S.st[f]) continue; var seenEmpty = {}; for (var t = 0; t < S.st.length; t++) { if (!this.can(L, S, f, t)) continue; if (!S.st[t]) { if (seenEmpty[L.caps[t]]) continue; seenEmpty[L.caps[t]] = 1; } o.push({ f: f, t: t }); } } return o; },
  key: function (L, S) { var g = {}; for (var i = 0; i < S.st.length; i++) { var c = L.caps[i]; (g[c] = g[c] || []).push(S.st[i]); } var ks = Object.keys(g).sort(), out = S.sv.join(''); for (var j = 0; j < ks.length; j++) out += '|' + g[ks[j]].sort().join(','); return out; },
  enc: function (mv) { return mv.f + '>' + mv.t; },
  dec: function (s) { var p = s.split('>'); return { f: +p[0], t: +p[1] }; },
  /* 下界：每根签子从底往上和某张未完成订单的开头对上的部分可以不动，上面的果子至少要挪一次 */
  h: function (L, S) {
    var un = []; for (var i = 0; i < L.ord.length; i++) if (!S.sv[i]) un.push(L.ord[i]);
    var tot = 0;
    for (var j = 0; j < S.st.length; j++) { var s = S.st[j]; if (!s) continue; var best = 0; for (var k = 0; k < un.length; k++) { var o = un[k], m = 0; while (m < s.length && m < o.length && s[m] === o[m]) m++; if (m > best) best = m; } tot += s.length - best; }
    return tot;
  },
  /* A*（w=1 时最优）；cap = 最多展开节点数 */
  astar: function (L, S0, cap, w) {
    w = w || 1; if (this.done(S0)) return { ok: true, path: [], full: true };
    var nodes = [{ S: S0, par: -1, mv: null, g: 0 }], best = {}, heap = [], self = this;
    function push(id, f) { heap.push([f, id]); var i = heap.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; var t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } }
    function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return top; }
    best[this.key(L, S0)] = 0; push(0, w * this.h(L, S0));
    while (heap.length) {
      var it = pop(), id = it[1], N = nodes[id];
      if (this.done(N.S)) { var p = []; for (var q = id; q > 0; q = nodes[q].par) p.unshift(this.enc(nodes[q].mv)); return { ok: true, path: p, full: true, opt: w === 1 }; }
      var ms = this.moves(L, N.S);
      for (var j = 0; j < ms.length; j++) {
        var T = this.clone(N.S); this.apply(L, T, ms[j]); var k = this.key(L, T), g = N.g + 1;
        if (best[k] != null && best[k] <= g) continue; best[k] = g;
        nodes.push({ S: T, par: id, mv: ms[j], g: g }); push(nodes.length - 1, g + w * this.h(L, T) - (this.done(T) ? 0.5 : 0));
        if (nodes.length > cap) return { ok: false, full: false };
      }
    }
    return { ok: false, full: true };
  },
  /* BFS 求最少步数；cap = 最多展开节点数 */
  solve: function (L, S0, maxD, cap) {
    if (this.done(S0)) return { ok: true, path: [], full: true };
    var seen = {}; seen[this.key(L, S0)] = 1; var nodes = [{ S: S0, par: -1, mv: null }], fr = [0];
    for (var d = 0; d < maxD; d++) {
      var nx = [];
      for (var i = 0; i < fr.length; i++) {
        var N = nodes[fr[i]], ms = this.moves(L, N.S);
        for (var j = 0; j < ms.length; j++) {
          var T = this.clone(N.S); this.apply(L, T, ms[j]); var k = this.key(L, T); if (seen[k]) continue; seen[k] = 1;
          nodes.push({ S: T, par: fr[i], mv: ms[j] }); var id = nodes.length - 1;
          if (this.done(T)) { var p = []; for (var q = id; q > 0; q = nodes[q].par) p.unshift(this.enc(nodes[q].mv)); return { ok: true, path: p, full: true }; }
          nx.push(id); if (nodes.length > cap) return { ok: false, full: false };
        }
      }
      if (!nx.length) return { ok: false, full: true }; fr = nx;
    }
    return { ok: false, full: true };
  }
};
/*ENDLOGIC*/
/*LEVELS*/var LEVELS = [{"caps":[4,4],"st":["HHH","H"],"ord":["HHHH"],"A":1,"sol":["1>0"],"par":1,"budget":5,"optimal":true},{"caps":[4,4,4],"st":["GGG","HHH","GH"],"ord":["HHHH","GGGG"],"A":1,"sol":["2>1","2>0"],"par":2,"budget":6,"optimal":true},{"caps":[4,4,4],"st":["G","HG","H"],"ord":["HHGG"],"A":1,"sol":["1>0","1>2","0>2","0>2"],"par":4,"budget":8,"optimal":true},{"caps":[4,4,4],"st":["C","CHH","C"],"ord":["CC","HCH"],"A":1,"sol":["0>2","1>0","1>2","1>0","2>0"],"par":5,"budget":9,"optimal":true},{"caps":[4,4,4,4],"st":["HH","GGJJ","HGGH","JJ"],"ord":["JJJJ","HHHH","GGGG"],"A":2,"sol":["1>3","1>3","2>0","2>1","2>1","2>0"],"par":6,"budget":10,"optimal":true},{"caps":[4,4,4,4],"st":["HHC","","CHG","CGG"],"ord":["GHC","HHGG","CC"],"A":2,"sol":["2>1","2>1","0>1","3>0","3>0","2>3"],"par":6,"budget":10,"optimal":true},{"caps":[4,4,4,4,2],"st":["HG","GG","JJJ","GJGH","H"],"ord":["GGHH","JJJJ","GHGG"],"A":2,"sol":["3>1","4>1","0>1","0>1","3>1","3>2","3>1"],"par":7,"budget":11,"optimal":true},{"caps":[4,4,4,4,2],"st":["QQ","HJC","QH","JQ","C"],"ord":["QQQQ","JJC","HCH"],"A":2,"sol":["3>0","1>2","1>3","2>1","2>1","4>3","2>0"],"par":7,"budget":11,"optimal":true},{"caps":[4,4,4,4,4],"st":["GHQH","QGJG","JGJH","HJH","Q"],"ord":["QGQG","HJHH","JGGJ","JHHQ"],"A":2,"sol":["2>3","2>3","0>3","1>2","1>2","0>1","0>3","0>1","4>3"],"par":9,"budget":13,"optimal":true},{"caps":[4,4,4,4,2],"st":["G","MH","M","GGC","HG"],"ord":["MHH","CGG","GGM"],"A":2,"sol":["0>2","3>0","2>0","4>0","2>3","4>1"],"par":6,"budget":10,"optimal":true},{"caps":[4,4,4,4,4],"st":["C","HJ","GJHG","HHHJ","CHG"],"ord":["GCG","HJJG","HJC","HHHH"],"A":2,"sol":["3>1","2>1","2>1","2>1","0>2","4>2","4>3","4>1"],"par":8,"budget":12,"optimal":true},{"caps":[4,4,4,4,4,2],"st":["GGQ","M","QGQQ","GM","GGH","H"],"ord":["QQQQ","MGG","GMH","GGHG"],"A":2,"sol":["5>3","0>5","0>1","0>1","2>0","2>0","2>4","5>0","2>0"],"par":9,"budget":13,"optimal":true},{"caps":[4,4,4,4,4],"st":["CM","HJJ","JJH","MHJ","C"],"ord":["HHM","HJC","CJJ","MJJ"],"A":2,"sol":["1>2","4>1","0>1","2>0","2>4","2>1","3>1","3>4","3>4","2>0"],"par":10,"budget":14,"optimal":true},{"caps":[4,4,4,4,4,2],"st":["GHQG","HQHG","J","JJ","HQJJ","Q"],"ord":["QQQQ","JJJJ","JGHG","GHHH"],"A":2,"sol":["1>2","4>3","4>3","4>3","4>2","0>2","0>3","1>0","1>3","1>0","5>3"],"par":11,"budget":15,"optimal":true},{"caps":[4,4,4,4,4,2],"st":["C","GJC","MM","GGJJ","GG",""],"ord":["MJG","JJC","GGGG","MC"],"A":2,"sol":["2>5","0>2","3>0","3>0","1>0","5>0","1>0","1>0","3>4","3>4"],"par":10,"budget":14,"optimal":true},{"caps":[4,4,4,4,4],"st":["JGG","GH","HJJ","QQHQ","HCQ"],"ord":["HHC","JJQJ","QQGQ","GHHG"],"A":3,"sol":["3>2","3>1","0>1","0>3","2>3","2>0","4>0","2>0","4>0","2>4","0>4"],"par":11,"budget":15,"optimal":true},{"caps":[4,4,4,4,4,4],"st":["GQQQ","Q","JQJ","JJJH","HHGH","QGGH"],"ord":["QGQG","JJHG","HHHH","JQJQ","QQJG"],"A":2,"sol":["0>1","3>0","3>1","4>3","4>3","5>4","0>4","0>2","5>1","0>5","0>5"],"par":11,"budget":15,"optimal":true},{"caps":[4,4,4,4,4,2],"st":["HH","MC","JJG","J","HCJ","GH"],"ord":["GCG","JJM","HHHH","CJJ"],"A":3,"sol":["1>3","1>0","2>1","0>2","3>2","3>2","4>2","4>1","5>0","4>0","5>1"],"par":11,"budget":15,"optimal":true},{"caps":[4,4,4,4,4,4],"st":["QCH","CJH","M","HQH","JM","JQHJ"],"ord":["QJM","HHHH","QCJ","CJJ","QHM"],"A":2,"sol":["3>2","3>2","0>3","1>3","5>1","5>3","5>3","5>3","2>5","2>5","2>3","4>5","4>0"],"par":13,"budget":17,"optimal":true},{"caps":[4,4,4,4,4,4,2],"st":["H","QGJQ","JQGJ","CHG","QHJ","GC","H"],"ord":["JJC","GGHH","QQQQ","CJJ","HGGH"],"A":3,"sol":["3>0","3>6","2>3","2>0","4>3","4>0","1>4","2>4","1>2","5>2","1>5","6>5","6>5","1>4"],"par":14,"budget":18,"optimal":true},{"caps":[4,4,4,4,4,2,2],"st":["Q","JQQJ","JHQG","G","GJQ","H","HQ"],"ord":["GJHJ","HQQQ","HJJG","QQGQ"],"A":2,"sol":["4>0","2>0","2>0","2>4","2>4","5>2","6>2","6>4","1>4","1>2","1>2","1>4","3>4"],"par":13,"budget":17,"optimal":true},{"caps":[4,4,4,4,4,4],"st":["HCJ","JHJ","MG","JJG","JM","CGG"],"ord":["HJJH","MC","GMG","JJJJ","GGC"],"A":3,"sol":["2>4","0>3","0>2","3>0","3>2","1>0","1>0","4>0","4>0","5>0","5>2","5>2","1>3","4>3"],"par":14,"budget":18,"optimal":true},{"caps":[4,4,4,4,4,4,2],"st":["HGHJ","JJ","GQ","QG","QJM","JHC","C"],"ord":["MGG","QQC","HHJJ","JJQJ","GCH"],"A":2,"sol":["2>1","0>1","5>2","0>2","0>3","5>0","5>0","4>5","3>5","3>5","4>0","3>4","6>4"],"par":13,"budget":17,"optimal":true},{"caps":[4,4,4,4,4,4,2],"st":["GJG","GGJG","QH","JGQ","JJ","HHHG","QQ"],"ord":["JHGJ","GHQH","QGQQ","JJGJ","GGHG"],"A":3,"sol":["1>4","1>4","2>1","5>2","3>2","3>1","5>3","0>3","0>3","5>0","6>0","5>0","6>2"],"par":13,"budget":18,"optimal":true},{"caps":[4,4,4,4,4,4],"st":["JQJ","GMJ","MGJ","QC","CQG","QG"],"ord":["JJQQ","GCG","GMG","QQC","JJM"],"A":2,"sol":["0>5","0>3","1>0","3>0","4>1","4>0","2>0","2>1","3>1","5>0","2>0","5>1","3>5","4>5"],"par":14,"budget":19,"optimal":true},{"caps":[4,4,4,4,4,4,2],"st":["","JMQ","HQQ","JCG","HJM","CGH","Q"],"ord":["JHHH","GQM","JJC","MQG","QCQ"],"A":3,"sol":["3>0","1>0","1>0","4>0","4>1","3>1","2>1","4>3","5>3","2>0","2>3","5>0","5>1","6>1"],"par":14,"budget":19,"optimal":true},{"caps":[4,4,4,4,4,4,2,2],"st":["CHH","QQ","H","HGQJ","J","HCJ","JG","QG"],"ord":["HQHQ","GJC","GGQJ","JCJ","HQHH"],"A":2,"sol":["1>2","0>2","1>2","7>1","5>1","5>4","3>4","3>5","3>2","6>2","7>2","0>5","0>1","6>2","3>5"],"par":15,"budget":20,"optimal":true},{"caps":[4,4,4,4,4,4,2],"st":["JQ","CHQ","JMG","JHHQ","","QGGJ","M"],"ord":["JJC","QQHH","GMG","JMJ","QQGH"],"A":2,"sol":["0>4","5>0","3>4","3>4","3>4","5>4","6>4","5>4","1>5","2>5","1>5","1>0","3>2"],"par":13,"budget":18,"optimal":true},{"caps":[4,4,4,4,4,4,2,2],"st":["QGHQ","H","HH","CJJ","MM","QJJ","","GH"],"ord":["CHH","GQM","JQQJ","HHHG","MJJ"],"A":3,"sol":["3>6","0>6","0>2","0>2","4>0","3>4","5>4","7>3","1>3","5>1","7>2","5>2","0>2","0>1","6>1","6>1"],"par":16,"budget":21,"optimal":false},{"caps":[4,4,4,4,4,4,2],"st":["GJC","GHJ","QMQ","QHJH","CJ","G","G"],"ord":["GHM","QQQJ","JGC","HHGG","JCJ"],"A":2,"sol":["5>6","4>5","4>5","3>4","3>5","3>4","2>3","2>4","2>3","1>2","6>2","0>2","0>3","4>1","0>4","6>4"],"par":16,"budget":21,"optimal":false}];/*ENDLEVELS*/
var INK = '#2a1a12', HAW = '#d62828', AMBER = '#ffb627', SNOW = '#f1faee', BRICK = '#2b2d42', KIWI = '#7cb518', BAMBOO = '#e3c27a';
var GFONT = '"Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC","Source Han Serif SC","Songti SC","SimSun",serif';
var ZOD = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
/* 春节（正月初一）日期表；生肖按日期计算，不写死 */
var LNY = { 2024: [2, 10], 2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28] };
var NUMCN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五'];
function festInfo(now) {
  now = now || new Date(); var day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000, y = now.getFullYear();
  function lny(Y) { var d = LNY[Y]; return d ? Date.UTC(Y, d[0] - 1, d[1]) / 86400000 : null; }
  function zz(Y) { return ZOD[((Y - 4) % 12 + 12) % 12]; }
  var cur = lny(y);
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: zz(Yf), show: zz(Yf), text: zz(Yf) + '年 · 糖葫芦甜又甜', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1, start = lny(Y), nxt = lny(Y + 1), zod = zz(Y), nz = zz(Y + 1);
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 糖葫芦迎' + nz + '年', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · 串串糖葫芦迎' + nz + '年', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年大吉', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 糖葫芦甜又甜', phase: 'year', days: -1 };
}
function glyph(s, x, y, size, color, weight) { ctx.font = (weight || '900') + ' ' + size + 'px ' + GFONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y + size * 0.04); }
function drawLock(x, y, s) { ctx.strokeStyle = AMBER; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.arc(x, y - s * 0.45, s * 0.38, Math.PI, 0); ctx.stroke(); ctx.fillStyle = AMBER; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 1.0, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.14, 0, 7); ctx.fill(); }
function rg(x, y, r, c0, c1) { var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function glint(x, y, r, a) { ctx.fillStyle = 'rgba(255,255,255,' + (a || 0.75) + ')'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, -0.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - r * 0.08, y - r * 0.58, r * 0.06, 0, 7); ctx.fill(); }
/* 果子：u = 单格高度；(x, y) = 果子中心。全部 Canvas 绘制 */
function drawFruit(c, x, y, u, o) {
  o = o || {}; var r = u * 0.47; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); var sc = o.sc == null ? 1 : o.sc; if (sc !== 1) ctx.scale(sc, sc); if (o.a != null) ctx.globalAlpha = o.a;
  ctx.lineWidth = Math.max(2, u * 0.045); ctx.strokeStyle = INK;
  if (c === 'H') { // 山楂：深红圆果 + 顶部五角萼 + 浅色斑点
    ctx.fillStyle = rg(0, 0, r, '#ff6b5b', '#a3111c'); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,180,0.55)'; [[0.35, 0.2], [-0.25, 0.35], [0.1, 0.5], [0.45, -0.15]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * r, p[1] * r, r * 0.04, 0, 7); ctx.fill(); });
    ctx.strokeStyle = '#4a1a10'; ctx.lineWidth = Math.max(1.5, u * 0.03); for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 1.2566; ctx.beginPath(); ctx.moveTo(r * 0.55 * Math.cos(-1.2) * 0, -r * 0.82); ctx.lineTo(Math.cos(a) * r * 0.16, -r * 0.82 + Math.sin(a) * r * 0.16); ctx.stroke(); }
    glint(0, 0, r);
  } else if (c === 'G') { // 葡萄：紫色 + 白霜
    ctx.fillStyle = rg(0, 0, r, '#b983ff', '#4b1d7a'); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.94, r, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(230,215,255,0.28)'; ctx.beginPath(); ctx.ellipse(r * 0.15, r * 0.25, r * 0.55, r * 0.45, 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6b8e23'; ctx.lineWidth = Math.max(2, u * 0.05); ctx.beginPath(); ctx.moveTo(0, -r * 0.92); ctx.quadraticCurveTo(r * 0.15, -r * 1.12, r * 0.3, -r * 1.05); ctx.stroke();
    glint(0, 0, r, 0.6);
  } else if (c === 'J') { // 金桔：橙金 + 油点 + 小叶
    ctx.fillStyle = rg(0, 0, r, '#ffd166', '#e36414'); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.92, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(180,70,0,0.35)'; for (var k = 0; k < 9; k++) { var aa = k * 2.4, rr = r * (0.3 + (k % 3) * 0.2); ctx.beginPath(); ctx.arc(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.9, r * 0.035, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2d6a4f'; ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.88, r * 0.3, r * 0.12, -0.5, 0, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke();
    glint(0, 0, r);
  } else if (c === 'Q') { // 青提：浅绿半透明 + 纹路
    ctx.fillStyle = rg(0, 0, r, '#e9ff9a', '#5c9e1c'); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9, r, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,220,0.5)'; ctx.lineWidth = Math.max(1.5, u * 0.025); ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.quadraticCurveTo(r * 0.35, 0, 0, r * 0.82); ctx.stroke();
    glint(0, 0, r, 0.85);
  } else if (c === 'C') { // 草莓：占 2 格，倒心形 + 籽 + 叶冠
    var h = u * 0.95, w = Math.min(u * 0.62, o.maxW ? o.maxW / 2 : 99);
    ctx.fillStyle = rg(0, -h * 0.2, h, '#ff6f91', '#b5123e'); ctx.beginPath(); ctx.moveTo(0, h * 0.95); ctx.bezierCurveTo(-w * 1.25, h * 0.35, -w * 1.1, -h * 0.85, 0, -h * 0.72); ctx.bezierCurveTo(w * 1.1, -h * 0.85, w * 1.25, h * 0.35, 0, h * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe066'; for (var s1 = 0; s1 < 14; s1++) { var sx = ((s1 * 37) % 9 - 4) / 4.5 * w * 0.75, sy = -h * 0.45 + ((s1 * 53) % 11) / 11 * h * 1.15; var lim = w * (1 - Math.max(0, (sy - h * 0.2) / (h * 0.8))) * 0.8; if (Math.abs(sx) > lim) sx = sx > 0 ? lim : -lim; ctx.beginPath(); ctx.ellipse(sx, sy, u * 0.028, u * 0.045, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2d9a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); for (var l = 0; l < 6; l++) { var la = Math.PI + l * Math.PI / 5; ctx.lineTo(Math.cos(la) * w * 0.9, -h * 0.72 + Math.sin(la) * h * 0.18 - 2); ctx.lineTo(Math.cos(la + 0.3) * w * 0.3, -h * 0.72 + 6); } ctx.closePath(); ctx.fill(); ctx.stroke();
    glint(-w * 0.1, -h * 0.05, w * 1.1, 0.55);
  } else if (c === 'M') { // 猕猴桃切片：占 2 格，棕皮 + 绿肉 + 白芯 + 黑籽
    var rh = u * 0.92, rw = Math.min(u * 0.66, o.maxW ? o.maxW / 2 : 99);
    ctx.fillStyle = '#7a4e2d'; ctx.beginPath(); ctx.ellipse(0, 0, rw, rh, 0, 0, 7); ctx.fill(); ctx.stroke();
    var g = ctx.createRadialGradient(0, 0, rw * 0.1, 0, 0, rh); g.addColorStop(0, '#d8f08a'); g.addColorStop(0.6, '#8cc63f'); g.addColorStop(1, '#5a8f1f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, rw * 0.86, rh * 0.9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fbfbe8'; ctx.beginPath(); ctx.ellipse(0, 0, rw * 0.24, rh * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a10'; for (var q = 0; q < 14; q++) { var qa = q * Math.PI / 7; ctx.beginPath(); ctx.ellipse(Math.cos(qa) * rw * 0.42, Math.sin(qa) * rh * 0.48, u * 0.025, u * 0.04, qa, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,230,0.35)'; ctx.lineWidth = 1.5; for (var q2 = 0; q2 < 14; q2++) { var qb = q2 * Math.PI / 7 + 0.22; ctx.beginPath(); ctx.moveTo(Math.cos(qb) * rw * 0.26, Math.sin(qb) * rh * 0.32); ctx.lineTo(Math.cos(qb) * rw * 0.8, Math.sin(qb) * rh * 0.84); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-rw * 0.45, -rh * 0.55, rw * 0.16, rh * 0.08, -0.6, 0, 7); ctx.fill();
  }
  if (o.glaze) { // 冰糖壳：琥珀透明层 + 高光 + 糖滴
    var gh = SZ[c] === 2 ? u * 0.98 : r * 1.08, gw = SZ[c] === 2 ? Math.min(u * 0.72, o.maxW ? o.maxW / 2 + 4 : 99) : r * 1.1;
    ctx.globalAlpha = (o.a == null ? 1 : o.a) * o.glaze;
    ctx.fillStyle = 'rgba(255,182,39,0.33)'; ctx.beginPath(); ctx.ellipse(0, 0, gw, gh, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-gw * 0.45, -gh * 0.4, gw * 0.12, gh * 0.28, -0.35, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,182,39,0.8)'; ctx.beginPath(); ctx.moveTo(gw * 0.2, gh * 0.9); ctx.quadraticCurveTo(gw * 0.3, gh * 1.25, gw * 0.24, gh * 1.3); ctx.quadraticCurveTo(gw * 0.12, gh * 1.2, gw * 0.2, gh * 0.9); ctx.fill();
  }
  ctx.restore();
}
/* 竹签：竹节 + 削尖的签头；len = 签子可插格数 */
function drawStick(x, base, u, len, o) {
  o = o || {}; var top = base - len * u - u * 0.55, bot = base + u * 0.75, w = Math.max(6, u * 0.11);
  ctx.save(); if (o.a != null) ctx.globalAlpha = o.a;
  if (o.glow) { ctx.fillStyle = o.glow; rrect(x - u * 0.6, top - 10, u * 1.2, bot - top + 14, u * 0.5); ctx.fill(); }
  var g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#b8894a'); g.addColorStop(0.45, BAMBOO); g.addColorStop(1, '#a0743a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, bot); ctx.lineTo(x - w / 2, top + w * 1.6); ctx.lineTo(x, top); ctx.lineTo(x + w / 2, top + w * 1.6); ctx.lineTo(x + w / 2, bot); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,55,20,0.7)'; ctx.lineWidth = 2; for (var k = 1; k <= len; k++) { var yy = base - k * u + u * 0.5; ctx.beginPath(); ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy); ctx.stroke(); }
  if (len < 4) { ctx.fillStyle = '#c1121f'; rrect(x - u * 0.28, bot - u * 0.42, u * 0.56, u * 0.3, 6); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); T('小签', x, bot - u * 0.27, Math.max(12, u * 0.2), '#fff', 'center', false); }
  ctx.restore();
}
/* 订单小签：从下到上画果子 */
function drawMini(str, x, base, u, glaze) {
  var w = Math.max(3, u * 0.12); ctx.fillStyle = BAMBOO; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - w / 2, base + u * 0.6); ctx.lineTo(x - w / 2, base - 4.3 * u); ctx.lineTo(x, base - 4.6 * u); ctx.lineTo(x + w / 2, base - 4.3 * u); ctx.lineTo(x + w / 2, base + u * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  var y = base; for (var i = 0; i < str.length; i++) { var s = SZ[str[i]]; drawFruit(str[i], x, y - s * u / 2, u, { glaze: glaze || 0, maxW: u * 1.25 }); y -= s * u; }
}
var LV = LEVELS;
var TIPS = {
  tut1: ['点一根签子，拿起最上面的果子', '再点另一根签子放上去，凑出订单上的那一串'],
  tut2: ['订单挂在上面，串好一串立刻蘸糖出摊', '每挪一个果子算 1 步，步数用完前做完所有订单'],
  tut3: ['订单要从下往上看：顺序必须一模一样', '先把「山楂」垫在底下，再往上串「葡萄」'],
  big: ['草莓和猕猴桃个头大，一个占 2 格', '签子剩的格子不够就放不下'],
  short: ['带红牌的是小签，只能插 2 格', '它串不成订单，用来临时放果子'],
  three: ['现在同时挂出 3 张订单', '哪一张先串好都行，后面的订单会补上来']
};
var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    this.flakes = []; for (var i = 0; i < 28; i++) this.flakes.push({ x: Math.random() * 760 - 20, y: Math.random() * 1700, v: 26 + Math.random() * 46, s: 2.5 + Math.random() * 5, p: Math.random() * 6, gold: i % 4 === 0 });
    this.fest = festInfo(); this.steam = 0;
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); var nid = 1; this.ids = L.st.map(function (s) { var a = []; for (var k = 0; k < s.length; k++) a.push(nid++); return a; }); this.nid = nid;
    this.dispSv = this.S.sv.slice(); this.hist = []; this.undoFree = 3; this.hintFree = 3; this.hint = null; this.revived = false; this.ending = false;
    this.busy = 0; this.clock = 0; this.q = []; this.sel = -1; this.skewers = []; this.onPath = 0; this.combo = 0; this.servedN = 0;
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 1 : 0);
    this.stickPop = L.caps.map(function () { return 1; });
    var hasBig = L.ord.join('').search(/[CM]/) >= 0, hasShort = L.caps.indexOf(2) >= 0;
    this.tip = null;
    if (this.level_ <= 3 && !PF.store.get('tut' + this.level_, 0)) this.tip = 'tut' + this.level_;
    else if (hasBig && !PF.store.get('seen_big', 0)) this.tip = 'big';
    else if (hasShort && !PF.store.get('seen_short', 0)) this.tip = 'short';
    else if (L.A >= 3 && !PF.store.get('seen_three', 0)) this.tip = 'three';
    this.fest = festInfo(); this.layout(); this.cardVis = {}; this.syncCards(true); this.resetVis();
    this.pop = 0; tween(this, { pop: 1 }, 0.6, 'outBack', 0.05);
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L, n = L.caps.length; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 136;
    this.railY = this.hudY + 96; this.railH = 214; this.potX = W - 104; this.potY = this.railY + 112;
    var top = this.railY + this.railH + 18 + (this.tip ? 96 : 0), bot = this.toolY - 26;
    this.sp = Math.min(116, 664 / n); this.u = Math.floor(Math.min(84, this.sp * 0.9, (bot - top) / 7.1));
    this.base = bot - this.u * 0.95; this.rackTop = top;
    this.liftY = this.base - 4 * this.u - this.u * 1.15;
  },
  sx: function (i) { var n = this.L.caps.length; return W / 2 + (i - (n - 1) / 2) * this.sp; },
  fy: function (i, k) { var s = this.S.st[i], y = this.base; for (var j = 0; j < k; j++) y -= SZ[s[j]] * this.u; return y - SZ[s[k]] * this.u / 2; },
  resetVis: function () {
    var self = this; this.vis = {};
    this.ids.forEach(function (arr, i) { arr.forEach(function (id, k) { self.vis[id] = { c: self.S.st[i][k], x: self.sx(i), y: self.fy(i, k), sc: 1, rot: 0 }; }); });
    if (this.sel >= 0) this.liftSel(true);
  },
  liftSel: function (instant) { var i = this.sel, a = this.ids[i]; if (i < 0 || !a.length) return; var v = this.vis[a[a.length - 1]]; if (instant) v.y = this.liftY; else tween(v, { y: this.liftY }, 0.16, 'outBack'); },
  dropSel: function () { var i = this.sel, a = this.ids[i]; if (i < 0 || !a.length) return; var v = this.vis[a[a.length - 1]]; tween(v, { y: this.fy(i, a.length - 1), x: this.sx(i) }, 0.16, 'outCubic'); },
  /* 订单卡：显示层跟着动画走（逻辑层已出摊，卡片等糖葫芦飞到再撤） */
  cardSlots: function () { var o = []; for (var i = 0; i < this.L.ord.length && o.length < this.L.A; i++) if (!this.dispSv[i]) o.push(i); return o; },
  cardX: function (slot) { return 44 + 64 + slot * 150; },
  syncCards: function (instant) {
    var self = this, act = this.cardSlots();
    act.forEach(function (oi, s) { var cv = self.cardVis[oi], x = self.cardX(s); if (!cv) { cv = self.cardVis[oi] = { x: instant ? x : x - 80, a: instant ? 1 : 0, sc: 1, done: 0 }; } tween(cv, { x: x, a: 1 }, instant ? 0.01 : 0.35, 'outBack'); });
  },
  queueLeft: function () { var n = 0, act = this.cardSlots(); for (var i = 0; i < this.L.ord.length; i++) if (!this.dispSv[i] && act.indexOf(i) < 0) n++; return n; },
  buttons: function () {
    var self = this, y = this.toolY, sz = 96, gap = 170, x0 = W / 2 - gap - sz / 2;
    this.bUndo = Button({ name: 'tool_undo', x: x0, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '退一步', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: x0 + gap, y: y, w: sz, h: sz, round: true, color: 'orange', toolLabel: '提示', onTap: function () { self.useHint(); },
      icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy - s * 0.08, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); rrect(x - s * 0.13, yy + s * 0.2, s * 0.26, s * 0.16, 4); ctx.fill(); ctx.stroke(); } });
    this.bRe = Button({ name: 'tool_restart', x: x0 + gap * 2, y: y, w: sz, h: sz, round: true, color: 'pink', toolLabel: '重来', onTap: function () { if (!self.ending) startRun({ level: self.level_ }); },
      icon: function (x, yy, s) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, yy, s * 0.3, 0.6, 5.6); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * 0.18, yy - s * 0.42); ctx.lineTo(x + s * 0.42, yy - s * 0.2); ctx.lineTo(x + s * 0.12, yy - s * 0.1); ctx.closePath(); ctx.fill(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint, this.bRe];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  sched: function (d, fn) { this.q.push({ at: this.clock + d, fn: fn }); },
  left: function () { return this.budget - this.S.moves; },
  /* ---------- 输入：点签子拿起顶上的果子，再点另一根签子放下 ---------- */
  hitStick: function (p) {
    if (p.y < this.rackTop - 10 || p.y > this.base + this.u * 1.1) return -1;
    for (var i = 0; i < this.L.caps.length; i++) if (Math.abs(p.x - this.sx(i)) <= this.sp / 2) return i; return -1;
  },
  touchStart: function (p) { if (E.scene !== 'play' || this.ending || this.clock < this.busy) return; var i = this.hitStick(p); if (i >= 0) this.tapStick(i); },
  tapStick: function (i) {
    var S = this.S, L = this.L;
    if (this.sel < 0) {
      if (!S.st[i]) { toast('空签子，先点有果子的签子'); sfx('bump', 0.4); return; }
      this.sel = i; this.liftSel(); sfx('tap', 0.7); this.hint = this.hint && this.hint.f === i ? this.hint : null; return;
    }
    if (this.sel === i) { this.dropSel(); this.sel = -1; sfx('tap', 0.4); return; }
    if (!Logic.can(L, S, this.sel, i)) {
      var c = S.st[this.sel].slice(-1); toast(SZ[c] === 2 ? FNAME[c] + '占 2 格，这根签子放不下' : '这根签子插满了'); sfx('bump', 0.6); buzz();
      var v = this.vis[this.ids[this.sel][this.ids[this.sel].length - 1]]; if (v) { v.rot = 0.25; tween(v, { rot: 0 }, 0.5, 'outElastic'); } return;
    }
    this.act({ f: this.sel, t: i });
  },
  act: function (mv) {
    var self = this, L = this.L, S = this.S; if (this.ending || this.left() <= 0) return false;
    this.hist.push({ S: Logic.clone(S), ids: this.ids.map(function (a) { return a.slice(); }), dispSv: this.dispSv.slice(), onPath: this.onPath, servedN: this.servedN });
    var ev = []; Logic.apply(L, S, mv, ev);
    this.onPath = this.onPath >= 0 && L.sol[this.onPath] === Logic.enc(mv) ? this.onPath + 1 : -1;
    var id = this.ids[mv.f].pop(); this.ids[mv.t].push(id); var v = this.vis[id]; this.sel = -1; this.hint = null;
    if (this.tip) PF.store.set(this.tip.indexOf('tut') === 0 ? this.tip : 'seen_' + this.tip, 1);
    /* 果子飞行：先平移到目标签子上方，再落下 */
    var tx = this.sx(mv.t), k = this.ids[mv.t].length - 1;
    var fin = this.fy2(mv.t, k, ev);
    tween(v, { x: tx, y: this.liftY }, 0.13, 'outCubic', 0, function () { tween(v, { y: fin }, 0.14, 'inQuad', 0, function () { v.sc = 1.18; tween(v, { sc: 1 }, 0.25, 'outBack'); sfx('slide', 0.7); }); });
    this.busy = this.clock + 0.3;
    if (ev.length) { this.busy = this.clock + 0.32 + ev.length * 1.2; ev.forEach(function (e, n) { self.sched(0.3 + n * 1.2, function () { self.serveAnim(e); }); }); }
    this.sched(0.32 + ev.length * 1.2, function () { self.checkEnd(); });
    return true;
  },
  /* 落点：若这一步之后签子被出摊，逻辑串已清空，用事件里的串计算 */
  fy2: function (i, k, ev) {
    var s = this.S.st[i]; for (var n = 0; n < ev.length; n++) if (ev[n].stick === i) s = ev[n].fr;
    var y = this.base; for (var j = 0; j < k; j++) y -= SZ[s[j]] * this.u; return y - SZ[s[k]] * this.u / 2;
  },
  serveAnim: function (e) {
    var self = this, i = e.stick, u = this.u, ids = this.ids[i].slice(); this.ids[i] = [];
    ids.forEach(function (id) { delete self.vis[id]; });
    var sk = { fr: e.fr, x: this.sx(i), base: this.base, glaze: 0, sc: 1, rot: 0, a: 1 }; this.skewers.push(sk);
    this.combo++; this.servedN++; E.score += 100 + (this.combo > 1 ? 50 : 0);
    sfx('merge', 0.8); buzz(); ring(sk.x, this.base - 2 * u, 20, u * 1.6, AMBER, 0.4, 8);
    this.stickPop[i] = 0; tween(this.stickPop, (function () { var o = {}; o[i] = 1; return o; })(), 0.4, 'outBack', 0.5);
    tween(sk, { base: this.base - u * 0.8 }, 0.16, 'outCubic', 0, function () {
      tween(sk, { x: self.potX, base: self.potY - 20, sc: 0.62, rot: 0.12 }, 0.26, 'inOutSine', 0, function () {
        tween(sk, { base: self.potY + 34 }, 0.12, 'inQuad', 0, function () {
          sfx('ink', 0.7); burst(self.potX, self.potY + 10, 16, [AMBER, '#ffd77a', '#fff'], 260, 6, 300, false); sk.glaze = 1;
          tween(sk, { base: self.potY - 30, rot: 0 }, 0.16, 'outCubic', 0, function () {
            var slot = self.cardSlots().indexOf(e.ord), cx = self.cardX(slot < 0 ? 0 : slot);
            tween(sk, { x: cx, base: self.railY + 178, sc: 0.36 }, 0.3, 'inOutSine', 0, function () {
              self.skewers.splice(self.skewers.indexOf(sk), 1); sfx('stamp', 0.8);
              burst(cx, self.railY + 100, 22, [AMBER, HAW, '#fff'], 300, 7, 200, true);
              floatText(cx + 20, self.railY + 60, self.combo > 1 ? '连出 ×' + self.combo : '出摊！', '#fff3c4', 32, 1.0);
              var cv = self.cardVis[e.ord]; if (cv) tween(cv, { done: 1 }, 0.2, 'outBack');
              self.sched(0.12, function () { if (cv) tween(cv, { a: 0, x: cv.x + 40 }, 0.2, 'outCubic'); self.dispSv[e.ord] = 1; self.syncCards(false); });
            });
          });
        });
      });
    });
  },
  checkEnd: function () {
    if (this.ending) return; var self = this, S = this.S;
    if (Logic.done(S)) { this.ending = true; this.winSeq(); return; }
    this.combo = 0;
    if (this.left() <= 0) { this.ending = true; sfx('over', 0.6); shake(10); buzz(); this.sched(0.9, function () { self.fail('out'); }); return; }
    if (!Logic.moves(this.L, S).length) { this.ending = true; sfx('over', 0.6); this.sched(0.9, function () { self.fail('stuck'); }); return; }
    if (this.left() === 2) { sfx('warn', 0.5); toast('只剩 2 步了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    var stars = S.moves <= L.par ? 3 : S.moves <= L.par + 2 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.moves) * 30 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    this.sched(0.4, function () { sfx('fanfare', 0.8); for (var i = 0; i < 5; i++) burst(W / 2 + (i - 2) * 120, self.railY + 100, 16, [AMBER, HAW, '#fff'], 380, 7, 200, true); flash(0.3); });
    var wish = this.fest.phase !== 'year' ? this.fest.show + '年大吉' : '甜甜蜜蜜'; var last = this.level_ >= LV.length;
    this.sched(1.7, function () { levelWin({ title: '这摊卖完啦', stars: stars, lines: ['出摊 ' + L.ord.length + ' 串 · ' + wish, '用了 ' + S.moves + ' 步（参考 ' + L.par + ' 步）'], next: !last, nextLabel: '下一摊', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); });
  },
  fail: function (why) {
    var done = this.S.sv.filter(function (x) { return x; }).length; E.score = 10 * this.level_ + done * 40;
    gameOver({ title: why === 'stuck' ? '没地方挪了' : '步数用完了', scoreLabel: '本摊得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) });
  },
  overExtra: function (x, y) { var done = this.S.sv.filter(function (v) { return v; }).length; T('已出摊 ' + done + ' / ' + this.L.ord.length + ' 串 · 参考 ' + this.L.par + ' 步', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () { this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0; floatText(W / 2, this.base - 3 * this.u, '多给 3 步！', AMBER, 44); sfx('stamp', 0.5); },
  undo: function () {
    if (this.ending || this.clock < this.busy) return; if (!this.hist.length) { toast('已经是开局了'); return; }
    var self = this;
    var go_ = function () { var h = self.hist.pop(); self.S = h.S; self.ids = h.ids; self.dispSv = h.dispSv; self.onPath = h.onPath; self.servedN = h.servedN; self.sel = -1; self.hint = null; self.skewers = []; self.cardVis = {}; self.syncCards(true); self.resetVis(); sfx('slide', 0.4); };
    if (this.undoFree > 0) { this.undoFree--; go_(); this.refreshBtns(); }
    else PF.ads.rewarded(function (ok) { if (ok) { self.undoFree += 3; self.refreshBtns(); go_(); } else toast('完整看完视频才能获得退一步'); });
  },
  nextBest: function () {
    var L = this.L, S = this.S;
    if (this.onPath >= 0 && this.onPath < L.sol.length) return Logic.dec(L.sol[this.onPath]);
    var r = Logic.astar(L, S, 60000, 1.3); if (r.ok && r.path.length) return Logic.dec(r.path[0]);
    return null;
  },
  useHint: function () {
    if (this.ending || this.clock < this.busy) return; var self = this;
    var give = function () { var a = self.nextBest(); if (!a) { toast('这条路走不通了，退一步试试'); return false; } if (self.sel >= 0 && self.sel !== a.f) { self.dropSel(); self.sel = -1; } self.hint = a; sfx('tap', 0.5); return true; };
    if (this.hintFree > 0) { if (give()) { this.hintFree--; this.refreshBtns(); } }
    else PF.ads.rewarded(function (ok) { if (ok) { self.hintFree += 3; self.refreshBtns(); give(); } else toast('完整看完视频才能获得提示'); });
  },
  sidebarReward: function () { toast('今天每关多 1 步'); },
  update: function (dt) {
    this.clock += dt; for (var i = this.q.length - 1; i >= 0; i--) if (this.q[i].at <= this.clock) { var f = this.q[i].fn; this.q.splice(i, 1); f(); }
    this.updAmb(dt);
  },
  updAmb: function (dt) { this.steam = (this.steam || 0) + dt; var fl = this.flakes || []; for (var i = 0; i < fl.length; i++) { var f = fl[i]; f.y += f.v * dt; f.p += dt; if (f.y > H + 20) { f.y = -20; f.x = Math.random() * 760 - 20; } } },
  idle: function (dt) { this.updAmb(dt); },
  drawFlakes: function (a) { var fl = this.flakes || []; for (var i = 0; i < fl.length; i++) { var f = fl[i]; ctx.globalAlpha = a; ctx.fillStyle = f.gold ? AMBER : SNOW; ctx.beginPath(); ctx.arc(f.x + Math.sin(f.p) * 12, f.y, f.s * (f.gold ? 0.7 : 1), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
  /* 糖画生肖：按日期算出的生肖字，用琥珀糖线描出来 */
  drawSugarArt: function (x, y, r, ch, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin((t || 0) * 1.4) * 0.05);
    ctx.strokeStyle = '#b8894a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.lineTo(0, r * 2.1); ctx.stroke();
    ctx.shadowColor = 'rgba(255,182,39,0.8)'; ctx.shadowBlur = 18;
    ctx.strokeStyle = 'rgba(255,190,60,0.95)'; ctx.lineWidth = 5; ctx.beginPath();
    for (var i = 0; i <= 48; i++) { var a = i / 48 * Math.PI * 2, rr = r * (0.92 + 0.06 * Math.sin(a * 8)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.font = '900 ' + Math.round(r * 1.05) + 'px ' + GFONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = r * 0.16; ctx.strokeStyle = 'rgba(200,110,10,0.95)'; ctx.strokeText(ch, 0, r * 0.05); ctx.fillStyle = 'rgba(255,214,120,0.95)'; ctx.fillText(ch, 0, r * 0.05);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.5, r * 0.12, r * 0.06, -0.7, 0, 7); ctx.fill();
    ctx.restore();
  },
  titleDecor: function (t) {
    this.drawFlakes(0.8); var f = this.fest || festInfo(), y = Math.max(SAFE_TOP + 420, H * 0.42);
    ctx.font = 'bold 28px ' + FONT; var w = ctx.measureText(f.text).width + 60; ctx.fillStyle = 'rgba(160,20,30,0.92)'; rrect(W / 2 - w / 2, y, w, 54, 27); ctx.fill(); ctx.strokeStyle = AMBER; ctx.lineWidth = 3; ctx.stroke();
    T(f.text, W / 2, y + 28, 28, '#fff3c4', 'center', false);
    var by = Math.min(H * 0.6, H - 430); this.drawSugarArt(W - 92, by + 175, 52, f.show, t);
    T('糖画·' + f.show, W - 92, by + 175 + 132, 20, '#fff3c4', 'center', INK);
  },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再摆 · 第 ' + this.lvl + ' 摊' : '出摊 · 第 ' + this.lvl + ' 摊'; },
  bestText: function () { var n = 0, s = 0; for (var k in this.stars) { n++; s += this.stars[k]; } return n ? '已卖完 ' + n + ' 摊 · 共 ' + s + ' 颗星' : ''; },
  /* ---------- 选关 ---------- */
  codexLabel: '选关',
  codexCells: function () { var out = [], n = LV.length, cw = 122, gx = 12, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(130, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    this.drawFlakes(0.6); T('选一个摊位', W / 2, SAFE_TOP + 60, 44, '#fff', 'center', INK); T('按订单把果子串好、蘸糖出摊', W / 2, SAFE_TOP + 112, 24, AMBER, 'center', false);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = clamp(k * 1.3 - i * 0.012, 0, 1);
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? '#b5172a' : 'rgba(255,246,228,0.96)') : 'rgba(20,22,40,0.75)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? INK : 'rgba(255,255,255,0.3)'; ctx.stroke();
      if (open) {
        var L = LV[i], cur = lv === this.lvl, o = L.ord[0], mu = Math.min(20, c.h * 0.16), xx = -((o.length - 1) * mu * 1.05) / 2 + 8;
        ctx.strokeStyle = '#b8894a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-c.w / 2 + 14, -c.h * 0.08); ctx.lineTo(c.w / 2 - 10, -c.h * 0.08); ctx.stroke();
        for (var q = 0; q < o.length; q++) drawFruit(o[q], xx + q * mu * 1.05 * (SZ[o[q]] === 2 ? 1.15 : 1), -c.h * 0.08, mu, { rot: SZ[o[q]] === 2 ? Math.PI / 2 : 0, maxW: mu * 1.6 });
        T('' + lv, -c.w / 2 + 20, -c.h / 2 + 20, 22, '#fff', 'center', INK);
        T(L.ord.length + ' 串', 0, c.h * 0.2, 18, cur ? '#fff' : INK, 'center', false);
        for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ffc531' : (cur ? 'rgba(255,255,255,0.35)' : 'rgba(42,26,18,0.22)'); starPath((j - 1) * 24, c.h / 2 - 14, 10, -Math.PI / 2); ctx.fill(); }
      } else drawLock(0, 4, 24);
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先卖完前面的摊位'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, self = this, u = this.u, i;
    drawCover(IMG.bg_game); this.drawFlakes(0.3);
    T('第 ' + this.level_ + ' 摊 · 剩 ' + this.left() + ' 步', W / 2, this.hudY + 42, 36, this.left() <= 2 ? '#ffd0c0' : '#fff', 'center', INK);
    this.drawRail(t); this.drawPot(t);
    if (this.tip) this.drawTip();
    var k = clamp(this.pop, 0, 1.2);
    /* 草把子木架：横梁 + 签孔 */
    var n = L.caps.length, bx0 = this.sx(0) - this.sp * 0.6, bx1 = this.sx(n - 1) + this.sp * 0.6, by = this.base + u * 0.2;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(bx0 - 4, by + 10, bx1 - bx0 + 8, u * 0.62, 16); ctx.fill();
    var wg = ctx.createLinearGradient(0, by, 0, by + u * 0.55); wg.addColorStop(0, '#9c6b3c'); wg.addColorStop(1, '#5e3a1e'); ctx.fillStyle = wg; rrect(bx0, by, bx1 - bx0, u * 0.55, 14); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,160,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx0 + 12, by + 8); ctx.lineTo(bx1 - 12, by + 8); ctx.stroke();
    for (i = 0; i < n; i++) {
      var x = this.sx(i), pk = clamp(this.stickPop[i], 0, 1.3), glow = null;
      if (this.hint && this.hint.f === i) glow = 'rgba(255,182,39,' + (0.25 + 0.15 * Math.sin(t * 6)) + ')';
      if (this.hint && this.hint.t === i) glow = 'rgba(255,255,255,' + (0.14 + 0.1 * Math.sin(t * 6)) + ')';
      if (this.sel === i) glow = 'rgba(255,214,120,0.22)';
      ctx.save(); ctx.translate(x, this.base); ctx.scale(1, pk); ctx.translate(-x, -this.base); drawStick(x, this.base, u, L.caps[i], { glow: glow }); ctx.restore();
      /* 剩余格子刻度 */
      var free = L.caps[i] - Logic.units(S.st[i]); if (this.sel >= 0 && this.sel !== i) { var c = S.st[this.sel].slice(-1), ok = Logic.can(L, S, this.sel, i); ctx.fillStyle = ok ? 'rgba(120,255,140,0.9)' : 'rgba(255,90,90,0.85)'; ctx.beginPath(); ctx.arc(x, by + u * 0.27, 7, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(30,15,8,0.8)'; ctx.beginPath(); ctx.ellipse(x, by + 4, u * 0.16, 5, 0, 0, 7); ctx.fill();
    }
    /* 果子 */
    for (i = 0; i < n; i++) { var arr = this.ids[i]; for (var q = 0; q < arr.length; q++) { var v = this.vis[arr[q]]; if (!v) continue; var bob = (this.sel === i && q === arr.length - 1) ? Math.sin(t * 5) * 5 : 0; drawFruit(v.c, v.x, v.y + bob, u, { sc: v.sc * clamp(k, 0, 1), rot: v.rot, maxW: this.sp * 0.95 }); } }
    ctx.restore();
    if (this.hint) this.drawHint(t);
    /* 出摊中的糖葫芦 */
    for (i = 0; i < this.skewers.length; i++) { var sk = this.skewers[i]; ctx.save(); ctx.translate(sk.x, sk.base); ctx.rotate(sk.rot); ctx.scale(sk.sc, sk.sc); drawMini(sk.fr, 0, 0, u, sk.glaze); ctx.restore(); }
    if (this.sel >= 0) this.drawSelInfo();
    var bs = [this.bUndo, this.bHint, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 16, 22, '#fff', 'center', INK);
  },
  drawRail: function (t) {
    var y0 = this.railY, self = this, act = this.cardSlots();
    ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(24, y0 + 8); ctx.quadraticCurveTo(300, y0 + 26, W - 210, y0 + 8); ctx.stroke();
    for (var oi in this.cardVis) {
      var cv = this.cardVis[oi]; if (cv.a <= 0.01 && (this.dispSv[oi] || act.indexOf(+oi) < 0)) continue;
      var x = cv.x, cw = 128, ch = 196, cy = y0 + 14, o = this.L.ord[oi], slot = act.indexOf(+oi);
      ctx.save(); ctx.globalAlpha = clamp(cv.a, 0, 1) * clamp(this.pop * 1.2, 0, 1); ctx.translate(x, cy); ctx.rotate(Math.sin(t * 1.5 + +oi) * 0.02);
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; rrect(-cw / 2 + 4, 8, cw, ch, 14); ctx.fill();
      var g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#fff8e6'); g.addColorStop(1, '#f6e2bb'); ctx.fillStyle = g; rrect(-cw / 2, 0, cw, ch, 14); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = HAW; rrect(-cw / 2, 0, cw, 36, 14); ctx.fill(); ctx.fillRect(-cw / 2, 20, cw, 16); ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(-cw / 2, 0, cw, ch, 14); ctx.stroke();
      T('订单 ' + (+oi + 1), 0, 19, 22, '#fff3c4', 'center', false);
      ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.arc(0, -4, 7, 0, 7); ctx.fill();
      drawMini(o, 0, ch - 30, 30, cv.done);
      ctx.fillStyle = 'rgba(122,74,58,0.65)'; ctx.font = 'bold 14px ' + FONT; ctx.textAlign = 'left'; ctx.fillText('顶', cw / 2 - 26, 52); ctx.fillText('底', cw / 2 - 26, ch - 22);
      if (cv.done > 0.01) { ctx.save(); ctx.translate(18, ch * 0.55); ctx.rotate(-0.3); ctx.scale(cv.done, cv.done); ctx.strokeStyle = 'rgba(200,20,30,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.stroke(); T('出摊', 0, 2, 24, 'rgba(200,20,30,0.95)', 'center', false); ctx.restore(); }
      ctx.restore();
    }
    var ql = this.queueLeft(); if (ql > 0) { var qx = this.cardX(Math.min(act.length, this.L.A)) - 20; if (qx > W - 250) qx = W - 250; ctx.fillStyle = 'rgba(42,26,18,0.85)'; rrect(qx - 40, y0 + 160, 92, 44, 22); ctx.fill(); T('还有 ' + ql + ' 单', qx + 6, y0 + 183, 20, AMBER, 'center', false); }
  },
  drawPot: function (t) {
    var x = this.potX, y = this.potY, w = 150;
    /* 炉火 */
    ctx.fillStyle = 'rgba(255,120,30,' + (0.45 + 0.15 * Math.sin(t * 9)) + ')'; ctx.beginPath(); ctx.ellipse(x, y + 66, w * 0.42, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b2a22'; rrect(x - w * 0.4, y + 52, w * 0.8, 26, 8); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    /* 铜锅 */
    var g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#8a4b22'); g.addColorStop(0.4, '#e09a5a'); g.addColorStop(1, '#7a3d18');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w / 2 + 6, y + 58, x, y + 60); ctx.quadraticCurveTo(x + w / 2 - 6, y + 58, x + w / 2, y); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#c56a2c'; ctx.beginPath(); ctx.ellipse(x, y, w / 2, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
    var sg = ctx.createRadialGradient(x - 20, y - 4, 4, x, y, w / 2); sg.addColorStop(0, '#ffe08a'); sg.addColorStop(1, '#e08a10'); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(x, y + 1, w / 2 - 9, 11, 0, 0, 7); ctx.fill();
    for (var b = 0; b < 4; b++) { var ph = (t * 1.3 + b * 0.27) % 1, bx = x - 40 + b * 27; ctx.strokeStyle = 'rgba(255,250,220,' + (0.8 * (1 - ph)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, y + 1, 3 + ph * 5, 0, 7); ctx.stroke(); }
    /* 热气 */
    for (var s = 0; s < 3; s++) { var p2 = (t * 0.5 + s / 3) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * (1 - p2)) + ')'; ctx.lineWidth = 5; ctx.beginPath(); var sx0 = x - 30 + s * 30; ctx.moveTo(sx0, y - 10 - p2 * 70); ctx.quadraticCurveTo(sx0 + 12 * Math.sin(t * 2 + s), y - 30 - p2 * 70, sx0, y - 50 - p2 * 70); ctx.stroke(); }
    T('熬糖锅', x, y + 92, 20, '#fff3c4', 'center', INK);
    T('★ ' + this.L.par + ' 步内三星', x, y - 90, 20, AMBER, 'center', INK);
  },
  drawTip: function () {
    var a = TIPS[this.tip]; if (!a) return; var y = this.railY + this.railH + 10;
    ctx.fillStyle = 'rgba(43,45,66,0.94)'; rrect(36, y, W - 72, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,182,39,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    T(a[0], W / 2, y + 23, 23, '#fff', 'center', false); T(a[1], W / 2, y + 55, 23, AMBER, 'center', false);
  },
  drawSelInfo: function () {
    var c = this.S.st[this.sel].slice(-1); if (!c) return; var s = '拿起「' + FNAME[c] + '」' + (SZ[c] === 2 ? '（占 2 格）' : '') + ' · 点绿点签子放下';
    var y = this.base + this.u * 0.95; ctx.font = 'bold 22px ' + FONT; var w = Math.min(W - 40, ctx.measureText(s).width + 50);
    if (y + 40 > this.toolY - 4) y = this.toolY - 44; ctx.fillStyle = 'rgba(42,26,18,0.88)'; rrect(W / 2 - w / 2, y, w, 38, 19); ctx.fill(); T(s, W / 2, y + 20, 22, AMBER, 'center', false);
  },
  drawHint: function (t) {
    var h = this.hint, b = Math.sin(t * 6) * 8, u = this.u;
    var x1 = this.sx(h.f), x2 = this.sx(h.t), y = this.liftY - u * 0.5 + b;
    ctx.fillStyle = AMBER; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    [[x1, '拿'], [x2, '放']].forEach(function (p) { ctx.beginPath(); ctx.moveTo(p[0], y + 24); ctx.lineTo(p[0] - 18, y); ctx.lineTo(p[0] - 7, y); ctx.lineTo(p[0] - 7, y - 20); ctx.lineTo(p[0] + 7, y - 20); ctx.lineTo(p[0] + 7, y); ctx.lineTo(p[0] + 18, y); ctx.closePath(); ctx.fill(); ctx.stroke(); T(p[1], p[0], y - 38, 22, '#fff', 'center', INK); });
  },
  info: function () { if (!this.S) return null; var S = this.S, L = this.L; return { level: this.level_, orders: L.ord.length, served: S.sv.filter(function (x) { return x; }).length, moves: S.moves, budget: this.budget, par: L.par, left: this.left(), ended: this.ending, sel: this.sel, busy: this.clock < this.busy, onPath: this.onPath }; },
  tapFor: function (i) { return { a: 'tap', x: this.sx(i), y: this.base - 2 * this.u }; },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.clock < this.busy || this.left() <= 0) return null; var L = this.L, S = this.S;
    var mv;
    if (mode === 'bad') { // 只做不会出摊的挪法，直到步数用完
      var ms = Logic.moves(L, S); mv = null;
      for (var q = 0; q < ms.length; q++) { var m2 = ms[(q + S.moves * 5) % ms.length], T2 = Logic.clone(S); if (!Logic.apply(L, T2, m2)) { mv = m2; break; } }
      mv = mv || ms[0]; if (!mv) return null;
    } else { mv = this.nextBest(); if (!mv) return null; }
    if (this.sel >= 0 && this.sel !== mv.f) return this.tapFor(this.sel);
    if (this.sel < 0) return this.tapFor(mv.f);
    return this.tapFor(mv.t);
  },
  /* 验证器：每关标准解按步数通关；开局没有现成串好的订单；每串订单正好 4 格；果子总数=订单所需；最优关用 A* 复核；生肖按日期计算 */
  verify: function () {
    var tot = LV.length, win = 0, noPre = 0, unitsOK = true, optChecked = 0, optOK = 0, pars = [], shortLv = 0, bigLv = 0, triple = 0;
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L);
      if (!L.st.some(function (s) { return L.ord.indexOf(s) >= 0; })) noPre++;
      L.ord.forEach(function (o) { if (Logic.units(o) !== 4) unitsOK = false; });
      var need = L.ord.join('').split('').sort().join(''), have = L.st.join('').split('').sort().join(''); if (need !== have) unitsOK = false;
      L.st.forEach(function (s, j) { if (Logic.units(s) > L.caps[j]) unitsOK = false; });
      for (var k = 0; k < L.sol.length; k++) { var mv = Logic.dec(L.sol[k]); if (!Logic.can(L, S, mv.f, mv.t)) break; Logic.apply(L, S, mv); }
      if (Logic.done(S) && S.moves === L.par && L.par <= L.budget) win++;
      if (L.optimal && L.par <= 9) { optChecked++; var r = Logic.astar(L, Logic.fresh(L), 300000, 1); if (r.ok && r.path.length === L.par) optOK++; }
      pars.push(L.par); if (L.caps.indexOf(2) >= 0) shortLv++; if (/[CM]/.test(L.ord.join(''))) bigLv++; if (L.A >= 3) triple++;
    }
    var f1 = festInfo(new Date(2026, 11, 16)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 51 && f2.phase === 'eve' && f2.show === '羊' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: win === tot && noPre === tot && unitsOK && optOK === optChecked && festOk && tot >= 30, levels: tot, canonical_win: win, no_preserved: noPre, units_ok: unitsOK, opt_checked: optChecked, opt_proven: optOK,
      par_by_level: pars, short_levels: shortLv, big_levels: bigLv, three_order_levels: triple, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], festOk: festOk };
  }
};

boot();
