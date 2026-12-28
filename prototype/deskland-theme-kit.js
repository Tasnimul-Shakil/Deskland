'use strict';
/*
 * Deskland shared lightweight adaptive 2D theme kit.
 * Designed for 30fps on integrated graphics:
 * - Caches static/field layers to an offscreen canvas.
 * - Rebuilds the static layer only on resize, seed change, parameter change,
 *   icon layout change, or when share.js sets cacheOK = false.
 * - Exposes DesklandKit.start(def) compatible with host/DesktopHost.cs,
 *   prototype/settings.html (?preview=1), and prototype/share.js.
 */
(function () {
  const QS = new URLSearchParams(location.search);
  const WALL = QS.has('wallpaper');
  const PREVIEW = QS.has('preview');

  function mulberry32(a) {
    let s = a | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash2(ix, iy, seed) {
    let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function smooth(t) { return t * t * (3 - 2 * t); }

  function vnoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth(x - ix), fy = smooth(y - iy);
    const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  }

  function fbm(x, y, seed, octaves) {
    let v = 0, amp = 0.5, freq = 1, norm = 0;
    const n = octaves || 4;
    for (let i = 0; i < n; i++) {
      v += amp * vnoise(x * freq, y * freq, seed + i * 101);
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return v / norm;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { const u = 1 - clamp(t, 0, 1); return 1 - u * u * u; }

  // Compute smooth metaball-like field and distance to nearest icon center.
  function computeField(x, y, list, sigma) {
    if (!list || !list.length) return { field: 0, dist: 1e6, cx: x, cy: y };
    const inv = 1 / Math.max(16, sigma);
    let field = 0, minD = 1e6, ncx = x, ncy = y;
    for (let i = 0; i < list.length; i++) {
      const ic = list[i];
      const cx = ic.x + ic.w * 0.5;
      const cy = ic.y + ic.h * 0.5;
      const dx = x - cx, dy = y - cy;
      // Approximate rounded box distance for cleaner clusters.
      const rx = Math.max(0, Math.abs(dx) - ic.w * 0.28);
      const ry = Math.max(0, Math.abs(dy) - ic.h * 0.28);
      const d = Math.hypot(rx, ry);
      if (d < minD) { minD = d; ncx = cx; ncy = cy; }
      const u = d * inv;
      if (u < 3.2) field += Math.exp(-u * u * 1.15);
    }
    return { field, dist: minD, cx: ncx, cy: ncy };
  }

  // Group nearby icons into soft organic cluster hulls/anchors (fast, good for halos/stones/mounds).
  function clusterIcons(list, radius) {
    const out = [];
    if (!list || !list.length) return out;
    for (let i = 0; i < list.length; i++) {
      const ic = list[i];
      out.push({
        x: ic.x + ic.w * 0.5,
        y: ic.y + ic.h * 0.5,
        w: ic.w,
        h: ic.h,
        r: Math.max(ic.w, ic.h) * 0.55 + radius * 0.65
      });
    }
    return out;
  }

  // Build sample icons when viewed directly in a browser (outside host/settings).
  function makeSampleIcons(w, h) {
    const r = [];
    const cell = (c, row) => ({ x: 18 + c * 76, y: 18 + row * 100, w: 72, h: 88 });
    for (let row = 0; row < Math.min(6, Math.max(2, Math.floor((h - 90) / 100))); row++) r.push(cell(0, row));
    for (let row = 0; row < Math.min(4, Math.max(1, Math.floor((h - 90) / 100))); row++) r.push(cell(1, row));
    if (w > 780) {
      const rc = Math.max(3, Math.floor((w - 110) / 76));
      r.push(cell(rc - 1, 0), cell(rc, 0), cell(rc - 1, 1));
      if (h > 500) r.push(cell(Math.floor(rc * 0.5), 1), cell(Math.floor(rc * 0.5) + 1, 1));
    }
    return r;
  }

  // Shared globals expected by prototype/share.js.
  window.CELL_W = 76;
  window.CELL_H = 100;
  window.GRID_X0 = 4;
  window.GRID_Y0 = 6;
  window.TASKBAR = 48;
  window.WALL = WALL;
  window.PREVIEW = PREVIEW;

  function installStyles(bg) {
    const st = document.createElement('style');
    st.textContent = `
      * { box-sizing: border-box; }
      html, body { margin: 0; height: 100%; overflow: hidden; background: ${bg}; }
      #art { position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; }
      #ghosts { position: fixed; inset: 0; pointer-events: none; display: none; }
      body.preview #ghosts { display: block; }
      .ghost { position: absolute; }
      .ghost i {
        position: absolute; left: 50%; top: 4px; width: 48px; height: 48px; margin-left: -24px;
        border-radius: 9px; background: rgba(255,255,255,.88);
        box-shadow: 0 3px 10px rgba(0,0,0,.28);
      }
      .ghost b {
        position: absolute; left: 14%; right: 14%; top: 60px; height: 10px;
        border-radius: 5px; background: rgba(255,255,255,.78);
        box-shadow: 0 1px 4px rgba(0,0,0,.35);
      }
      #demoIcons { position: fixed; inset: 0; pointer-events: none; display: none; }
      body.demo #demoIcons { display: block; }
      .demo-ic {
        position: absolute; display: flex; flex-direction: column; align-items: center;
        padding-top: 4px; opacity: .94;
      }
      .demo-ic i {
        width: 44px; height: 44px; border-radius: 10px;
        background: linear-gradient(155deg, rgba(255,255,255,.92), rgba(226,236,248,.78));
        box-shadow: 0 4px 12px rgba(0,0,0,.32);
      }
      .demo-ic b {
        margin-top: 8px; width: 52px; height: 8px; border-radius: 4px;
        background: rgba(255,255,255,.82); box-shadow: 0 1px 4px rgba(0,0,0,.5);
      }
    `;
    document.head.appendChild(st);
  }

  function start(def) {
    installStyles(def.bg || '#0b101b');
    const cv = document.getElementById('art');
    const ctx = cv.getContext('2d', { alpha: false });
    window.cv = cv;

    const defaults = Object.assign({ adaptive: 1 }, def.defaults || {});
    const P = Object.assign({}, defaults);
    let seed = typeof def.initialSeed === 'number' ? def.initialSeed : 202612;

    const staticCv = document.createElement('canvas');
    const staticCtx = staticCv.getContext('2d');

    window.W = 1280;
    window.H = 720;
    window.icons = [];
    window.paused = false;
    window.frameN = 0;
    window.cacheOK = false;

    let displayIcons = [];
    let morphFrom = [];
    let morphTo = [];
    let morphT0 = -1e9;
    const MORPH_MS = def.morphMs || 1100;
    let lastDraw = 0;
    let iconsSeen = !(WALL || PREVIEW);
    let animTime = 0;
    let lastWall = performance.now();
    let staticSeed = seed;
    let staticKey = '';

    function activeIcons() {
      return P.adaptive === 0 ? [] : displayIcons;
    }

    function snapshotIcons(list) {
      return (list || []).map(ic => ({ x: ic.x, y: ic.y, w: ic.w, h: ic.h }));
    }

    function computeStaticKey() {
      const act = activeIcons();
      const iconSig = act.length + ':' + act.map(i => Math.round(i.x / 4) + ',' + Math.round(i.y / 4)).join(';');
      return [
        cv.width, cv.height, cv._scale || 1, seed, P.adaptive,
        JSON.stringify(P), iconSig
      ].join('|');
    }

    function updateMorph(now) {
      if (morphT0 < 0) return false;
      const p = (now - morphT0) / MORPH_MS;
      if (p >= 1) {
        displayIcons = snapshotIcons(morphTo);
        morphT0 = -1e9;
        window.cacheOK = false;
        return true;
      }
      const e = easeOutCubic(p);
      const out = [];
      const n = Math.max(morphFrom.length, morphTo.length);
      for (let i = 0; i < n; i++) {
        const a = morphFrom[i], b = morphTo[i];
        if (a && b) {
          out.push({
            x: lerp(a.x, b.x, e),
            y: lerp(a.y, b.y, e),
            w: lerp(a.w, b.w, e),
            h: lerp(a.h, b.h, e)
          });
        } else if (b) {
          out.push({ x: b.x, y: b.y, w: b.w * e, h: b.h * e });
        }
      }
      displayIcons = out;
      return true;
    }

    function resize() {
      const box = cv.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      const cssW = box.width || innerWidth || 1280;
      const cssH = box.height || innerHeight || 720;
      window.W = cssW;
      window.H = cssH;
      cv.width = Math.max(1, Math.round(cssW * scale));
      cv.height = Math.max(1, Math.round(cssH * scale));
      cv._scale = scale;
      window.cacheOK = false;
      if (def.onResize) def.onResize(window.W, window.H, scale, seed, P);
    }

    function ensureStatic(force) {
      const key = computeStaticKey();
      if (!force && window.cacheOK && staticKey === key && staticCv.width === cv.width && staticCv.height === cv.height) {
        return;
      }
      staticCv.width = cv.width;
      staticCv.height = cv.height;
      const s = cv._scale || (cv.width / Math.max(1, window.W));
      const logW = cv.width / s;
      const logH = cv.height / s;
      staticCtx.setTransform(1, 0, 0, 1, 0, 0);
      staticCtx.clearRect(0, 0, staticCv.width, staticCv.height);
      staticCtx.setTransform(s, 0, 0, s, 0, 0);
      if (def.drawStatic) {
        def.drawStatic(staticCtx, logW, logH, s, activeIcons(), P, seed);
      }
      staticKey = key;
      staticSeed = seed;
      window.cacheOK = true;
    }

    window.commit = function (instant) {
      const target = snapshotIcons(window.icons);
      if (instant || !displayIcons.length && !target.length || displayIcons.length !== target.length) {
        displayIcons = target;
        morphFrom = target;
        morphTo = target;
        morphT0 = -1e9;
      } else {
        morphFrom = snapshotIcons(displayIcons);
        morphTo = target;
        morphT0 = performance.now();
      }
      window.cacheOK = false;
      if (def.onIcons) def.onIcons(activeIcons(), window.W, window.H, P, seed, !!instant);
    };

    window.draw = function (now) {
      const ts = typeof now === 'number' ? now : performance.now();
      const dt = clamp((ts - lastWall) / 1000, 0, 0.1);
      lastWall = ts;
      if (!window.paused) animTime += dt;

      const morphing = updateMorph(ts);
      const s = cv._scale || (cv.width / Math.max(1, window.W));
      const logW = cv.width / s;
      const logH = cv.height / s;

      if (morphing && def.rebuildOnMorph) {
        window.cacheOK = false;
      }
      ensureStatic(false);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(staticCv, 0, 0);
      ctx.setTransform(s, 0, 0, s, 0, 0);
      if (def.drawDynamic) {
        def.drawDynamic(ctx, logW, logH, s, activeIcons(), P, animTime, dt, seed, staticCv);
      }
      window.frameN++;
    };

    function loop(now) {
      requestAnimationFrame(loop);
      if (window.paused) return;
      // Target 30fps for calm background CPU/GPU use.
      if (now - lastDraw < 31) return;
      lastDraw = now;
      window.draw(now);
    }

    function drawGhosts() {
      const box = document.getElementById('ghosts');
      if (!box) return;
      box.innerHTML = window.icons.map(ic =>
        `<div class="ghost" style="left:${ic.x}px;top:${ic.y}px;width:${ic.w}px;height:${ic.h}px"><i></i><b></b></div>`
      ).join('');
    }

    function drawDemoIcons() {
      const box = document.getElementById('demoIcons');
      if (!box) return;
      box.innerHTML = window.icons.map(ic =>
        `<div class="demo-ic" style="left:${ic.x}px;top:${ic.y}px;width:${ic.w}px;height:${ic.h}px"><i></i><b></b></div>`
      ).join('');
    }

    function applySettings(v) {
      if (!v) return;
      let dirty = false;
      if (typeof v.seed === 'number' && v.seed !== seed) {
        seed = v.seed | 0;
        dirty = true;
      }
      for (const k in v) {
        if (!(k in defaults)) continue;
        const val = v[k];
        if (k === 'adaptive') {
          if ((val === 0 || val === 1) && P.adaptive !== val) { P.adaptive = val; dirty = true; }
          continue;
        }
        if (typeof val === 'number' && Number.isFinite(val) && P[k] !== val) {
          P[k] = val;
          dirty = true;
        }
      }
      if (dirty) {
        window.cacheOK = false;
        if (def.onSettings) def.onSettings(P, seed, window.W, window.H);
        if (window.paused) window.draw(performance.now());
      }
    }

    function settlePaused() {
      if (!window.paused || !iconsSeen) return;
      displayIcons = snapshotIcons(window.icons);
      morphT0 = -1e9;
      window.cacheOK = false;
      window.draw(performance.now());
    }

    let firstIcons = true;
    function handleMessage(m) {
      if (!m) return;
      if (m.t === 'pause') {
        window.paused = PREVIEW ? false : !!m.v;
        settlePaused();
        return;
      }
      if (m.t === 'settings') { applySettings(m.v || {}); return; }
      if (m.t === 'reset') { applySettings(Object.assign({}, defaults, m.v || {})); return; }
      if (m.t !== 'icons') return;
      const k = window.devicePixelRatio || 1;
      window.icons = m.vis ? m.r.map(([l, t, r, b]) => ({ x: l / k, y: t / k, w: (r - l) / k, h: (b - t) / k })) : [];
      if (PREVIEW) drawGhosts();
      iconsSeen = true;
      window.commit(firstIcons);
      firstIcons = false;
      settlePaused();
    }

    let resizeT = 0;
    addEventListener('resize', () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        resize();
        if (!WALL && !PREVIEW) {
          window.icons = makeSampleIcons(window.W, window.H);
          drawDemoIcons();
          window.commit(true);
        }
        if (window.paused) window.draw(performance.now());
      }, 90);
    });

    resize();
    if (WALL || PREVIEW) {
      if (PREVIEW) {
        document.body.classList.add('preview');
        const g = document.createElement('div');
        g.id = 'ghosts';
        document.body.appendChild(g);
      }
      window.icons = [];
      window.commit(true);
      window.draw(performance.now());
      if (PREVIEW) {
        addEventListener('message', ev => {
          if (ev.source === parent) handleMessage(typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data);
        });
        parent.postMessage(JSON.stringify({ t: 'ready' }), '*');
      } else {
        const host = window.chrome && window.chrome.webview;
        if (host) {
          host.addEventListener('message', ev => handleMessage(JSON.parse(ev.data)));
          host.postMessage('ready');
        }
      }
    } else {
      document.body.classList.add('demo');
      const d = document.createElement('div');
      d.id = 'demoIcons';
      document.body.appendChild(d);
      window.icons = makeSampleIcons(window.W, window.H);
      drawDemoIcons();
      window.commit(true);
      window.draw(performance.now());
    }
    requestAnimationFrame(loop);
  }

  window.DesklandKit = {
    start, mulberry32, hash2, vnoise, fbm, clamp, lerp, smooth, easeOutCubic, computeField, clusterIcons
  };
})();
