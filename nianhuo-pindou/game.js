/* 年货拼豆铺 V1.0 - web */
var GAME_CFG = {"slug": "nianhuo-pindou", "title": "年货拼豆铺", "ruanzhu_name": "年货拼豆铺游戏软件", "short_name": "年货拼豆铺", "version": "1.0", "versionCode": 1, "package": "com.nianhuo.pindou.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "nianhuo-pindou", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "bump", "click", "free", "glue", "go", "iron", "lock", "over", "roll", "tap", "warn", "win"], "about": "年前的拼豆小铺，桌上摆着一块块拼豆板。往任意方向划一下，板上所有还没定型的豆子会一起滚到底，撞到板边、定位钉或别的豆子才停下；豆子停在图纸上同色的格子里，就会被熨烫定型，变成新的挡板。想清楚先定哪一颗，在限定步数里拼完图纸，熨斗一烫，就做成一件年货挂件。", "ads": {}, "intro16": "一划满盘滚，落位就熨定", "intro60": "往任意方向划，所有拼豆一起滚到底；停在同色图纸格上就熨烫定型、变成挡板。限步拼完图纸，做成年货挂件。共 30 关。", "genre": "休闲益智", "theme": {"ink": "#4a2f27", "panel": ["#fffaf2", "#f2e8f7"], "splash": ["#3a6ea5", "#1d3459"], "shade": "28,22,48", "accent": "#ffc531", "accent2": "#ff7f50", "text": "#4a2f27", "textSub": "#8a6a7e", "textStrong": "#d0532a", "titleTint": "rgba(28,22,48,0.0)", "chip": "rgba(74,47,39,0.85)", "glow": "rgba(255,127,80,0.65)", "toast": "rgba(74,47,39,0.94)", "clear": "#1d3459", "codexTint": "rgba(28,22,48,0.45)", "footer": "28,22,48", "overTitle": ["#ffb39c", "#e0553a"], "winTitle": ["#d8f5b0", "#7cc24a"], "splashTitle": "#ffc531", "btn": {"orange": ["#ffc2a8", "#ff7f50", "#b8482a"], "blue": ["#a9c6ec", "#3a6ea5", "#22436e"], "green": ["#d8f5b0", "#7cc24a", "#467a22"], "pink": ["#ffd0e4", "#ff7fb6", "#b84a7e"], "purple": ["#e6d6f2", "#a585c8", "#6b4a8e"], "white": ["#ffffff", "#f6eefa", "#b9a6c8"]}}, "ageText": "本游戏适合8岁以上用户。游戏为年货拼豆手作题材的卡通休闲益智玩法：划动拼豆板让豆子滚动、按图纸拼出挂件，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月13日", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 年货拼豆铺：整盘倾斜滚豆 · 落位熨烫定型 ===== */
/*LOGIC_BEGIN*/
/* 规则：拼豆板上散落着彩色拼豆。往一个方向划一下 → 板上所有没定型的豆子一起滚到底（撞到板边、固定钉、别的豆才停；滚进粘豆垫立刻停下）。
   豆子停在图纸上同色的格子里 → 立刻熨烫定型，变成挡板。全部豆子定型 → 挂件完成。步数用完还没拼完 → 失败。 */
function RNG(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
var DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }, DIRK = ['L', 'R', 'U', 'D'];
var Logic = {
  /* D: {c,r,m:地形串('.'空 '#'钉 '~'粘垫), p:图纸串('.'或颜色字母), b:[[格,颜色字母],...], o:最少步, k:步数上限, s:标准解, name} */
  build: function (D) {
    var L = { c: D.c, r: D.r, n: D.b.length, m: D.m, pat: D.p, opt: D.o, budget: D.k, sol: D.s || '', name: D.name || '', p0: [], col: [] };
    for (var i = 0; i < D.b.length; i++) { L.p0.push(D.b[i][0]); L.col.push(D.b[i][1]); }
    L.need = 0; for (i = 0; i < D.p.length; i++) if (D.p[i] !== '.') L.need++;
    return L;
  },
  fresh: function (L) { var S = { p: L.p0.slice(), lk: L.p0.map(function () { return 0; }), moves: 0, hist: '' }; Logic.lockAll(L, S, null); return S; },
  clone: function (S) { return { p: S.p.slice(), lk: S.lk.slice(), moves: S.moves, hist: S.hist }; },
  lockAll: function (L, S, ev) { var n = 0; for (var i = 0; i < L.n; i++) if (!S.lk[i] && L.pat[S.p[i]] === L.col[i]) { S.lk[i] = 1; n++; if (ev) ev.push({ k: 'lock', bead: i, cell: S.p[i] }); } return n; },
  /* 往 d 方向划一下；返回是否有豆子动了。ev 记录每颗豆子的起点/终点 */
  move: function (L, S, d, ev) {
    var dx = DIRS[d][0], dy = DIRS[d][1], c = L.c, r = L.r, occ = {}, ord = [], i;
    for (i = 0; i < L.n; i++) { if (S.lk[i]) occ[S.p[i]] = 1; else ord.push(i); }
    ord.sort(function (a, b) { var ax = S.p[a] % c, ay = (S.p[a] / c) | 0, bx = S.p[b] % c, by = (S.p[b] / c) | 0; return dx ? (bx - ax) * dx : (by - ay) * dy; });
    var moved = false, mv = [];
    for (var k = 0; k < ord.length; k++) {
      var b = ord[k], x = S.p[b] % c, y = (S.p[b] / c) | 0, from = S.p[b], steps = 0, glue = false;
      while (true) {
        var nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= c || ny >= r) break;
        var ni = ny * c + nx; if (L.m[ni] === '#' || occ[ni]) break;
        x = nx; y = ny; steps++; if (L.m[ni] === '~') { glue = true; break; }
      }
      var to = y * c + x; occ[to] = 1; S.p[b] = to; if (steps) { moved = true; mv.push({ bead: b, from: from, to: to, steps: steps, glue: glue }); }
    }
    if (!moved) return false;
    if (ev) ev.push({ k: 'slide', d: d, list: mv });
    Logic.lockAll(L, S, ev); S.moves++; S.hist += d; return true;
  },
  done: function (L, S) { for (var i = 0; i < L.n; i++) if (!S.lk[i]) return false; return true; },
  left: function (L, S) { var n = 0; for (var i = 0; i < L.n; i++) if (!S.lk[i]) n++; return n; },
  status: function (L, S, budget) { if (Logic.done(L, S)) return 'win'; if (S.moves >= (budget || L.budget)) return 'out'; return 'play'; },
  key: function (L, S) { var a = []; for (var i = 0; i < L.n; i++) a.push(L.col[i] + S.p[i]); a.sort(); return a.join(','); },
  /* 广度优先求最短解（同色豆子可互换）；cap = 最多展开局面数 */
  solve: function (L, S0, cap) {
    cap = cap || 300000; var st = Logic.clone(S0); st.moves = 0; st.hist = '';
    if (Logic.done(L, st)) return { ok: true, path: '', nodes: 0 };
    var seen = new Set([Logic.key(L, st)]), q = [st], h = 0;
    while (h < q.length) {
      if (q.length > cap) return { ok: false, capped: true, nodes: q.length };
      var S = q[h++];
      for (var di = 0; di < 4; di++) {
        var T = Logic.clone(S); if (!Logic.move(L, T, DIRK[di])) continue;
        var key = Logic.key(L, T); if (seen.has(key)) continue; seen.add(key);
        if (Logic.done(L, T)) return { ok: true, path: T.hist, nodes: q.length };
        q.push(T);
      }
    }
    return { ok: false, nodes: q.length };
  }
};
/*LOGIC_END*/

