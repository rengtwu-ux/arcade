/* 春联拼字摊 V1.0 - web */
var GAME_CFG = {"slug": "chunlian-pinzi", "title": "春联拼字摊", "ruanzhu_name": "春联拼字摊游戏软件", "short_name": "春联拼字摊", "version": "1.0", "versionCode": 1, "package": "com.chunlian.pinzi.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "chunlian-pinzi", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "bump", "click", "fanfare", "go", "ink", "merge", "over", "slide", "stamp", "tap", "warn", "win"], "about": "年货集市的书法摊，红纸铺在墨绿毛毡上。按住一行左右拖、或按住一列上下拖，整行整列循环推移，让偏旁按位置挨在一起：左右结构左在左、右在右，上下结构上在上、下在下，就能拼成横批上缺的字。拼出的中间字还能接着当部件，镇纸压着的格子不会动。在限定步数里把春联写完整。", "ads": {}, "intro16": "推行推列，拼偏旁写春联", "intro60": "按住一行或一列循环推移，让偏旁左右或上下挨着拼成字，写满横批。拼出的字还能再当部件。共 30 副春联。", "genre": "休闲益智", "theme": {"ink": "#1d1410", "panel": ["#fff8ec", "#ffe9c4"], "splash": ["#a3123a", "#1b4332"], "shade": "10,28,20", "accent": "#ffe08a", "accent2": "#ff5a7a", "text": "#1d1410", "textSub": "#7a4a3a", "textStrong": "#a3123a", "titleTint": "rgba(10,28,20,0.0)", "chip": "rgba(27,67,50,0.88)", "glow": "rgba(255,224,138,0.6)", "toast": "rgba(27,67,50,0.95)", "clear": "#0d2219", "codexTint": "rgba(10,28,20,0.55)", "footer": "10,28,20", "overTitle": ["#c9c0b8", "#7a6a60"], "winTitle": ["#ff8aa0", "#c8243f"], "splashTitle": "#ffe08a", "btn": {"orange": ["#ffe08a", "#f0a92a", "#a8651a"], "blue": ["#8fe0c0", "#2f8f6a", "#1b4d3a"], "green": ["#b8ec8a", "#4cae4c", "#2a6e2a"], "pink": ["#ff9fb4", "#d6334f", "#8e1030"], "purple": ["#d6b8ff", "#8338ec", "#4a1a8e"], "white": ["#ffffff", "#fff3e0", "#c9a888"]}}, "ageText": "本游戏适合8岁以上用户。游戏为年货集市书法摊题材的卡通休闲益智玩法：推移字块让偏旁拼成汉字，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月15日", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 春联拼字摊：行列循环推移，让偏旁按左右/上下位置相邻拼成春联上的字 =====
   规则：拖动一整行（左右）或一整列（上下）循环推移一次＝1 步；松手时，凡是"左部件在左、右部件在右"或"上部件在上、下部件在下"
   且能拼成横批里还缺的字，就会合成飞上横批；拼出的"中间字"（如 昌、相、早、胡）会留在棋盘上，继续当部件用；镇纸格不动，推移时跳过。 */
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
/*LOGIC*/
var DICT = {
  '福': '礻畐h', '祝': '礻兄h', '祥': '礻羊h', '禄': '礻录h', '好': '女子h', '如': '女口h', '妙': '女少h', '明': '日月h', '晴': '日青h', '时': '日寸h', '旺': '日王h', '暖': '日爰h',
  '和': '禾口h', '秋': '禾火h', '灯': '火丁h', '林': '木木h', '松': '木公h', '柏': '木白h', '梅': '木每h', '桃': '木兆h', '枝': '木支h', '村': '木寸h', '相': '木目h',
  '休': '亻木h', '体': '亻本h', '信': '亻言h', '江': '氵工h', '河': '氵可h', '湖': '氵胡h', '清': '氵青h', '海': '氵每h', '洋': '氵羊h', '红': '纟工h', '欢': '又欠h', '双': '又又h',
  '对': '又寸h', '唱': '口昌h', '语': '讠吾h', '诗': '讠寺h', '请': '讠青h', '情': '忄青h', '快': '忄夬h', '悦': '忄兑h', '饺': '饣交h', '饭': '饣反h', '饱': '饣包h', '袄': '衤夭h',
  '初': '衤刀h', '扫': '扌彐h', '挂': '扌圭h', '拍': '扌白h', '阳': '阝日h', '院': '阝完h', '朋': '月月h', '甜': '舌甘h', '鲜': '鱼羊h', '增': '土曾h', '坤': '土申h', '地': '土也h', '胡': '古月h',
  '安': '宀女v', '家': '宀豕v', '宝': '宀玉v', '字': '宀子v', '星': '日生v', '早': '日十v', '香': '禾日v', '吉': '士口v', '花': '艹化v', '芳': '艹方v', '芬': '艹分v', '草': '艹早v',
  '苗': '艹田v', '节': '艹卩v', '想': '相心v', '思': '田心v', '念': '今心v', '岁': '山夕v', '男': '田力v', '尘': '小土v', '尖': '小大v', '昌': '日日v', '古': '十口v'
};
var PAIR = {}; (function () { for (var ch in DICT) { var d = DICT[ch]; PAIR[d[0] + d[1] + d[2]] = ch; } })();
var Logic = {
  /* L: {R,C,g:[R*C]（''空 '#'镇纸 其它=部件/字）,t:[目标字],m:[中间字]}  S: {g,rem,mid,moves} */
  fresh: function (L) { return { g: L.g.slice(), rem: L.t.slice(), mid: (L.m || []).slice(), moves: 0 }; },
  clone: function (S) { return { g: S.g.slice(), rem: S.rem.slice(), mid: S.mid.slice(), moves: S.moves }; },
  line: function (L, k, i) { var o = []; if (k === 'r') { for (var c = 0; c < L.C; c++) if (L.g[i * L.C + c] !== '#') o.push(i * L.C + c); } else { for (var r = 0; r < L.R; r++) if (L.g[r * L.C + i] !== '#') o.push(r * L.C + i); } return o; },
  /* 循环推移：d>0 向右/向下。返回 from->to 映射 */
  shiftArr: function (L, arr, mv) { var cells = this.line(L, mv.k, mv.i), n = cells.length, map = {}; if (n < 2) return map; var d = ((mv.d % n) + n) % n, old = cells.map(function (j) { return arr[j]; }); for (var a = 0; a < n; a++) { arr[cells[(a + d) % n]] = old[a]; map[cells[a]] = cells[(a + d) % n]; } return map; },
  need: function (S, ch) { return S.rem.indexOf(ch) >= 0 ? 't' : S.mid.indexOf(ch) >= 0 ? 'm' : null; },
  pairAt: function (L, S, a, b, dir) { var x = S.g[a], y = S.g[b]; if (!x || !y || x === '#' || y === '#') return null; var ch = PAIR[x + y + dir]; return ch && this.need(S, ch) ? ch : null; },
  /* 合成：按行优先扫描，先看右边再看下面；中间字留在原位（左/上格），可连锁 */
  fuse: function (L, S, ev) {
    var any = true, n = 0;
    while (any) {
      any = false;
      for (var j = 0; j < L.R * L.C && !any; j++) {
        var r = (j / L.C) | 0, c = j % L.C, ch = null, b = -1, dir = '';
        if (c < L.C - 1) { ch = this.pairAt(L, S, j, j + 1, 'h'); if (ch) { b = j + 1; dir = 'h'; } }
        if (!ch && r < L.R - 1) { ch = this.pairAt(L, S, j, j + L.C, 'v'); if (ch) { b = j + L.C; dir = 'v'; } }
        if (ch) {
          var kind = this.need(S, ch), e = { a: j, b: b, ch: ch, kind: kind, dir: dir, pa: S.g[j], pb: S.g[b] };
          if (kind === 'm') { S.mid.splice(S.mid.indexOf(ch), 1); S.g[j] = ch; S.g[b] = ''; } else { S.rem.splice(S.rem.indexOf(ch), 1); S.g[j] = ''; S.g[b] = ''; }
          if (ev) ev.push(e); any = true; n++;
        }
      }
    }
    return n;
  },
  apply: function (L, S, mv, ev) { var map = this.shiftArr(L, S.g, mv); S.moves++; var fe = []; this.fuse(L, S, fe); if (ev) { ev.map = map; ev.fus = fe; } return fe.length; },
  done: function (S) { return S.rem.length === 0; },
  moves: function (L) { var o = [], k, i, d, n; for (i = 0; i < L.R; i++) { n = this.line(L, 'r', i).length; for (d = 1; d < n; d++) o.push({ k: 'r', i: i, d: d }); } for (i = 0; i < L.C; i++) { n = this.line(L, 'c', i).length; for (d = 1; d < n; d++) o.push({ k: 'c', i: i, d: d }); } return o; },
  key: function (S) { return S.g.join(',') + '/' + S.rem.slice().sort().join('') + '/' + S.mid.slice().sort().join(''); },
  enc: function (mv) { return mv.k + mv.i + '.' + mv.d; },
  dec: function (s) { var p = s.slice(1).split('.'); return { k: s[0], i: +p[0], d: +p[1] }; },
  /* BFS 求最少步数（maxD 深度上限，cap 状态上限）。返回 {ok,path,full}：full=在上限内搜完 */
  solve: function (L, S0, maxD, cap) {
    if (this.done(S0)) return { ok: true, path: [], full: true };
    var mvs = this.moves(L), seen = {}, fr = [{ S: S0, p: [] }], cnt = 0; seen[this.key(S0)] = 1;
    for (var dep = 1; dep <= maxD; dep++) {
      var nx = [];
      for (var a = 0; a < fr.length; a++) {
        for (var m = 0; m < mvs.length; m++) {
          var S = this.clone(fr[a].S); this.apply(L, S, mvs[m]); var k = this.key(S); if (seen[k]) continue; seen[k] = 1; cnt++;
          var p = fr[a].p.concat([this.enc(mvs[m])]); if (this.done(S)) return { ok: true, path: p, full: true };
          if (cnt > cap) return { ok: false, full: false }; if (dep < maxD) nx.push({ S: S, p: p });
        }
      }
      fr = nx; if (!fr.length) break;
    }
    return { ok: false, full: true };
  },
  /* 某格能和谁拼（用于点选提示） */
  partners: function (L, S, j) {
    var x = S.g[j], out = []; if (!x || x === '#') return out;
    for (var ch in DICT) { if (!this.need(S, ch)) continue; var d = DICT[ch]; if (d[0] === x) out.push({ ch: ch, other: d[1], role: d[2] === 'h' ? '左' : '上', dir: d[2] }); else if (d[1] === x) out.push({ ch: ch, other: d[0], role: d[2] === 'h' ? '右' : '下', dir: d[2] }); }
    return out;
  }
};
/*ENDLOGIC*/
/*LEVELS*/var LEVELS = [{"p":"好日子","ti":[0],"t":["好"],"m":[],"R":4,"C":4,"g":["","","子","","","","","","","女","","","","","女",""],"sol":["c1.2"],"par":1,"budget":4,"optimal":true},{"p":"灯火","ti":[0],"t":["灯"],"m":[],"R":4,"C":4,"g":["","","丁","","火","","","","","火","","","","丁","",""],"sol":["c0.2"],"par":1,"budget":4,"optimal":true},{"p":"吉日","ti":[0],"t":["吉"],"m":[],"R":4,"C":4,"g":["士","","","","士","","口","","","","","","工","","",""],"sol":["r0.2"],"par":1,"budget":4,"optimal":true},{"p":"花好月圆","ti":[0,1],"t":["花","好"],"m":[],"R":4,"C":4,"g":["","","","礻","艹","","","子","","夭","","化","","","女",""],"sol":["r2.1","c2.2"],"par":2,"budget":5,"optimal":true},{"p":"明月清风","ti":[0,2],"t":["明","清"],"m":[],"R":4,"C":5,"g":["欠","青","青","寸","","","","月","","","","氵","","","","日","","","",""],"sol":["r1.4","c1.2"],"par":2,"budget":5,"optimal":true},{"p":"岁岁平安","ti":[0,1,3],"t":["岁","岁","安"],"m":[],"R":4,"C":5,"g":["山","申","","","宀","山","","女","夕","木","","夕","","山","","","","","",""],"sol":["r0.3","r1.1"],"par":2,"budget":5,"optimal":true},{"p":"松柏长青","ti":[0,1],"t":["松","柏"],"m":[],"R":4,"C":5,"g":["","","公","白","","公","木","","","","","","白","木","交","","#","","",""],"sol":["c2.1","r0.1","c4.2"],"par":3,"budget":6,"optimal":true},{"p":"红红火火","ti":[0,1],"t":["红","红"],"m":[],"R":4,"C":5,"g":["纟","","包","","","","纟","丁","","工","#","#","","本","","","","工","",""],"sol":["r0.3","c2.2","c4.3"],"par":3,"budget":6,"optimal":true},{"p":"欢唱新年","ti":[0,1],"t":["欢","唱"],"m":["昌"],"R":5,"C":5,"g":["","","交","","阝","","","","","","","","","兄","欠","又","","欠","口","日","","","","日",""],"sol":["c0.1","r4.1","c2.1"],"par":3,"budget":6,"optimal":true},{"p":"吉祥如意","ti":[0,1,2],"t":["吉","祥","如"],"m":[],"R":5,"C":5,"g":["礻","","","","","","","口","","","鱼","女","","大","女","士","","","","","","#","口","","羊"],"sol":["r0.1","r3.2","r4.2","c2.1"],"par":4,"budget":7,"optimal":true},{"p":"鸟语花香","ti":[1,2,3],"t":["语","花","香"],"m":[],"R":5,"C":5,"g":["","","艹","彐","","讠","化","爰","禾","","日","讠","","","#","","","","吾","","","","圭","",""],"sol":["r0.1","r1.2","c2.2"],"par":3,"budget":6,"optimal":true},{"p":"福如东海","ti":[0,1,3],"t":["福","如","海"],"m":[],"R":5,"C":5,"g":["","礻","每","","","","也","田","","","","口","","畐","每","","","#","","#","女","","月","氵",""],"sol":["r0.1","c0.3","c3.3"],"par":3,"budget":6,"optimal":true},{"p":"心想事成","ti":[1],"t":["想"],"m":["相"],"R":5,"C":5,"g":["","","心","目","夕","木","木","","","木","","","","","目","","","","#","玉","","","","",""],"sol":["c0.3","r0.3","c0.1"],"par":3,"budget":6,"optimal":true},{"p":"好事成双","ti":[0,3],"t":["好","双"],"m":[],"R":5,"C":5,"g":["又","","","","又","子","#","","","","","昌","化","子","","","","","禾","#","","","","","女"],"sol":["r0.1","r4.3","c2.3"],"par":3,"budget":6,"optimal":true},{"p":"桃李芬芳","ti":[0,2,3],"t":["桃","芬","芳"],"m":[],"R":5,"C":5,"g":["分","","饣","兆","艹","","","方","","","","","","爰","艹","#","分","","木","","","生","","",""],"sol":["r1.2","r3.3","c2.2"],"par":3,"budget":6,"optimal":true},{"p":"春暖花开","ti":[1,2],"t":["暖","花"],"m":[],"R":5,"C":5,"g":["#","","也","彐","爰","","","甘","日","","","","化","","艹","#","艹","礻","","","","","","",""],"sol":["r2.2","c4.1","r2.3"],"par":3,"budget":5,"optimal":true},{"p":"林深时见鹿","ti":[0,2],"t":["林","时"],"m":[],"R":5,"C":5,"g":["","","日","","","寸","工","#","","胡","","木","","","木","","","木","日","","","","#","","木"],"sol":["r1.2","r3.1","c3.4"],"par":3,"budget":5,"optimal":true},{"p":"草长莺飞","ti":[0],"t":["草"],"m":["早"],"R":5,"C":5,"g":["宀","","","包","","刀","","甘","","艹","十","日","","","","","","","日","","","#","","",""],"sol":["r1.2","c0.1","r3.1"],"par":3,"budget":5,"optimal":true},{"p":"阖家欢乐","ti":[1,2],"t":["家","欢"],"m":[],"R":5,"C":5,"g":["#","","","又","","豕","宀","日","","宀","亻","","欠","","","饣","","","","","","#","","","又"],"sol":["r0.2","c0.1","r1.1","c1.2"],"par":4,"budget":6,"optimal":true},{"p":"扫尘迎新","ti":[0,1],"t":["扫","尘"],"m":[],"R":5,"C":5,"g":["","","","","","土","心","","扌","","#","衤","小","","","","","","","","支","土","彐","","支"],"sol":["r1.3","r2.3","c1.3","r0.2"],"par":4,"budget":6,"optimal":true},{"p":"饺子飘香","ti":[0,3],"t":["饺","香"],"m":[],"R":5,"C":5,"g":["讠","","#","","饣","","","","白","","阝","#","","","禾","交","","","日","","公","","","分",""],"sol":["r0.1","r3.1","c0.3"],"par":3,"budget":5,"optimal":true},{"p":"妙笔生花","ti":[0,3],"t":["妙","花"],"m":[],"R":5,"C":5,"g":["","","艹","","艹","女","","","艹","丁","","","#","艹","","","少","","寸","","","少","","化",""],"sol":["r0.1","c0.3","r3.3"],"par":3,"budget":5,"optimal":true},{"p":"诗情画意","ti":[0,1],"t":["诗","情"],"m":[],"R":5,"C":5,"g":["礻","","#","寺","#","","青","","","","寺","大","","","","","寺","王","","忄","讠","","忄","",""],"sol":["r1.2","c0.4","c2.1"],"par":3,"budget":5,"optimal":true},{"p":"和和美美","ti":[0,1],"t":["和","和"],"m":[],"R":5,"C":5,"g":["","","","口","欠","","禾","","","","艹","#","","","禾","#","兆","曾","夬","","口","","","","亻"],"sol":["r0.3","r1.4","c0.3","r2.2"],"par":4,"budget":6,"optimal":true},{"p":"福禄双全","ti":[0,1,2],"t":["福","禄","双"],"m":[],"R":5,"C":5,"g":["","畐","","","","","礻","士","录","","","","又","","","礻","又","","#","","寸","舌","畐","",""],"sol":["r0.1","c1.2","r1.3","c1.2"],"par":4,"budget":6,"optimal":true},{"p":"思念家乡","ti":[0,1,2],"t":["思","念","家"],"m":[],"R":5,"C":5,"g":["","心","#","","心","白","","#","氵","","","","宀","舌","","","","","","豕","田","","","今",""],"sol":["r0.1","r2.2","c0.1","c3.1"],"par":4,"budget":6,"optimal":true},{"p":"江河湖海","ti":[0,1,2,3],"t":["江","河","湖","海"],"m":["胡"],"R":5,"C":5,"g":["","","#","","","氵","","","","月","可","包","氵","","","","工","","每","","古","","氵","氵","力"],"sol":["r0.1","r1.4","r4.2","c0.4","c2.1","r1.3","c4.2","r1.3"],"par":8,"budget":10,"optimal":false},{"p":"鲜果香甜","ti":[0,2,3],"t":["鲜","香","甜"],"m":[],"R":5,"C":5,"g":["羊","","","","畐","","","#","舌","","甘","日","","","","日","","禾","","鱼","","","化","也","#"],"sol":["c4.3","r3.3","c1.1","c0.2","c3.3","r4.1","r1.2","r2.3"],"par":8,"budget":10,"optimal":false},{"p":"天增岁月人增寿","ti":[1,2,5],"t":["增","岁","增"],"m":[],"R":5,"C":5,"g":["","","豕","#","曾","","","","","","曾","","山","","曾","","","#","夕","","土","","曾","","土"],"sol":["r0.2","c1.4","c4.3","r2.1"],"par":4,"budget":6,"optimal":true},{"p":"吉祥如意福满门","ti":[0,1,2,4],"t":["吉","祥","如","福"],"m":[],"R":5,"C":5,"g":["","","","","羊","口","礻","礻","","分","","礻","#","","忄","","女","#","士","口","","","","畐",""],"sol":["c4.2","c1.4","r0.2","c3.2","r0.1","c1.3","r1.4","r2.2"],"par":8,"budget":10,"optimal":false}];/*ENDLEVELS*/
var INK = '#1d1410', RED = '#a3123a', GOLD = '#ffe08a', FELT = '#1b4332', JADE = '#8338ec';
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
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: zz(Yf), show: zz(Yf), text: zz(Yf) + '年 · 天天写春联', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1, start = lny(Y), nxt = lny(Y + 1), zod = zz(Y), nz = zz(Y + 1);
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 贴春联迎' + nz + '年', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · 写副春联迎' + nz + '年', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年大吉', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 天天写春联', phase: 'year', days: -1 };
}
function drawLock(x, y, s) { ctx.strokeStyle = GOLD; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.arc(x, y - s * 0.45, s * 0.38, Math.PI, 0); ctx.stroke(); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 1.0, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.14, 0, 7); ctx.fill(); }
function glyph(s, x, y, size, color, weight) { ctx.font = (weight || '900') + ' ' + size + 'px ' + GFONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y + size * 0.04); }
/* 红纸字块：胭脂红洒金纸 + 墨字；kind: 'part' 部件 / 'mid' 中间字（金边） */
function drawPaper(x, y, s, seed, txt, o) {
  o = o || {}; var h = s / 2, r = s * 0.14;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.sc && o.sc !== 1) ctx.scale(o.sc, o.sc); if (o.a != null) ctx.globalAlpha = o.a;
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; rrect(-h + 3, -h + 7, s, s, r); ctx.fill();
  var g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, o.mid ? '#c8243f' : '#b8183c'); g.addColorStop(1, o.mid ? '#8e0c2c' : '#8a0d2c');
  ctx.fillStyle = g; rrect(-h, -h, s, s, r); ctx.fill();
  var R2 = RNG(seed * 7919 + 13); ctx.fillStyle = 'rgba(255,224,138,0.55)';
  for (var i = 0; i < 9; i++) { var fx = (R2() - 0.5) * s * 0.84, fy = (R2() - 0.5) * s * 0.84, fs = 2 + R2() * s * 0.04; ctx.beginPath(); ctx.moveTo(fx, fy - fs); ctx.lineTo(fx + fs, fy); ctx.lineTo(fx, fy + fs); ctx.lineTo(fx - fs, fy); ctx.closePath(); ctx.fill(); }
  ctx.lineWidth = Math.max(3, s * 0.035); ctx.strokeStyle = o.mid ? GOLD : 'rgba(255,224,138,0.75)'; rrect(-h + s * 0.06, -h + s * 0.06, s * 0.88, s * 0.88, r * 0.7); ctx.stroke();
  if (o.glow) { ctx.lineWidth = 6; ctx.strokeStyle = o.glow; rrect(-h - 4, -h - 4, s + 8, s + 8, r + 3); ctx.stroke(); }
  ctx.lineWidth = 3; ctx.strokeStyle = INK; rrect(-h, -h, s, s, r); ctx.stroke();
  if (txt) glyph(txt, 0, 0, s * (txt.length > 1 ? 0.42 : 0.66), o.mid ? '#fff2c4' : INK);
  if (o.mid) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(h - s * 0.13, -h + s * 0.13, s * 0.07, 0, 7); ctx.fill(); }
  ctx.restore();
}
/* 镇纸：墨玉长方块 + 金色"镇"字印 */
function drawWeight(x, y, s) {
  var h = s / 2; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rrect(-h + 4, -h + 8, s, s, s * 0.18); ctx.fill();
  var g = ctx.createLinearGradient(-h, -h, h, h); g.addColorStop(0, '#5a4a7a'); g.addColorStop(0.5, '#2c2244'); g.addColorStop(1, '#17112a');
  ctx.fillStyle = g; rrect(-h, -h, s, s, s * 0.18); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(200,170,255,0.35)'; ctx.lineWidth = 2; rrect(-h + 8, -h + 8, s - 16, s - 16, s * 0.12); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; rrect(-h + 10, -h + 8, s - 20, s * 0.16, 6); ctx.fill();
  ctx.fillStyle = '#c9a24a'; rrect(-s * 0.2, -s * 0.2, s * 0.4, s * 0.4, 6); ctx.fill(); glyph('镇', 0, 0, s * 0.3, '#2c2244');
  ctx.restore();
}
var LV = LEVELS;
var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    this.flakes = []; for (var i = 0; i < 26; i++) this.flakes.push({ x: Math.random() * 760 - 20, y: Math.random() * 1700, v: 30 + Math.random() * 50, s: 3 + Math.random() * 6, p: Math.random() * 6, gold: i % 3 === 0 });
    this.fest = festInfo();
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); this.ids = L.g.map(function (v, j) { return v && v !== '#' ? j + 1 : 0; }); this.nextId = L.g.length + 1;
    this.hist = []; this.undoFree = 3; this.hintFree = 3; this.hint = null; this.revived = false; this.ending = false; this.busy = 0; this.clock = 0; this.q = [];
    this.sel = -1; this.drag = null; this.combo = 0; this.onPath = 0; this.flyers = [];
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 1 : 0);
    this.filled = L.p.split('').map(function (c, i) { return L.ti.indexOf(i) < 0; }); this.fillA = this.filled.map(function (f) { return f ? 1 : 0; });
    this.tip = null;
    if (this.level_ <= 3 && !PF.store.get('tut' + this.level_, 0)) this.tip = 'tut' + this.level_;
    else if (L.g.indexOf('#') >= 0 && !PF.store.get('seen_weight', 0)) this.tip = 'weight';
    else if ((L.m || []).length && !PF.store.get('seen_mid', 0)) this.tip = 'mid';
    this.fest = festInfo(); this.layout(); this.resetVis(); this.pop = 0; tween(this, { pop: 1 }, 0.6, 'outBack', 0.05);
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 136;
    this.banY = this.hudY + 96; this.banH = 132; this.recY = this.banY + this.banH + 18;
    var top = this.recY + 70 + (this.tip ? 96 : 0), bot = this.toolY - 30, ah = bot - top;
    this.cs = Math.floor(Math.min(150, 640 / L.C, ah / L.R)); this.gw = this.cs * L.C; this.gh = this.cs * L.R;
    this.gx = W / 2 - this.gw / 2; this.gy = top + (ah - this.gh) / 2;
  },
  cellXY: function (j) { var L = this.L; return { x: this.gx + (j % L.C + 0.5) * this.cs, y: this.gy + (((j / L.C) | 0) + 0.5) * this.cs }; },
  resetVis: function () { var self = this; this.vis = {}; this.S.g.forEach(function (v, j) { var id = self.ids[j]; if (id) { var p = self.cellXY(j); self.vis[id] = { x: p.x, y: p.y, sc: 1, a: 1, rot: 0 }; } }); },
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
  /* ---------- 输入：按住格子拖动整行/整列；不拖动＝点选看能和谁拼 ---------- */
  hitCell: function (p) { var L = this.L, c = Math.floor((p.x - this.gx) / this.cs), r = Math.floor((p.y - this.gy) / this.cs); if (c < 0 || r < 0 || c >= L.C || r >= L.R) return -1; return r * L.C + c; },
  touchStart: function (p) {
    if (E.scene !== 'play' || this.ending || this.clock < this.busy) return; var j = this.hitCell(p); if (j < 0) { this.sel = -1; return; }
    this.drag = { j: j, x: p.x, y: p.y, axis: null, n: 0 };
  },
  touchMove: function (p, down) {
    var d = this.drag; if (!d || !down) return; var dx = p.x - d.x, dy = p.y - d.y, L = this.L;
    if (!d.axis) { if (Math.abs(dx) < 14 && Math.abs(dy) < 14) return; d.axis = Math.abs(dx) >= Math.abs(dy) ? 'r' : 'c'; d.i = d.axis === 'r' ? (d.j / L.C) | 0 : d.j % L.C;
      if (this.S.g[d.j] === '#') { toast('镇纸压着的格子不会动'); this.drag = null; return; }
      if (Logic.line(L, d.axis, d.i).length < 2) { this.drag = null; return; } this.sel = -1; this.hint = null; }
    var n = Math.round((d.axis === 'r' ? dx : dy) / this.cs); if (n !== d.n) { d.n = n; this.preview(); sfx('tap', 0.35); }
    d.off = (d.axis === 'r' ? dx : dy) - n * this.cs;
  },
  touchEnd: function (p) {
    var d = this.drag; this.drag = null; if (!d) return;
    if (!d.axis) { this.tapCell(d.j); return; }
    var L = this.L, m = Logic.line(L, d.axis, d.i).length, sh = ((d.n % m) + m) % m;
    if (!sh) { this.preview(true); return; }
    this.act({ k: d.axis, i: d.i, d: sh }, true);
  },
  /* 拖动中预览：内容按当前格数循环，字块补间到新位置；跨边绕回的字块缩放弹出 */
  preview: function (cancel) {
    var d = this.drag, L = this.L, self = this, ids = this.ids.slice();
    if (d && !cancel) { var m = Logic.line(L, d.axis, d.i).length; Logic.shiftArr(L, ids, { k: d.axis, i: d.i, d: d.n }); }
    this.placeVis(ids, d && !cancel ? d : null);
  },
  placeVis: function (ids, d) {
    var self = this;
    ids.forEach(function (id, j) { if (!id || !self.vis[id]) return; var v = self.vis[id], p = self.cellXY(j); if (Math.abs(v.x - p.x) > self.cs * 1.6 || Math.abs(v.y - p.y) > self.cs * 1.6) { v.x = p.x; v.y = p.y; v.sc = 0.55; tween(v, { sc: 1 }, 0.22, 'outBack'); } else tween(v, { x: p.x, y: p.y }, 0.12, 'outCubic'); });
  },
  tapCell: function (j) {
    var S = this.S, x = S.g[j];
    if (!x) { this.sel = -1; return; } if (x === '#') { toast('镇纸：推移时这格不动，别的字块会跳过它'); sfx('bump', 0.4); return; }
    if (this.sel === j) { this.sel = -1; return; } this.sel = j; sfx('tap', 0.6);
    var ps = Logic.partners(this.L, S, j); var v = this.vis[this.ids[j]]; if (v) { v.rot = 0.18; tween(v, { rot: 0 }, 0.5, 'outElastic'); }
    if (!ps.length) toast('「' + x + '」这局用不上，可以挪开腾地方');
  },
  act: function (mv, fromDrag) {
    var self = this, L = this.L, S = this.S; if (this.ending || this.left() <= 0) return false;
    var before = { S: Logic.clone(S), ids: this.ids.slice(), filled: this.filled.slice(), onPath: this.onPath };
    var ev = {}; Logic.apply(L, S, mv, ev); Logic.shiftArr(L, this.ids, mv);
    this.onPath = this.onPath >= 0 && L.sol[this.onPath] === Logic.enc(mv) ? this.onPath + 1 : -1;
    this.hist.push(before); this.hint = null; this.sel = -1;
    if (this.tip && this.tip.indexOf('tut') === 0) PF.store.set(this.tip, 1);
    if (this.tip && this.tip.indexOf('tut') !== 0) PF.store.set('seen_' + this.tip, 1);
    this.placeVis(this.ids, null); sfx('slide', 0.6);
    var fus = ev.fus || [];
    /* 立即更新 id 表；动画期间被合成的字块保留旧字 */
    fus.forEach(function (e) {
      e.ia = self.ids[e.a]; e.ib = self.ids[e.b]; var va = self.vis[e.ia], vb = self.vis[e.ib];
      if (va) va.txt = e.pa; if (vb) vb.txt = e.pb; self.ids[e.b] = 0;
      if (e.kind === 'm') { if (va) va.pend = e.pa; } else self.ids[e.a] = 0;
    });
    this.busy = this.clock + (fus.length ? 0.55 : 0.18);
    fus.forEach(function (e, n) { self.sched(0.16 + n * 0.32, function () { self.showFuse(e); }); });
    this.sched(0.2 + fus.length * 0.32 + (fus.length ? 0.5 : 0), function () { self.checkEnd(); });
    return true;
  },
  showFuse: function (e) {
    var self = this, ia = e.ia, ib = e.ib, pa = this.cellXY(e.a), pb = this.cellXY(e.b), mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
    var va = this.vis[ia], vb = this.vis[ib];
    sfx(e.kind === 'm' ? 'merge' : 'ink', 0.8); buzz();
    if (va) tween(va, { x: mx, y: my, sc: 0.8 }, 0.16, 'inQuad'); if (vb) tween(vb, { x: mx, y: my, sc: 0.8, a: 0 }, 0.16, 'inQuad');
    this.sched(0.17, function () {
      burst(mx, my, 22, ['#1d1410', '#3a2a24', GOLD, '#fff'], 300, 7, 120, false); ring(mx, my, 20, self.cs * 0.9, GOLD, 0.45, 8); shake(4);
      if (vb) delete self.vis[ib];
      if (e.kind === 'm') { // 中间字留在棋盘上（左/上格），金边纸
        if (va) { va.pend = null; va.x = pa.x; va.y = pa.y; va.sc = 1.35; va.a = 1; tween(va, { sc: 1 }, 0.4, 'outBack'); }
        floatText(clamp(pa.x, 200, W - 200), pa.y - self.cs * 0.5, '拼出「' + e.ch + '」还能接着用', GOLD, 26, 1.2);
      } else {
        if (va) delete self.vis[ia];
        var slot = self.slotFor(e.ch); var sp = self.slotXY(slot); self.filled[slot] = true;
        var f = { ch: e.ch, x: mx, y: my, x0: mx, y0: my, x1: sp.x, y1: sp.y, k: 0, slot: slot, w: sp.w }; self.flyers.push(f);
        tween(f, { k: 1 }, 0.55, 'inOutSine', 0, function () { self.flyers.splice(self.flyers.indexOf(f), 1); self.fillA[slot] = 0.01; tween(self.fillA, (function () { var o = {}; o[slot] = 1; return o; })(), 0.35, 'outBack'); burst(sp.x, sp.y, 18, [GOLD, '#fff', '#ff8aa0'], 260, 6, 60, true); sfx('stamp', 0.7); });
        E.score += 100;
      }
    });
  },
  slotFor: function (ch) { var L = this.L; for (var i = 0; i < L.p.length; i++) if (L.p[i] === ch && !this.filled[i]) return i; return L.ti[0]; },
  slotXY: function (i) { var n = this.L.p.length, bw = Math.min(88, 600 / n), x0 = W / 2 - bw * n / 2; return { x: x0 + bw * (i + 0.5), y: this.banY + this.banH / 2 + 6, w: bw }; },
  checkEnd: function () {
    if (this.ending) return; var self = this, S = this.S;
    if (Logic.done(S)) { this.ending = true; this.winSeq(); return; }
    if (this.left() <= 0) { this.ending = true; sfx('over', 0.6); shake(10); buzz(); this.sched(0.9, function () { self.fail(); }); return; }
    if (this.left() === 2) { sfx('warn', 0.5); toast('只剩 2 步了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    var stars = S.moves <= L.par ? 3 : S.moves <= L.par + 2 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.moves) * 30 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    this.feast = { k: 0 }; tween(this.feast, { k: 1 }, 0.7, 'outBack', 0.3);
    this.sched(0.45, function () { sfx('fanfare', 0.8); var y = self.banY + self.banH / 2; for (var i = 0; i < 5; i++) burst(W / 2 + (i - 2) * 120, y, 16, [GOLD, '#ff5a7a', '#fff'], 380, 7, 200, true); flash(0.35); });
    var wish = this.fest.phase !== 'year' ? this.fest.show + '年大吉' : '红红火火'; var last = this.level_ >= LV.length;
    this.sched(2.0, function () { levelWin({ title: '春联写好啦', stars: stars, lines: ['「' + L.p + '」 · ' + wish, '用了 ' + S.moves + ' 步（参考 ' + L.par + ' 步）'], next: !last, nextLabel: '下一副', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); });
  },
  fail: function () { var got = this.L.t.length - this.S.rem.length; E.score = 10 * this.level_ + got * 20; gameOver({ title: '步数用完了', scoreLabel: '本关得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) }); },
  overExtra: function (x, y) { T('已写好 ' + (this.L.t.length - this.S.rem.length) + ' / ' + this.L.t.length + ' 个字 · 参考 ' + this.L.par + ' 步', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () { this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0; floatText(W / 2, this.gy + this.gh / 2, '多给 3 步！', GOLD, 44); sfx('stamp', 0.5); },
  undo: function () {
    if (this.ending || this.clock < this.busy) return; if (!this.hist.length) { toast('已经是开局了'); return; }
    var self = this;
    var go_ = function () { var h = self.hist.pop(); self.S = h.S; self.ids = h.ids; self.filled = h.filled; self.onPath = h.onPath; self.fillA = self.filled.map(function (f) { return f ? 1 : 0; }); self.hint = null; self.sel = -1; self.flyers = []; self.resetVis(); sfx('slide', 0.4); };
    if (this.undoFree > 0) { this.undoFree--; go_(); this.refreshBtns(); }
    else PF.ads.rewarded(function (ok) { if (ok) { self.undoFree += 3; self.refreshBtns(); go_(); } else toast('完整看完视频才能获得退一步'); });
  },
  nextBest: function () {
    var L = this.L, S = this.S;
    if (this.onPath >= 0 && this.onPath < L.sol.length) return Logic.dec(L.sol[this.onPath]);
    var r = Logic.solve(L, S, Math.min(3, this.left()), 120000); if (r.ok && r.path.length) return Logic.dec(r.path[0]);
    return null;
  },
  useHint: function () {
    if (this.ending || this.clock < this.busy) return; var self = this;
    var give = function () { var a = self.nextBest(); if (!a) { toast('这条路走不通了，退一步试试'); return false; } self.hint = a; sfx('tap', 0.5); return true; };
    if (this.hintFree > 0) { if (give()) { this.hintFree--; this.refreshBtns(); } }
    else PF.ads.rewarded(function (ok) { if (ok) { self.hintFree += 3; self.refreshBtns(); give(); } else toast('完整看完视频才能获得提示'); });
  },
  sidebarReward: function () { toast('今天每关多 1 步'); },
  update: function (dt) {
    this.clock += dt; for (var i = this.q.length - 1; i >= 0; i--) if (this.q[i].at <= this.clock) { var f = this.q[i].fn; this.q.splice(i, 1); f(); }
    this.updAmb(dt);
  },
  updAmb: function (dt) { var fl = this.flakes || []; for (var i = 0; i < fl.length; i++) { var f = fl[i]; f.y += f.v * dt; f.p += dt; if (f.y > H + 20) { f.y = -20; f.x = Math.random() * 760 - 20; } } },
  idle: function (dt) { this.updAmb(dt); },
  drawFlakes: function (a) { var fl = this.flakes || []; for (var i = 0; i < fl.length; i++) { var f = fl[i]; ctx.globalAlpha = a; ctx.fillStyle = f.gold ? GOLD : '#e0fbfc'; ctx.beginPath(); ctx.arc(f.x + Math.sin(f.p) * 12, f.y, f.s * (f.gold ? 0.7 : 1), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
  titleDecor: function (t) {
    this.drawFlakes(0.8); var f = this.fest || festInfo(), y = Math.max(SAFE_TOP + 420, H * 0.42);
    ctx.font = 'bold 28px ' + FONT; var w = ctx.measureText(f.text).width + 60; ctx.fillStyle = 'rgba(163,18,58,0.9)'; rrect(W / 2 - w / 2, y, w, 54, 27); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    T(f.text, W / 2, y + 28, 28, '#fff3c4', 'center', false);
  },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再写 · 第 ' + this.lvl + ' 副' : '开写 · 第 ' + this.lvl + ' 副'; },
  bestText: function () { var n = 0, s = 0; for (var k in this.stars) { n++; s += this.stars[k]; } return n ? '已写好 ' + n + ' 副春联 · 共 ' + s + ' 颗星' : ''; },
  /* ---------- 选关（图鉴入口） ---------- */
  codexLabel: '选关',
  codexCells: function () { var out = [], n = LV.length, cw = 122, gx = 12, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(130, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    this.drawFlakes(0.6); T('选一副春联', W / 2, SAFE_TOP + 60, 44, '#fff', 'center', INK); T('拼出横批里缺的字就算写好', W / 2, SAFE_TOP + 112, 24, GOLD, 'center', false);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = clamp(k * 1.3 - i * 0.012, 0, 1);
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? '#c8243f' : 'rgba(255,248,230,0.95)') : 'rgba(10,30,20,0.72)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? INK : 'rgba(255,255,255,0.3)'; ctx.stroke();
      if (open) { var L = LV[i], cur = lv === this.lvl; glyph(L.p[L.ti[0]], 0, -c.h * 0.12, c.h * 0.42, cur ? GOLD : RED);
        T('' + lv, -c.w / 2 + 20, -c.h / 2 + 20, 22, '#fff', 'center', INK);
        T(L.p.length > 5 ? L.p.slice(0, 5) : L.p, 0, c.h * 0.2, 18, cur ? '#fff' : INK, 'center', false);
        for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ffc531' : (cur ? 'rgba(255,255,255,0.35)' : 'rgba(29,20,16,0.22)'); starPath((j - 1) * 24, c.h / 2 - 14, 10, -Math.PI / 2); ctx.fill(); } }
      else drawLock(0, 4, 24);
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先写好前面的春联'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, self = this, i;
    drawCover(IMG.bg_game); this.drawFlakes(0.35);
    T('第 ' + this.level_ + ' 副 · ' + (L.ti.length > 1 ? '拼 ' + L.ti.length + ' 个字' : '拼 1 个字'), W / 2, this.hudY + 42, 36, '#fff', 'center', INK);
    this.drawBanner(t); this.drawRecipes(t);
    if (this.tip) this.drawTip();
    /* 毛毡格 */
    var k = clamp(this.pop, 0, 1.2), gx = this.gx, gy = this.gy, cs = this.cs;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(gx - 18, gy - 12, this.gw + 36, this.gh + 36, 28); ctx.fill();
    var fg = ctx.createLinearGradient(0, gy, 0, gy + this.gh); fg.addColorStop(0, '#24573f'); fg.addColorStop(1, '#173b2b'); ctx.fillStyle = fg; rrect(gx - 16, gy - 16, this.gw + 32, this.gh + 32, 26); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = 'rgba(255,224,138,0.35)'; ctx.lineWidth = 2; rrect(gx - 8, gy - 8, this.gw + 16, this.gh + 16, 20); ctx.stroke();
    for (i = 0; i < L.R * L.C; i++) { var p = this.cellXY(i); ctx.fillStyle = 'rgba(0,0,0,0.16)'; rrect(p.x - cs * 0.44, p.y - cs * 0.44, cs * 0.88, cs * 0.88, cs * 0.12); ctx.fill(); }
    /* 拖动中的行/列高亮 + 提示箭头 */
    var d = this.drag; if (d && d.axis) { ctx.fillStyle = 'rgba(255,224,138,0.16)'; if (d.axis === 'r') rrect(gx - 10, gy + d.i * cs + 4, this.gw + 20, cs - 8, 18); else rrect(gx + d.i * cs + 4, gy - 10, cs - 8, this.gh + 20, 18); ctx.fill(); }
    if (this.hint) this.drawHint(t);
    /* 镇纸 */
    for (i = 0; i < L.R * L.C; i++) if (L.g[i] === '#') { var q = this.cellXY(i); drawWeight(q.x, q.y, cs * 0.86); }
    /* 字块 */
    var parts = this.sel >= 0 ? Logic.partners(L, S, this.sel) : [];
    for (i = 0; i < S.g.length; i++) {
      var id = this.ids[i]; if (!id || !this.vis[id]) continue; var v = this.vis[id], txt = S.g[i]; if (!txt || txt === '#') continue;
      var glow = null; if (i === this.sel) glow = GOLD; else if (this.sel >= 0 && parts.some(function (pp) { return pp.other === txt; })) glow = '#b98bff';
      if (v.pend) txt = v.pend; var bob = i === this.sel ? Math.sin(t * 6) * 3 : 0, isMid = !v.pend && (L.m || []).indexOf(txt) >= 0;
      drawPaper(v.x, v.y + bob, cs * 0.86, id, txt, { sc: v.sc * (0.9 + 0.1 * k), rot: v.rot, a: v.a, glow: glow, mid: isMid });
    }
    /* 被合成掉、还在动画里的字块 */
    for (var key in this.vis) { var vv = this.vis[key]; if (this.ids.indexOf(+key) < 0 && vv.a > 0.02) drawPaper(vv.x, vv.y, cs * 0.86, +key, vv.txt || '', { sc: vv.sc, a: vv.a }); }
    ctx.restore();
    if (this.sel >= 0) this.drawSelInfo(parts);
    /* 飞向横批的字 */
    for (i = 0; i < this.flyers.length; i++) { var f = this.flyers[i], e2 = f.k, x = lerp(f.x0, f.x1, e2), y = lerp(f.y0, f.y1, e2) - Math.sin(e2 * Math.PI) * 160, s = lerp(cs * 0.9, f.w || 70, e2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(e2 * Math.PI) * 0.5); ctx.shadowColor = 'rgba(255,224,138,0.9)'; ctx.shadowBlur = 24; glyph(f.ch, 0, 0, s * 0.8, INK); ctx.restore(); ctx.shadowBlur = 0; }
    /* 底部工具 */
    var bs = [this.bUndo, this.bHint, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 16, 22, '#fff', 'center', INK);
  },
  drawBanner: function (t) {
    var L = this.L, n = L.p.length, sp0 = this.slotXY(0), bw = sp0.w, x0 = W / 2 - bw * n / 2 - 30, y = this.banY, h = this.banH, wbn = bw * n + 60, fe = this.feast ? this.feast.k : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(x0 + 6, y + 10, wbn, h, 14); ctx.fill();
    var g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c8243f'); g.addColorStop(1, '#8e0c2c'); ctx.fillStyle = g; rrect(x0, y, wbn, h, 14); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rrect(x0 + 10, y + 10, wbn - 20, h - 20, 8); ctx.stroke();
    /* 两端挂绳流苏 */
    for (var e = -1; e <= 1; e += 2) { var tx = e < 0 ? x0 + 4 : x0 + wbn - 4; ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, y + h * 0.5); ctx.lineTo(tx + e * 14, y + h * 0.5 + 30 + Math.sin(t * 2 + e) * 4); ctx.stroke(); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(tx + e * 14, y + h * 0.5 + 36 + Math.sin(t * 2 + e) * 4, 7, 0, 7); ctx.fill(); }
    var lw = this.left(), warn = lw <= 2 && !this.ending;
    for (var i = 0; i < n; i++) {
      var p = this.slotXY(i), ch = L.p[i], isT = L.ti.indexOf(i) >= 0, a = this.fillA[i];
      if (isT && !this.filled[i]) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,224,138,0.75)'; ctx.lineWidth = 2.5; rrect(p.x - bw * 0.42, p.y - bw * 0.46, bw * 0.84, bw * 0.92, 8); ctx.stroke(); ctx.setLineDash([]);
        ctx.save(); ctx.globalAlpha = 0.28 + Math.sin(t * 3 + i) * 0.06; glyph(ch, p.x, p.y, bw * 0.7, '#ffd0d8', '400'); ctx.restore(); }
      else { var s = isT ? a : 1; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s * (1 + fe * 0.08 * Math.sin(t * 5 + i)), s * (1 + fe * 0.08 * Math.sin(t * 5 + i))); if (isT) { ctx.shadowColor = 'rgba(255,224,138,0.8)'; ctx.shadowBlur = 16; } glyph(ch, 0, 0, bw * 0.72, isT ? INK : '#1d1410'); ctx.restore(); ctx.shadowBlur = 0;
        if (isT) { ctx.save(); ctx.globalAlpha = 0.9 * a; ctx.fillStyle = GOLD; for (var q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(p.x - bw * 0.3 + q * bw * 0.3, p.y + bw * 0.44, 2.5, 0, 7); ctx.fill(); } ctx.restore(); } }
    }
    /* 步数 */
    var y2 = y + h + 4; ctx.font = 'bold 26px ' + FONT;
  },
  drawRecipes: function (t) {
    var L = this.L, S = this.S, y = this.recY, lw = this.left(), warn = lw <= 2 && !this.ending;
    ctx.fillStyle = warn ? 'rgba(200,30,50,0.94)' : 'rgba(16,40,30,0.88)'; rrect(36, y, 250, 58, 29); ctx.fill(); ctx.strokeStyle = warn ? GOLD : 'rgba(255,224,138,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    T('剩 ' + Math.max(0, lw) + ' 步', 120, y + 30, 28, '#fff3dc', 'center', false); ctx.fillStyle = '#ffc531'; starPath(208, y + 29, 13, -Math.PI / 2); ctx.fill(); T(L.par + '步', 248, y + 30, 22, GOLD, 'center', false);
    /* 配方：还缺的字 = 部件（左右/上下小图） */
    var need = S.mid.concat(S.rem), x = 300, uniq = []; need.forEach(function (c) { if (uniq.indexOf(c) < 0) uniq.push(c); });
    var maxN = Math.min(uniq.length, 4), cw = maxN ? Math.min(100, (W - 30 - x) / maxN) : 0;
    for (var i = 0; i < maxN; i++) {
      var ch = uniq[i], d = DICT[ch], cx = x + cw * (i + 0.5), isM = S.mid.indexOf(ch) >= 0;
      ctx.fillStyle = isM ? 'rgba(255,224,138,0.95)' : 'rgba(255,248,230,0.95)'; rrect(cx - cw / 2 + 3, y, cw - 6, 58, 14); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      if (d[2] === 'h') { glyph(d[0], cx - cw * 0.3, y + 29, 22, RED); glyph(d[1], cx - cw * 0.08, y + 29, 22, RED); } else { glyph(d[0], cx - cw * 0.19, y + 17, 18, RED); glyph(d[1], cx - cw * 0.19, y + 41, 18, RED); }
      T('→', cx + cw * 0.08, y + 29, 18, INK, 'center', false); glyph(ch, cx + cw * 0.3, y + 29, 28, INK);
    }
  },
  drawTip: function () {
    var a = { tut1: ['按住一行左右拖，整行会循环推移', '让「女」在左、「子」在右挨着，就拼成「好」'], tut2: ['也可以按住一列上下拖', '每拖一次算 1 步，步数用完前拼齐横批'],
      tut3: ['上下结构的字要竖着挨：「士」在上、「口」在下', '点一下字块，会亮出它能和谁拼'], weight: ['紫色的是镇纸，那一格不会动', '推移时其它字块会跳过镇纸'], mid: ['金边字块是拼出来的"中间字"', '它会留在棋盘上，还能接着当部件拼字'] }[this.tip];
    if (!a) return; var y = this.recY + 70 + 86; ctx.fillStyle = 'rgba(16,40,30,0.93)'; rrect(36, y - 80, W - 72, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,224,138,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    T(a[0], W / 2, y - 57, 23, '#fff', 'center', false); T(a[1], W / 2, y - 25, 23, GOLD, 'center', false);
  },
  drawSelInfo: function (ps) {
    var S = this.S, x = S.g[this.sel]; if (!x) return; var s = ps.length ? ps.slice(0, 2).map(function (p) { return p.role === '左' || p.role === '上' ? x + (p.dir === 'h' ? ' 在左 + ' : ' 在上 + ') + p.other + ' → ' + p.ch : p.other + (p.dir === 'h' ? ' 在左 + ' : ' 在上 + ') + x + ' → ' + p.ch; }).join('   ') : '「' + x + '」这局用不上';
    var y = this.gy + this.gh + 24; ctx.font = 'bold 24px ' + FONT; var w = Math.min(W - 40, ctx.measureText(s).width + 50); ctx.fillStyle = 'rgba(29,20,16,0.88)'; rrect(W / 2 - w / 2, y, w, 44, 22); ctx.fill(); T(s, W / 2, y + 23, 24, GOLD, 'center', false);
  },
  drawHint: function (t) {
    var a = this.hint, L = this.L, cs = this.cs, ph = (t * 1.2) % 1, cells = Logic.line(L, a.k, a.i), m = cells.length, dd = a.d <= m / 2 ? a.d : a.d - m;
    var p0 = this.cellXY(cells[0]), p1 = this.cellXY(cells[m - 1]);
    ctx.fillStyle = 'rgba(131,56,236,0.22)'; if (a.k === 'r') rrect(this.gx - 10, p0.y - cs / 2 + 4, this.gw + 20, cs - 8, 18); else rrect(p0.x - cs / 2 + 4, this.gy - 10, cs - 8, this.gh + 20, 18); ctx.fill();
    ctx.strokeStyle = '#b98bff'; ctx.lineWidth = 4; ctx.stroke();
    var dir = dd > 0 ? 1 : -1, cx = (p0.x + p1.x) / 2, cy = (p0.y + p1.y) / 2, off = (ph - 0.5) * cs * 1.2 * dir;
    ctx.save(); ctx.translate(a.k === 'r' ? cx + off : cx, a.k === 'r' ? cy : cy + off); if (a.k === 'c') ctx.rotate(Math.PI / 2); if (dir < 0) ctx.scale(-1, 1);
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff'; ctx.strokeStyle = JADE; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, -14); ctx.lineTo(10, -14); ctx.lineTo(10, -30); ctx.lineTo(44, 0); ctx.lineTo(10, 30); ctx.lineTo(10, 14); ctx.lineTo(-40, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
    T((a.k === 'r' ? (dd > 0 ? '向右推 ' : '向左推 ') : (dd > 0 ? '向下推 ' : '向上推 ')) + Math.abs(dd) + ' 格', W / 2, this.gy - 34, 24, '#e6d4ff', 'center', INK);
  },
  info: function () { if (!this.S) return null; var S = this.S, L = this.L; return { level: this.level_, targets: L.t.length, got: L.t.length - S.rem.length, moves: S.moves, budget: this.budget, par: L.par, left: this.left(), ended: this.ending, sel: this.sel, busy: this.clock < this.busy, mid: S.mid.length, onPath: this.onPath }; },
  /* 测试机器人：返回一次拖动（整行/整列） */
  dragFor: function (mv) {
    var L = this.L, cells = Logic.line(L, mv.k, mv.i), m = cells.length, dd = mv.d <= m / 2 ? mv.d : mv.d - m, p = this.cellXY(cells[0]), cs = this.cs;
    // 起点选一个非镇纸格；终点按格数平移（镇纸行里实际格距按可动格数算，拖动距离＝dd 个格宽）
    var x0 = p.x, y0 = p.y; return { a: 'drag', pts: mv.k === 'r' ? [[x0, y0], [x0 + dd * cs * 0.5, y0], [x0 + dd * cs, y0]] : [[x0, y0], [x0, y0 + dd * cs * 0.5], [x0, y0 + dd * cs]] };
  },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.clock < this.busy || this.left() <= 0) return null; var L = this.L, S = this.S;
    if (mode === 'bad') { // 只挑不会拼出字的推法，直到步数用完
      var ms = Logic.moves(L), pick = null;
      for (var q = 0; q < ms.length; q++) { var mv = ms[(q + S.moves * 7) % ms.length], T2 = Logic.clone(S); if (!Logic.apply(L, T2, mv)) { pick = mv; break; } }
      return this.dragFor(pick || ms[0]);
    }
    var a = this.nextBest(); return a ? this.dragFor(a) : null;
  },
  /* 验证器：每关标准解按步数通关；开局没有现成可合成的对子；参考步数≤4 的关用 BFS 证明不存在更短解；字典部件齐全；生肖按日期计算 */
  verify: function () {
    var tot = LV.length, win = 0, noPre = 0, optOK = 0, optChecked = 0, pars = [], usesMid = 0, usesW = 0, dictOK = true;
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L), T0 = Logic.clone(S);
      if (Logic.fuse(L, T0) === 0) noPre++;
      for (var k = 0; k < L.sol.length; k++) Logic.apply(L, S, Logic.dec(L.sol[k]));
      if (Logic.done(S) && S.moves === L.par && L.par <= L.budget) win++;
      if (L.par <= 4) { optChecked++; var r = Logic.solve(L, Logic.fresh(L), L.par - 1, 400000); if (!r.ok && r.full) optOK++; }
      pars.push(L.par); if ((L.m || []).length) usesMid++; if (L.g.indexOf('#') >= 0) usesW++;
      L.t.concat(L.m || []).forEach(function (c) { if (!DICT[c]) dictOK = false; });
      L.ti.forEach(function (j, n) { if (L.p[j] !== L.t[n]) dictOK = false; });
    }
    var f1 = festInfo(new Date(2026, 11, 15)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 52 && f2.phase === 'eve' && f2.show === '羊' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: win === tot && noPre === tot && optOK === optChecked && dictOK && festOk && usesMid >= 3 && usesW >= 5, levels: tot, canonical_win: win, no_prefuse: noPre, opt_checked: optChecked, opt_proven: optOK, par_by_level: pars, mid_levels: usesMid, weight_levels: usesW, dictOK: dictOK, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], festOk: festOk };
  }
};

boot();
