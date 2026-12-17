/* 引线点花炮 V1.0 - web */
var GAME_CFG = {"slug": "yinxian-huapao", "title": "引线点花炮", "ruanzhu_name": "引线点花炮游戏软件", "short_name": "引线点花炮", "version": "1.0", "versionCode": 1, "package": "com.yinxian.huapao.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "yinxian-huapao", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png"], "audio": ["best", "bgm", "boom", "bump", "click", "fanfare", "fuse", "go", "launch", "over", "slide", "stamp", "tap", "warn", "win"], "about": "年夜的院子里摆好了火盆和花炮，就差把引线接上。按住一块引线砖朝空位滑过去，把火盆和花炮连成一根通路，花炮立刻点着升空。引线只能用一次，烧过的砖会变成焦砖，下一发要换新引线重新接；红火盆只点红花炮、金火盆只点金花炮，两种火连到同一根引线上会串火；十字立交砖能让两根引线交叉穿过，带铜钉的砖和石墩滑不动。在限定步数里点响这一夜的全部花炮。", "ads": {}, "intro16": "滑砖接引线，点响满天花", "intro60": "按住引线砖朝空位滑，把火盆和花炮接通就点燃升空；引线烧过就没了，红火点红炮、金火点金炮，共 30 夜。", "genre": "休闲益智", "theme": {"ink": "#120d2e", "panel": ["#fff8ec", "#fbe8c8"], "splash": ["#2a1f5c", "#0a0822"], "shade": "10,8,30", "accent": "#f6c344", "accent2": "#ff6b7a", "text": "#2a1f3a", "textSub": "#7a6a8a", "textStrong": "#a0141f", "titleTint": "rgba(30,16,10,0.0)", "chip": "rgba(26,20,70,0.85)", "glow": "rgba(246,195,68,0.6)", "toast": "rgba(26,20,70,0.95)", "clear": "#0a0822", "codexTint": "rgba(10,8,30,0.55)", "footer": "10,8,30", "overTitle": ["#c9c0b8", "#7a6a60"], "winTitle": ["#ffc857", "#e08a10"], "splashTitle": "#f6c344", "btn": {"orange": ["#ffe28a", "#f6c344", "#a67a10"], "blue": ["#8fdcf0", "#3d7fd9", "#22407a"], "green": ["#9df0c0", "#2fb67a", "#17704a"], "pink": ["#ff9aa8", "#d7263d", "#7a0e1e"], "purple": ["#c7b4ff", "#6a4ad0", "#3a2490"], "white": ["#ffffff", "#eef0ff", "#9aa0c8"]}}, "ageText": "本游戏适合8岁以上用户。游戏为年夜院子放花炮题材的卡通休闲益智玩法：滑动方砖拼接引线，点亮卡通烟花，无暴力内容，无文字聊天等陌生人社交功能，无付费内容。现实中燃放烟花爆竹请遵守当地规定并在大人陪同下进行。建议未成年人在家长监护下合理安排游戏时间。", "ageLevel": 8, "privacyDate": "2026年12月17日", "privacyPopup": false, "platformBuild": "web"};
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
/* 棋盘：R 行 C 列，g[i] 一格一个字符
   '.' 空位；'a'..'p' 可滑动的引线砖（掩码 0..15，'a' = 烧过的焦砖）；'A'..'P' 钉死的砖（'A' = 石墩）；'+' 可滑动十字立交砖，'*' 钉死的十字砖
   掩码：上 1 右 2 下 4 左 8。两端在棋盘外：火盆 F（红 0 / 金 1）、花炮 W（红 0 / 金 1），各自贴在边上某一格的某个口 */