var LEVELS = [{"c":4,"r":4,"m":"................","p":"....R...........","b":[[5,"R"]],"o":1,"k":4,"s":"L","name":"红豆"},{"c":4,"r":4,"m":"................","p":".............R.R","b":[[14,"R"],[5,"R"]],"o":2,"k":5,"s":"DR","name":"樱桃"},{"c":4,"r":4,"m":"................","p":"........G...O...","b":[[1,"G"],[14,"O"]],"o":2,"k":5,"s":"LD","name":"小橘"},{"c":5,"r":5,"m":".....................#...","p":".........R....R....R....K","b":[[24,"R"],[1,"R"],[13,"R"],[11,"K"]],"o":4,"k":6,"s":"RUDR","name":"糖葫芦"},{"c":5,"r":5,"m":"#.................#......","p":"....Y....R....R....Y.....","b":[[23,"Y"],[15,"R"],[12,"R"],[14,"Y"]],"o":5,"k":7,"s":"RDLUR","name":"小灯笼"},{"c":5,"r":5,"m":"........................#","p":".............R...RYR...R.","b":[[21,"R"],[7,"R"],[19,"Y"],[12,"R"],[20,"R"]],"o":5,"k":7,"s":"DLURD","name":"福斗方"},{"c":6,"r":6,"m":"..#.................#...........~...","p":"...................G....OOO....O....","b":[[16,"G"],[23,"O"],[27,"O"],[17,"O"],[3,"O"]],"o":5,"k":7,"s":"LDRLU","name":"橘子"},{"c":5,"r":5,"m":"...................#...#.","p":"..Y.Y..R.R..R.R..........","b":[[1,"Y"],[22,"Y"],[8,"R"],[3,"R"],[21,"R"],[16,"R"]],"o":5,"k":7,"s":"UDRUR","name":"鞭炮"},{"c":5,"r":5,"m":"............#...........~","p":"...P...PYP...P...........","b":[[5,"P"],[16,"P"],[21,"Y"],[8,"P"],[23,"P"]],"o":6,"k":8,"s":"RULURD","name":"梅花"},{"c":5,"r":5,"m":"......#~...#.............","p":".................W.W..BBB","b":[[13,"W"],[22,"W"],[12,"B"],[9,"B"],[0,"B"]],"o":6,"k":8,"s":"DURDLD","name":"汤圆"},{"c":5,"r":5,"m":".....~...........#.....#.","p":"..........R.R...R...R.R..","b":[[21,"R"],[0,"R"],[8,"R"],[18,"R"],[2,"R"]],"o":6,"k":8,"s":"LULDDR","name":"中国结"},{"c":6,"r":6,"m":".........#..........#...~......#....","p":"..........R.....RR.....R.....K......","b":[[29,"R"],[8,"R"],[11,"R"],[22,"R"],[34,"K"]],"o":6,"k":8,"s":"RLURDR","name":"冰糖葫芦"},{"c":6,"r":6,"m":"....~........#.....#.......~..#.....","p":"..................P.....KP.....KP...","b":[[29,"P"],[11,"K"],[31,"P"],[2,"K"],[5,"P"]],"o":7,"k":9,"s":"UDLLULD","name":"腊梅枝"},{"c":6,"r":6,"m":"...#..............~.##..............","p":".........................WW...WWWW..","b":[[29,"W"],[2,"W"],[28,"W"],[15,"W"],[4,"W"],[7,"W"]],"o":7,"k":9,"s":"ULDRDLD","name":"饺子"},{"c":6,"r":6,"m":"..~...............#........#....#..~","p":"..............G....RR....RR.........","b":[[10,"G"],[21,"R"],[30,"R"],[0,"R"],[5,"R"]],"o":8,"k":10,"s":"LDURDULD","name":"平安果"},{"c":6,"r":6,"m":"........#............~..~#..........","p":"...RYR...R.R...R.R..................","b":[[34,"R"],[0,"Y"],[18,"R"],[7,"R"],[16,"R"],[26,"R"],[30,"R"]],"o":8,"k":10,"s":"DRRRULRU","name":"春联"},{"c":6,"r":6,"m":".....#.#......................#....~","p":"................Y....RRR...RRR....Y.","b":[[9,"Y"],[1,"R"],[14,"R"],[26,"R"],[8,"R"],[13,"R"],[19,"R"],[22,"Y"]],"o":8,"k":10,"s":"DRDULDRD","name":"灯笼"},{"c":6,"r":6,"m":".....#......#...#..~................","p":"..................P.Y....V....Y.P...","b":[[25,"P"],[17,"Y"],[29,"V"],[4,"Y"],[0,"P"]],"o":9,"k":11,"s":"LDRULRDLD","name":"烟花"},{"c":6,"r":7,"m":".......~............#...#.........#..~....","p":"...................Y.Y...YYY....Y.........","b":[[14,"Y"],[36,"Y"],[41,"Y"],[22,"Y"],[38,"Y"],[9,"Y"]],"o":9,"k":11,"s":"LUDDRRDLU","name":"糖画"},{"c":6,"r":7,"m":"........#.....#..#...~..................~.","p":".RYYR..R..R...............................","b":[[23,"R"],[13,"Y"],[33,"Y"],[3,"R"],[12,"R"],[27,"R"]],"o":9,"k":11,"s":"DLRURDLUR","name":"花灯桥"},{"c":6,"r":6,"m":"#................~............#.....","p":".......Y....RPR....Y................","b":[[13,"Y"],[2,"R"],[12,"P"],[11,"R"],[25,"Y"]],"o":10,"k":12,"s":"LURDLUDRUL","name":"元宵灯"},{"c":6,"r":7,"m":"#...~#.........#.......#..~...............","p":"......................K....PWP....R.......","b":[[28,"K"],[19,"P"],[16,"W"],[25,"P"],[13,"R"]],"o":10,"k":12,"s":"DLURDRLDRU","name":"年画娃"},{"c":7,"r":7,"m":".#..........#......#....~.....#.....~............","p":"................................GG....OOO....OOO.","b":[[16,"G"],[42,"G"],[17,"O"],[5,"O"],[15,"O"],[21,"O"],[23,"O"],[9,"O"]],"o":10,"k":12,"s":"LDDURUDRDL","name":"大吉橘"},{"c":7,"r":7,"m":"........~.....~..#....................#...##.....","p":"..R.R.....R.R...R.R..............................","b":[[29,"R"],[3,"R"],[48,"R"],[7,"R"],[40,"R"],[11,"R"]],"o":11,"k":13,"s":"RRDLULURDRU","name":"爆竹串"},{"c":6,"r":7,"m":"..#.......~.......#.............#...~.....","p":"......................R....RYR...RYR....R.","b":[[30,"R"],[39,"R"],[27,"Y"],[7,"R"],[41,"R"],[40,"Y"],[19,"R"],[21,"R"]],"o":11,"k":13,"s":"DURDLRURDLU","name":"舞狮球"},{"c":7,"r":7,"m":"~.......#............#.#.....................~...","p":"..................RR....R..R...R..R....RR........","b":[[14,"R"],[28,"R"],[1,"R"],[29,"R"],[30,"R"],[12,"R"],[43,"R"],[47,"R"]],"o":11,"k":13,"s":"DLURDRULDRU","name":"窗花"},{"c":7,"r":7,"m":".#..~.....#...~....................#.#...........","p":"...........OO....OOOO....O.O.....................","b":[[39,"O"],[30,"O"],[13,"O"],[5,"O"],[6,"O"],[41,"O"],[8,"O"],[15,"O"]],"o":11,"k":13,"s":"RDLUDRDLDRU","name":"小金鱼"},{"c":7,"r":7,"m":".~....#.....#........#..~.................~.#....","p":"........OO.O...OOOO...OO.O.......................","b":[[35,"O"],[37,"O"],[28,"O"],[36,"O"],[4,"O"],[30,"O"],[0,"O"],[2,"O"],[33,"O"],[31,"O"]],"o":11,"k":13,"s":"ULRDRULDLUL","name":"年年有余"},{"c":7,"r":7,"m":"......#......~#...............#.......~.........#","p":"..R..R...RRRR...R..R.............................","b":[[25,"R"],[42,"R"],[8,"R"],[35,"R"],[45,"R"],[44,"R"],[1,"R"],[36,"R"]],"o":12,"k":14,"s":"UURULDRULDRU","name":"剪纸鱼"},{"c":7,"r":7,"m":"....#.#.~......~..~.#..........#.................","p":".....................YRY....RYR....YRY...........","b":[[38,"Y"],[37,"R"],[45,"Y"],[34,"R"],[13,"Y"],[40,"R"],[32,"Y"],[17,"R"],[28,"Y"]],"o":13,"k":15,"s":"LDLULDRDDLDDU","name":"金元灯"}];

