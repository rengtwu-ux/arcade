/* 对花染布坊 V1.0 - web */
var GAME_CFG = {"slug": "duihua-ranbufang", "title": "对花染布坊", "ruanzhu_name": "对花染布坊游戏软件", "short_name": "对花染布坊", "version": "1.0", "versionCode": 1, "package": "com.duihua.ranbufang.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "duihua-ranbufang", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "bump", "click", "dip", "fanfare", "go", "over", "soak", "stamp", "tap", "warn", "win"], "about": "染坊里绷好了一匹布，墙上挂着客人要的花样。先点布边扎着的竹针染口，再点下面的染缸，染料就从染口渗进布里：和染口那一格同色、并且连成一片的格子会一起染成新颜色。有的布有好几个染口，要先选好从哪个染口下染；缝死的补丁不吸染料，还会挡住染料渗过去。在限定手数里把整匹布染成和花样一模一样。", "ads": {}, "intro16": "选染口点染缸，染出对的花样", "intro60": "点竹针选染口，再点染缸下染，染料从染口渗进同色相连的一片；多个染口、缝死补丁，限定手数内把布染成挂着的花样，共 30 匹。", "genre": "休闲益智", "theme": {"ink": "#2b1a33", "panel": ["#fbf5e8", "#f1e4cc"], "splash": ["#5a2d6e", "#2e1838"], "shade": "30,16,36", "accent": "#e8b95a", "accent2": "#d0607a", "text": "#3a2440", "textSub": "#8a6a7a", "textStrong": "#8a2f44", "titleTint": "rgba(30,16,10,0.0)", "chip": "rgba(58,30,70,0.85)", "glow": "rgba(232,185,90,0.6)", "toast": "rgba(58,30,70,0.95)", "clear": "#24122c", "codexTint": "rgba(30,16,36,0.55)", "footer": "30,16,36", "overTitle": ["#c9c0b8", "#7a6a60"], "winTitle": ["#f2c14e", "#c98a2e"], "splashTitle": "#f2d38a", "btn": {"orange": ["#f6d68a", "#e0a840", "#9a6c1c"], "blue": ["#9fc0e8", "#4b6cb7", "#2a3f7a"], "green": ["#c8d88a", "#7a8a3a", "#4a5a20"], "pink": ["#ee9aaa", "#c4546a", "#7a2a3e"], "purple": ["#d0b0e0", "#8a5a9a", "#5a2d6e"], "white": ["#ffffff", "#f4ead8", "#b8a890"]}}, "ageText": "本游戏适合8岁以上用户。游戏为传统染坊染布题材的卡通休闲益智玩法：选择染口和染缸，把布染成给定的花样，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月18日", "privacyPopup": false, "platformBuild": "web"};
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
/* 布面：R 行 C 列，g[i] 一格一个字符：'0' 靛蓝底 '1' 月白 '2' 茜红 '3' 栀黄；'#' 缝死的补丁（不吸色、挡住染料）
   染口 origins：[{side,i}]，side 0 上 1 右 2 下 3 左；每个染口是一根从布边扎进第一格的竹针。
   动作：选一个染口 + 一种颜色 k → 染料从染口往布里渗：凡是和"染口这一格"四向连通、且颜色相同的格子一起变成 k。
   同一染口连着染两次同色没有意义（只有第一次有效）。 */
var DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
var Logic = {
  originCell: function (L, o) { var C = L.C; if (o.side === 0) return o.i; if (o.side === 2) return (L.R - 1) * C + o.i; if (o.side === 3) return o.i * C; return o.i * C + C - 1; },
  fresh: function (L) { return { g: L.g, moves: 0 }; },
  clone: function (S) { return { g: S.g, moves: S.moves }; },
  done: function (L, S) { return S.g === L.target; },
  region: function (L, g, o) {
    var C = L.C, s = this.originCell(L, o), col = g[s]; if (col === '#') return [];
    var seen = {}, q = [s], out = []; seen[s] = 1;
    while (q.length) { var c = q.pop(); out.push(c); var r = (c / C) | 0, cc = c % C; for (var d = 0; d < 4; d++) { var rr = r + DR[d], c2 = cc + DC[d]; if (rr < 0 || c2 < 0 || rr >= L.R || c2 >= C) continue; var b = rr * C + c2; if (!seen[b] && g[b] === col) { seen[b] = 1; q.push(b); } } }
    return out;
  },
  can: function (L, S, o, k) { var c = this.originCell(L, L.origins[o]); return S.g[c] !== '#' && S.g[c] !== String(k); },
  apply: function (L, S, mv, ev) {
    var reg = this.region(L, S.g, L.origins[mv.o]), g = S.g.split(''); reg.forEach(function (c) { g[c] = String(mv.k); }); S.g = g.join(''); S.moves++;
    if (ev) ev.cells = reg;
    return reg.length;
  },
  moves: function (L, S) { var o = []; for (var i = 0; i < L.origins.length; i++) for (var k = 0; k < L.K; k++) if (this.can(L, S, i, k)) o.push({ o: i, k: k }); return o; },
  key: function (S) { return S.g; },
  enc: function (mv) { return mv.o + '>' + mv.k; },
  dec: function (s) { var p = s.split('>'); return { o: +p[0], k: +p[1] }; },
  mism: function (L, g) { var n = 0; for (var i = 0; i < g.length; i++) if (g[i] !== L.target[i]) n++; return n; },
  solve: function (L, S0, maxD, cap) {
    if (this.done(L, S0)) return { ok: true, path: [], full: true };
    var seen = {}; seen[this.key(S0)] = 1; var nodes = [{ S: S0, par: -1, mv: null }], fr = [0];
    for (var d = 0; d < maxD; d++) {
      var nx = [];
      for (var i = 0; i < fr.length; i++) {
        var N = nodes[fr[i]], ms = this.moves(L, N.S);
        for (var j = 0; j < ms.length; j++) {
          var T = this.clone(N.S); this.apply(L, T, ms[j]); var k = this.key(T); if (seen[k]) continue; seen[k] = 1;
          nodes.push({ S: T, par: fr[i], mv: ms[j] }); var id = nodes.length - 1;
          if (this.done(L, T)) { var p = []; for (var q = id; q > 0; q = nodes[q].par) p.unshift(this.enc(nodes[q].mv)); return { ok: true, path: p, full: true }; }
          nx.push(id); if (nodes.length > cap) return { ok: false, full: false };
        }
      }
      if (!nx.length) return { ok: false, full: true }; fr = nx;
    }
    return { ok: false, full: true };
  }
};
/*ENDLOGIC*/
/*LEVELS*/var LEVELS = [{"R":3,"C":3,"K":2,"g":"001100010","target":"111111011","origins":[{"side":0,"i":2}],"sol":["0>0","0>1"],"par":2,"budget":5},{"R":4,"C":4,"K":2,"g":"0100101101010100","target":"1111111101110111","origins":[{"side":0,"i":2}],"sol":["0>1","0>0","0>1"],"par":3,"budget":6},{"R":4,"C":4,"K":3,"g":"2102202220220120","target":"1112112211221120","origins":[{"side":3,"i":0}],"sol":["0>1","0>0","0>1"],"par":3,"budget":6},{"R":4,"C":4,"K":3,"g":"1201110002211011","target":"2201220002221022","origins":[{"side":0,"i":1}],"sol":["0>1","0>2","0>1","0>2"],"par":4,"budget":7},{"R":4,"C":4,"K":3,"g":"0001222010121212","target":"0001111212221122","origins":[{"side":2,"i":2},{"side":3,"i":3}],"sol":["0>0","1>2","1>1","0>2","0>0","0>2"],"par":6,"budget":9},{"R":5,"C":5,"K":3,"g":"0010001110120200202021120","target":"0012201112122222222221122","origins":[{"side":0,"i":4}],"sol":["0>2","0>0","0>2","0>0","0>2"],"par":5,"budget":8},{"R":5,"C":5,"K":3,"g":"1012212000000222022210001","target":"0112200111111221122211111","origins":[{"side":0,"i":0},{"side":3,"i":4}],"sol":["0>2","1>2","1>0","1>1","1>0","1>1","0>0"],"par":7,"budget":10},{"R":4,"C":4,"K":3,"g":"122201#0121#1121","target":"000000#0101#1121","origins":[{"side":0,"i":0}],"sol":["0>2","0>1","0>2","0>0"],"par":4,"budget":7},{"R":5,"C":5,"K":4,"g":"1210111020032301302010132","target":"3210133030333303303030132","origins":[{"side":3,"i":2}],"sol":["0>3","0>2","0>3","0>2","0>1","0>3"],"par":6,"budget":9},{"R":5,"C":5,"K":3,"g":"0121122020202120100020111","target":"2222211120112221100020111","origins":[{"side":3,"i":0},{"side":3,"i":1}],"sol":["0>1","1>0","0>2","0>1","0>2","0>1","0>2","1>1"],"par":8,"budget":11},{"R":5,"C":5,"K":4,"g":"3211331300203210300221023","target":"1333311133201210300221023","origins":[{"side":0,"i":2},{"side":3,"i":1}],"sol":["0>2","0>0","1>1","1>3","1>1","0>3"],"par":6,"budget":9},{"R":5,"C":5,"K":3,"g":"21212202#1212010112120#00","target":"01012000#2010220112200#22","origins":[{"side":1,"i":2},{"side":0,"i":0}],"sol":["0>0","0>1","1>0","1>2","1>0","0>2"],"par":6,"budget":9},{"R":5,"C":5,"K":4,"g":"0331132232033100222313313","target":"1111112232111111222313313","origins":[{"side":0,"i":0}],"sol":["0>3","0>0","0>3","0>1","0>0","0>1"],"par":6,"budget":9},{"R":6,"C":6,"K":3,"g":"001211201201010222221000120001102111","target":"000211200201000222000222002221022111","origins":[{"side":3,"i":4},{"side":2,"i":2}],"sol":["0>2","0>1","1>0","1>2","0>0","0>1","0>0"],"par":7,"budget":10},{"R":5,"C":5,"K":4,"g":"3013121233230020301001322","target":"2013121233220032201321333","origins":[{"side":2,"i":0},{"side":1,"i":4}],"sol":["0>2","0>3","0>2","1>0","1>2","1>3"],"par":6,"budget":9},{"R":6,"C":6,"K":4,"g":"001301133231102011200132221001003322","target":"002202222222202022200132222002003322","origins":[{"side":3,"i":1}],"sol":["0>3","0>2","0>3","0>1","0>2","0>1","0>2"],"par":7,"budget":10},{"R":5,"C":5,"K":4,"g":"32011301303131#3033#00101","target":"23311231302131#2233#22101","origins":[{"side":0,"i":0},{"side":0,"i":2}],"sol":["1>2","1>0","0>2","1>3","0>0","0>2"],"par":6,"budget":9},{"R":6,"C":6,"K":4,"g":"112112032000132032030110230232032032","target":"112222032222132211030110230111032011","origins":[{"side":0,"i":5},{"side":2,"i":4}],"sol":["0>1","0>0","1>1","1>3","1>2","1>1","0>2"],"par":7,"budget":10},{"R":6,"C":6,"K":3,"g":"220000111221#0000#2020020122#2112112","target":"221111111221#1111#2101100000#0000000","origins":[{"side":2,"i":5},{"side":0,"i":3}],"sol":["0>1","0>2","0>1","0>2","1>1","1>0","1>1","0>0"],"par":8,"budget":11},{"R":6,"C":6,"K":4,"g":"302022323110030213301012203233233013","target":"202022222110220212201012202222222012","origins":[{"side":3,"i":2}],"sol":["0>3","0>2","0>3","0>2","0>3","0>2","0>3","0>2"],"par":8,"budget":11},{"R":6,"C":6,"K":4,"g":"102312000313212222031122002032000003","target":"002002000000202222101122112132111113","origins":[{"side":3,"i":4},{"side":1,"i":1}],"sol":["0>1","1>1","1>3","1>0","1>1","1>3","1>0"],"par":7,"budget":10},{"R":6,"C":6,"K":4,"g":"232303210210012000112032333032101310","target":"232303233210332000332012111012011110","origins":[{"side":2,"i":0},{"side":2,"i":1},{"side":3,"i":3}],"sol":["0>2","1>1","0>0","1>3","2>0","1>1","1>3","1>1","2>3"],"par":9,"budget":12},{"R":6,"C":6,"K":4,"g":"12221222#020021#032#2101223202332010","target":"00001200#023001#332#2131223233332013","origins":[{"side":1,"i":5},{"side":0,"i":0}],"sol":["0>2","0>0","0>3","0>0","0>3","1>2","1>0"],"par":7,"budget":10},{"R":6,"C":6,"K":4,"g":"212020322120003012232030231122032002","target":"133030133330111033212030211122012002","origins":[{"side":0,"i":4},{"side":3,"i":0}],"sol":["0>1","0>2","0>1","1>3","0>2","1>0","1>3","1>1","0>3"],"par":9,"budget":12},{"R":6,"C":6,"K":4,"g":"300222210111310023310003032330111220","target":"233222213111213323213333220000000000","origins":[{"side":0,"i":2},{"side":3,"i":2},{"side":2,"i":3}],"sol":["1>0","1>2","1>3","2>3","2>2","2>1","1>2","0>3","2>0"],"par":9,"budget":12},{"R":6,"C":6,"K":4,"g":"013213212211011313021122032131221200","target":"013000210000011003021133032131221233","origins":[{"side":1,"i":2},{"side":0,"i":5}],"sol":["0>2","0>3","0>0","1>1","1>3","1>2","0>3","1>0"],"par":8,"budget":11},{"R":6,"C":6,"K":4,"g":"32213010233#20130232132202#30#003021","target":"31113010133#20130031130011#30#113000","origins":[{"side":1,"i":5},{"side":2,"i":0}],"sol":["0>2","0>0","0>2","0>0","1>2","1>1","1>2","1>1"],"par":8,"budget":11},{"R":6,"C":6,"K":4,"g":"010320#31010#11001001303102311122320","target":"010320#22010#22001332203133211133211","origins":[{"side":2,"i":3},{"side":2,"i":1},{"side":1,"i":5}],"sol":["1>0","2>1","2>2","0>1","0>3","2>1","0>2","1>3"],"par":8,"budget":11},{"R":6,"C":6,"K":4,"g":"113023232230202301122312030201223320","target":"113023131130111301111302000000003320","origins":[{"side":3,"i":4},{"side":0,"i":0}],"sol":["0>3","0>0","1>2","1>0","1>2","1>1","0>2","0>0","1>2","0>1","0>0","1>1"],"par":12,"budget":15},{"R":6,"C":6,"K":4,"g":"332123332101000233103210011200103132","target":"111122111102000222302210333200333132","origins":[{"side":1,"i":1},{"side":2,"i":0},{"side":0,"i":3}],"sol":["0>3","0>2","0>3","1>0","1>1","2>2","2>1","0>2","1>3","2>3","2>1"],"par":11,"budget":15}];/*ENDLEVELS*/
var INK = '#2b1a33', PLUM = '#5a2d6e', CREAM = '#f4ead8', INDIGO = '#2a4f7a', MADDER = '#c4546a', MOSS = '#7a8a3a', WOOD = '#7a4e32';
/* 布色：0 靛蓝 1 月白 2 茜红 3 栀黄 */
var DYE = [
  { name: '靛蓝', c: ['#3d6a9e', '#2a4f7a', '#1b3454'], ink: '#f4ead8' },
  { name: '月白', c: ['#fbf6ea', '#f0e8d6', '#cdbf9f'], ink: '#2a4f7a' },
  { name: '茜红', c: ['#dc7488', '#c4546a', '#8a2f44'], ink: '#fff4ea' },
  { name: '栀黄', c: ['#ecc06a', '#d6a03a', '#9a6c1c'], ink: '#3a2410' }
];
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
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: zz(Yf), show: zz(Yf), text: zz(Yf) + '年 · 染坊赶制年货花布', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1, start = lny(Y), nxt = lny(Y + 1), zod = zz(Y), nz = zz(Y + 1);
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 染新布迎' + nz + '年', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · 染新布迎' + nz + '年', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年大吉', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 染坊赶制年货花布', phase: 'year', days: -1 };
}
function drawLock(x, y, s) { ctx.strokeStyle = '#e8c882'; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.arc(x, y - s * 0.45, s * 0.38, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#e8c882'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 1.0, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.14, 0, 7); ctx.fill(); }
/* 一格布：颜色 + 细布纹；wet = 刚染上的湿度高光 */
function drawCell(ch, x, y, s, o) {
  o = o || {}; var h = s / 2;
  if (ch === '#') { // 缝死的补丁：灰褐粗布 + 针脚
    ctx.fillStyle = '#8d7f72'; ctx.fillRect(x - h, y - h, s, s); ctx.fillStyle = '#7a6c60'; ctx.fillRect(x - h + s * 0.12, y - h + s * 0.12, s * 0.76, s * 0.76);
    ctx.strokeStyle = '#e8dcc4'; ctx.lineWidth = Math.max(1.5, s * 0.035); ctx.setLineDash([s * 0.08, s * 0.06]); ctx.strokeRect(x - h + s * 0.12, y - h + s * 0.12, s * 0.76, s * 0.76); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(43,26,51,0.35)'; ctx.lineWidth = 1; for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - h + s * 0.12, y - h + s * 0.12 + k * s * 0.19); ctx.lineTo(x + h - s * 0.12, y - h + s * 0.12 + k * s * 0.19); ctx.stroke(); }
    return;
  }
  var D = DYE[+ch] || DYE[0];
  var g = ctx.createLinearGradient(x - h, y - h, x + h, y + h); g.addColorStop(0, D.c[0]); g.addColorStop(0.55, D.c[1]); g.addColorStop(1, D.c[2]);
  ctx.fillStyle = g; ctx.fillRect(x - h, y - h, s, s);
  ctx.strokeStyle = ch === '1' ? 'rgba(120,100,70,0.16)' : 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1;
  for (var i = 1; i < 4; i++) { var p = -h + s * i / 4; ctx.beginPath(); ctx.moveTo(x + p, y - h); ctx.lineTo(x + p, y + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - h, y + p); ctx.lineTo(x + h, y + p); ctx.stroke(); }
  if (o.wet) { ctx.fillStyle = 'rgba(255,255,255,' + (0.35 * o.wet) + ')'; ctx.fillRect(x - h, y - h, s, s); }
  if (o.old != null && o.mix != null && o.mix < 1) { // 颜色过渡：旧色淡出
    ctx.save(); ctx.globalAlpha = 1 - o.mix; drawCell(o.old, x, y, s); ctx.restore();
  }
}
/* 一小块花样（目标样布）：带木夹 */
function drawSample(L, g, x, y, w, clip) {
  var cs = w / L.C, h = cs * L.R;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(x - 8 + 3, y - 8 + 5, w + 16, h + 16, 8); ctx.fill();
  ctx.fillStyle = CREAM; rrect(x - 8, y - 8, w + 16, h + 16, 8); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  for (var i = 0; i < L.R * L.C; i++) drawCell(g[i], x + (i % L.C) * cs + cs / 2, y + Math.floor(i / L.C) * cs + cs / 2, cs);
  ctx.strokeStyle = 'rgba(43,26,51,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  if (clip) { ctx.fillStyle = '#b07a46'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; rrect(x + w / 2 - 16, y - 26, 32, 30, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8c882'; ctx.fillRect(x + w / 2 - 12, y - 12, 24, 4); }
}
/* 染口：从木框外扎进布边的竹针 + 圆头，选中时发亮 */
function drawNeedle(x0, y0, x1, y1, s, sel, t, idx) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.moveTo(x0 + 3, y0 + 4); ctx.lineTo(x1 + 3, y1 + 4); ctx.stroke();
  ctx.strokeStyle = '#d8b46a'; ctx.lineWidth = s * 0.16; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,80,30,0.6)'; ctx.lineWidth = 2; var L = Math.hypot(x1 - x0, y1 - y0); for (var k = 1; k < 3; k++) { var px = lerp(x0, x1, k / 3), py = lerp(y0, y1, k / 3), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; ctx.beginPath(); ctx.moveTo(px - nx * s * 0.08, py - ny * s * 0.08); ctx.lineTo(px + nx * s * 0.08, py + ny * s * 0.08); ctx.stroke(); }
  var r = s * 0.3;
  if (sel) { var gg = ctx.createRadialGradient(x0, y0, 2, x0, y0, r * 2.2); gg.addColorStop(0, 'rgba(255,220,120,' + (0.55 + 0.25 * Math.sin(t * 6)) + ')'); gg.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x0, y0, r * 2.2, 0, 7); ctx.fill(); }
  ctx.fillStyle = sel ? '#f2c14e' : '#c4546a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x0, y0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(x0 - r * 0.3, y0 - r * 0.35, r * 0.3, 0, 7); ctx.fill();
  ctx.lineCap = 'butt';
}
/* 染缸：木桶 + 液面 + 名称 */
function drawVat(x, y, w, h, k, o) {
  o = o || {}; var D = DYE[k]; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(-w / 2 + 3, -h / 2 + 6, w, h, 16); ctx.fill();
  var g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#5e3a26'); g.addColorStop(0.5, '#8a5a38'); g.addColorStop(1, '#5a3622');
  ctx.fillStyle = g; rrect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(40,40,48,0.9)'; ctx.fillRect(-w / 2 + 2, -h / 2 + h * 0.2, w - 4, h * 0.07); ctx.fillRect(-w / 2 + 2, h / 2 - h * 0.24, w - 4, h * 0.07);
  ctx.fillStyle = 'rgba(20,10,20,0.35)'; ctx.beginPath(); ctx.ellipse(0, -h / 2 + h * 0.36, w * 0.38, h * 0.17, 0, 0, 7); ctx.fill();
  var lg = ctx.createRadialGradient(-w * 0.08, -h / 2 + h * 0.32, 2, 0, -h / 2 + h * 0.36, w * 0.36); lg.addColorStop(0, D.c[0]); lg.addColorStop(1, D.c[2]);
  ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, -h / 2 + h * 0.35, w * 0.36, h * 0.15, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-w * 0.12, -h / 2 + h * 0.31, w * 0.1, h * 0.035, 0, 0, 7); ctx.fill();
  ctx.font = 'bold ' + Math.round(h * 0.27) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(30,16,30,0.8)'; ctx.strokeText(D.name, 0, h * 0.27); ctx.fillStyle = '#fff4e0'; ctx.fillText(D.name, 0, h * 0.27);
  if (o.hl) { ctx.strokeStyle = o.hl; ctx.lineWidth = 6; rrect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 20); ctx.stroke(); }
  ctx.restore();
}
var LV = LEVELS;
var TIPS = {
  tut1: ['先点布边的竹针染口，再点下面的染缸', '染料从染口渗进去，和染口那格同色、连成一片的格子一起变色'],
  tut2: ['每染一次算 1 手', '手数用完前，把布染成上面挂着的花样'],
  multi: ['这块布有好几个染口，先点竹针选好染口', '每个染口只管自己渗得到的那一片'],
  patch: ['缝死的补丁不吸染料，还会挡住染料渗过去', '补丁把布分成几片，要分别从不同染口去染'],
  same: ['对照花样想清楚：哪一片最后要什么颜色', '同一染口连着染同一种颜色没有用']
};
var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    this.fest = festInfo(); this.amb = 0; this.drops = [];
    for (var i = 0; i < 18; i++) this.drops.push({ x: Math.random() * 760 - 20, y: Math.random() * 1400, s: 3 + Math.random() * 5, v: 20 + Math.random() * 30, c: i % 3 });
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); this.disp = L.g.split(''); this.anim = {}; this.sel = 0;
    this.hist = []; this.undoFree = 3; this.hintFree = 3; this.hint = null; this.revived = false; this.ending = false;
    this.busy = 0; this.clock = 0; this.q = []; this.onPath = 0; this.plan = null; this.splash = []; this.finale = null;
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 1 : 0);
    var multi = L.origins.length > 1, patch = L.g.indexOf('#') >= 0;
    this.tip = null;
    if (this.level_ <= 2 && !PF.store.get('tut' + this.level_, 0)) this.tip = 'tut' + this.level_;
    else if (multi && !PF.store.get('seen_multi', 0)) this.tip = 'multi';
    else if (patch && !PF.store.get('seen_patch', 0)) this.tip = 'patch';
    else if (this.level_ >= 4 && !PF.store.get('seen_same', 0)) this.tip = 'same';
    this.fest = festInfo(); this.layout();
    this.pop = 0; tween(this, { pop: 1 }, 0.6, 'outBack', 0.05);
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 136;
    this.vatH = 112; this.vatY = this.toolY - 92 - this.vatH / 2;
    var top = this.hudY + 84, bot = this.vatY - this.vatH / 2 - 34;
    this.sampleW = Math.min(150, (bot - top) * 0.22 * L.C / L.R + 40);
    this.topH = Math.max(120, this.sampleW * L.R / L.C + 20);
    top += this.topH + 8 + (this.tip ? 92 : 0);
    this.frame = 0; this.ndl = 0;
    var hasTop = L.origins.some(function (o) { return o.side === 0; }), hasBot = L.origins.some(function (o) { return o.side === 2; });
    var cs0 = Math.floor(Math.min(150, 600 / L.C, (bot - top - 90) / L.R));
    var nd0 = Math.max(34, cs0 * 0.42), fr0 = Math.max(18, cs0 * 0.2);
    top += hasTop ? fr0 + nd0 + cs0 * 0.45 + 8 : fr0 + 8;
    bot -= hasBot ? fr0 + nd0 + cs0 * 0.45 + 8 : fr0 + 8;
    var cs = Math.floor(Math.min(150, 600 / L.C, (bot - top) / L.R)); this.cs = cs;
    this.ndl = Math.max(34, cs * 0.42); this.frame = Math.max(18, cs * 0.2);
    var bw = L.C * cs, bh = L.R * cs; this.bx = W / 2 - bw / 2; this.by = top + Math.max(0, ((bot - top) - bh) / 2);
    this.boardTop = top;
  },
  cx: function (c) { return this.bx + (c % this.L.C) * this.cs + this.cs / 2; },
  cy: function (c) { return this.by + Math.floor(c / this.L.C) * this.cs + this.cs / 2; },
  /* 染口针：返回针头（可点）与针尾（扎进布里） */
  needlePos: function (o) {
    var L = this.L, cs = this.cs, a = Logic.originCell(L, o), x = this.cx(a), y = this.cy(a), off = this.frame + this.ndl;
    if (o.side === 0) return { hx: x, hy: this.by - off, tx: x, ty: y - cs * 0.1, x0: x - cs * 0.5, y0: this.by - off - cs * 0.45, x1: x + cs * 0.5, y1: y };
    if (o.side === 2) return { hx: x, hy: this.by + L.R * cs + off, tx: x, ty: y + cs * 0.1, x0: x - cs * 0.5, y0: y, x1: x + cs * 0.5, y1: this.by + L.R * cs + off + cs * 0.45 };
    if (o.side === 3) return { hx: this.bx - off, hy: y, tx: x - cs * 0.1, ty: y, x0: this.bx - off - cs * 0.45, y0: y - cs * 0.5, x1: x, y1: y + cs * 0.5 };
    return { hx: this.bx + L.C * cs + off, hy: y, tx: x + cs * 0.1, ty: y, x0: x, y0: y - cs * 0.5, x1: this.bx + L.C * cs + off + cs * 0.45, y1: y + cs * 0.5 };
  },
  vatRect: function (k) { var L = this.L, n = L.K, gap = 18, w = Math.min(150, (640 - gap * (n - 1)) / n), x0 = W / 2 - (w * n + gap * (n - 1)) / 2; return { x: x0 + k * (w + gap), y: this.vatY - this.vatH / 2, w: w, h: this.vatH }; },
  buttons: function () {
    var self = this, y = this.toolY, sz = 96, gap = 170, x0 = W / 2 - gap - sz / 2;
    this.bUndo = Button({ name: 'tool_undo', x: x0, y: y, w: sz, h: sz, round: true, color: 'blue', icon: ICON.retry, toolLabel: '退一手', onTap: function () { self.undo(); } });
    this.bHint = Button({ name: 'tool_hint', x: x0 + gap, y: y, w: sz, h: sz, round: true, color: 'orange', toolLabel: '提示', onTap: function () { self.useHint(); },
      icon: function (x, yy, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy - s * 0.08, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); rrect(x - s * 0.13, yy + s * 0.2, s * 0.26, s * 0.16, 4); ctx.fill(); ctx.stroke(); } });
    this.bRe = Button({ name: 'tool_restart', x: x0 + gap * 2, y: y, w: sz, h: sz, round: true, color: 'pink', toolLabel: '重来', onTap: function () { if (!self.ending) startRun({ level: self.level_ }); },
      icon: function (x, yy, s) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, yy, s * 0.3, 0.6, 5.6); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * 0.18, yy - s * 0.42); ctx.lineTo(x + s * 0.42, yy - s * 0.2); ctx.lineTo(x + s * 0.12, yy - s * 0.1); ctx.closePath(); ctx.fill(); } });
    this.refreshBtns(); return [this.bUndo, this.bHint, this.bRe];
  },
  refreshBtns: function () { if (!this.bUndo) return; this.bUndo.badge = this.undoFree > 0 ? this.undoFree : '+'; this.bHint.badge = this.hintFree > 0 ? this.hintFree : '+'; },
  sched: function (d, fn) { this.q.push({ at: this.clock + d, fn: fn }); },
  left: function () { return this.budget - this.S.moves; },
  matched: function () { var L = this.L, n = 0; for (var i = 0; i < L.g.length; i++) if (this.S.g[i] === L.target[i]) n++; return n; },
  /* ---------- 输入：点竹针选染口，点染缸下染 ---------- */
  touchStart: function (p) { this.down = (E.scene === 'play' && !this.ending) ? { x: p.x, y: p.y } : null; },
  touchMove: function (p) { },
  touchEnd: function (p) {
    var d = this.down; this.down = null; if (!d || E.scene !== 'play' || this.ending || this.clock < this.busy) return;
    if (Math.hypot(p.x - d.x, p.y - d.y) > 40) return;
    var L = this.L, i;
    for (i = 0; i < L.origins.length; i++) { var n = this.needlePos(L.origins[i]); if (p.x >= n.x0 && p.x <= n.x1 && p.y >= n.y0 && p.y <= n.y1) { this.sel = i; sfx('click', 0.6); this.hint = null; return; } }
    for (i = 0; i < L.K; i++) { var r = this.vatRect(i); if (p.x >= r.x - 6 && p.x <= r.x + r.w + 6 && p.y >= r.y - 6 && p.y <= r.y + r.h + 6) { this.dye(this.sel, i); return; } }
    // 点布：点到染口所在边格也算选染口
    var c = Math.floor((p.x - this.bx) / this.cs), rr = Math.floor((p.y - this.by) / this.cs);
    if (c >= 0 && rr >= 0 && c < L.C && rr < L.R) { var cell = rr * L.C + c; for (i = 0; i < L.origins.length; i++) if (Logic.originCell(L, L.origins[i]) === cell) { this.sel = i; sfx('click', 0.6); return; } }
  },
  dye: function (o, k) {
    var self = this, L = this.L, S = this.S; if (this.ending || this.left() <= 0) return false;
    if (!Logic.can(L, S, o, k)) { toast('这个染口那一片已经是' + DYE[k].name + '了'); sfx('bump', 0.6); return false; }
    this.hist.push({ S: Logic.clone(S), onPath: this.onPath });
    var before = S.g, ev = {}; Logic.apply(L, S, { o: o, k: k }, ev);
    this.onPath = this.onPath >= 0 && L.sol[this.onPath] === o + '>' + k ? this.onPath + 1 : -1; this.plan = null; this.hint = null;
    if (this.tip) { PF.store.set(this.tip.indexOf('tut') === 0 ? this.tip : 'seen_' + this.tip, 1); this.tip = null; this.layout(); }
    // 染料从染口往外渗：按离染口的格距依次变色
    var oc = Logic.originCell(L, L.origins[o]), C = L.C, dist = {}, qq = [oc], mx = 0; dist[oc] = 0; var set = {}; ev.cells.forEach(function (c) { set[c] = 1; });
    while (qq.length) { var c = qq.shift(), r = (c / C) | 0, cc = c % C; for (var dd = 0; dd < 4; dd++) { var r2 = r + DR[dd], c2 = cc + DC[dd]; if (r2 < 0 || c2 < 0 || r2 >= L.R || c2 >= C) continue; var b = r2 * C + c2; if (set[b] && dist[b] == null) { dist[b] = dist[c] + 1; mx = Math.max(mx, dist[b]); qq.push(b); } } }
    var step = Math.min(0.09, 0.6 / Math.max(1, mx));
    ev.cells.forEach(function (c) {
      var dly = (dist[c] || 0) * step;
      self.sched(dly, function () { self.anim[c] = { old: before[c], t: 0 }; tween(self.anim[c], { t: 1 }, 0.28, 'outCubic', 0, function () { delete self.anim[c]; }); self.disp[c] = S.g[c]; if ((dist[c] || 0) % 2 === 0) burst(self.cx(c), self.cy(c), 3, [DYE[k].c[0], DYE[k].c[1]], 90, 4, 60, false); });
    });
    var np = this.needlePos(L.origins[o]); burst(np.tx, np.ty, 10, [DYE[k].c[0], DYE[k].c[1], '#fff'], 160, 6, 120, false);
    sfx('dip', 0.8); this.sched(0.08, function () { sfx('soak', 0.5 + Math.min(0.4, ev.cells.length * 0.04)); });
    var dur = mx * step + 0.32; this.busy = this.clock + dur;
    E.score += 10 * ev.cells.length;
    this.sched(dur, function () { self.checkEnd(); });
    return true;
  },
  checkEnd: function () {
    if (this.ending) return; var self = this, S = this.S;
    if (Logic.done(this.L, S)) { this.ending = true; this.winSeq(); return; }
    if (this.left() <= 0) { this.ending = true; sfx('over', 0.6); shake(8); buzz(); this.sched(0.8, function () { self.fail('out'); }); return; }
    if (this.left() === 2) { sfx('warn', 0.5); toast('只剩 2 手了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    var stars = S.moves <= L.par ? 3 : S.moves <= L.par + 2 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.moves) * 30 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    this.sched(0.3, function () { sfx('fanfare', 0.8); self.finale = { t: 0 }; flash(0.2); for (var i = 0; i < 5; i++) (function (i) { self.sched(i * 0.12, function () { burst(self.bx + Math.random() * L.C * self.cs, self.by + Math.random() * L.R * self.cs, 16, ['#f2c14e', '#fff4e0', MADDER], 260, 6, 120, true); }); })(i); });
    var wish = this.fest.phase !== 'year' ? this.fest.show + '年大吉' : '花布迎新'; var last = this.level_ >= LV.length;
    this.sched(1.6, function () { levelWin({ title: '这匹布染好啦', stars: stars, lines: ['对照花样分毫不差 · ' + wish, '用了 ' + S.moves + ' 手（参考 ' + L.par + ' 手）'], next: !last, nextLabel: '下一匹', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); });
  },
  fail: function (why) {
    E.score = 10 * this.level_ + this.matched() * 5;
    gameOver({ title: '手数用完了', scoreLabel: '本匹得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) });
  },
  overExtra: function (x, y) { T('已对上 ' + this.matched() + ' / ' + this.L.g.length + ' 格 · 参考 ' + this.L.par + ' 手', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () { this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0; floatText(W / 2, this.by + this.L.R * this.cs / 2, '多给 3 手！', '#f2c14e', 44); sfx('stamp', 0.5); },
  undo: function () {
    if (this.ending || this.clock < this.busy) return; if (!this.hist.length) { toast('已经是开局了'); return; }
    var self = this;
    var go_ = function () { var h = self.hist.pop(); self.S = h.S; self.onPath = h.onPath; self.disp = h.S.g.split(''); self.anim = {}; self.hint = null; self.plan = null; sfx('soak', 0.4); };
    if (this.undoFree > 0) { this.undoFree--; go_(); this.refreshBtns(); }
    else PF.ads.rewarded(function (ok) { if (ok) { self.undoFree += 3; self.refreshBtns(); go_(); } else toast('完整看完视频才能获得退一手'); });
  },
  nextBest: function () {
    var L = this.L, S = this.S;
    if (this.onPath >= 0 && this.onPath < L.sol.length) return Logic.dec(L.sol[this.onPath]);
    var key = Logic.key(S); if (this.plan && this.plan.key === key) return this.plan.mv;
    var r = Logic.solve(L, Logic.clone(S), Math.max(4, this.left()), 150000);
    var mv = r.ok && r.path.length ? Logic.dec(r.path[0]) : null; this.plan = { key: key, mv: mv }; return mv;
  },
  useHint: function () {
    if (this.ending || this.clock < this.busy) return; var self = this;
    var give = function () { var a = self.nextBest(); if (!a) { toast('这样染不出来了，退一手试试'); return false; } self.hint = a; if (L_multi(self)) self.sel = a.o; sfx('tap', 0.5); return true; };
    if (this.hintFree > 0) { if (give()) { this.hintFree--; this.refreshBtns(); } }
    else PF.ads.rewarded(function (ok) { if (ok) { self.hintFree += 3; self.refreshBtns(); give(); } else toast('完整看完视频才能获得提示'); });
  },
  sidebarReward: function () { toast('今天每关多 1 手'); },
  update: function (dt) {
    this.clock += dt; for (var i = this.q.length - 1; i >= 0; i--) if (this.q[i].at <= this.clock) { var f = this.q[i].fn; this.q.splice(i, 1); f(); }
    if (this.finale) this.finale.t += dt;
    this.amb += dt;
  },
  idle: function (dt) { this.amb = (this.amb || 0) + dt; if (this.finale) this.finale.t += dt; },
  titleUpdate: function (dt) { this.amb = (this.amb || 0) + dt; },
  drawDrops: function (a) { var t = this.amb || 0; ctx.save(); for (var i = 0; i < this.drops.length; i++) { var d = this.drops[i], y = (d.y + t * d.v) % 1500 - 40; ctx.globalAlpha = a; ctx.fillStyle = [INDIGO, MADDER, '#d6a03a'][d.c]; ctx.beginPath(); ctx.moveTo(d.x, y - d.s * 1.6); ctx.quadraticCurveTo(d.x + d.s, y, d.x, y + d.s); ctx.quadraticCurveTo(d.x - d.s, y, d.x, y - d.s * 1.6); ctx.fill(); } ctx.restore(); },
  /* 首页：按日期算出的生肖，画成一块菱格花布挂牌 */
  drawZodiacCloth: function (x, y, s, ch, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.2) * 0.04);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(-s * 0.8 + 4, -s + 6, s * 1.6, s * 2, 10); ctx.fill();
    ctx.fillStyle = INDIGO; rrect(-s * 0.8, -s, s * 1.6, s * 2, 10); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(244,234,216,0.35)'; ctx.lineWidth = 2; for (var i = -1; i <= 1; i++) for (var j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(i * s * 0.5, j * s * 0.45 - s * 0.18); ctx.lineTo(i * s * 0.5 + s * 0.18, j * s * 0.45); ctx.lineTo(i * s * 0.5, j * s * 0.45 + s * 0.18); ctx.lineTo(i * s * 0.5 - s * 0.18, j * s * 0.45); ctx.closePath(); ctx.stroke(); }
    ctx.fillStyle = '#b07a46'; rrect(-14, -s - 18, 28, 26, 5); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = '900 ' + Math.round(s * 0.95) + 'px ' + GFONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = s * 0.12; ctx.strokeStyle = '#1b3454'; ctx.strokeText(ch, 0, 4); ctx.fillStyle = CREAM; ctx.fillText(ch, 0, 4);
    ctx.restore();
  },
  titleDecor: function (t) {
    this.drawDrops(0.35); var f = this.fest || festInfo(), y = Math.max(SAFE_TOP + 420, H * 0.42);
    ctx.font = 'bold 28px ' + FONT; var w = ctx.measureText(f.text).width + 60; ctx.fillStyle = 'rgba(58,30,70,0.92)'; rrect(W / 2 - w / 2, y, w, 54, 27); ctx.fill(); ctx.strokeStyle = '#e8c882'; ctx.lineWidth = 3; ctx.stroke();
    T(f.text, W / 2, y + 28, 28, '#fff3d6', 'center', false);
    var by = Math.min(H * 0.6, H - 430); this.drawZodiacCloth(W - 92, by + 175, 56, f.show, t);
    T('花布·' + f.show, W - 92, by + 175 + 90, 20, '#fff3d6', 'center', INK);
  },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再染 · 第 ' + this.lvl + ' 匹' : '开染 · 第 ' + this.lvl + ' 匹'; },
  bestText: function () { var n = 0, s = 0; for (var k in this.stars) { n++; s += this.stars[k]; } return n ? '已染好 ' + n + ' 匹 · 共 ' + s + ' 颗星' : ''; },
  /* ---------- 选关 ---------- */
  codexLabel: '选关',
  codexCells: function () { var out = [], n = LV.length, cw = 122, gx = 12, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(130, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('选一匹布来染', W / 2, SAFE_TOP + 60, 44, '#fff', 'center', INK); T('选染口、点染缸，把布染成花样', W / 2, SAFE_TOP + 112, 24, '#f2d38a', 'center', false);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = clamp(k * 1.3 - i * 0.012, 0, 1);
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? '#8a3a5a' : 'rgba(244,234,216,0.96)') : 'rgba(30,16,36,0.75)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? INK : 'rgba(255,255,255,0.3)'; ctx.stroke();
      if (open) {
        var L = LV[i], cur = lv === this.lvl, sz = Math.min(c.w - 44, c.h - 40), cw2 = sz / Math.max(L.C, L.R);
        var ox = -cw2 * L.C / 2, oy = -cw2 * L.R / 2 - 4;
        for (var q = 0; q < L.R * L.C; q++) drawCell(L.target[q], ox + (q % L.C) * cw2 + cw2 / 2, oy + Math.floor(q / L.C) * cw2 + cw2 / 2, cw2);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, cw2 * L.C, cw2 * L.R);
        T('' + lv, -c.w / 2 + 18, -c.h / 2 + 18, 22, cur ? '#fff' : INK, 'center', cur ? INK : false);
        for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ffc531' : (cur ? 'rgba(255,255,255,0.35)' : 'rgba(43,26,51,0.22)'); starPath((j - 1) * 24, c.h / 2 - 13, 9, -Math.PI / 2); ctx.fill(); }
      } else drawLock(0, 4, 24);
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先染完前面几匹'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, self = this, cs = this.cs, i;
    drawCover(IMG.bg_game);
    T('第 ' + this.level_ + ' 匹 · 剩 ' + this.left() + ' 手', W / 2, this.hudY + 42, 36, this.left() <= 2 ? '#ffd0c0' : '#fff', 'center', INK);
    this.drawTop(t);
    if (this.tip) this.drawTip();
    var k = clamp(this.pop, 0, 1.2), bw = L.C * cs, bh = L.R * cs, fr = this.frame;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
    /* 木框 */
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(this.bx - fr + 4, this.by - fr + 10, bw + fr * 2, bh + fr * 2, 18); ctx.fill();
    var wg = ctx.createLinearGradient(0, this.by - fr, 0, this.by + bh + fr); wg.addColorStop(0, '#9a6840'); wg.addColorStop(1, '#6a4228'); ctx.fillStyle = wg; rrect(this.bx - fr, this.by - fr, bw + fr * 2, bh + fr * 2, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    [[this.bx - fr, this.by - fr], [this.bx + bw + fr, this.by - fr], [this.bx - fr, this.by + bh + fr], [this.bx + bw + fr, this.by + bh + fr]].forEach(function (p) { ctx.fillStyle = '#d8b46a'; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); });
    /* 布 */
    for (i = 0; i < L.R * L.C; i++) {
      var x = this.cx(i), y = this.cy(i), a = this.anim[i];
      if (a) drawCell(this.disp[i], x, y, cs, { old: a.old, mix: a.t, wet: 1 - a.t }); else drawCell(this.disp[i], x, y, cs);
    }
    ctx.strokeStyle = 'rgba(43,26,51,0.28)'; ctx.lineWidth = 1.5;
    for (i = 1; i < L.C; i++) { ctx.beginPath(); ctx.moveTo(this.bx + i * cs, this.by); ctx.lineTo(this.bx + i * cs, this.by + bh); ctx.stroke(); }
    for (i = 1; i < L.R; i++) { ctx.beginPath(); ctx.moveTo(this.bx, this.by + i * cs); ctx.lineTo(this.bx + bw, this.by + i * cs); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(this.bx, this.by, bw, bh);
    /* 选中染口能渗到的一片：淡淡描边提示 */
    if (L.origins.length > 1 || this.hint) {
      var so = this.hint ? this.hint.o : this.sel, reg = Logic.region(L, S.g, L.origins[so]), inset = 5;
      ctx.strokeStyle = this.hint ? 'rgba(242,193,78,0.95)' : 'rgba(255,244,220,0.55)'; ctx.lineWidth = this.hint ? 5 : 3; ctx.setLineDash(this.hint ? [] : [10, 8]);
      var rs = {}; reg.forEach(function (c) { rs[c] = 1; });
      reg.forEach(function (c) { var r = (c / L.C) | 0, cc = c % L.C, x0 = self.bx + cc * cs, y0 = self.by + r * cs;
        if (!rs[c - L.C] || r === 0) { ctx.beginPath(); ctx.moveTo(x0 + inset, y0 + inset); ctx.lineTo(x0 + cs - inset, y0 + inset); ctx.stroke(); }
        if (!rs[c + L.C] || r === L.R - 1) { ctx.beginPath(); ctx.moveTo(x0 + inset, y0 + cs - inset); ctx.lineTo(x0 + cs - inset, y0 + cs - inset); ctx.stroke(); }
        if (!rs[c - 1] || cc === 0) { ctx.beginPath(); ctx.moveTo(x0 + inset, y0 + inset); ctx.lineTo(x0 + inset, y0 + cs - inset); ctx.stroke(); }
        if (!rs[c + 1] || cc === L.C - 1) { ctx.beginPath(); ctx.moveTo(x0 + cs - inset, y0 + inset); ctx.lineTo(x0 + cs - inset, y0 + cs - inset); ctx.stroke(); }
      });
      ctx.setLineDash([]);
    }
    /* 染口竹针 */
    L.origins.forEach(function (o, n) { var p = self.needlePos(o); drawNeedle(p.hx, p.hy, p.tx, p.ty, cs, n === (self.hint ? self.hint.o : self.sel), t, n); });
    ctx.restore();
    /* 染缸 */
    for (i = 0; i < L.K; i++) { var r = this.vatRect(i), hl = null; if (this.hint && this.hint.k === i) hl = 'rgba(242,193,78,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')'; drawVat(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, i, { hl: hl }); }
    if (this.finale) { var ft = this.finale.t; ctx.save(); ctx.globalAlpha = clamp(2.2 - ft, 0, 1); T('对上花样！', W / 2, this.by + bh / 2, 64 * clamp(ft * 2.5, 0.2, 1), '#fff4d0', 'center', '#8a2f44'); ctx.restore(); }
    var bs = [this.bUndo, this.bHint, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 16, 22, '#fff', 'center', INK);
  },
  /* 顶部：花样样布 + 进度 */
  drawTop: function (t) {
    var L = this.L, y = this.hudY + 84, h = this.topH, sw = Math.min(this.sampleW, (h - 22) * L.C / L.R);
    ctx.fillStyle = 'rgba(43,26,51,0.55)'; rrect(30, y, W - 60, h, 26); ctx.fill(); ctx.strokeStyle = 'rgba(232,200,130,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    drawSample(L, L.target, 70, y + (h - sw * L.R / L.C) / 2 + 4, sw, true);
    var tx = 70 + sw + 40;
    T('花样', tx, y + h * 0.3, 30, '#f2d38a', 'left', false);
    T('已对上 ' + this.matched() + ' / ' + L.g.length + ' 格', tx, y + h * 0.58, 26, '#fff', 'left', false);
    T('★ ' + L.par + ' 手内三星', tx, y + h * 0.82, 22, '#f2d38a', 'left', false);
    var so = this.hint ? this.hint.o : this.sel;
    T(L.origins.length > 1 ? '染口 ' + (so + 1) + '/' + L.origins.length : '染口 1', W - 60, y + h * 0.3, 24, '#fff4e0', 'right', false);
  },
  drawTip: function () {
    var a = TIPS[this.tip]; if (!a) return; var y = this.hudY + 84 + this.topH + 8;
    ctx.fillStyle = 'rgba(43,26,51,0.94)'; rrect(30, y, W - 60, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(232,200,130,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    T(a[0], W / 2, y + 23, 23, '#fff', 'center', false); T(a[1], W / 2, y + 55, 23, '#f2d38a', 'center', false);
  },
  info: function () { if (!this.S) return null; return { level: this.level_, moves: this.S.moves, budget: this.budget, par: this.L.par, left: this.left(), matched: this.matched(), cells: this.L.g.length, sel: this.sel, ended: this.ending, busy: this.clock < this.busy, onPath: this.onPath, origins: this.L.origins.length, g: this.S.g }; },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.clock < this.busy || this.left() <= 0) return null; var L = this.L, S = this.S, mv;
    if (mode === 'bad') { // 随便染，直到手数用完
      var ms = Logic.moves(L, S); if (!ms.length) return null; mv = ms[(S.moves * 5 + 1) % ms.length];
    } else { mv = this.nextBest(); if (!mv) { var m2 = Logic.moves(L, S); if (!m2.length) return null; mv = m2[0]; } }
    if (this.sel !== mv.o && L.origins.length > 1) { var n = this.needlePos(L.origins[mv.o]); return { a: 'tap', x: n.hx, y: n.hy }; }
    var r = this.vatRect(mv.k); return { a: 'tap', x: r.x + r.w / 2, y: r.y + r.h / 2 };
  },
  /* 验证器：每关标准解按手数通关；标准解确实是最少手数（BFS 复核）；起手与花样不同；生肖按日期计算 */
  verify: function () {
    var tot = LV.length, win = 0, optOK = 0, pars = [], multi = 0, patch = 0, diff0 = 0, t0 = Date.now();
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L), ok = true;
      for (var k = 0; k < L.sol.length; k++) { var mv = Logic.dec(L.sol[k]); if (!Logic.can(L, S, mv.o, mv.k)) { ok = false; break; } Logic.apply(L, S, mv); }
      if (ok && Logic.done(L, S) && S.moves === L.par && L.par <= L.budget) win++;
      var r = Logic.solve(L, Logic.fresh(L), L.par, 4000000); if (r.ok && r.path.length === L.par) optOK++;
      if (L.g !== L.target) diff0++;
      pars.push(L.par); if (L.origins.length > 1) multi++; if (L.g.indexOf('#') >= 0) patch++;
    }
    var f1 = festInfo(new Date(2026, 11, 18)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 49 && f2.phase === 'eve' && f2.show === '羊' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: win === tot && optOK === tot && diff0 === tot && festOk && tot >= 30, levels: tot, canonical_win: win, optimal_proven: optOK, start_differs: diff0,
      par_by_level: pars, multi_origin_levels: multi, patch_levels: patch, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], festOk: festOk, ms: Date.now() - t0 };
  }
};
function L_multi(g) { return g.L.origins.length > 1; }

boot();
