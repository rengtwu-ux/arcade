/* 萌星合成记 V1.0 - web */
var GAME_CFG = {"slug": "mengxing-merge", "title": "萌星合成记", "ruanzhu_name": "萌星合成记游戏软件", "short_name": "萌星合成记", "version": "1.0", "versionCode": 1, "package": "com.mengxing.hechengji.minigame", "owner": "", "ruanzhu_no": "", "web_slug": "mengxing-merge", "menuBg": "bg_menu", "images": ["bg_game.jpg", "bg_menu.jpg", "logo.png", "p01.png", "p02.png", "p03.png", "p04.png", "p05.png", "p06.png", "p07.png", "p08.png", "p09.png", "p10.png", "p11.png"], "audio": ["bgm", "drop", "merge1", "merge2", "merge3", "merge4", "bigmerge", "click", "combo", "warn", "over", "best", "tool", "unlock"], "about": "把相同的星球碰在一起，就能合成更大的星球。从小小的陨石一路合成到太阳，看看你能走多远！", "ads": {}, "intro16": "合成星球，一路合成到太阳", "intro60": "左右拖动瞄准，松手放下星球，两个相同的星球相碰就会合成更大的星球。从陨石一路合成到太阳，挑战最高分。", "genre": "休闲益智", "privacyPopup": false, "platformBuild": "web"};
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