var INK = '#4a2f27';
var BEAD = { R: ['#ffb3a8', '#f0443a', '#a82418'], Y: ['#fff0b0', '#ffc531', '#b8860b'], G: ['#c8f5c8', '#3cbf63', '#1f7a3d'], B: ['#bcd6ff', '#3a7bea', '#1c4aa8'],
  O: ['#ffd2a8', '#ff8a2a', '#b8561a'], P: ['#ffd6ea', '#ff7fb6', '#c2457e'], W: ['#ffffff', '#fff3df', '#c9b28f'], K: ['#d9b08c', '#8a5a3b', '#4a2f27'], V: ['#e2d2ff', '#9a6bff', '#5f3bb8'] };
var CNAME = { R: '红', Y: '黄', G: '绿', B: '蓝', O: '橙', P: '粉', W: '白', K: '棕', V: '紫' };
var ZOD = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
/* 春节（正月初一）日期表；生肖按日期计算，不写死 */
var LNY = { 2024: [2, 10], 2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28] };
var NUMCN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五'];
function festInfo(now) {
  now = now || new Date(); var day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000, y = now.getFullYear();
  function lny(Y) { var d = LNY[Y]; return d ? Date.UTC(Y, d[0] - 1, d[1]) / 86400000 : null; }
  function zz(Y) { return ZOD[((Y - 4) % 12 + 12) % 12]; }
  var cur = lny(y);
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: zz(Yf), show: zz(Yf), text: zz(Yf) + '年 · 拼豆铺天天开', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1, start = lny(Y), nxt = lny(Y + 1), zod = zz(Y), nz = zz(Y + 1);
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 明天就是' + nz + '年', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · 拼个' + nz + '年挂件', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年大吉', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 拼豆铺天天开', phase: 'year', days: -1 };
}
/* 拼豆：圆柱小豆，中间有孔；lock=熨烫程度（孔变小、表面变亮变平） */
function drawBead(x, y, r, ck, o) {
  o = o || {}; var c = BEAD[ck] || BEAD.R, lk = o.lock || 0, sq = o.squash || 0, sx = 1 + sq * 0.22 * (o.sqx || 0) - sq * 0.12 * (o.sqy || 0), sy = 1 + sq * 0.22 * (o.sqy || 0) - sq * 0.12 * (o.sqx || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(sx * (1 + lk * 0.08), sy * (1 + lk * 0.08)); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.fillStyle = 'rgba(40,20,30,0.28)'; ctx.beginPath(); ctx.ellipse(r * 0.08, r * 0.2, r * 0.98, r * 0.9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, 7); ctx.fill();
  var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, c[0]); g.addColorStop(0.45, c[1]); g.addColorStop(1, c[2]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  var hr = r * (0.36 - lk * 0.2);
  if (hr > 1) { ctx.fillStyle = c[2]; ctx.beginPath(); ctx.arc(0, r * 0.04, hr + 2.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(58,42,80,0.85)'; ctx.beginPath(); ctx.arc(0, r * 0.06, hr, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 + lk * 0.3) + ')'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.68, Math.PI * 1.08, Math.PI * 1.52); ctx.stroke();
  if (lk > 0.05) { ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * lk * 0.7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.22, r * 0.1, -0.5, 0, 7); ctx.fill(); }
  ctx.lineCap = 'butt'; ctx.restore();
}
/* 熨烫后的豆片：圆角方块相互融合 */
function drawFused(x, y, s, ck, melt) {
  var c = BEAD[ck] || BEAD.R, rr = s * (0.5 - melt * 0.36), w = s * (0.8 + melt * 0.24);
  ctx.fillStyle = c[2]; rrect(x - w / 2, y - w / 2 + 3, w, w, rr); ctx.fill();
  var g = ctx.createLinearGradient(0, y - w / 2, 0, y + w / 2); g.addColorStop(0, c[0]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[1]); ctx.fillStyle = g; rrect(x - w / 2, y - w / 2, w, w, rr); ctx.fill();
  var hr = s * 0.13 * (1 - melt); if (hr > 0.8) { ctx.fillStyle = 'rgba(58,42,80,0.7)'; ctx.beginPath(); ctx.arc(x, y, hr, 0, 7); ctx.fill(); }
}
function drawPeg(x, y, s) {   /* 金属定位钉：豆子撞上就停 */
  ctx.fillStyle = 'rgba(30,20,50,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + s * 0.42, s * 0.46, s * 0.18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c3446'; ctx.beginPath(); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * s * 0.46, y + Math.sin(a) * s * 0.46); } ctx.closePath(); ctx.fill();
  var g = ctx.createLinearGradient(0, y - s * 0.4, 0, y + s * 0.4); g.addColorStop(0, '#eef2f8'); g.addColorStop(0.5, '#a9b4c6'); g.addColorStop(1, '#6d7a90'); ctx.fillStyle = g;
  ctx.beginPath(); for (i = 0; i < 6; i++) { a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * s * 0.38, y + Math.sin(a) * s * 0.38); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a5568'; ctx.lineWidth = Math.max(3, s * 0.07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s * 0.16, y - s * 0.16); ctx.lineTo(x + s * 0.16, y + s * 0.16); ctx.moveTo(x + s * 0.16, y - s * 0.16); ctx.lineTo(x - s * 0.16, y + s * 0.16); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x - s * 0.16, y - s * 0.24, s * 0.1, s * 0.05, -0.5, 0, 7); ctx.fill();
}
function drawGlue(x, y, s, t) {   /* 粘豆垫：豆子滚上去会粘住 */
  ctx.save(); ctx.translate(x, y); var w = Math.sin(t * 3 + x) * 0.04;
  ctx.fillStyle = 'rgba(181,228,140,0.55)'; ctx.beginPath(); for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2, rr = s * (0.44 + (i % 2 ? 0.04 : 0) + w * Math.sin(a * 3)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,150,60,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-s * 0.14, -s * 0.16, s * 0.12, s * 0.06, -0.6, 0, 7); ctx.fill(); ctx.restore();
}
function drawIron(x, y, s, steam) {
  ctx.save(); ctx.translate(x, y);
  for (var i = 0; i < 3; i++) { var k = (steam + i / 3) % 1; ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s * 0.2 + i * s * 0.2 + Math.sin(k * 6 + i) * 6, -s * 0.5 - k * s * 0.7, s * (0.08 + k * 0.1), 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(40,20,30,0.3)'; ctx.beginPath(); ctx.ellipse(6, s * 0.36, s * 0.6, s * 0.12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.3); ctx.lineTo(s * 0.62, s * 0.3); ctx.quadraticCurveTo(s * 0.5, -s * 0.2, -s * 0.2, -s * 0.22); ctx.quadraticCurveTo(-s * 0.6, -s * 0.1, -s * 0.62, s * 0.3); ctx.fill();
  var g = ctx.createLinearGradient(0, -s * 0.2, 0, s * 0.3); g.addColorStop(0, '#ffb39c'); g.addColorStop(1, '#ff7f50'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.22); ctx.lineTo(s * 0.55, s * 0.22); ctx.quadraticCurveTo(s * 0.44, -s * 0.14, -s * 0.18, -s * 0.15); ctx.quadraticCurveTo(-s * 0.52, -s * 0.06, -s * 0.55, s * 0.22); ctx.fill();
  ctx.fillStyle = '#dfe6f0'; rrect(-s * 0.62, s * 0.22, s * 1.24, s * 0.1, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.2); ctx.quadraticCurveTo(-s * 0.1, -s * 0.5, s * 0.3, -s * 0.36); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.restore();
}
/* 小图纸：把关卡图案画成像素小图 */
function drawPattern(L, x, y, cs, lit, alpha) {
  var minx = 99, miny = 99, maxx = -1, maxy = -1, i; for (i = 0; i < L.pat.length; i++) if (L.pat[i] !== '.') { var px = i % L.c, py = (i / L.c) | 0; minx = Math.min(minx, px); maxx = Math.max(maxx, px); miny = Math.min(miny, py); maxy = Math.max(maxy, py); }
  var w = maxx - minx + 1, h = maxy - miny + 1;
  ctx.save(); if (alpha != null) ctx.globalAlpha = alpha;
  for (i = 0; i < L.pat.length; i++) { var ch = L.pat[i]; if (ch === '.') continue; var cx = x + ((i % L.c) - minx - (w - 1) / 2) * cs, cy = y + (((i / L.c) | 0) - miny - (h - 1) / 2) * cs;
    if (lit) drawFused(cx, cy, cs, ch, 0.8); else { ctx.fillStyle = 'rgba(74,47,39,0.35)'; rrect(cx - cs * 0.42, cy - cs * 0.42, cs * 0.84, cs * 0.84, cs * 0.25); ctx.fill(); } }
  ctx.restore(); return { w: w * cs, h: h * cs };
}
function drawLock(x, y, s) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - s * 0.45, s * 0.42, Math.PI, 0); ctx.stroke(); rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 1.0, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + 0.02 * s, s * 0.14, 0, 7); ctx.fill(); }
function drawArrow(x, y, d, s, col) {
  var a = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 }[d]; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = col || '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.16); ctx.lineTo(s * 0.1, -s * 0.16); ctx.lineTo(s * 0.1, -s * 0.42); ctx.lineTo(s * 0.62, 0); ctx.lineTo(s * 0.1, s * 0.42); ctx.lineTo(s * 0.1, s * 0.16); ctx.lineTo(-s * 0.6, s * 0.16); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
}