var PB = [1, 2, 4, 8], OPP = [2, 3, 0, 1], DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
var Logic = {
  mask: function (ch) { if (ch === '.') return 0; if (ch === '+' || ch === '*') return 15; var c = ch.charCodeAt(0); return c >= 97 ? c - 97 : c - 65; },
  cross: function (ch) { return ch === '+' || ch === '*'; },
  fixed: function (ch) { return ch === '*' || (ch >= 'A' && ch <= 'P'); },
  mk: function (m, fixed) { return String.fromCharCode((fixed ? 65 : 97) + m); },
  /* 端点所在格子与口 */
  endCell: function (L, e) { var R = L.R, C = L.C; if (e.side === 0) return { cell: e.i, p: 0 }; if (e.side === 2) return { cell: (R - 1) * C + e.i, p: 2 }; if (e.side === 3) return { cell: e.i * C, p: 3 }; return { cell: e.i * C + C - 1, p: 1 }; },
  fresh: function (L) { return { g: L.g, lit: 0, moves: 0 }; },
  clone: function (S) { return { g: S.g, lit: S.lit, moves: S.moves }; },
  allLit: function (L) { return (1 << L.works.length) - 1; },
  done: function (L, S) { return S.lit === this.allLit(L); },
  /* 并查集：节点 = 格子*4+口；火盆/花炮节点接在后面 */
  net: function (L, g) {
    var n = L.R * L.C, C = L.C, par = new Array(n * 4 + L.fires.length + L.works.length), self = this;
    for (var i = 0; i < par.length; i++) par[i] = i;
    function f(x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }
    function u(a, b) { a = f(a); b = f(b); if (a !== b) par[a] = b; }
    var M = new Array(n);
    for (var c = 0; c < n; c++) {
      var ch = g[c], m = M[c] = this.mask(ch); if (!m) continue;
      if (this.cross(ch)) { u(c * 4, c * 4 + 2); u(c * 4 + 1, c * 4 + 3); }
      else { var first = -1; for (var p = 0; p < 4; p++) if (m & PB[p]) { if (first < 0) first = c * 4 + p; else u(first, c * 4 + p); } }
    }
    for (c = 0; c < n; c++) {
      var r = (c / C) | 0, cc = c % C;
      if (cc < C - 1 && (M[c] & 2) && (M[c + 1] & 8)) u(c * 4 + 1, (c + 1) * 4 + 3);
      if (r < L.R - 1 && (M[c] & 4) && (M[c + C] & 1)) u(c * 4 + 2, (c + C) * 4);
    }
    L.fires.forEach(function (e, k) { var a = self.endCell(L, e); if (M[a.cell] & PB[a.p]) u(n * 4 + k, a.cell * 4 + a.p); });
    L.works.forEach(function (e, k) { var a = self.endCell(L, e); if (M[a.cell] & PB[a.p]) u(n * 4 + L.fires.length + k, a.cell * 4 + a.p); });
    return { f: f, n: n, M: M };
  },
  /* 结算：每个没点的花炮，若所在引线网里有同色火盆、且没有别色火盆 → 点燃；整张网烧成焦砖（十字砖只烧那一个方向） */
  resolve: function (L, S, ev) {
    var N = this.net(L, S.g), f = N.f, n = N.n, nf = L.fires.length, lit = 0, roots = {}, mixed = [];
    for (var k = 0; k < L.works.length; k++) {
      if (S.lit & (1 << k)) continue; var r = f(n * 4 + nf + k), same = -1, other = false;
      for (var q = 0; q < nf; q++) if (f(n * 4 + q) === r) { if (L.fires[q].col === L.works[k].col) same = q; else other = true; }
      if (same >= 0 && !other) { lit |= 1 << k; (roots[r] = roots[r] || { fire: same, works: [] }).works.push(k); }
      else if (same >= 0 && other) mixed.push(k);
    }
    if (ev) ev.mixed = mixed;
    if (!lit) return 0;
    var g = S.g.split(''), burnt = [];
    for (var c = 0; c < n; c++) {
      var ch = g[c], m = N.M[c]; if (!m) continue; var gone = 0;
      for (var p = 0; p < 4; p++) if ((m & PB[p]) && roots[f(c * 4 + p)]) gone |= PB[p];
      if (!gone) continue; burnt.push(c);
      var fx = this.fixed(ch), left = this.cross(ch) ? (m & ~gone) : 0; g[c] = this.mk(left, fx);
    }
    S.g = g.join(''); S.lit |= lit;
    if (ev) for (var rk in roots) ev.push({ fire: roots[rk].fire, works: roots[rk].works, cells: burnt.filter(function (c) { for (var p = 0; p < 4; p++) if ((N.M[c] & PB[p]) && f(c * 4 + p) === +rk) return true; return false; }) });
    return lit;
  },
  can: function (L, S, a, b) {
    if (a < 0 || b < 0 || S.g[b] !== '.' || S.g[a] === '.' || this.fixed(S.g[a])) return false;
    var C = L.C, ra = (a / C) | 0, rb = (b / C) | 0; return (ra === rb && Math.abs(a - b) === 1) || (a % C === b % C && Math.abs(ra - rb) === 1);
  },
  apply: function (L, S, mv, ev) { var g = S.g.split(''); g[mv.t] = g[mv.f]; g[mv.f] = '.'; S.g = g.join(''); S.moves++; return this.resolve(L, S, ev); },
  moves: function (L, S) {
    var o = [], C = L.C, n = L.R * C;
    for (var e = 0; e < n; e++) {
      if (S.g[e] !== '.') continue; var r = (e / C) | 0, c = e % C;
      for (var d = 0; d < 4; d++) { var rr = r + DR[d], cc = c + DC[d]; if (rr < 0 || cc < 0 || rr >= L.R || cc >= C) continue; var a = rr * C + cc; if (S.g[a] !== '.' && !this.fixed(S.g[a])) o.push({ f: a, t: e }); }
    }
    return o;
  },
  key: function (S) { return S.g + S.lit; },
  enc: function (mv) { return mv.f + '>' + mv.t; },
  dec: function (s) { var p = s.split('>'); return { f: +p[0], t: +p[1] }; },
  /* 现在能点着哪几个（不改状态） */
  preview: function (L, S) { var T = this.clone(S); return this.resolve(L, T); },
  /* BFS 最少步数；cap = 最多节点 */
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
/*LEVELS*/var LEVELS = [{"R":3,"C":3,"g":"g.fjffffo","fires":[{"side":2,"i":1,"col":0}],"works":[{"side":0,"i":1,"col":0}],"sol":["2>1"],"par":1,"budget":4},{"R":3,"C":3,"g":"fddgm.jnf","fires":[{"side":0,"i":1,"col":0}],"works":[{"side":2,"i":2,"col":0}],"sol":["4>5","1>4","0>1"],"par":3,"budget":6},{"R":3,"C":4,"g":"dkkmkk.kggkd","fires":[{"side":1,"i":1,"col":0}],"works":[{"side":3,"i":1,"col":0},{"side":0,"i":0,"col":0}],"sol":["10>6","6>10","7>6","11>7"],"par":4,"budget":8},{"R":4,"C":4,"g":"ogkkhg.kkkAkAadh","fires":[{"side":3,"i":0,"col":0}],"works":[{"side":1,"i":0,"col":0}],"sol":["5>6","1>5","2>1","3>2","7>3"],"par":5,"budget":9},{"R":4,"C":4,"g":"odmjafffkd.kfgmk","fires":[{"side":2,"i":2,"col":0},{"side":0,"i":1,"col":1}],"works":[{"side":2,"i":0,"col":0},{"side":1,"i":2,"col":1}],"sol":["9>10","8>9","12>8","13>12","9>13"],"par":5,"budget":9},{"R":4,"C":4,"g":"fkn.FkhdkoMgjdmd","fires":[{"side":3,"i":2,"col":0}],"works":[{"side":0,"i":0,"col":0},{"side":2,"i":3,"col":0}],"sol":["7>3","11>7","15>11","14>15","13>14","9>13","8>9","12>8"],"par":8,"budget":12},{"R":4,"C":4,"g":"fg+kgdkamnf.gkjj","fires":[{"side":0,"i":1,"col":0},{"side":2,"i":0,"col":1}],"works":[{"side":1,"i":1,"col":0},{"side":1,"i":0,"col":1}],"sol":["7>11","6>7","2>6","1>2","0>1"],"par":5,"budget":9},{"R":4,"C":4,"g":"d.kgkfjogkjfj.fg","fires":[{"side":2,"i":2,"col":0},{"side":0,"i":0,"col":1}],"works":[{"side":1,"i":0,"col":0},{"side":0,"i":2,"col":1},{"side":3,"i":3,"col":0}],"sol":["2>1","6>2","7>6","11>7","10>11","6>10"],"par":6,"budget":10},{"R":4,"C":5,"g":"g.jmhJkgfgnmdDkjoAkg","fires":[{"side":0,"i":2,"col":0}],"works":[{"side":3,"i":1,"col":0},{"side":1,"i":2,"col":0}],"sol":["6>1","7>6","8>7","3>8","2>3","7>2","12>7"],"par":7,"budget":11},{"R":4,"C":5,"g":"dkjmgggmhjj+gfKgj.jk","fires":[{"side":1,"i":0,"col":0},{"side":2,"i":2,"col":1}],"works":[{"side":2,"i":0,"col":0},{"side":3,"i":2,"col":1}],"sol":["12>17","13>12","18>13","17>18","12>17","11>12","6>11","1>6"],"par":8,"budget":12},{"R":4,"C":5,"g":"jmfgjkhfjgAjkgfkn..j","fires":[{"side":1,"i":1,"col":0},{"side":0,"i":4,"col":1}],"works":[{"side":2,"i":3,"col":0},{"side":3,"i":3,"col":1},{"side":3,"i":1,"col":1}],"sol":["16>17","11>16","6>11","1>6","13>18","8>13","7>8"],"par":7,"budget":11},{"R":4,"C":5,"g":"gjaaAmjo.ddkhkkjhaFa","fires":[{"side":3,"i":1,"col":0}],"works":[{"side":2,"i":3,"col":0},{"side":1,"i":2,"col":0},{"side":0,"i":1,"col":0}],"sol":["7>8","12>7","13>12","8>13","13>8","12>13","11>12","10>11","5>10","6>5"],"par":10,"budget":14},{"R":5,"C":4,"g":"ogagmkmfgfgjj+jaff.A","fires":[{"side":3,"i":1,"col":0},{"side":1,"i":0,"col":1}],"works":[{"side":2,"i":1,"col":0},{"side":3,"i":4,"col":1}],"sol":["17>18","16>17","12>16","8>12","4>8","5>4","6>5"],"par":7,"budget":11},{"R":5,"C":5,"g":"d.kjAKjhkkokjfdfah.afgAff","fires":[{"side":0,"i":2,"col":0}],"works":[{"side":0,"i":0,"col":0},{"side":3,"i":1,"col":0}],"sol":["2>1","3>2","2>3","7>2","6>7","11>6"],"par":6,"budget":10},{"R":4,"C":5,"g":"mkkK.kkgfkfdAdolgkjk","fires":[{"side":2,"i":1,"col":0},{"side":1,"i":0,"col":1}],"works":[{"side":1,"i":1,"col":0},{"side":1,"i":2,"col":0},{"side":3,"i":0,"col":1}],"sol":["9>4","14>9","13>14","8>13","7>8","6>7","5>6","0>5","1>0","6>1"],"par":10,"budget":14},{"R":5,"C":5,"g":"gAhjf.gkk.fkgkjffgkojflAk","fires":[{"side":1,"i":2,"col":0},{"side":0,"i":4,"col":1}],"works":[{"side":2,"i":1,"col":0},{"side":3,"i":4,"col":1}],"sol":["6>5","11>6","14>9","12>11","13>12","18>13","19>14"],"par":7,"budget":11},{"R":5,"C":4,"g":"GmkkmkkKlnkff.hljlaL","fires":[{"side":3,"i":1,"col":0}],"works":[{"side":3,"i":3,"col":0},{"side":3,"i":4,"col":0},{"side":1,"i":1,"col":0}],"sol":["9>13","8>9","12>8","13>12","12>13","8>12","4>8","5>4","9>5"],"par":9,"budget":13},{"R":5,"C":5,"g":"kgjffkkmFjndkfmj.Ff.agnfd","fires":[{"side":2,"i":4,"col":0},{"side":3,"i":1,"col":1}],"works":[{"side":0,"i":3,"col":0},{"side":2,"i":2,"col":1},{"side":2,"i":1,"col":1}],"sol":["11>16","12>11","13>12","18>13","23>18","14>19","24>23","19>24"],"par":8,"budget":12},{"R":5,"C":5,"g":"kkDafadgmfjh+jnngfMAgjfn.","fires":[{"side":2,"i":0,"col":0},{"side":2,"i":2,"col":1}],"works":[{"side":2,"i":3,"col":0},{"side":0,"i":3,"col":1}],"sol":["23>24","22>23","17>22","12>17","7>12","8>7","9>8","4>9","3>4","8>3","9>8"],"par":11,"budget":15},{"R":5,"C":5,"g":"fm.m.GAdfjofffLdffhklofFj","fires":[{"side":0,"i":2,"col":0}],"works":[{"side":2,"i":3,"col":0},{"side":1,"i":3,"col":0},{"side":2,"i":2,"col":0}],"sol":["7>2","3>4","2>3","12>7","7>2","17>12","12>7","11>12","16>17"],"par":9,"budget":13},{"R":5,"C":5,"g":"gFdkoadMgjf.hf.af+kfkkjdk","fires":[{"side":1,"i":3,"col":0},{"side":1,"i":4,"col":1}],"works":[{"side":0,"i":1,"col":0},{"side":3,"i":4,"col":0},{"side":1,"i":0,"col":1},{"side":0,"i":2,"col":1}],"sol":["12>11","19>14","18>19","17>18","16>17","17>12","11>16","16>17"],"par":8,"budget":12},{"R":5,"C":5,"g":"gdDfgfgfhfM.fddkgffkafGfl","fires":[{"side":0,"i":3,"col":0},{"side":1,"i":1,"col":1}],"works":[{"side":1,"i":4,"col":0},{"side":1,"i":3,"col":1},{"side":2,"i":2,"col":0}],"sol":["12>11","17>12","18>17","23>18","24>23","19>24","14>19","9>14","4>9","9>4","14>9","13>14","12>13"],"par":13,"budget":17},{"R":5,"C":5,"g":"mgGjgnFjgamdkkkljkgfD.HAf","fires":[{"side":1,"i":2,"col":0}],"works":[{"side":3,"i":1,"col":0},{"side":3,"i":0,"col":0},{"side":2,"i":4,"col":0}],"sol":["16>21","15>16","10>15","11>10","12>11","17>12","12>17","13>12","8>13","9>8","14>9","13>14"],"par":12,"budget":16},{"R":5,"C":5,"g":"MdkoKkdmlfak.jm.+faGldmkh","fires":[{"side":2,"i":2,"col":0},{"side":3,"i":2,"col":1}],"works":[{"side":3,"i":0,"col":0},{"side":1,"i":0,"col":1},{"side":0,"i":1,"col":1}],"sol":["11>12","16>11","10>15","5>10","6>5","7>6","8>7","9>8","17>16"],"par":9,"budget":13},{"R":5,"C":5,"g":"fGjafkkjkNg.+dgjAkhffgjkm","fires":[{"side":1,"i":2,"col":0},{"side":3,"i":3,"col":1}],"works":[{"side":0,"i":4,"col":0},{"side":3,"i":1,"col":0},{"side":0,"i":2,"col":1}],"sol":["12>11","7>12","6>7","11>6","12>11","13>12","18>13","19>18","14>19","13>14"],"par":10,"budget":14},{"R":5,"C":5,"g":"KmogfK.j.ff+*ojjdffakkjfg","fires":[{"side":0,"i":3,"col":0},{"side":3,"i":0,"col":1}],"works":[{"side":3,"i":4,"col":0},{"side":1,"i":0,"col":1},{"side":3,"i":1,"col":0},{"side":2,"i":3,"col":1}],"sol":["11>6","9>8","4>9","3>4","8>3","7>8","2>7","16>11"],"par":8,"budget":12},{"R":5,"C":5,"g":"kkPgkmdFk.Dmdfoffkk.odKkj","fires":[{"side":1,"i":3,"col":0}],"works":[{"side":0,"i":2,"col":0},{"side":1,"i":0,"col":0},{"side":3,"i":0,"col":0},{"side":3,"i":1,"col":0}],"sol":["8>9","3>8","4>3","9>4","18>19","17>18","12>17","13>12","18>13","19>18","14>19"],"par":11,"budget":15},{"R":5,"C":5,"g":"mAFfGfk+fKogmhjgmjdkj.dmm","fires":[{"side":2,"i":4,"col":0},{"side":3,"i":4,"col":1}],"works":[{"side":0,"i":2,"col":0},{"side":1,"i":1,"col":1},{"side":0,"i":3,"col":1}],"sol":["16>21","17>16","12>17","7>12","8>7","13>8","14>13","19>14","24>19","23>24","18>23","17>18","22>17"],"par":13,"budget":17},{"R":5,"C":5,"g":"MdfmofdfKfFg.hmlf.hkmfkAk","fires":[{"side":3,"i":0,"col":0},{"side":0,"i":1,"col":1}],"works":[{"side":3,"i":4,"col":0},{"side":2,"i":1,"col":0},{"side":2,"i":2,"col":1},{"side":1,"i":3,"col":1}],"sol":["7>12","2>7","22>17","21>22","20>21","15>20","16>15","17>16","12>17","13>12","14>13","3>2"],"par":12,"budget":16},{"R":5,"C":5,"g":"ggl.fffl+kFdmmljfafJkjHfd","fires":[{"side":2,"i":3,"col":0},{"side":0,"i":3,"col":1}],"works":[{"side":0,"i":1,"col":0},{"side":3,"i":4,"col":1},{"side":3,"i":3,"col":0},{"side":1,"i":1,"col":1}],"sol":["2>3","7>2","12>7","11>12","6>11","1>6","2>1","7>2","8>7","3>8","4>3"],"par":11,"budget":16}];/*ENDLEVELS*/
var INK = '#120d2e', RED = '#d7263d', GOLD = '#f6c344', TEAL = '#3ddbd9', PAPER = '#fbe8c8', NIGHT = '#1a1446';
var FCOL = [{ body: ['#ff6b7a', '#d7263d', '#8a1022'], flame: '#ff5a3c', name: '红', spark: ['#ff4d5e', '#ffb3ba', '#fff'] }, { body: ['#ffe28a', '#f6c344', '#a67a10'], flame: '#ffd23f', name: '金', spark: ['#ffd23f', '#fff2b3', '#fff'] }];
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
  if (cur == null) { var Yf = now.getMonth() < 1 || (now.getMonth() === 1 && now.getDate() < 5) ? y - 1 : y; return { zod: zz(Yf), show: zz(Yf), text: zz(Yf) + '年 · 花炮响连天', phase: 'year', days: -1 }; }
  var Y = day >= cur ? y : y - 1, start = lny(Y), nxt = lny(Y + 1), zod = zz(Y), nz = zz(Y + 1);
  if (nxt != null) {
    var toEve = nxt - 1 - day;
    if (toEve === 0) return { zod: zod, show: nz, text: '今天除夕 · 点花炮迎' + nz + '年', phase: 'eve', days: 0 };
    if (toEve > 0 && toEve <= 60) return { zod: zod, show: nz, text: '距除夕还有 ' + toEve + ' 天 · 点花炮迎' + nz + '年', phase: 'before', days: toEve };
  }
  if (start != null && day - start >= 0 && day - start < 15) return { zod: zod, show: zod, text: '正月' + NUMCN[day - start] + ' · ' + zod + '年大吉', phase: 'new', days: day - start };
  return { zod: zod, show: zod, text: zod + '年 · 花炮响连天', phase: 'year', days: -1 };
}
function drawLock(x, y, s) { ctx.strokeStyle = GOLD; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.arc(x, y - s * 0.45, s * 0.38, Math.PI, 0); ctx.stroke(); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 1.0, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.14, 0, 7); ctx.fill(); }
/* 引线：从格子中心伸向各口的麻绳，外缠朱红纸条；cross = 十字立交（竖线架在横线上） */
var PXY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function rope(x0, y0, x1, y1, s, glow) {
  var w = s * 0.13;
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = w + 4; ctx.beginPath(); ctx.moveTo(x0 + 2, y0 + 3); ctx.lineTo(x1 + 2, y1 + 3); ctx.stroke();
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  var L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.floor(L / (s * 0.12))); ctx.strokeStyle = RED; ctx.lineWidth = Math.max(2, w * 0.38); ctx.lineCap = 'butt';
  for (var i = 0; i < n; i++) { var k = (i + 0.5) / n, px = lerp(x0, x1, k), py = lerp(y0, y1, k), nx = (y1 - y0) / L, ny = -(x1 - x0) / L; ctx.beginPath(); ctx.moveTo(px - nx * w * 0.45 - (x1 - x0) / L * w * 0.25, py - ny * w * 0.45 - (y1 - y0) / L * w * 0.25); ctx.lineTo(px + nx * w * 0.45 + (x1 - x0) / L * w * 0.25, py + ny * w * 0.45 + (y1 - y0) / L * w * 0.25); ctx.stroke(); }
  if (glow) { ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,220,90,' + glow + ')'; ctx.lineWidth = w * 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  ctx.lineCap = 'butt';
}
function drawTile(ch, x, y, s, o) {
  o = o || {}; if (ch === '.' || !ch) return; var m = Logic.mask(ch), fx = Logic.fixed(ch), cr = Logic.cross(ch), stone = ch === 'A', burnt = !m && !stone;
  var h = s * 0.46, r = s * 0.14;
  ctx.save(); ctx.translate(x, y); if (o.sc && o.sc !== 1) ctx.scale(o.sc, o.sc); if (o.a != null) ctx.globalAlpha = o.a;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(-h + 2, -h + 6, h * 2, h * 2, r); ctx.fill();
  var c0, c1, c2;
  if (stone) { c0 = '#a3a8c0'; c1 = '#6b7090'; c2 = '#3c4060'; }
  else if (burnt) { c0 = '#55505e'; c1 = '#35303f'; c2 = '#1e1a26'; }
  else if (fx) { c0 = '#b9844e'; c1 = '#8a5a30'; c2 = '#4e2f16'; }
  else { c0 = '#f6dca8'; c1 = '#e0b674'; c2 = '#9a6a34'; }
  ctx.fillStyle = c2; rrect(-h, -h + 4, h * 2, h * 2, r); ctx.fill();
  var g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; rrect(-h, -h, h * 2, h * 2 - 4, r); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; rrect(-h, -h, h * 2, h * 2, r); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,' + (burnt ? 0.08 : 0.28) + ')'; rrect(-h + 6, -h + 5, h * 2 - 12, h * 0.3, r * 0.6); ctx.fill();
  if (stone) { // 石墩：裂纹 + 刻花
    ctx.strokeStyle = 'rgba(30,30,60,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-h * 0.5, -h * 0.2); ctx.lineTo(-h * 0.1, h * 0.1); ctx.lineTo(-h * 0.2, h * 0.55); ctx.moveTo(-h * 0.1, h * 0.1); ctx.lineTo(h * 0.45, h * 0.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(h * 0.25, -h * 0.3, h * 0.22, 0, 7); ctx.stroke();
  } else if (burnt) { // 焦砖：烟熏斑 + 灰烬
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, h * 0.62, h * 0.5, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(200,190,210,0.35)'; [[-0.3, -0.2], [0.25, 0.1], [0.05, 0.4], [-0.4, 0.35], [0.4, -0.35]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * h, p[1] * h, h * 0.06, 0, 7); ctx.fill(); });
    if (o.ember) { ctx.fillStyle = 'rgba(255,120,40,' + o.ember + ')'; ctx.beginPath(); ctx.arc(0, 0, h * 0.25, 0, 7); ctx.fill(); }
  }
  if (fx) { ctx.fillStyle = '#e8b64a'; ctx.strokeStyle = INK; ctx.lineWidth = 2; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * h * 0.72, p[1] * h * 0.72, Math.max(3, h * 0.09), 0, 7); ctx.fill(); ctx.stroke(); }); }
  if (m) {
    var gl = o.glow || 0;
    if (cr) {
      rope(-h, 0, h, 0, s, gl);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(-s * 0.13, -h * 0.4, s * 0.26, h * 0.8, 6); ctx.fill(); // 立交桥阴影
      ctx.fillStyle = fx ? '#8a5a30' : '#e0b674'; rrect(-s * 0.12, -h * 0.32, s * 0.24, h * 0.64, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      rope(0, -h, 0, h, s, gl);
    } else {
      var n = 0; for (var p = 0; p < 4; p++) if (m & PB[p]) { rope(0, 0, PXY[p][0] * h, PXY[p][1] * h, s, gl); n++; }
      ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.arc(0, 0, s * (n >= 3 ? 0.11 : 0.075), 0, 7); ctx.fill();
      if (n >= 3) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, s * 0.05, 0, 7); ctx.fill(); }
      if (n === 1) { ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.arc(0, 0, s * 0.1, 0, 7); ctx.fill(); }
    }
  }
  if (o.hl) { ctx.strokeStyle = o.hl; ctx.lineWidth = 6; rrect(-h - 4, -h - 4, h * 2 + 8, h * 2 + 8, r + 4); ctx.stroke(); }
  ctx.restore();
}
/* 花炮：rot = 朝外的方向（0 朝上）；引信从屁股伸向棋盘 */
function drawRocket(x, y, s, col, rot, o) {
  o = o || {}; var C = FCOL[col], w = s * 0.24, hh = s * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); if (o.sc) ctx.scale(o.sc, o.sc); if (o.a != null) ctx.globalAlpha = o.a;
  if (o.flame) { var fl = o.flame; ctx.fillStyle = 'rgba(255,200,80,0.85)'; ctx.beginPath(); ctx.moveTo(-w * 0.7, hh); ctx.quadraticCurveTo(0, hh + s * (0.5 + 0.2 * fl), w * 0.7, hh); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(-w * 0.35, hh); ctx.quadraticCurveTo(0, hh + s * 0.28, w * 0.35, hh); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(-w + 3, -hh + 4, w * 2, hh * 2, 6); ctx.fill();
  var g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, C.body[0]); g.addColorStop(0.5, C.body[1]); g.addColorStop(1, C.body[2]);
  ctx.fillStyle = g; rrect(-w, -hh, w * 2, hh * 2, 6); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = col ? '#d7263d' : GOLD; [-hh + s * 0.08, hh - s * 0.14].forEach(function (yy) { ctx.fillRect(-w, yy, w * 2, s * 0.07); }); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; [-hh + s * 0.08, hh - s * 0.14].forEach(function (yy) { ctx.strokeRect(-w, yy, w * 2, s * 0.07); });
  var q = w * 0.7; ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(0, -q); ctx.lineTo(q, 0); ctx.lineTo(0, q); ctx.lineTo(-q, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.font = '900 ' + Math.round(q * 1.15) + 'px ' + GFONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col ? '#a67a10' : '#8a1022'; ctx.fillText('福', 0, 1);
  ctx.fillStyle = col ? RED : GOLD; ctx.beginPath(); ctx.moveTo(-w - 4, -hh + 1); ctx.lineTo(0, -hh - w * 1.3); ctx.lineTo(w + 4, -hh + 1); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
/* 火盆：铜盆 + 跳动火苗（红火 / 金火） */
function drawBrazier(x, y, s, col, t, o) {
  o = o || {}; var C = FCOL[col]; ctx.save(); ctx.translate(x, y);
  var f = 1 + 0.12 * Math.sin(t * 11 + col) + 0.06 * Math.sin(t * 23);
  var gg = ctx.createRadialGradient(0, -s * 0.15, 2, 0, -s * 0.15, s * 0.75); gg.addColorStop(0, C.flame + 'aa'); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.75, 0, 7); ctx.fill();
  ctx.fillStyle = C.flame; ctx.beginPath(); ctx.moveTo(-s * 0.26, s * 0.02); ctx.quadraticCurveTo(-s * 0.3, -s * 0.3 * f, -s * 0.02, -s * 0.62 * f); ctx.quadraticCurveTo(s * 0.06, -s * 0.36 * f, s * 0.14, -s * 0.5 * f); ctx.quadraticCurveTo(s * 0.34, -s * 0.24, s * 0.26, s * 0.02); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(18,13,46,0.6)'; ctx.stroke();
  ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(-s * 0.12, s * 0.02); ctx.quadraticCurveTo(-s * 0.1, -s * 0.25 * f, 0, -s * 0.34 * f); ctx.quadraticCurveTo(s * 0.12, -s * 0.2, s * 0.12, s * 0.02); ctx.closePath(); ctx.fill();
  var bg = ctx.createLinearGradient(-s * 0.4, 0, s * 0.4, 0); bg.addColorStop(0, '#7a4418'); bg.addColorStop(0.45, '#e0a050'); bg.addColorStop(1, '#6a3810');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-s * 0.42, 0); ctx.quadraticCurveTo(-s * 0.38, s * 0.34, 0, s * 0.36); ctx.quadraticCurveTo(s * 0.38, s * 0.34, s * 0.42, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = col ? GOLD : RED; rrect(-s * 0.46, -s * 0.05, s * 0.92, s * 0.1, 4); ctx.fill(); ctx.stroke();
  ctx.restore();
}
var LV = LEVELS;
var TIPS = {
  tut1: ['按住一块砖，朝旁边的空位滑过去', '火盆和花炮之间的引线一接上，花炮就点着'],
  tut2: ['每滑一块砖算 1 步', '步数用完前，把这一夜的花炮全部点完'],
  burn: ['引线一点就烧完，烧过的砖变成焦砖', '下一发花炮要换新引线重新接到火盆'],
  stone: ['带铜钉的砖和石墩钉在地上，滑不动', '空位只能绕着它们走'],
  color: ['红火盆只点红花炮，金火盆只点金花炮', '红火金火连到同一根引线上会串火，谁也点不着'],
  cross: ['十字立交砖：横竖两根引线互不相通', '红线、金线可以从这里交叉穿过']
};
var Game = {
  init: function () {
    this.lvl = Math.min(PF.store.get('lvl', 1), LV.length); this.stars = PF.store.get('stars', {});
    this.fest = festInfo(); this.amb = 0; this.titleFw = 0; this.sparks = [];
    this.starsBg = []; for (var i = 0; i < 40; i++) this.starsBg.push({ x: Math.random() * 760 - 20, y: Math.random() * 520, s: 1 + Math.random() * 2.2, p: Math.random() * 6 });
  },
  start: function (opt) {
    this.level_ = clamp((opt && opt.level) || this.lvl || 1, 1, LV.length); var L = this.L = LV[this.level_ - 1];
    this.S = Logic.fresh(L); this.dispG = L.g; var nid = 1; this.ids = []; for (var c = 0; c < L.g.length; c++) this.ids.push(L.g[c] === '.' ? 0 : nid++);
    this.gone = L.works.map(function () { return 0; }); this.hist = []; this.undoFree = 3; this.hintFree = 3; this.hint = null; this.revived = false; this.ending = false;
    this.busy = 0; this.clock = 0; this.q = []; this.down = null; this.rockets = []; this.onPath = 0; this.combo = 0; this.litN = 0; this.glow = {}; this.ember = {}; this.plan = null;
    this.sideBonus = PF.store.get('side_day', '') === new Date().toDateString(); this.budget = L.budget + (this.sideBonus ? 1 : 0);
    var g = L.g, hasFix = /[B-P*A]/.test(g), two = L.fires.length > 1, cr = /[+*]/.test(g), seq = false, T = Logic.fresh(L), times = 0;
    for (var k = 0; k < L.sol.length; k++) if (Logic.apply(L, T, Logic.dec(L.sol[k]))) times++; seq = times >= 2;
    this.tip = null;
    if (this.level_ <= 2 && !PF.store.get('tut' + this.level_, 0)) this.tip = 'tut' + this.level_;
    else if (seq && !PF.store.get('seen_burn', 0)) this.tip = 'burn';
    else if (hasFix && !PF.store.get('seen_stone', 0)) this.tip = 'stone';
    else if (two && !PF.store.get('seen_color', 0)) this.tip = 'color';
    else if (cr && !PF.store.get('seen_cross', 0)) this.tip = 'cross';
    this.fest = festInfo(); this.layout(); this.resetVis();
    this.pop = 0; tween(this, { pop: 1 }, 0.6, 'outBack', 0.05);
    E.score = 0; this.refreshBtns(); sfx('go', 0.6);
  },
  layout: function () {
    var L = this.L; this.hudY = SAFE_TOP; this.toolY = SAFE_BOTTOM - 136;
    this.skyY = this.hudY + 86; this.skyH = 150;
    var top = this.skyY + this.skyH + 12 + (this.tip ? 92 : 0), bot = this.toolY - 30;
    this.cs = Math.floor(Math.min(124, 690 / (L.C + 1.5), (bot - top) / (L.R + 1.5))); this.ring = this.cs * 0.75;
    var bw = L.C * this.cs, bh = L.R * this.cs; this.bx = W / 2 - bw / 2; this.by = top + Math.max(this.ring, ((bot - top) - bh) / 2);
    this.boardTop = top;
  },
  cx: function (c) { return this.bx + (c % this.L.C) * this.cs + this.cs / 2; },
  cy: function (c) { return this.by + Math.floor(c / this.L.C) * this.cs + this.cs / 2; },
  /* 端点：口的位置与朝外的位置 */
  endPos: function (e) {
    var L = this.L, cs = this.cs, a = Logic.endCell(L, e), x = this.cx(a.cell), y = this.cy(a.cell), d = PXY[a.p];
    var px = x + d[0] * cs / 2, py = y + d[1] * cs / 2; return { px: px, py: py, x: px + d[0] * this.ring * 0.5, y: py + d[1] * this.ring * 0.5, rot: [0, Math.PI / 2, Math.PI, -Math.PI / 2][a.p], p: a.p };
  },
  resetVis: function () { var self = this; this.vis = {}; this.ids.forEach(function (id, c) { if (id) self.vis[id] = { x: self.cx(c), y: self.cy(c), sc: 1 }; }); },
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
  /* ---------- 输入：按住砖朝空位滑；只有一个相邻空位时点一下也行 ---------- */
  hitCell: function (p) { var L = this.L, c = Math.floor((p.x - this.bx) / this.cs), r = Math.floor((p.y - this.by) / this.cs); if (c < 0 || r < 0 || c >= L.C || r >= L.R) return -1; return r * L.C + c; },
  nbEmpty: function (a) { var L = this.L, r = (a / L.C) | 0, c = a % L.C, o = []; for (var d = 0; d < 4; d++) { var rr = r + DR[d], cc = c + DC[d]; if (rr < 0 || cc < 0 || rr >= L.R || cc >= L.C) continue; var b = rr * L.C + cc; if (this.S.g[b] === '.') o.push(b); } return o; },
  touchStart: function (p) { if (E.scene !== 'play' || this.ending || this.clock < this.busy) { this.down = null; return; } var a = this.hitCell(p); this.down = a >= 0 ? { cell: a, x: p.x, y: p.y } : null; },
  touchMove: function (p) { },
  touchEnd: function (p) {
    var d = this.down; this.down = null; if (!d || E.scene !== 'play' || this.ending || this.clock < this.busy) return;
    var a = d.cell, S = this.S, L = this.L, ch = S.g[a];
    if (ch === '.') { var nb = []; for (var k = 0; k < 4; k++) { var r0 = (a / L.C) | 0, c0 = a % L.C, rr = r0 + DR[k], cc = c0 + DC[k]; if (rr >= 0 && cc >= 0 && rr < L.R && cc < L.C) { var b0 = rr * L.C + cc; if (S.g[b0] !== '.' && !Logic.fixed(S.g[b0])) nb.push(b0); } } if (nb.length === 1) { this.act({ f: nb[0], t: a }); } return; }
    if (Logic.fixed(ch)) { toast(ch === 'A' ? '石墩搬不动' : '这块砖钉在地上，滑不动'); sfx('bump', 0.6); this.wiggle(a); return; }
    var dx = p.x - d.x, dy = p.y - d.y, emp = this.nbEmpty(a), t = -1;
    if (Math.hypot(dx, dy) > this.cs * 0.25) { var dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0), r = (a / L.C) | 0, c = a % L.C, r2 = r + DR[dir], c2 = c + DC[dir]; if (r2 >= 0 && c2 >= 0 && r2 < L.R && c2 < L.C && S.g[r2 * L.C + c2] === '.') t = r2 * L.C + c2; }
    else if (emp.length === 1) t = emp[0];
    else if (emp.length > 1) { toast('旁边有两个空位，朝要去的那边滑'); return; }
    if (t < 0) { toast(emp.length ? '朝空位那边滑' : '旁边没有空位'); sfx('bump', 0.5); this.wiggle(a); return; }
    this.act({ f: a, t: t });
  },
  wiggle: function (a) { var v = this.vis[this.ids[a]]; if (!v) return; var x0 = this.cx(a); v.x = x0 + 8; tween(v, { x: x0 }, 0.4, 'outElastic'); buzz(); },
  act: function (mv) {
    var self = this, L = this.L, S = this.S; if (this.ending || this.left() <= 0 || !Logic.can(L, S, mv.f, mv.t)) return false;
    this.hist.push({ S: Logic.clone(S), ids: this.ids.slice(), dispG: this.dispG, gone: this.gone.slice(), onPath: this.onPath, litN: this.litN });
    var ev = []; Logic.apply(L, S, mv, ev);
    this.onPath = this.onPath >= 0 && L.sol[this.onPath] === Logic.enc(mv) ? this.onPath + 1 : -1; this.plan = null;
    var id = this.ids[mv.f]; this.ids[mv.t] = id; this.ids[mv.f] = 0;
    var dg = this.dispG.split(''); dg[mv.t] = dg[mv.f]; dg[mv.f] = '.'; this.dispG = dg.join('');
    this.hint = null;
    if (this.tip) PF.store.set(this.tip.indexOf('tut') === 0 ? this.tip : 'seen_' + this.tip, 1);
    var v = this.vis[id]; tween(v, { x: this.cx(mv.t), y: this.cy(mv.t) }, 0.14, 'outCubic', 0, function () { sfx('slide', 0.7); v.sc = 1.06; tween(v, { sc: 1 }, 0.2, 'outBack'); });
    this.busy = this.clock + 0.16; var tEnd = 0.18;
    if (ev.mixed && ev.mixed.length && !ev.length) { this.sched(0.18, function () { ev.mixed.forEach(function (k) { var e = self.endPos(L.works[k]); burst(e.x, e.y, 14, ['#9a9aa8', '#d0d0d8', '#6a6a78'], 160, 9, -60, false); }); toast('红火金火串在一起了，点不着！'); sfx('bump', 0.7); }); }
    var t0 = 0.18;
    ev.forEach(function (e) { var dur = self.fuseAnim(e, t0); t0 += dur + 0.1; });
    if (ev.length) { this.busy = this.clock + t0 + 0.7; tEnd = t0 + 0.75; }
    this.sched(tEnd, function () { self.checkEnd(); });
    return true;
  },
  /* 火星沿引线跑：从火盆那一格开始按格子距离依次烧过去，然后花炮升空 */
  fuseAnim: function (e, t0) {
    var self = this, L = this.L, fa = Logic.endCell(L, L.fires[e.fire]).cell, set = {}, dist = {}, qq = [], C = L.C, mx = 0;
    e.cells.forEach(function (c) { set[c] = 1; });
    if (set[fa]) { dist[fa] = 0; qq.push(fa); } else if (e.cells.length) { dist[e.cells[0]] = 0; qq.push(e.cells[0]); }
    while (qq.length) { var c = qq.shift(), r = (c / C) | 0, cc = c % C; for (var d = 0; d < 4; d++) { var rr = r + DR[d], c2 = cc + DC[d]; if (rr < 0 || c2 < 0 || rr >= L.R || c2 >= C) continue; var b = rr * C + c2; if (set[b] && dist[b] == null) { dist[b] = dist[c] + 1; mx = Math.max(mx, dist[b]); qq.push(b); } } }
    e.cells.forEach(function (c) { if (dist[c] == null) { dist[c] = mx + 1; } });
    mx = 0; for (var k in dist) mx = Math.max(mx, dist[k]);
    var step = 0.1, fe = this.endPos(L.fires[e.fire]);
    this.sched(t0, function () { sfx('fuse', 0.8); burst(fe.px, fe.py, 10, ['#ffd23f', '#fff', '#ff8a3c'], 180, 4, 0, true); });
    e.cells.forEach(function (c) {
      self.sched(t0 + dist[c] * step, function () {
        self.glow[c] = 1; tween(self.glow, (function () { var o = {}; o[c] = 0; return o; })(), 0.35, 'linear');
        burst(self.cx(c), self.cy(c), 8, ['#ffd23f', '#fff6c0', '#ff7a2a'], 200, 4, 0, true);
        var dg = self.dispG.split(''); dg[c] = self.S.g[c] === '.' ? dg[c] : self.burntChar(dg[c], c); self.dispG = dg.join('');
        self.ember[c] = 1; tween(self.ember, (function () { var o = {}; o[c] = 0; return o; })(), 1.2, 'linear');
      });
    });
    var tl = t0 + (mx + 1) * step;
    e.works.forEach(function (k, n) { self.sched(tl + n * 0.12, function () { self.launch(k); }); });
    return (mx + 1) * step + e.works.length * 0.12;
  },
  /* 显示层烧砖：取逻辑层同一块砖烧后的样子 */
  burntChar: function (ch, c) { return this.S.g[c] !== '.' ? this.S.g[c] : ch; },
  launch: function (k) {
    var self = this, L = this.L, e = this.endPos(L.works[k]), col = L.works[k].col, cnt = 0;
    for (var i = 0; i < this.gone.length; i++) if (this.gone[i]) cnt++;
    this.gone[k] = 1; this.litN++; this.combo++;
    E.score += 100 + (this.combo > 1 ? 50 : 0);
    var tx = clamp(e.x, 110, W - 110), ty = this.skyY + 40 + (cnt % 3) * 22;
    var rk = { x: e.x, y: e.y, rot: e.rot, col: col, fl: 0 }; this.rockets.push(rk);
    sfx('launch', 0.8); buzz();
    tween(rk, { rot: 0 }, 0.18, 'outCubic');
    tween(rk, { x: tx, y: ty }, 0.55, 'inQuad', 0.05, function () {
      self.rockets.splice(self.rockets.indexOf(rk), 1);
      sfx('boom', 0.9); shake(6); flash(0.15);
      var C = FCOL[col].spark; burst(tx, ty, 46, C, 420, 7, 120, true); burst(tx, ty, 18, [TEAL, '#fff'], 220, 5, 60, false);
      ring(tx, ty, 10, 120, C[0], 0.6, 8);
      floatText(tx, ty + 70, self.combo > 1 ? '连响 ×' + self.combo : '砰！', '#fff3c4', 34, 1.0);
    });
  },
  checkEnd: function () {
    if (this.ending) return; var self = this, S = this.S;
    if (Logic.done(this.L, S)) { this.ending = true; this.winSeq(); return; }
    this.combo = 0;
    if (this.left() <= 0) { this.ending = true; sfx('over', 0.6); shake(10); buzz(); this.sched(0.9, function () { self.fail('out'); }); return; }
    if (this.left() === 2) { sfx('warn', 0.5); toast('只剩 2 步了！'); }
  },
  winSeq: function () {
    var self = this, L = this.L, S = this.S;
    var stars = S.moves <= L.par ? 3 : S.moves <= L.par + 2 ? 2 : 1; if (this.revived) stars = 1;
    E.score = 100 * this.level_ + Math.max(0, this.budget - S.moves) * 30 + stars * 50;
    if (this.level_ >= this.lvl) { this.lvl = Math.min(LV.length, this.level_ + 1); PF.store.set('lvl', this.level_ >= LV.length ? LV.length : this.lvl); if (this.level_ >= LV.length) PF.store.set('done_all', 1); }
    this.stars[this.level_] = Math.max(this.stars[this.level_] || 0, stars); PF.store.set('stars', this.stars);
    this.sched(0.5, function () { sfx('fanfare', 0.8); self.finale = { t: 0, ch: self.fest.show }; for (var i = 0; i < 4; i++) (function (i) { self.sched(i * 0.18, function () { var x = 130 + i * 153, y = self.skyY + 30 + (i % 2) * 40; burst(x, y, 30, i % 2 ? FCOL[1].spark : FCOL[0].spark, 360, 6, 100, true); }); })(i); flash(0.3); });
    var wish = this.fest.phase !== 'year' ? this.fest.show + '年大吉' : '红红火火'; var last = this.level_ >= LV.length;
    this.sched(1.8, function () { levelWin({ title: '这一夜放完啦', stars: stars, lines: ['点响 ' + L.works.length + ' 支花炮 · ' + wish, '用了 ' + S.moves + ' 步（参考 ' + L.par + ' 步）'], next: !last, nextLabel: '下一夜', nextOpt: { level: self.level_ + 1 }, replayOpt: { level: self.level_ } }); });
  },
  fail: function (why) {
    var done = this.litN; E.score = 10 * this.level_ + done * 40;
    gameOver({ title: '步数用完了', scoreLabel: '本夜得分', againLabel: '再试一次', againOpt: { level: this.level_ }, extra: this.overExtra.bind(this) });
  },
  overExtra: function (x, y) { T('已点响 ' + this.litN + ' / ' + this.L.works.length + ' 支 · 参考 ' + this.L.par + ' 步', x, y, 26, INK, 'center', false); },
  canRevive: function () { return !this.revived; },
  revive: function () { this.revived = true; this.ending = false; this.budget += 3; this.q = []; this.busy = 0; floatText(W / 2, this.by + this.L.R * this.cs / 2, '多给 3 步！', GOLD, 44); sfx('stamp', 0.5); },
  undo: function () {
    if (this.ending || this.clock < this.busy) return; if (!this.hist.length) { toast('已经是开局了'); return; }
    var self = this;
    var go_ = function () { var h = self.hist.pop(); self.S = h.S; self.ids = h.ids; self.dispG = h.dispG; self.gone = h.gone; self.onPath = h.onPath; self.litN = h.litN; self.hint = null; self.plan = null; self.rockets = []; self.glow = {}; self.ember = {}; self.resetVis(); sfx('slide', 0.4); };
    if (this.undoFree > 0) { this.undoFree--; go_(); this.refreshBtns(); }
    else PF.ads.rewarded(function (ok) { if (ok) { self.undoFree += 3; self.refreshBtns(); go_(); } else toast('完整看完视频才能获得退一步'); });
  },
  nextBest: function () {
    var L = this.L, S = this.S;
    if (this.onPath >= 0 && this.onPath < L.sol.length) return Logic.dec(L.sol[this.onPath]);
    var key = Logic.key(S); if (this.plan && this.plan.key === key) return this.plan.mv;
    var r = Logic.solve(L, Logic.clone(S), Math.max(4, this.left()), 120000);
    var mv = r.ok && r.path.length ? Logic.dec(r.path[0]) : null; this.plan = { key: key, mv: mv }; return mv;
  },
  useHint: function () {
    if (this.ending || this.clock < this.busy) return; var self = this;
    var give = function () { var a = self.nextBest(); if (!a) { toast('这样走不通了，退一步试试'); return false; } self.hint = a; sfx('tap', 0.5); return true; };
    if (this.hintFree > 0) { if (give()) { this.hintFree--; this.refreshBtns(); } }
    else PF.ads.rewarded(function (ok) { if (ok) { self.hintFree += 3; self.refreshBtns(); give(); } else toast('完整看完视频才能获得提示'); });
  },
  sidebarReward: function () { toast('今天每关多 1 步'); },
  update: function (dt) {
    this.clock += dt; for (var i = this.q.length - 1; i >= 0; i--) if (this.q[i].at <= this.clock) { var f = this.q[i].fn; this.q.splice(i, 1); f(); }
    if (this.finale) this.finale.t += dt;
    this.amb += dt;
  },
  idle: function (dt) { this.amb = (this.amb || 0) + dt; if (this.finale) this.finale.t += dt; },
  titleUpdate: function (dt) {
    this.amb = (this.amb || 0) + dt; this.titleFw = (this.titleFw || 0) - dt;
    if (this.titleFw <= 0 && !modal) { this.titleFw = 0.9 + Math.random() * 0.8; var c = Math.random() < 0.5 ? FCOL[0].spark : (Math.random() < 0.5 ? FCOL[1].spark : [TEAL, '#bff', '#fff']); burst(80 + Math.random() * 560, SAFE_TOP + 120 + Math.random() * 180, 30, c, 300, 5, 90, true); }
  },
  drawStars: function (a) { var st = this.starsBg || [], t = this.amb || 0; for (var i = 0; i < st.length; i++) { var s = st[i]; ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 2 + s.p)); ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(s.x, s.y + SAFE_TOP * 0.3, s.s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
  /* 生肖烟花：按日期算出的生肖字，用一圈烟花点围出来 */
  drawZodiacFw: function (x, y, r, ch, t, a) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a == null ? 1 : a;
    var gg = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.3); gg.addColorStop(0, 'rgba(246,195,68,0.45)'); gg.addColorStop(1, 'rgba(246,195,68,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 0, 7); ctx.fill();
    for (var i = 0; i < 24; i++) { var an = i / 24 * Math.PI * 2 + t * 0.4, rr = r * (0.95 + 0.05 * Math.sin(t * 4 + i)); ctx.fillStyle = i % 3 === 0 ? TEAL : (i % 3 === 1 ? GOLD : '#ff6b7a'); ctx.beginPath(); ctx.arc(Math.cos(an) * rr, Math.sin(an) * rr, 3.6, 0, 7); ctx.fill(); ctx.globalAlpha = (a == null ? 1 : a) * 0.4; ctx.beginPath(); ctx.arc(Math.cos(an) * rr * 0.8, Math.sin(an) * rr * 0.8, 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = a == null ? 1 : a; }
    ctx.font = '900 ' + Math.round(r * 1.05) + 'px ' + GFONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(246,195,68,0.9)'; ctx.shadowBlur = 16; ctx.lineWidth = r * 0.14; ctx.strokeStyle = '#a0141f'; ctx.strokeText(ch, 0, r * 0.05); ctx.fillStyle = '#ffe9a8'; ctx.fillText(ch, 0, r * 0.05); ctx.shadowBlur = 0;
    ctx.restore();
  },
  titleDecor: function (t) {
    this.drawStars(0.9); var f = this.fest || festInfo(), y = Math.max(SAFE_TOP + 420, H * 0.42);
    ctx.font = 'bold 28px ' + FONT; var w = ctx.measureText(f.text).width + 60; ctx.fillStyle = 'rgba(160,20,40,0.92)'; rrect(W / 2 - w / 2, y, w, 54, 27); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    T(f.text, W / 2, y + 28, 28, '#fff3c4', 'center', false);
    var by = Math.min(H * 0.6, H - 430); this.drawZodiacFw(W - 92, by + 175, 52, f.show, t);
    T('烟花·' + f.show, W - 92, by + 175 + 80, 20, '#fff3c4', 'center', INK);
  },
  playLabel: function () { return PF.store.get('done_all', 0) && this.lvl >= LV.length ? '再放 · 第 ' + this.lvl + ' 夜' : '点炮 · 第 ' + this.lvl + ' 夜'; },
  bestText: function () { var n = 0, s = 0; for (var k in this.stars) { n++; s += this.stars[k]; } return n ? '已放完 ' + n + ' 夜 · 共 ' + s + ' 颗星' : ''; },
  /* ---------- 选关 ---------- */
  codexLabel: '选关',
  codexCells: function () { var out = [], n = LV.length, cw = 122, gx = 12, x0 = W / 2 - (cw * 5 + gx * 4) / 2, y0 = SAFE_TOP + 160, ch = Math.min(130, (SAFE_BOTTOM - y0 - 90) / 6 - 14); for (var i = 0; i < n; i++) out.push({ x: x0 + (i % 5) * (cw + gx), y: y0 + Math.floor(i / 5) * (ch + 14), w: cw, h: ch }); return out; },
  codex: function (t, k) {
    this.drawStars(0.6); T('选一夜放花炮', W / 2, SAFE_TOP + 60, 44, '#fff', 'center', INK); T('滑砖接引线，点响每一支花炮', W / 2, SAFE_TOP + 112, 24, GOLD, 'center', false);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], lv = i + 1, open = lv <= this.lvl, st = this.stars[lv] || 0, s = clamp(k * 1.3 - i * 0.012, 0, 1);
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = open ? (lv === this.lvl ? '#a0141f' : 'rgba(251,232,200,0.96)') : 'rgba(10,8,30,0.75)'; rrect(-c.w / 2, -c.h / 2, c.w, c.h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = open ? INK : 'rgba(255,255,255,0.3)'; ctx.stroke();
      if (open) {
        var L = LV[i], cur = lv === this.lvl, n = L.works.length, rs = Math.min(34, c.h * 0.36), gap = Math.min(24, (c.w - 30) / n);
        for (var q = 0; q < n; q++) drawRocket((q - (n - 1) / 2) * gap, -c.h * 0.06, rs, L.works[q].col, 0);
        T('' + lv, -c.w / 2 + 20, -c.h / 2 + 20, 22, '#fff', 'center', INK);
        T(L.R + '×' + L.C, c.w / 2 - 26, -c.h / 2 + 18, 15, cur ? '#fff' : INK, 'center', false);
        for (var j = 0; j < 3; j++) { ctx.fillStyle = j < st ? '#ffc531' : (cur ? 'rgba(255,255,255,0.35)' : 'rgba(18,13,46,0.22)'); starPath((j - 1) * 24, c.h / 2 - 14, 10, -Math.PI / 2); ctx.fill(); }
      } else drawLock(0, 4, 24);
      ctx.restore();
    }
  },
  codexButtons: function () { var self = this; return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i + 1 <= self.lvl) startRun({ level: i + 1 }); else toast('先放完前面几夜'); } }); }); },
  /* ---------- 渲染 ---------- */
  render: function (t) {
    var L = this.L, S = this.S, self = this, cs = this.cs, i;
    drawCover(IMG.bg_game); this.drawStars(0.5);
    T('第 ' + this.level_ + ' 夜 · 剩 ' + this.left() + ' 步', W / 2, this.hudY + 42, 36, this.left() <= 2 ? '#ffd0c0' : '#fff', 'center', INK);
    this.drawSky(t);
    if (this.tip) this.drawTip();
    var k = clamp(this.pop, 0, 1.2), bw = L.C * cs, bh = L.R * cs, rg = this.ring;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
    /* 青石院子底板 + 外圈摆放区 */
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(this.bx - rg + 4, this.by - rg + 10, bw + rg * 2, bh + rg * 2, 30); ctx.fill();
    var g = ctx.createLinearGradient(0, this.by - rg, 0, this.by + bh + rg); g.addColorStop(0, '#3e3a6a'); g.addColorStop(1, '#2a2650'); ctx.fillStyle = g; rrect(this.bx - rg, this.by - rg, bw + rg * 2, bh + rg * 2, 30); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(246,195,68,0.35)'; ctx.lineWidth = 2; rrect(this.bx - rg + 8, this.by - rg + 8, bw + rg * 2 - 16, bh + rg * 2 - 16, 24); ctx.stroke();
    ctx.fillStyle = '#1b1838'; rrect(this.bx - 6, this.by - 6, bw + 12, bh + 12, 14); ctx.fill();
    for (i = 0; i < L.R * L.C; i++) { var x = this.cx(i), y = this.cy(i); ctx.fillStyle = 'rgba(80,76,130,0.55)'; rrect(x - cs * 0.46, y - cs * 0.46, cs * 0.92, cs * 0.92, cs * 0.12); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; rrect(x - cs * 0.46, y - cs * 0.46, cs * 0.92, cs * 0.12, cs * 0.06); ctx.fill(); }
    /* 端点：火盆与花炮，各自用一小段引信接到棋盘边 */
    L.fires.forEach(function (e) { var p = self.endPos(e); rope(p.x, p.y, p.px, p.py, cs * 0.8, 0); drawBrazier(p.x, p.y, Math.min(rg * 1.05, cs * 0.85), e.col, t); });
    L.works.forEach(function (e, n) { var p = self.endPos(e); if (self.gone[n]) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, rg * 0.3, rg * 0.18, 0, 0, 7); ctx.fill(); return; } rope(p.x, p.y, p.px, p.py, cs * 0.8, 0); drawRocket(p.x, p.y, Math.min(rg * 0.92, cs * 0.78), e.col, p.rot); });
    /* 砖 */
    var downCell = this.down ? this.down.cell : -1;
    for (i = 0; i < this.ids.length; i++) {
      var id = this.ids[i]; if (!id) continue; var v = this.vis[id]; if (!v) continue;
      var hl = null; if (this.hint && this.hint.f === i) hl = 'rgba(246,195,68,' + (0.6 + 0.4 * Math.sin(t * 8)) + ')'; if (downCell === i && !Logic.fixed(this.dispG[i])) hl = 'rgba(255,255,255,0.85)';
      drawTile(this.dispG[i], v.x, v.y, cs, { sc: v.sc * clamp(k, 0, 1), glow: this.glow[i] || 0, ember: this.ember[i] || 0, hl: hl });
    }
    ctx.restore();
    if (this.hint) this.drawHint(t);
    for (i = 0; i < this.rockets.length; i++) { var rk = this.rockets[i]; drawRocket(rk.x, rk.y, Math.min(rg * 0.92, cs * 0.78), rk.col, rk.rot, { flame: 1 + Math.sin(t * 30) }); }
    if (this.finale) { var ft = this.finale.t; this.drawZodiacFw(W / 2, this.skyY + this.skyH / 2 + 6, 58 * clamp(ft * 2, 0, 1), this.finale.ch, t, clamp(2.2 - ft, 0, 1)); }
    var bs = [this.bUndo, this.bHint, this.bRe]; for (i = 0; i < bs.length; i++) if (bs[i]) T(bs[i].toolLabel, bs[i].x + bs[i].w / 2, bs[i].y + bs[i].h + 16, 22, '#fff', 'center', INK);
  },
  /* 天上：这一夜要点的花炮清单 */
  drawSky: function (t) {
    var L = this.L, y = this.skyY, n = L.works.length, self = this;
    ctx.fillStyle = 'rgba(18,13,46,0.55)'; rrect(30, y, W - 60, 64, 32); ctx.fill(); ctx.strokeStyle = 'rgba(246,195,68,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    T('今夜花炮', 104, y + 33, 24, GOLD, 'center', false);
    for (var i = 0; i < n; i++) { var x = 190 + i * 56, c = L.works[i].col; ctx.globalAlpha = this.gone[i] ? 0.35 : 1; drawRocket(x, y + 32, 46, c, 0); ctx.globalAlpha = 1; if (this.gone[i]) { ctx.strokeStyle = '#9dff9d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 12, y + 34); ctx.lineTo(x - 2, y + 46); ctx.lineTo(x + 16, y + 20); ctx.stroke(); } }
    var fl = L.fires.map(function (f) { return FCOL[f.col].name; }).join(' · ');
    T('★ ' + L.par + ' 步内三星', W - 118, y + 22, 20, GOLD, 'center', INK); T('火盆：' + fl, W - 118, y + 46, 18, '#fff3c4', 'center', INK);
  },
  drawHint: function (t) {
    var h = this.hint, b = Math.sin(t * 6) * 0.15, x1 = this.cx(h.f), y1 = this.cy(h.f), x2 = this.cx(h.t), y2 = this.cy(h.t);
    var mx = lerp(x1, x2, 0.5 + b), my = lerp(y1, y2, 0.5 + b), ang = Math.atan2(y2 - y1, x2 - x1), s = this.cs * 0.32;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ang); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(0, -s * 0.8); ctx.lineTo(0, -s * 0.35); ctx.lineTo(-s, -s * 0.35); ctx.lineTo(-s, s * 0.35); ctx.lineTo(0, s * 0.35); ctx.lineTo(0, s * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  },
  drawTip: function () {
    var a = TIPS[this.tip]; if (!a) return; var y = this.skyY + this.skyH - 70;
    ctx.fillStyle = 'rgba(18,13,46,0.94)'; rrect(36, y, W - 72, 80, 24); ctx.fill(); ctx.strokeStyle = 'rgba(246,195,68,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    T(a[0], W / 2, y + 23, 23, '#fff', 'center', false); T(a[1], W / 2, y + 55, 23, GOLD, 'center', false);
  },
  info: function () { if (!this.S) return null; var S = this.S, L = this.L, n = 0; for (var k = 0; k < L.works.length; k++) if (S.lit & (1 << k)) n++; return { level: this.level_, works: L.works.length, lit: n, shown: this.litN, moves: S.moves, budget: this.budget, par: L.par, left: this.left(), ended: this.ending, busy: this.clock < this.busy, onPath: this.onPath }; },
  tapFor: function (c) { return { a: 'tap', x: this.cx(c), y: this.cy(c) }; },
  dragFor: function (mv) { var x1 = this.cx(mv.f), y1 = this.cy(mv.f), x2 = this.cx(mv.t), y2 = this.cy(mv.t); return { a: 'drag', pts: [[x1, y1], [lerp(x1, x2, 0.5), lerp(y1, y2, 0.5)], [lerp(x1, x2, 0.8), lerp(y1, y2, 0.8)]] }; },
  bot: function (mode) {
    if (!this.S || this.ending || E.scene !== 'play' || this.clock < this.busy || this.left() <= 0) return null; var L = this.L, S = this.S, mv;
    if (mode === 'bad') { // 只做点不着花炮的挪法，直到步数用完
      var ms = Logic.moves(L, S); mv = null;
      for (var q = 0; q < ms.length; q++) { var m2 = ms[(q + S.moves * 3) % ms.length]; if (!Logic.preview(L, (function () { var T2 = Logic.clone(S), g = T2.g.split(''); g[m2.t] = g[m2.f]; g[m2.f] = '.'; T2.g = g.join(''); return T2; })())) { mv = m2; break; } }
      mv = mv || ms[0]; if (!mv) return null;
    } else { mv = this.nextBest(); if (!mv) return null; }
    return this.dragFor(mv);
  },
  /* 验证器：每关标准解按步数通关；开局没有已接通的花炮；端点不重叠；小关用 BFS 复核最少步数；生肖按日期计算 */
  verify: function () {
    var tot = LV.length, win = 0, noPre = 0, endsOK = true, optChecked = 0, optOK = 0, pars = [], two = 0, cross = 0, seqLv = 0, fixedLv = 0;
    for (var i = 0; i < tot; i++) {
      var L = LV[i], S = Logic.fresh(L), seen = {}, times = 0;
      if (!Logic.preview(L, Logic.fresh(L))) noPre++;
      L.fires.concat(L.works).forEach(function (e) { var c = Logic.endCell(L, e).cell; if (seen[c]) endsOK = false; seen[c] = 1; });
      if (L.g.length !== L.R * L.C) endsOK = false;
      for (var k = 0; k < L.sol.length; k++) { var mv = Logic.dec(L.sol[k]); if (!Logic.can(L, S, mv.f, mv.t)) break; if (Logic.apply(L, S, mv)) times++; }
      if (Logic.done(L, S) && S.moves === L.par && L.par <= L.budget) win++;
      if (L.par <= 7) { optChecked++; var r = Logic.solve(L, Logic.fresh(L), L.par, 400000); if (r.ok && r.path.length === L.par) optOK++; }
      pars.push(L.par); if (L.fires.length > 1) two++; if (/[+*]/.test(L.g)) cross++; if (times >= 2) seqLv++; if (/[A-P*]/.test(L.g)) fixedLv++;
    }
    var f1 = festInfo(new Date(2026, 11, 17)), f2 = festInfo(new Date(2027, 1, 5)), f3 = festInfo(new Date(2027, 1, 6)), f4 = festInfo(new Date(2028, 0, 30)), f5 = festInfo(new Date(2026, 6, 1));
    var festOk = f1.show === '羊' && f1.days === 50 && f2.phase === 'eve' && f2.show === '羊' && f3.zod === '羊' && f3.phase === 'new' && f4.zod === '猴' && f5.zod === '马';
    return { ok: win === tot && noPre === tot && endsOK && optOK === optChecked && festOk && tot >= 30, levels: tot, canonical_win: win, no_prelit: noPre, ends_ok: endsOK, opt_checked: optChecked, opt_proven: optOK,
      par_by_level: pars, two_color_levels: two, cross_levels: cross, multi_burn_levels: seqLv, fixed_levels: fixedLv, fest: [f1.text, f2.text, f3.text, f4.text, f5.text], festOk: festOk };
  }
};

boot();