/* ===== 萌星合成记：物理合成玩法（两个相同星球相碰，合成更大的星球） ===== */
var PLANETS = [
  { name: '陨石', r: 27, c: '#d08a4a', fact: '来自太空的小石块，冲进大气层燃烧时，就是我们看到的流星。' },
  { name: '小行星', r: 36, c: '#9c94c8', fact: '太阳系里的大多数小行星，都住在火星和木星之间的小行星带里。' },
  { name: '月球', r: 46, c: '#f1ead8', fact: '地球唯一的天然卫星，它总是用同一面对着地球。' },
  { name: '水星', r: 56, c: '#b9d0d8', fact: '离太阳最近的行星，绕太阳一圈只需要88天。' },
  { name: '火星', r: 67, c: '#e0533a', fact: '红色的星球，表面有太阳系中最高的火山——奥林帕斯山。' },
  { name: '金星', r: 80, c: '#f3c64a', fact: '夜空中最亮的行星，被厚厚的云层包裹着，非常炎热。' },
  { name: '地球', r: 93, c: '#3aa0f0', fact: '我们的家园，目前唯一已知存在生命的星球。' },
  { name: '海王星', r: 108, c: '#4a72e8', fact: '离太阳最远的行星，上面刮着太阳系最猛烈的大风。' },
  { name: '土星', r: 124, c: '#f2c58a', fact: '拥有美丽光环的行星，它的平均密度比水还小。' },
  { name: '木星', r: 142, c: '#e09a5a', fact: '太阳系最大的行星，著名的大红斑是一场持续几百年的风暴。' },
  { name: '太阳', r: 165, c: '#ffb020', fact: '太阳系的中心，一颗会发光发热的恒星，最终形态！两个太阳相碰会变成超新星。' }
];
var SPAWN_W = [30, 28, 22, 13, 7];
var Game = {
  bodies: [], L: 24, R: 696, F: 1200, dropY: 300, dangerY: 360, aimX: 360, cur: 0, next: 0, cool: 0, dangerT: 0, warnT: 0, combo: 0, comboT: 0,
  maxRun: 0, tools: { hammer: 1, shake: 1, swap: 1 }, hammerMode: false, stars: [], acc: 0, drops: 0, unlockShow: null,
  init: function () {
    this.maxLv = PF.store.get('maxlv', 0);
    for (var i = 0; i < 60; i++) this.stars.push({ x: Math.random() * 720, y: Math.random() * 2000, p: Math.random() * 6, r: Math.random() * 1.8 + 0.6 });
  },
  layoutPlay: function () {
    var top = SAFE_TOP;
    this.F = SAFE_BOTTOM - 150;                                   // 容器贴底，长屏多出的高度留在顶部
    this.dangerY = Math.max(top + 236, this.F - 1080); this.dropY = this.dangerY - 68;
    this.L = 24; this.R = 696;
  },
  rollLevel: function () {
    var maxSpawn = Math.min(4, Math.max(2, this.maxRun - 1)), tot = 0, i;
    for (i = 0; i <= maxSpawn; i++) tot += SPAWN_W[i];
    var r = Math.random() * tot; for (i = 0; i <= maxSpawn; i++) { r -= SPAWN_W[i]; if (r <= 0) return i; } return 0;
  },
  start: function () {
    this.layoutPlay(); this.bodies = []; this.maxRun = 0; this.cool = 0.3; this.dangerT = 0; this.combo = 0; this.comboT = 0; this.drops = 0; this.hammerMode = false;
    var bonus = PF.store.get('side_day', '') === new Date().toDateString() ? 1 : 0;
    this.tools = { hammer: 1 + bonus, shake: 1 + bonus, swap: 1 + bonus };
    this.cur = 0; this.next = this.rollLevel(); this.aimX = 360; this.holdS = 0; tween(this, { holdS: 1 }, 0.3, 'outBack');
  },
  sidebarReward: function () {},
  buttons: function () {
    var self = this, y = this.F + 22, sz = 104, gap = 40, x0 = W / 2 - (sz * 3 + gap * 2) / 2;
    function tool(key, label, icon, i, fn) {
      var b = Button({ name: 'tool_' + key, x: x0 + i * (sz + gap), y: y, w: sz, h: sz, round: true, color: ['orange', 'blue', 'purple'][i], icon: icon, badge: self.tools[key], toolLabel: label,
        onTap: function () {
          if (self.tools[key] > 0) { fn(); }
          else if (PF.ads.canReward()) { PF.ads.rewarded(function (ok) { if (ok) { self.tools[key]++; b.badge = self.tools[key]; toast(label + ' +1'); } else toast('完整观看视频才能获得道具'); }); }
          else toast('道具已用完');
        } });
      return b;
    }
    this.btnHammer = tool('hammer', '锤子', drawHammer, 0, function () { self.hammerMode = !self.hammerMode; if (self.hammerMode) toast('点击要敲碎的星球'); });
    this.btnShake = tool('shake', '摇一摇', drawShake, 1, function () { self.useTool('shake'); self.doShake(); });
    this.btnSwap = tool('swap', '换一换', drawSwap, 2, function () { self.useTool('swap'); var o = self.cur; self.cur = self.next; self.next = o === self.cur ? self.rollLevel() : o; self.holdS = 0.3; tween(self, { holdS: 1 }, 0.35, 'outBack'); sfx('tool'); });
    return [this.btnHammer, this.btnShake, this.btnSwap];
  },
  useTool: function (k) { this.tools[k]--; var b = { hammer: this.btnHammer, shake: this.btnShake, swap: this.btnSwap }[k]; if (b) b.badge = this.tools[k]; },
  doShake: function () {
    for (var i = 0; i < this.bodies.length; i++) { var b = this.bodies[i]; b.vy -= rnd(500, 900); b.vx += rnd(-260, 260); }
    shake(18); sfx('tool'); buzz();
  },
  touchStart: function (p) { if (!this.hammerMode) this.aimX = p.x; },
  touchMove: function (p, down) { if (down && !this.hammerMode) this.aimX = p.x; },
  touchEnd: function (p) {
    if (this.hammerMode) {
      for (var i = this.bodies.length - 1; i >= 0; i--) { var b = this.bodies[i]; if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + 10) { this.smash(i); this.hammerMode = false; this.useTool('hammer'); return; } }
      return;
    }
    if (p.y < this.dropY - 120 || p.y > this.F + 10) return;
    this.aimX = p.x; this.drop();
  },
  smash: function (i) {
    var b = this.bodies[i]; this.bodies.splice(i, 1);
    burst(b.x, b.y, 30, [PLANETS[b.lv].c, '#fff', '#ffd84d'], 420, 9, 600); ring(b.x, b.y, b.r * 0.5, b.r * 1.8, '#fff', 0.4, 12); shake(10); sfx('tool'); buzz();
  },
  canDrop: function () { return this.cool <= 0; },
  drop: function () {
    if (!this.canDrop()) return;
    var r = PLANETS[this.cur].r, x = clamp(this.aimX, this.L + r, this.R - r);
    this.bodies.push({ x: x, y: this.dropY, vx: 0, vy: 260, r: r, lv: this.cur, s: 1, rot: 0, age: 0, sq: 0, mg: false });
    this.maxRun = Math.max(this.maxRun, this.cur); this.drops++;
    this.cur = this.next; this.next = this.rollLevel(); this.cool = 0.5; this.holdS = 0; tween(this, { holdS: 1 }, 0.35, 'outBack', 0.15);
    sfx('drop', 0.7);
  },
  revive: function () {
    for (var i = this.bodies.length - 1; i >= 0; i--) { var b = this.bodies[i]; if (b.y - b.r < this.dangerY + 300) { burst(b.x, b.y, 14, [PLANETS[b.lv].c, '#fff'], 300, 7, 300); this.bodies.splice(i, 1); } }
    this.dangerT = 0; this.cool = 0.6; ring(W / 2, this.dangerY + 150, 40, 500, '#7dff9a', 0.6, 16); sfx('unlock');
  },
  canRevive: function () { return true; },
  merge: function (a, b) {
    var lv = a.lv;
    a.mg = b.mg = true;
    var mx = (a.x * a.r * a.r + b.x * b.r * b.r) / (a.r * a.r + b.r * b.r), my = (a.y * a.r * a.r + b.y * b.r * b.r) / (a.r * a.r + b.r * b.r);
    var self = this;
    tween(a, { x: mx, y: my }, 0.07, 'linear'); tween(b, { x: mx, y: my }, 0.07, 'linear', 0, function () {
      self.bodies.splice(self.bodies.indexOf(a), 1); self.bodies.splice(self.bodies.indexOf(b), 1);
      self.comboT < 0.9 ? self.combo++ : self.combo = 1; self.comboT = 0;
      if (lv === PLANETS.length - 1) {   // 超新星
        var pts = 500 * self.combo; E.score += pts; floatText(mx, my - 40, '超新星！+' + pts, '#ffd84d', 56, 1.4);
        burst(mx, my, 120, ['#ffd84d', '#ff7a3d', '#fff', '#ff5fa2', '#7de3ff'], 900, 12, 200, true); ring(mx, my, 40, 700, '#fff', 0.8, 24); ring(mx, my, 20, 500, '#ffd84d', 0.6, 18);
        flash(1); shake(34); sfx('bigmerge'); buzz(); return;
      }
      var nl = lv + 1, nb = { x: mx, y: my, vx: (a.vx + b.vx) / 2, vy: Math.min(a.vy, b.vy) * 0.5 - 120, r: PLANETS[nl].r, lv: nl, s: 0.45, rot: 0, age: 0.2, sq: 0, mg: false };
      self.bodies.push(nb); tween(nb, { s: 1 }, 0.38, 'outBack');
      var pts = (nl + 1) * (nl + 2) * (1 + 0.25 * (self.combo - 1)) | 0; E.score += pts;
      floatText(mx, my - nb.r * 0.6, '+' + pts, '#fff', 34 + nl * 3);
      if (self.combo >= 2) { floatText(W / 2, self.dangerY + 80, '连击 ×' + self.combo, '#ffd84d', 54 + Math.min(self.combo, 6) * 4, 1.1); sfx('combo', 0.8); }
      var col = PLANETS[nl].c; burst(mx, my, 16 + nl * 4, [col, '#fff', PLANETS[lv].c], 260 + nl * 40, 6 + nl * 0.6, 0, true);
      ring(mx, my, nb.r * 0.6, nb.r * 1.9, col, 0.45, 8 + nl); ring(mx, my, nb.r * 0.3, nb.r * 1.3, '#fff', 0.3, 6);
      shake(3 + nl * 1.6); sfx('merge' + Math.min(4, 1 + (nl / 3 | 0)), 0.9); if (nl >= 6) { buzz(); flash(0.25); }
      if (nl >= 9) sfx('bigmerge', 0.7);
      self.maxRun = Math.max(self.maxRun, nl);
      if (nl > self.maxLv) { self.maxLv = nl; PF.store.set('maxlv', nl); if (nl >= 3) { self.unlockShow = { lv: nl, t: 0, k: 0 }; tween(self.unlockShow, { k: 1 }, 0.5, 'outBack'); sfx('unlock'); } }
    });
  },
  step: function (h) {
    var bs = this.bodies, g = 1900, n = bs.length, i, j, a, b;
    for (i = 0; i < n; i++) {
      a = bs[i]; if (a.mg) continue; a.age += h; a.vy += g * h; a.vx *= 0.998; a.x += a.vx * h; a.y += a.vy * h; a.rot += a.vx * h / a.r; a.sq = Math.max(0, a.sq - h * 4);
      var rr = a.r * a.s;
      if (a.x - rr < this.L) { a.x = this.L + rr; a.vx = Math.abs(a.vx) * 0.25; }
      if (a.x + rr > this.R) { a.x = this.R - rr; a.vx = -Math.abs(a.vx) * 0.25; }
      if (a.y + rr > this.F) { if (a.vy > 380) a.sq = Math.min(1, a.vy / 1200); a.y = this.F - rr; a.vy = -a.vy * 0.12; a.vx *= 0.94; }
    }
    for (var it = 0; it < 3; it++) {
      for (i = 0; i < n; i++) {
        a = bs[i]; if (a.mg) continue;
        for (j = i + 1; j < n; j++) {
          b = bs[j]; if (b.mg) continue;
          var dx = b.x - a.x, dy = b.y - a.y, ra = a.r * a.s, rb = b.r * b.s, md = ra + rb, d2 = dx * dx + dy * dy;
          if (d2 >= md * md) continue;
          var d = Math.sqrt(d2) || 0.01;
          if (a.lv === b.lv && a.age > 0.04 && b.age > 0.04 && a.s > 0.9 && b.s > 0.9) { this.merge(a, b); break; }
          var nx = dx / d, ny = dy / d, ov = md - d, ma = ra * ra, mb = rb * rb, inv = 1 / (ma + mb);
          a.x -= nx * ov * mb * inv; a.y -= ny * ov * mb * inv; b.x += nx * ov * ma * inv; b.y += ny * ov * ma * inv;
          var vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn < 0) {
            var jn = -(1.15) * vn / (1 / ma + 1 / mb);
            a.vx -= jn * nx / ma; a.vy -= jn * ny / ma; b.vx += jn * nx / mb; b.vy += jn * ny / mb;
            if (-vn > 420) { a.sq = Math.max(a.sq, Math.min(0.7, -vn / 1600)); b.sq = Math.max(b.sq, Math.min(0.7, -vn / 1600)); }
            var tx = -ny, ty = nx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty, f = vt * 0.04;
            a.vx += tx * f; a.vy += ty * f; b.vx -= tx * f; b.vy -= ty * f;
          }
        }
      }
    }
  },
  update: function (dt) {
    this.cool -= dt; this.comboT += dt; if (this.comboT > 0.9 && this.combo) this.combo = 0;
    this.acc += dt; var h = 1 / 120; while (this.acc >= h) { this.step(h); this.acc -= h; }
    if (this.unlockShow) { this.unlockShow.t += dt; if (this.unlockShow.t > 2.2) this.unlockShow = null; }
    // 危险线判定
    var over = false, near = false;
    for (var i = 0; i < this.bodies.length; i++) { var b = this.bodies[i]; if (b.age < 1.2 || b.mg) continue; var top = b.y - b.r * b.s; if (top < this.dangerY) over = true; if (top < this.dangerY + 90) near = true; }
    this.near = near;
    if (over) { var before = Math.ceil(3 - this.dangerT); this.dangerT += dt; var after = Math.ceil(3 - this.dangerT); if (after !== before && after > 0) sfx('warn', 0.6); if (this.dangerT > 3) gameOver({ extra: this.overExtra.bind(this) }); }
    else this.dangerT = Math.max(0, this.dangerT - dt * 2);
  },
  overExtra: function (x, y) {
    var lv = this.maxRun; T('本局最大星球', x - 60, y, 28, NAVY, 'center', false);
    drawImg(IMG['p' + (lv < 9 ? '0' : '') + (lv + 1)], x + 120, y, 76, 76); T(PLANETS[lv].name, x + 120, y + 56, 24, '#7a4b12', 'center', false);
  },
  idle: function (dt) {},
  img: function (lv) { return IMG['p' + (lv < 9 ? '0' : '') + (lv + 1)]; },
  render: function (t) {
    drawCover(IMG.bg_game);
    for (var i = 0; i < this.stars.length; i++) { var s = this.stars[i], y = (s.y + t * 6) % H; ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + s.p)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 玻璃容器
    var L = this.L - 8, R = this.R + 8, top = this.dangerY - 30, F = this.F + 10;
    var g = ctx.createLinearGradient(0, top, 0, F); g.addColorStop(0, 'rgba(120,140,255,0.06)'); g.addColorStop(1, 'rgba(120,160,255,0.22)');
    ctx.fillStyle = g; rrect(L, top, R - L, F - top, 30); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(190,210,255,0.55)'; rrect(L, top, R - L, F - top, 30); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; rrect(L + 14, top + 20, 18, F - top - 60, 9); ctx.fill();
    // 危险线
    var dangerOn = this.near || this.dangerT > 0, pulse = dangerOn ? 0.55 + 0.45 * Math.sin(t * 12) : 0.35;
    ctx.setLineDash([18, 14]); ctx.lineWidth = 5; ctx.strokeStyle = dangerOn ? 'rgba(255,70,90,' + pulse + ')' : 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.moveTo(L + 10, this.dangerY); ctx.lineTo(R - 10, this.dangerY); ctx.stroke(); ctx.setLineDash([]);
    // 瞄准线 + 手里的星球
    if (E.scene === 'play' && !this.hammerMode) {
      var r = PLANETS[this.cur].r, ax = clamp(this.aimX, this.L + r, this.R - r);
      ctx.setLineDash([10, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,' + (this.canDrop() ? 0.45 : 0.15) + ')';
      ctx.beginPath(); ctx.moveTo(ax, this.dropY + r); ctx.lineTo(ax, this.F); ctx.stroke(); ctx.setLineDash([]);
      var hs = this.holdS, bob = Math.sin(t * 4) * 4;
      drawImg(this.img(this.cur), ax, this.dropY + bob, r * 2 * hs, r * 2 * hs, Math.sin(t * 2) * 0.1, this.canDrop() ? 1 : 0.6);
    }
    // 星球
    for (i = 0; i < this.bodies.length; i++) {
      var b = this.bodies[i], sq = b.sq, d = b.r * 2 * b.s;
      ctx.save(); ctx.translate(b.x, b.y + b.r * b.s * sq * 0.12); ctx.scale(1 + 0.14 * sq, 1 - 0.14 * sq); ctx.rotate(b.rot * 0.25);
      if (this.hammerMode) { ctx.shadowColor = '#ff5a5a'; ctx.shadowBlur = 16 + Math.sin(t * 8) * 8; }
      var im = this.img(b.lv); if (im) ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore(); ctx.shadowBlur = 0;
    }
    if (this.dangerT > 0) { var left = Math.ceil(3 - this.dangerT); ctx.save(); ctx.translate(W / 2, this.dangerY + 130); var sc = 1 + (1 - ((3 - this.dangerT) % 1)) * 0.4; ctx.scale(sc, sc); T('' + left, 0, 0, 110, '#ff4d6a'); ctx.restore(); T('星球快溢出啦！', W / 2, this.dangerY + 230, 32, '#ffd0d6'); }
    // HUD
    var hy = SAFE_TOP + 42;
    T('' + E.score, W / 2, hy, 64, '#ffd84d'); T('最高  ' + Math.max(E.best, E.score), W / 2, hy + 52, 24, '#fff', 'center', NAVY);
    var nx = W - 84, ny = SAFE_TOP + 42; ctx.fillStyle = 'rgba(16,36,94,0.6)'; ctx.beginPath(); ctx.arc(nx, ny, 50, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
    var nr = Math.min(38, PLANETS[this.next].r); drawImg(this.img(this.next), nx, ny - 4, nr * 2, nr * 2); T('下一个', nx, ny + 62, 20, '#fff', 'center', NAVY);
    if (this.btnHammer) for (var k = 0; k < 3; k++) { var tb = [this.btnHammer, this.btnShake, this.btnSwap][k]; T(tb.toolLabel, tb.x + tb.w / 2, tb.y + tb.h + 18, 20, '#fff', 'center', NAVY); }
    if (E.plays <= 2 && this.drops < 2 && E.scene === 'play') { var hx = W / 2 + Math.sin(t * 2.4) * 160; ctx.globalAlpha = 0.9; T('左右拖动瞄准，松手放下星球', W / 2, this.dangerY + 300, 30, '#fff'); drawHand(hx, this.dropY + 70); ctx.globalAlpha = 1; }
    if (this.hammerMode) T('点击一个星球把它敲碎', W / 2, this.dangerY + 60, 30, '#ffd0d6');
    if (this.unlockShow) {
      var u = this.unlockShow, k2 = u.k, a = clamp(Math.min(u.t / 0.2, (2.2 - u.t) / 0.4), 0, 1); ctx.globalAlpha = a;
      ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(k2, k2);
      ctx.fillStyle = 'rgba(16,36,94,0.88)'; rrect(-230, -120, 460, 240, 40); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd84d'; ctx.stroke();
      ctx.rotate(0); T('解锁新星球！', 0, -80, 36, '#ffd84d'); drawImg(this.img(u.lv), -110, 25, 120, 120, Math.sin(t * 3) * 0.1); T(PLANETS[u.lv].name, 60, 10, 52, '#fff'); T('已收录到图鉴', 60, 66, 24, '#c8d4ff', 'center', false);
      ctx.restore(); ctx.globalAlpha = 1;
    }
  },
  titleDecor: function (t) {
    for (var i = 0; i < 18; i++) { var s = this.stars[i], x = (s.x + t * 10) % 720, y = (s.y * 0.6) % H; var a = Math.abs(Math.sin(t * 2 + s.p)); ctx.globalAlpha = a; ctx.fillStyle = '#fff8c0'; starPath(x, y, 3 + 5 * a, t); ctx.fill(); }
    ctx.globalAlpha = 1;
    var k = (t * 0.35) % 3; if (k < 1) { var sx = 760 - k * 900, sy = 120 + k * 400; var g = ctx.createLinearGradient(sx, sy, sx + 160, sy - 70); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 160, sy - 70); ctx.stroke(); }
  },
  codex: function (t, k) {
    T('星球图鉴', W / 2, SAFE_TOP + 44, 52, '#ffd84d'); T('已收集 ' + (this.maxLv + 1) + ' / ' + PLANETS.length, W / 2, SAFE_TOP + 100, 26, '#fff', 'center', NAVY);
    var cs = this.codexCells();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], open = i <= this.maxLv, s = EASE.outBack(clamp(k * 1.6 - i * 0.05, 0, 1));
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s); ctx.translate(-c.w / 2, -c.h / 2);
      ctx.fillStyle = open ? 'rgba(255,248,236,0.95)' : 'rgba(255,255,255,0.15)'; rrect(0, 0, c.w, c.h, 24); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = open ? NAVY : 'rgba(255,255,255,0.3)'; ctx.stroke();
      var im = this.img(i);
      if (open) drawImg(im, c.w / 2, c.h / 2 - 16, 120, 120, Math.sin(t * 2 + i) * 0.08);
      else { ctx.globalAlpha = 0.35; ctx.filter = 'brightness(0)'; drawImg(im, c.w / 2, c.h / 2 - 16, 120, 120); ctx.filter = 'none'; ctx.globalAlpha = 1; T('?', c.w / 2, c.h / 2 - 16, 56, '#fff', 'center', false); }
      T(open ? PLANETS[i].name : '未解锁', c.w / 2, c.h - 30, 28, open ? NAVY : 'rgba(255,255,255,0.7)', 'center', false);
      T('Lv.' + (i + 1), 34, 26, 20, open ? '#ff8a1a' : 'rgba(255,255,255,0.5)', 'center', false);
      ctx.restore();
    }
    T('点击已解锁的星球查看介绍', W / 2, Math.min(SAFE_BOTTOM - 30, cs[cs.length - 1].y + cs[0].h + 50), 24, '#fff', 'center', NAVY, 'normal');
  },
  codexCells: function () {
    var out = [], cw = 200, ch = 200, gx = 20, x0 = W / 2 - (cw * 3 + gx * 2) / 2, y0 = SAFE_TOP + 150, gy = Math.min(24, (SAFE_BOTTOM - y0 - 80 - ch * 4) / 3);
    for (var i = 0; i < PLANETS.length; i++) out.push({ x: x0 + (i % 3) * (cw + gx), y: y0 + Math.floor(i / 3) * (ch + gy), w: cw, h: ch });
    return out;
  },
  codexButtons: function () {
    var self = this;
    return this.codexCells().map(function (c, i) { return Button({ name: 'cell' + i, x: c.x, y: c.y, w: c.w, h: c.h, draw: true, onTap: function () { if (i <= self.maxLv) openModal(textModal(PLANETS[i].name, PLANETS[i].fact + '\n\n合成方式：两个' + (i ? PLANETS[i - 1].name : '陨石') + (i ? '相碰合成' : '随机掉落') + '\n大小等级：第 ' + (i + 1) + ' 级')); else toast('继续合成来解锁吧'); } }); });
  },
  info: function () { return { bodies: this.bodies.length, maxRun: this.maxRun, danger: this.dangerT, canDrop: this.canDrop(), drops: this.drops }; },
  bot: function (mode) {
    if (!this.canDrop()) return null;
    var r = PLANETS[this.cur].r, x;
    if (mode === 'bad') {   // 故意堆高：找最高的、且旁边没有同级星球的位置
      var bx2 = W / 2, by2 = 1e9;
      for (var c2 = 0; c2 < 16; c2++) { var cx2 = this.L + r + (this.R - this.L - 2 * r) * c2 / 15, surf2 = this.F, same = false;
        for (var j2 = 0; j2 < this.bodies.length; j2++) { var o2 = this.bodies[j2]; if (Math.abs(o2.x - cx2) < o2.r + r + 6) { surf2 = Math.min(surf2, o2.y - o2.r); if (o2.lv === this.cur) same = true; } }
        if (!same && surf2 < by2) { by2 = surf2; bx2 = cx2; } }
      x = bx2;
    }
    else {
      var best = null;
      for (var i = 0; i < this.bodies.length; i++) { var b = this.bodies[i]; if (b.lv === this.cur && !b.mg && (!best || b.y - b.r < best.y - best.r)) best = b; }
      if (best) x = best.x;
      else { var bx = W / 2, by = -1; for (var c = 0; c < 12; c++) { var cx = this.L + r + (this.R - this.L - 2 * r) * c / 11, surf = this.F; for (var j = 0; j < this.bodies.length; j++) { var o = this.bodies[j]; if (Math.abs(o.x - cx) < o.r + r) surf = Math.min(surf, o.y - o.r); } if (surf > by) { by = surf; bx = cx; } } x = bx; }
    }
    var y = this.dropY + 200; return { a: 'drag', pts: [[x, y], [x, y + 2]] };
  }
};
function drawHammer(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6); ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; rrect(-s * 0.07, -s * 0.1, s * 0.14, s * 0.55, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#dfe6f0'; rrect(-s * 0.32, -s * 0.36, s * 0.64, s * 0.28, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }
function drawShake(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; rrect(-s * 0.2, -s * 0.34, s * 0.4, s * 0.68, 8); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (var k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.arc(k * s * 0.08, 0, s * 0.42, k > 0 ? -0.5 : Math.PI - 0.5, k > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke(); } ctx.lineCap = 'butt'; ctx.restore(); }
function drawSwap(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, s * 0.3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s * 0.3, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 0.36, -s * 0.22); ctx.lineTo(s * 0.18, -s * 0.02); ctx.lineTo(s * 0.4, s * 0.02); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.22); ctx.lineTo(-s * 0.18, s * 0.02); ctx.lineTo(-s * 0.4, -s * 0.02); ctx.closePath(); ctx.fill(); ctx.lineCap = 'butt'; ctx.restore(); }
function drawHand(x, y) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 4; rrect(-14, -40, 28, 60, 14); ctx.fill(); ctx.stroke(); rrect(-30, 0, 64, 52, 22); ctx.fill(); ctx.stroke(); ctx.restore(); }

boot();