var LV = LEVELS.map(function (D) { return Logic.build(D); });

var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    var ks = Object.keys(BEAD); this.drops = []; for (var i = 0; i < 26; i++) this.drops.push({ x: Math.random() * 760 - 20, y: Math.random() * 1700, v: 30 + Math.random() * 50, s: 9 + Math.random() * 9, p: Math.random() * 6, c: ks[i % ks.length] });
    this.fwT = 0; this.fest = festInfo();
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); this.hist = []; this.undoFree = 3; this.hintFree = 2; this.hint = null; this.revived = false; this.ending = false; this.busy = 0; this.clock = 0; this.iron = null; this.charm = null;
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 2 : 0);
    this.tut = this.level_ === 1 && !PF.store.get('tut', 0) ? 1 : 0;
    this.tip = null; if (L.m.indexOf('#') >= 0 && !PF.store.get('seen_peg', 0)) this.tip = 'peg'; else if (L.m.indexOf('~') >= 0 && !PF.store.get('seen_glue', 0)) this.tip = 'glue';
    this.fest = festInfo(); this.layout(); this.resetVis(); this.q = []; this.swipe = null; this.nudge = { x: 0, y: 0 };
    this.banner = { t: 0 }; this.pop = 0; tween(this, { pop: 1 }, 0.7, 'outBack', 0.05);
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 128;
    var top = SAFE_TOP + 262 + (this.tut || this.tip ? 96 : 0), bot = this.toolY - 60, aw = 640, ah = bot - top;
    this.cs = Math.floor(Math.min(104, (aw - 40) / L.c, (ah - 40) / L.r)); this.bw = this.cs * L.c + 40; this.bh = this.cs * L.r + 40;
    this.cx = W / 2; this.cy = top + ah / 2; this.bx = this.cx - this.bw / 2; this.by = this.cy - this.bh / 2;
  },
  cellXY: function (i) { var L = this.L; return { x: this.bx + 20 + (i % L.c + 0.5) * this.cs, y: this.by + 20 + (((i / L.c) | 0) + 0.5) * this.cs }; },
  resetVis: function () { var self = this, S = this.S; this.vis = S.p.map(function (p, i) { var c = self.cellXY(p); return { x: c.x, y: c.y, lock: S.lk[i] ? 1 : 0, squash: 0, sqx: 0, sqy: 0, melt: 0 }; }); },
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
  stat: function () { return Logic.status(this.L, this.S, this.budget); },
  sched: function (d, fn) { this.q.push({ at: this.clock + d, fn: fn }); },
  touchStart: function (p) { if (E.scene !== 'play' || this.ending) return; this.swipe = { x: p.x, y: p.y }; },
  touchMove: function (p, down) { if (!this.swipe || !down) return; var dx = p.x - this.swipe.x, dy = p.y - this.swipe.y; this.nudge = { x: clamp(dx * 0.08, -8, 8), y: clamp(dy * 0.08, -8, 8) }; },
  touchEnd: function (p) {
    var s = this.swipe; this.swipe = null; this.nudge = { x: 0, y: 0 }; if (!s || E.scene !== 'play' || this.ending) return;
    var dx = p.x - s.x, dy = p.y - s.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 36) return;
    this.tilt(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
  },
  tilt: function (d) {
    var self = this, L = this.L, S = this.S; if (this.stat() !== 'play' || this.clock < this.busy) return false;
    var before = Logic.clone(S), ev = [];
    if (!Logic.move(L, S, d, ev)) { var k = DIRS[d]; this.bump = { x: k[0] * 10, y: k[1] * 10 }; tween(this.bump, { x: 0, y: 0 }, 0.3, 'outElastic'); sfx('bump', 0.5); toast('这个方向滚不动了'); return false; }
    this.hist.push(before); this.hint = null;
    if (this.tut) { this.tut = 0; PF.store.set('tut', 1); this.layout(); this.resetVisKeep(before); }
    if (this.tip) { PF.store.set(this.tip === 'peg' ? 'seen_peg' : 'seen_glue', 1); this.tip = null; this.layout(); this.resetVisKeep(before); }
    this.playEvents(ev, d); return true;
  },
  resetVisKeep: function (S0) { var self = this; this.vis.forEach(function (v, i) { var c = self.cellXY(S0.p[i]); v.x = c.x; v.y = c.y; }); },
  playEvents: function (ev, d) {
    var self = this, k = DIRS[d], dur = 0.1, locks = [];
    ev.forEach(function (e) {
      if (e.k === 'slide') {
        sfx('roll', 0.7);
        e.list.forEach(function (m) { var v = self.vis[m.bead], c = self.cellXY(m.to), t = 0.09 + m.steps * 0.055; dur = Math.max(dur, t);
          tween(v, { x: c.x, y: c.y }, t, 'inQuad', 0, function () { v.squash = 1; v.sqx = Math.abs(k[0]); v.sqy = Math.abs(k[1]); tween(v, { squash: 0 }, 0.35, 'outElastic'); if (m.glue) { ring(c.x, c.y, 8, self.cs * 0.6, '#b5e48c', 0.4, 6); sfx('glue', 0.6); } }); });
      } else if (e.k === 'lock') locks.push(e);
    });
    this.sched(dur + 0.02, function () { sfx('tap', 0.5); shake(3); });
    locks.forEach(function (e, n) { self.sched(dur + 0.08 + n * 0.08, function () { var v = self.vis[e.bead], c = self.cellXY(e.cell), col = BEAD[self.L.col[e.bead]]; tween(v, { lock: 1 }, 0.35, 'outBack'); ring(c.x, c.y, 10, self.cs * 0.75, col[1], 0.45, 8); burst(c.x, c.y, 12, [col[0], col[1], '#fff'], 220, 6, 0, true); sfx('lock', 0.8); floatText(c.x, c.y - 30, '定型', col[2], 28, 0.7); E.score += 10; }); });
    var endAt = dur + 0.1 + locks.length * 0.08 + (locks.length ? 0.25 : 0);
    this.busy = this.clock + Math.min(endAt, dur + 0.12);
    this.sched(endAt, function () { self.checkEnd(); });
  },
  checkEnd: function () {
    if (this.ending) return; var st = this.stat(), self = this;
    if (st === 'win') { this.ending = true; this.winSeq(); }
    else if (st === 'out') { this.ending = true; sfx('over', 0.6); shake(10); buzz(); setTimeout(function () { self.fail(); }, 900); }
    else if (this.budget - this.S.moves === 1) { sfx('warn', 0.6); toast('只剩最后 1 步了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    var stars = S.moves <= L.opt ? 3 : S.moves <= L.opt + 1 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.moves) * 20 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    /* 熨烫：熨斗从左往右扫过，豆子融成一整片 */
    this.iron = { x: this.bx - 60, steam: 0, a: 0 }; tween(this.iron, { a: 1 }, 0.2); sfx('iron', 0.8);
    tween(this.iron, { x: this.bx + this.bw + 60 }, 1.1, 'inOutSine', 0.25, function () { tween(self.iron, { a: 0 }, 0.25); });
    this.sched(1.5, function () { self.charm = { k: 0, sw: 0 }; tween(self.charm, { k: 1 }, 0.6, 'outBack'); sfx('free', 0.8); var c = { x: self.cx, y: self.cy }; burst(c.x, c.y, 40, ['#ff7f50', '#b5e48c', '#fff', '#ffc531'], 420, 7, 160, true); ring(c.x, c.y, 20, 220, '#fff', 0.6, 8); });
    var wish = ['福气满满', '万事如意', '吉祥如意', '年年有余', '花开富贵', '岁岁平安'][this.level_ % 6]; if (this.fest.phase === 'new' || this.fest.phase === 'eve' || this.fest.phase === 'before') wish = this.fest.show + '年' + wish;
    var last = this.level_ >= LV.length;
    setTimeout(function () { levelWin({ title: L.name + '挂件做好啦', stars: stars, lines: [wish, '用了 ' + S.moves + ' 步（最少 ' + L.opt + ' 步）'], next: !last, nextLabel: '下一关', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); }, 3000);
  },
  fail: function () { E.score = 10 * this.level_ + (this.L.n - Logic.left(this.L, this.S)) * 10; gameOver({ title: '步数用完了', scoreLabel: '本关得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) }); },
  overExtra: function (x, y) { T('定型 ' + (this.L.n - Logic.left(this.L, this.S)) + ' / ' + this.L.n + ' 颗豆 · 最少 ' + this.L.opt + ' 步可拼完', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () { this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0; floatText(W / 2, this.hudY + 200, '多给 3 步！', '#ff7f50', 44); sfx('free', 0.5); },
  restartOpt: function () { return { level: this.level_ }; },
  undo: function () {
    var self = this; if (this.ending) return; var h = this.hist[this.hist.length - 1]; if (!h) { toast('还没有可以退回的步数'); return; }
    var go = function () { self.hist.pop(); self.S = h; self.hint = null; self.q = []; self.busy = 0; self.resetVis(); sfx('roll', 0.5); self.refreshBtns(); };
    if (this.undoFree > 0) { this.undoFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能退一步'); }); else toast('退一步次数用完了');
    this.refreshBtns();
  },
  nextBest: function () {
    var L = this.L, S = this.S; if (L.sol.indexOf(S.hist) === 0 && S.hist.length < L.sol.length) return L.sol[S.hist.length];
    var r = Logic.solve(L, S, 160000); return r.ok && r.path.length ? r.path[0] : null;
  },
  useHint: function () {
    var self = this; if (this.ending) return;
    var go = function () { var r = Logic.solve(self.L, self.S, 160000), d = self.L.sol.indexOf(self.S.hist) === 0 ? self.L.sol[self.S.hist.length] : (r.ok ? r.path[0] : null);
      if (!d) { toast('这样拼不完了，退一步试试'); return; }
      var need = r.ok ? r.path.length : self.L.sol.length - self.S.hist.length;
      if (need > self.budget - self.S.moves) toast('剩下的步数不够了，退一步或重来'); else toast('试试往' + { L: '左', R: '右', U: '上', D: '下' }[d] + '划（还差 ' + need + ' 步）');
      self.hint = d; sfx('click'); };
    if (this.hintFree > 0) { this.hintFree--; go(); } else if (PF.ads.canReward()) PF.ads.rewarded(function (ok) { if (ok) go(); else toast('完整观看视频才能获得提示'); }); else toast('提示次数用完了');
    this.refreshBtns();
  },
  sidebarReward: function () { toast('今天每关多 2 步'); },
  update: function (dt) {
    this.clock += dt; if (this.banner) { this.banner.t += dt; if (this.banner.t > 1.8) this.banner = null; }
    if (this.iron) this.iron.steam += dt * 1.2; if (this.charm) this.charm.sw += dt;
    this.q.sort(function (a, b) { return a.at - b.at; }); while (this.q.length && this.q[0].at <= this.clock) this.q.shift().fn();
    this.updDrops(dt);
  },
  idle: function (dt) { this.updDrops(dt); if (this.charm) this.charm.sw += dt; },
  updDrops: function (dt) { if (!this.drops) return; for (var i = 0; i < this.drops.length; i++) { var p = this.drops[i]; p.y += p.v * dt; p.p += dt; if (p.y > H + 30) { p.y = -30; p.x = Math.random() * 760 - 20; } } },
  drawDrops: function (a) { for (var i = 0; i < this.drops.length; i++) { var p = this.drops[i]; drawBead(p.x + Math.sin(p.p) * 14, p.y, p.s, p.c, { alpha: a }); } },
  titleUpdate: function (dt) { this.updDrops(dt); },
  titleDecor: function (t) {
    this.drawDrops(0.55);
    var f = this.fest || festInfo(), ly = Math.max(SAFE_TOP + 230, H * 0.27), by = Math.min(H * 0.6, H - 430) - 92, y = (ly + 150 + by) / 2;
    ctx.font = 'bold 28px ' + FONT; var tw = ctx.measureText(f.text).width, w = tw + 130, x0 = W / 2 - w / 2;
    ctx.fillStyle = 'rgba(74,47,39,0.85)'; rrect(x0, y - 32, w, 64, 32); ctx.fill(); ctx.strokeStyle = 'rgba(255,127,80,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff7f50'; ctx.beginPath(); ctx.arc(x0 + 38, y, 24, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); T(f.show, x0 + 38, y + 1, 26, '#fff', 'center', false);
    T(f.text, x0 + 86 + tw / 2, y + 1, 28, '#fff6ec', 'center', false);
  },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再拼 · 第 ' + this.lvl + ' 关' : '开拼 · 第 ' + this.lvl + ' 关'; },
  bestText: function () { var n = 0; for (var k in this.stars) n++; return n ? '挂件墙已挂 ' + n + ' 件' : ''; },
  restartLabel: '重来本关',
  codexLabel: '挂件墙',
  codexCells: function () { var out = [], n = LV.length, cw = 118, gx = 14, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(124, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    T('挂件墙 · 选关', W / 2, SAFE_TOP + 46, 50, '#fff', 'center', INK); var n = 0; for (var q in this.stars) n++; T('已做好 ' + n + ' / ' + LV.length + ' 件年货挂件', W / 2, SAFE_TOP + 102, 26, '#ffd2a8', 'center', INK);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = EASE.outBack(clamp(k * 1.8 - i * 0.02, 0, 1)), sw = Math.sin(t * 2 + i) * 0.04;
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + 6); ctx.rotate(sw); ctx.scale(s, s); ctx.translate(0, c.h / 2 - 6);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -c.h / 2 - 2); ctx.lineTo(0, -c.h / 2 + 10); ctx.stroke();
      ctx.fillStyle = open ? (lv === this.lvl ? 'rgba(255,127,80,0.95)' : 'rgba(242,232,247,0.95)') : 'rgba(74,47,39,0.7)'; rrect(-c.w / 2, -c.h / 2 + 8, c.w, c.h - 8, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? INK : 'rgba(255,255,255,0.35)'; ctx.stroke();
      if (open) { var L = LV[i], mx = 0; for (var a = 0; a < L.pat.length; a++) if (L.pat[a] !== '.') mx++;
        drawPattern(L, 0, -c.h * 0.08, Math.min(16, (c.w - 40) / 4), st > 0, st > 0 ? 1 : 0.8);
        T('' + lv, -c.w / 2 + 18, -c.h / 2 + 26, 22, '#fff', 'center', INK);
        for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ffc531' : 'rgba(74,47,39,0.25)'; starPath((j - 1) * 24, c.h / 2 - 16, 10, -Math.PI / 2); ctx.fill(); } }
      else { drawLock(0, 0, 16); }
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先做好前面的挂件'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, cs = this.cs, self = this, i;
    drawCover(IMG.bg_game);
    T('第 ' + this.level_ + ' 关 · ' + L.name, W / 2, this.hudY + 40, 40, '#fff', 'center', INK);
    /* 图纸卡 + 步数 */
    var cy0 = this.hudY + 96, cardW = 196, cardH = 140;
    ctx.fillStyle = 'rgba(40,20,30,0.25)'; rrect(40 + 4, cy0 + 8, cardW, cardH, 22); ctx.fill();
    ctx.fillStyle = '#fffaf2'; rrect(40, cy0, cardW, cardH, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(58,110,165,0.15)'; ctx.lineWidth = 1; for (i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(40 + i * cardW / 8, cy0 + 6); ctx.lineTo(40 + i * cardW / 8, cy0 + cardH - 6); ctx.stroke(); }
    T('图纸', 40 + 36, cy0 + 22, 20, '#ff7f50', 'center', false);
    var pc = 0, pw = 0; for (i = 0; i < L.pat.length; i++) if (L.pat[i] !== '.') pc++;
    drawPattern(L, 40 + cardW / 2, cy0 + cardH / 2 + 10, Math.min(24, 96 / Math.max(3, Math.sqrt(pc) + 1.2)), true);
    var left = this.budget - S.moves, warn = left <= 1 && !this.ending, sx0 = 260, sw = W - 40 - sx0;
    ctx.fillStyle = warn ? 'rgba(200,60,40,0.92)' : 'rgba(74,47,39,0.88)'; rrect(sx0, cy0, sw, 64, 32); ctx.fill(); ctx.strokeStyle = warn ? '#ffd2a8' : 'rgba(255,127,80,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    T('剩余 ' + Math.max(0, left) + ' 步 · 最少 ' + L.opt + ' 步', sx0 + sw / 2, cy0 + 33, 27, '#fff6ec', 'center', false);
    var nd = L.n - Logic.left(L, S); ctx.fillStyle = 'rgba(242,232,247,0.92)'; rrect(sx0, cy0 + 76, sw, 64, 32); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    for (i = 0; i < L.n; i++) { var dx2 = sx0 + 40 + i * Math.min(40, (sw - 150) / Math.max(1, L.n - 1)); drawBead(dx2, cy0 + 108, 13, L.col[i], { lock: S.lk[i] ? 1 : 0, alpha: S.lk[i] ? 1 : 0.45 }); }
    T(nd + '/' + L.n, sx0 + sw - 50, cy0 + 109, 26, INK, 'center', false);
    /* 拼豆板 */
    var k = this.pop, bx = this.bx + (this.bump ? this.bump.x : 0) + this.nudge.x, by = this.by + (this.bump ? this.bump.y : 0) + this.nudge.y, ox = bx - this.bx, oy = by - this.by;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); ctx.translate(this.cx, this.cy); var ks = 0.9 + 0.1 * clamp(k, 0, 1.1); ctx.scale(ks, ks); ctx.translate(-this.cx, -this.cy);
    ctx.fillStyle = 'rgba(30,20,50,0.35)'; rrect(bx + 8, by + 14, this.bw, this.bh, 30); ctx.fill();
    ctx.fillStyle = INK; rrect(bx - 5, by - 5, this.bw + 10, this.bh + 10, 34); ctx.fill();
    var g = ctx.createLinearGradient(0, by, 0, by + this.bh); g.addColorStop(0, '#f8f1fb'); g.addColorStop(1, '#e3d3ee'); ctx.fillStyle = g; rrect(bx, by, this.bw, this.bh, 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; rrect(bx + 12, by + 8, this.bw - 24, 14, 7); ctx.fill();
    for (i = 0; i < L.c * L.r; i++) {
      var p = this.cellXY(i); p.x += ox; p.y += oy; var m = L.m[i], pt = L.pat[i];
      ctx.fillStyle = 'rgba(150,120,180,0.35)'; ctx.beginPath(); ctx.arc(p.x, p.y + 2, cs * 0.12, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(p.x - 1, p.y - 1, cs * 0.08, 0, 7); ctx.fill();
      if (pt !== '.') { var cc = BEAD[pt]; ctx.fillStyle = cc[1]; ctx.globalAlpha = 0.22 * clamp(k, 0, 1); rrect(p.x - cs * 0.45, p.y - cs * 0.45, cs * 0.9, cs * 0.9, cs * 0.22); ctx.fill(); ctx.globalAlpha = clamp(k, 0, 1);
        ctx.strokeStyle = cc[2]; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(p.x, p.y, cs * 0.36, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      if (m === '#') drawPeg(p.x, p.y, cs * 0.86); else if (m === '~') drawGlue(p.x, p.y, cs * 0.9, t);
    }
    /* 豆子（熨烫阶段变成融合豆片） */
    var ir = this.iron, r = cs * 0.38;
    for (i = 0; i < L.n; i++) {
      var v = this.vis[i], vx = v.x + ox, vy = v.y + oy; if (this.charm) continue;
      if (ir && ir.x > vx - cs * 0.5) { if (!v.meltOn) { v.meltOn = 1; tween(v, { melt: 1 }, 0.35, 'outCubic'); } drawFused(vx, vy, cs * (0.92 + v.melt * 0.08), L.col[i], v.melt); }
      else if (v.lock >= 0.98) { ctx.fillStyle = INK; rrect(vx - cs * 0.45, vy - cs * 0.45, cs * 0.9, cs * 0.9, cs * 0.26); ctx.fill(); drawFused(vx, vy, cs * 0.84, L.col[i], 0.25); }
      else drawBead(vx, vy, r, L.col[i], { lock: v.lock, squash: v.squash, sqx: v.sqx, sqy: v.sqy });
      if (this.hint && !S.lk[i] && !this.ending) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(vx, vy, r + 9, 0, 7); ctx.stroke(); }
    }
    if (ir && ir.a > 0.01) { ctx.globalAlpha = ir.a; drawIron(ir.x, this.cy + Math.sin(ir.x * 0.05) * cs * 0.6, Math.min(150, cs * 1.6), ir.steam); ctx.globalAlpha = 1; }
    ctx.restore();
    /* 完成的挂件：豆片 + 钥匙圈晃动 */
    if (this.charm) { var ch = this.charm, sw2 = Math.sin(ch.sw * 3) * 0.12 * Math.exp(-ch.sw * 0.6); ctx.save(); ctx.translate(this.cx, this.cy - 120); ctx.rotate(sw2); ctx.scale(ch.k, ch.k);
      ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -60, 34, 0, 7); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -60, 38, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ff7f50'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 30); ctx.stroke();
      var pz = drawPattern(L, 0, 120 + 0, Math.min(70, 300 / Math.max(3, Math.sqrt(pc) + 1)), true); ctx.restore();
      T(L.name, this.cx, this.cy + 230, 40, '#fff', 'center', INK); }
    /* 工具按钮下的文字 */
    var bs = [this.bUndo, this.bHint, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 14, 22, '#fff', 'center', INK);
    /* 提示箭头 */
    if (this.hint && !this.ending) { var hk = DIRS[this.hint], pulse = Math.sin(t * 6) * 10; drawArrow(this.cx + hk[0] * (this.bw / 2 + 0) + hk[0] * pulse, this.cy + hk[1] * (this.bh / 2 + 0) + hk[1] * pulse, this.hint, 70, '#ffc531'); }
    /* 教学 / 新机关提示 */
    var tipY = Math.max(this.by - 14, this.hudY + 336);
    if (this.tut) {
      var d0 = L.sol[0] || 'R', dk = DIRS[d0], ph = (t * 0.8) % 1, hx2 = this.cx + dk[0] * (ph - 0.5) * 220, hy2 = this.cy + dk[1] * (ph - 0.5) * 220 + 40;
      ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(hx2, hy2, 24, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#ff7f50'; ctx.beginPath(); ctx.arc(hx2, hy2, 10, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      this.tipBox(tipY, '在板上往任意方向划一下：所有豆子一起滚到底', '豆子停在同色的图纸格上，就会熨烫定型');
    } else if (this.tip === 'peg') this.tipBox(tipY, '新机关 · 定位钉：豆子撞到钉子就停下', '已定型的豆子也能当挡板，先定外圈再定里面');
    else if (this.tip === 'glue') this.tipBox(tipY, '新机关 · 粘豆垫（绿色）：豆子滚上去会被粘住', '粘住的豆子下一步还能继续滚');
    if (this.banner) { var b = this.banner, ba = clamp(Math.min(b.t / 0.25, (1.8 - b.t) / 0.4), 0, 1), bk = EASE.outBack(clamp(b.t / 0.4, 0, 1)); ctx.globalAlpha = ba; ctx.save(); ctx.translate(W / 2, this.cy); ctx.scale(bk, bk);
      ctx.fillStyle = 'rgba(74,47,39,0.94)'; rrect(-250, -76, 500, 152, 30); ctx.fill(); ctx.strokeStyle = '#ff7f50'; ctx.lineWidth = 5; ctx.stroke(); T('第 ' + this.level_ + ' 关 · ' + L.name, 0, -22, 44, '#fff', 'center', false); T(L.n + ' 颗豆 · ' + this.budget + ' 步内拼完' + (this.sideBonus ? '（含侧边栏奖励）' : ''), 0, 34, 24, '#ffd2a8', 'center', false, 'normal'); ctx.restore(); ctx.globalAlpha = 1; }
  },
  tipBox: function (y, a, b) { ctx.fillStyle = 'rgba(74,47,39,0.92)'; rrect(40, y - 80, W - 80, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,127,80,0.8)'; ctx.lineWidth = 3; ctx.stroke(); T(a, W / 2, y - 57, 24, '#fff', 'center', false); T(b, W / 2, y - 25, 24, '#ffd2a8', 'center', false); },
  info: function () { if (!this.S) return null; var S = this.S, L = this.L; return { level: this.level_, n: L.n, left: Logic.left(L, S), moves: S.moves, budget: this.budget, opt: L.opt, status: this.stat(), ended: this.ending, locked: L.n - Logic.left(L, S), busy: this.clock < this.busy }; },
  botDrag: function (d) { var k = DIRS[d]; return { a: 'drag', pts: [[this.cx - k[0] * 90, this.cy - k[1] * 90], [this.cx + k[0] * 90, this.cy + k[1] * 90]] }; },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.stat() !== 'play' || this.clock < this.busy) return null; var L = this.L, S = this.S, d = null, i;
    if (mode === 'bad') {
      for (i = 0; i < 4 && !d; i++) { var T2 = Logic.clone(S), ev = []; if (Logic.move(L, T2, DIRK[i], ev) && !ev.some(function (e) { return e.k === 'lock'; })) d = DIRK[i]; }
      if (!d) for (i = 0; i < 4; i++) { var T3 = Logic.clone(S); if (Logic.move(L, T3, DIRK[i])) { d = DIRK[i]; break; } }
    } else d = this.nextBest();
    return d ? this.botDrag(d) : null;
  },
  /* 验证器：30 关逐关用 BFS 重新求最短解，必须等于记录的最少步数；标准解在步数上限内拼完；生肖按日期计算 */
  verify: function () {
    var t0 = Date.now(), ok = 0, bfs = 0, opts = [], ns = [], tot = LV.length, mono = true, startClean = 0;
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L); if (Logic.left(L, S) === L.n) startClean++;
      for (var k = 0; k < L.sol.length; k++) Logic.move(L, S, L.sol[k]);
      if (Logic.done(L, S) && S.moves === L.opt && L.opt <= L.budget && L.n === L.need) ok++;
      var r = Logic.solve(L, Logic.fresh(L), 600000); if (r.ok && r.path.length === L.opt) bfs++;
      opts.push(L.opt); ns.push(L.n); if (i && L.opt < LV[i - 1].opt) mono = false;
    }
    var f1 = festInfo(new Date(2026, 11, 13)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 54 && f2.phase === 'eve' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: ok === tot && bfs === tot && startClean === tot && LV[0].n === 1 && mono && festOk, levels: tot, canonical_win: ok, bfs_optimal_match: bfs, start_clean: startClean, opt_by_level: opts, beads_by_level: ns, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], ms: Date.now() - t0 };
  }
};

boot();
