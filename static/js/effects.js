/* Hugo Editorial Starter — Zero-Dependency Effects Engine (32 Effects)
 * Categories:
 *   1. Background Particles (data-particles): off | constellation | dust | rain | snow | matrix | fireflies | sakura | bubbles | waves | aurora
 *   2. Cursor Follow (data-cursor): off | glow | trail | ribbon | ring | crosshair | sparkle | orbit | spotlight
 *   3. Click FX (data-click): off | burst | ripple | firework | confetti | shockwave | words
 *   4. UI & Reading FX (data-uifx, comma-separated): progress | tilt | cardglow | reveal | cursorblink | gridbg | typewriter | magnetic
 */
(function () {
  const html = document.documentElement;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VALID_PARTICLES = ['off', 'constellation', 'dust', 'rain', 'snow', 'matrix', 'fireflies', 'sakura', 'bubbles', 'waves', 'aurora'];
  const VALID_CURSOR = ['off', 'glow', 'trail', 'ribbon', 'ring', 'crosshair', 'sparkle', 'orbit', 'spotlight'];
  const VALID_CLICK = ['off', 'burst', 'ripple', 'firework', 'confetti', 'shockwave', 'words'];
  const VALID_UIFX = ['progress', 'tilt', 'cardglow', 'reveal', 'cursorblink', 'gridbg', 'typewriter', 'magnetic'];

  // Restore saved preferences
  const savedP = localStorage.getItem('blog-particles');
  const savedC = localStorage.getItem('blog-cursor');
  const savedK = localStorage.getItem('blog-click');
  const savedU = localStorage.getItem('blog-uifx');
  if (savedP && VALID_PARTICLES.includes(savedP)) html.setAttribute('data-particles', savedP);
  if (savedC && VALID_CURSOR.includes(savedC)) html.setAttribute('data-cursor', savedC);
  if (savedK && VALID_CLICK.includes(savedK)) html.setAttribute('data-click', savedK);
  if (savedU !== null) html.setAttribute('data-uifx', savedU);

  function getUiFxSet() {
    const raw = (html.getAttribute('data-uifx') || '').trim();
    if (!raw) return new Set();
    return new Set(raw.split(',').map(s => s.trim()).filter(s => VALID_UIFX.includes(s)));
  }

  // Canvas & DOM elements
  const bgCanvas = document.getElementById('bgParticles');
  const curCanvas = document.getElementById('cursorCanvas');
  const glowEl = document.getElementById('cursorGlow');
  const progEl = document.getElementById('readProgress');
  const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
  const curCtx = curCanvas ? curCanvas.getContext('2d') : null;

  let w = window.innerWidth, bgH = 520, vh = window.innerHeight;
  let rafId = null, tick = 0;
  let nodes = [], trails = [], sparks = [], rings = [], bursts = [], floatWords = [];
  let mouse = { x: -9999, y: -9999 }, pMouse = { x: -9999, y: -9999 };
  let glowPos = { x: -999, y: -999 }, ringPos = { x: -999, y: -999 }, ringScale = 1, targetRingScale = 1;
  const MATRIX_CHARS = '01λ∑πΩ<>/{}[]#$';
  const GEEK_WORDS = ['+1', 'λ', '∑', '✓', '0x2A', '∞', 'git push', '200 OK', '⚡', 'Δ'];
  const CONFETTI_COLORS = ['#c85a32', '#2563eb', '#10b981', '#eab308', '#ec4899', '#8b5cf6'];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    vh = window.innerHeight;
    bgH = bgCanvas ? (bgCanvas.offsetHeight || 520) : 520;
    if (bgCanvas && bgCtx) {
      bgCanvas.width = w * dpr; bgCanvas.height = bgH * dpr;
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (curCanvas && curCtx) {
      curCanvas.width = w * dpr; curCanvas.height = vh * dpr;
      curCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function seedParticles(mode) {
    nodes = [];
    if (mode === 'off' || mode === 'waves' || mode === 'aurora') return;
    if (mode === 'matrix') {
      const cols = Math.min(48, Math.floor(w / 28));
      for (let i = 0; i < cols; i++) {
        nodes.push({
          x: (i + 0.5) * (w / cols),
          y: Math.random() * bgH,
          vy: 1.1 + Math.random() * 1.6,
          ch: MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)],
          a: 0.14 + Math.random() * 0.18
        });
      }
      return;
    }
    const countMap = { constellation: 58, dust: 44, rain: 54, snow: 46, fireflies: 34, sakura: 30, bubbles: 30 };
    const n = countMap[mode] || 40;
    for (let i = 0; i < n; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * bgH,
        vx: mode === 'rain' ? -0.3 : (Math.random() - 0.5) * (mode === 'constellation' ? 0.36 : 0.45),
        vy: mode === 'rain' ? 2.6 + Math.random() * 2.2
          : mode === 'snow' ? 0.5 + Math.random() * 0.9
          : mode === 'sakura' ? 0.65 + Math.random() * 0.85
          : mode === 'bubbles' ? -(0.45 + Math.random() * 0.75)
          : (Math.random() - 0.5) * 0.34,
        r: mode === 'rain' ? 10 + Math.random() * 14
          : mode === 'snow' ? 4.5 + Math.random() * 6.5
          : mode === 'bubbles' ? 3.5 + Math.random() * 6.5
          : mode === 'sakura' ? 5.5 + Math.random() * 4.5
          : 1.3 + Math.random() * 1.5,
        a: mode === 'snow' ? 0.35 + Math.random() * 0.35 : 0.16 + Math.random() * 0.18,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * (mode === 'snow' ? 0.025 : 0.04)
      });
    }
  }

  function needsLoop() {
    if (reducedMotion || document.hidden) return false;
    const pm = html.getAttribute('data-particles') || 'off';
    const cm = html.getAttribute('data-cursor') || 'off';
    return pm !== 'off' || cm !== 'off' || trails.length > 0 || sparks.length > 0 || rings.length > 0 || bursts.length > 0 || floatWords.length > 0;
  }

  function drawBg(pm, soft, accent) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, w, bgH);
    if (pm === 'off') return;

    if (pm === 'waves') {
      for (let layer = 0; layer < 3; layer++) {
        bgCtx.beginPath();
        const baseY = 180 + layer * 68;
        const amp = 18 + layer * 10;
        const freq = 0.0045 + layer * 0.0018;
        const speed = tick * (0.015 + layer * 0.006);
        for (let x = 0; x <= w; x += 12) {
          const y = baseY + Math.sin(x * freq + speed) * amp + Math.cos(x * freq * 0.5 - speed) * (amp * 0.4);
          if (x === 0) bgCtx.moveTo(x, y); else bgCtx.lineTo(x, y);
        }
        bgCtx.strokeStyle = layer === 1 ? accent : soft;
        bgCtx.globalAlpha = layer === 1 ? 0.2 : 0.14;
        bgCtx.lineWidth = 1.2;
        bgCtx.stroke();
      }
      bgCtx.globalAlpha = 1;
      return;
    }

    if (pm === 'aurora') {
      const x1 = w * (0.3 + 0.18 * Math.sin(tick * 0.008));
      const x2 = w * (0.72 + 0.16 * Math.cos(tick * 0.007));
      const g1 = bgCtx.createRadialGradient(x1, 110, 20, x1, 110, Math.max(w * 0.42, 320));
      g1.addColorStop(0, accent); g1.addColorStop(1, 'transparent');
      bgCtx.globalAlpha = 0.14; bgCtx.fillStyle = g1; bgCtx.fillRect(0, 0, w, bgH);
      const g2 = bgCtx.createRadialGradient(x2, 160, 20, x2, 160, Math.max(w * 0.38, 280));
      g2.addColorStop(0, '#38bdf8'); g2.addColorStop(1, 'transparent');
      bgCtx.globalAlpha = 0.11; bgCtx.fillStyle = g2; bgCtx.fillRect(0, 0, w, bgH);
      bgCtx.globalAlpha = 1;
      return;
    }

    if (pm === 'matrix') {
      bgCtx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.y += n.vy;
        if (Math.random() < 0.03) n.ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        if (n.y > bgH + 20) n.y = -12;
        bgCtx.fillStyle = (i % 5 === 0) ? accent : soft;
        bgCtx.globalAlpha = n.a;
        bgCtx.fillText(n.ch, n.x, n.y);
      }
      bgCtx.globalAlpha = 1;
      return;
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (pm === 'rain') {
        n.x += n.vx; n.y += n.vy;
        if (n.y > bgH + 20) { n.y = -n.r; n.x = Math.random() * w; }
        bgCtx.beginPath(); bgCtx.moveTo(n.x, n.y); bgCtx.lineTo(n.x + n.vx * 2, n.y + n.r);
        bgCtx.strokeStyle = (i % 5 === 0) ? accent : soft;
        bgCtx.globalAlpha = n.a * 0.9; bgCtx.lineWidth = 1; bgCtx.stroke();
        continue;
      }
      if (pm === 'snow') {
        const isDark = html.getAttribute('data-theme') === 'dark' || html.getAttribute('data-style') === 'cyber-hud';
        n.x += Math.sin(tick * 0.016 + n.phase) * 0.65;
        n.y += n.vy;
        n.rot += n.vrot;
        if (n.y > bgH + 16) { n.y = -12; n.x = Math.random() * w; }
        bgCtx.save();
        bgCtx.translate(n.x, n.y);
        bgCtx.rotate(n.rot);
        bgCtx.strokeStyle = isDark ? (i % 3 === 0 ? '#bae6fd' : '#ffffff') : (i % 3 === 0 ? '#60a5fa' : '#94a3b8');
        bgCtx.globalAlpha = n.a;
        bgCtx.lineWidth = n.r > 7.5 ? 1.15 : 0.9;
        bgCtx.lineCap = 'round';
        // Draw crisp 6-branch crystalline snowflake with side barbs
        for (let b = 0; b < 6; b++) {
          bgCtx.rotate(Math.PI / 3);
          bgCtx.beginPath();
          bgCtx.moveTo(0, 0);
          bgCtx.lineTo(0, -n.r);
          if (n.r > 6) {
            const m = -n.r * 0.58;
            const barb = n.r * 0.28;
            bgCtx.moveTo(0, m);
            bgCtx.lineTo(-barb, m - barb * 0.7);
            bgCtx.moveTo(0, m);
            bgCtx.lineTo(barb, m - barb * 0.7);
          }
          bgCtx.stroke();
        }
        bgCtx.restore();
        continue;
      }
      if (pm === 'sakura') {
        n.x += Math.sin(tick * 0.018 + n.phase) * 0.75 + 0.28;
        n.y += n.vy; n.rot += n.vrot;
        if (n.y > bgH + 16) { n.y = -12; n.x = Math.random() * w; }
        if (n.x > w + 16) n.x = -12;
        bgCtx.save(); bgCtx.translate(n.x, n.y); bgCtx.rotate(n.rot);
        const s = n.r;
        bgCtx.beginPath();
        bgCtx.moveTo(0, s * 0.8);
        bgCtx.bezierCurveTo(-s * 0.9, s * 0.2, -s * 0.7, -s * 0.8, -s * 0.15, -s * 0.9);
        bgCtx.lineTo(0, -s * 0.55);
        bgCtx.lineTo(s * 0.15, -s * 0.9);
        bgCtx.bezierCurveTo(s * 0.7, -s * 0.8, s * 0.9, s * 0.2, 0, s * 0.8);
        bgCtx.closePath();
        bgCtx.fillStyle = (i % 3 === 0) ? '#f472b6' : '#f9a8d4';
        bgCtx.globalAlpha = n.a * 1.9; bgCtx.fill();
        bgCtx.restore();
        continue;
      }
      if (pm === 'bubbles') {
        n.x += Math.sin(tick * 0.014 + n.phase) * 0.3;
        n.y += n.vy;
        if (n.y < -14) { n.y = bgH + 10; n.x = Math.random() * w; }
        bgCtx.beginPath(); bgCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        bgCtx.strokeStyle = (i % 4 === 0) ? accent : soft;
        bgCtx.globalAlpha = n.a * 1.1; bgCtx.lineWidth = 1; bgCtx.stroke();
        continue;
      }
      if (pm === 'fireflies') {
        n.x += Math.sin(tick * 0.012 + n.phase) * 0.5 + n.vx;
        n.y += Math.cos(tick * 0.014 + n.phase) * 0.5 + n.vy;
        if (n.x < 0) n.x = w; if (n.x > w) n.x = 0;
        if (n.y < 0) n.y = bgH; if (n.y > bgH) n.y = 0;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tick * 0.05 + n.phase));
        bgCtx.beginPath(); bgCtx.arc(n.x, n.y, n.r * (1.2 + pulse * 0.6), 0, Math.PI * 2);
        bgCtx.fillStyle = (i % 2 === 0) ? '#f59e0b' : accent;
        bgCtx.globalAlpha = n.a * pulse * 1.6; bgCtx.fill();
        continue;
      }

      // constellation & dust
      const dx = n.x - pMouse.x, dy = n.y - pMouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 25600 && d2 > 1) {
        const dist = Math.sqrt(d2), f = (160 - dist) / 160 * 0.04;
        n.vx += (dx / dist) * f; n.vy += (dy / dist) * f;
        if (pm === 'constellation') {
          bgCtx.beginPath(); bgCtx.moveTo(pMouse.x, pMouse.y); bgCtx.lineTo(n.x, n.y);
          bgCtx.strokeStyle = accent; bgCtx.globalAlpha = (1 - dist / 160) * 0.22; bgCtx.lineWidth = 0.8; bgCtx.stroke();
        }
      }
      n.vx *= 0.99; n.vy *= 0.99;
      if (Math.hypot(n.vx, n.vy) < 0.14) { n.vx += (Math.random() - 0.5) * 0.03; n.vy += (Math.random() - 0.5) * 0.03; }
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0) n.x = w; if (n.x > w) n.x = 0;
      if (n.y < 0) n.y = bgH; if (n.y > bgH) n.y = 0;
      bgCtx.beginPath(); bgCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      bgCtx.fillStyle = (i % 4 === 0) ? accent : soft; bgCtx.globalAlpha = n.a; bgCtx.fill();
      if (pm === 'constellation') {
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j], dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 130) {
            bgCtx.beginPath(); bgCtx.moveTo(n.x, n.y); bgCtx.lineTo(m.x, m.y);
            bgCtx.strokeStyle = (i % 4 === 0 && j % 4 === 0) ? accent : soft;
            bgCtx.globalAlpha = (1 - dist / 130) * 0.11; bgCtx.lineWidth = 0.65; bgCtx.stroke();
          }
        }
      }
    }
    bgCtx.globalAlpha = 1;
  }

  function drawCursorAndClick(cm, soft, accent) {
    if (!curCtx) return;
    curCtx.clearRect(0, 0, w, vh);

    // Cursor glow DOM
    if (glowEl) {
      if (cm === 'glow' && mouse.x > -500) {
        glowPos.x += (mouse.x - glowPos.x) * 0.14;
        glowPos.y += (mouse.y - glowPos.y) * 0.14;
        glowEl.style.opacity = '1';
        glowEl.style.transform = `translate3d(${glowPos.x - 160}px, ${glowPos.y - 160}px, 0)`;
      } else {
        glowEl.style.opacity = '0';
      }
    }

    // Trail & Ribbon
    if (trails.length > 1 && cm === 'ribbon') {
      curCtx.beginPath();
      for (let i = 0; i < trails.length; i++) {
        const t = trails[i];
        if (i === 0) curCtx.moveTo(t.x, t.y); else curCtx.lineTo(t.x, t.y);
      }
      curCtx.strokeStyle = accent;
      curCtx.globalAlpha = 0.42;
      curCtx.lineWidth = 2;
      curCtx.lineCap = 'round';
      curCtx.lineJoin = 'round';
      curCtx.stroke();
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i];
      t.life -= 0.045;
      if (t.life <= 0) { trails.splice(i, 1); continue; }
      if (cm === 'trail') {
        curCtx.beginPath(); curCtx.arc(t.x, t.y, 3.2 * t.life, 0, Math.PI * 2);
        curCtx.fillStyle = accent; curCtx.globalAlpha = t.life * 0.36; curCtx.fill();
      }
    }

    // Sparkle
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.life -= 0.032;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      curCtx.save(); curCtx.translate(s.x, s.y); curCtx.rotate(s.life * 3);
      curCtx.fillStyle = accent; curCtx.globalAlpha = s.life * 0.65;
      const sz = s.r * s.life;
      curCtx.fillRect(-sz, -0.7, sz * 2, 1.4);
      curCtx.fillRect(-0.7, -sz, 1.4, sz * 2);
      curCtx.restore();
    }

    // Ring / Orbit / Spotlight / Crosshair
    if (mouse.x > -500) {
      ringPos.x += (mouse.x - ringPos.x) * 0.18;
      ringPos.y += (mouse.y - ringPos.y) * 0.18;
      ringScale += (targetRingScale - ringScale) * 0.18;

      if (cm === 'ring') {
        curCtx.beginPath(); curCtx.arc(ringPos.x, ringPos.y, 16 * ringScale, 0, Math.PI * 2);
        curCtx.strokeStyle = accent; curCtx.globalAlpha = 0.45; curCtx.lineWidth = 1.4; curCtx.stroke();
      } else if (cm === 'spotlight') {
        curCtx.beginPath(); curCtx.arc(ringPos.x, ringPos.y, 22, 0, Math.PI * 2);
        curCtx.strokeStyle = accent; curCtx.globalAlpha = 0.32; curCtx.lineWidth = 1; curCtx.stroke();
        curCtx.beginPath(); curCtx.arc(ringPos.x, ringPos.y, 8, 0, Math.PI * 2);
        curCtx.strokeStyle = soft; curCtx.globalAlpha = 0.45; curCtx.lineWidth = 1; curCtx.stroke();
      } else if (cm === 'orbit') {
        for (let k = 0; k < 3; k++) {
          const ang = tick * 0.06 + (k * Math.PI * 2) / 3;
          const ox = ringPos.x + Math.cos(ang) * 18;
          const oy = ringPos.y + Math.sin(ang) * 18;
          curCtx.beginPath(); curCtx.arc(ox, oy, 2.3, 0, Math.PI * 2);
          curCtx.fillStyle = k === 0 ? accent : soft; curCtx.globalAlpha = 0.6; curCtx.fill();
        }
      } else if (cm === 'crosshair') {
        curCtx.strokeStyle = soft; curCtx.globalAlpha = 0.25; curCtx.lineWidth = 0.8;
        curCtx.beginPath();
        curCtx.moveTo(mouse.x - 16, mouse.y); curCtx.lineTo(mouse.x + 16, mouse.y);
        curCtx.moveTo(mouse.x, mouse.y - 16); curCtx.lineTo(mouse.x, mouse.y + 16);
        curCtx.stroke();
        curCtx.font = '10px ui-monospace, Menlo, monospace';
        curCtx.fillStyle = accent; curCtx.globalAlpha = 0.65;
        curCtx.fillText(`${Math.round(mouse.x)},${Math.round(mouse.y)}`, mouse.x + 12, mouse.y - 8);
      }
    }

    // Click Rings / Shockwaves
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.rad += r.speed; r.life -= r.decay;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      curCtx.beginPath(); curCtx.arc(r.x, r.y, r.rad, 0, Math.PI * 2);
      curCtx.strokeStyle = r.color || accent; curCtx.globalAlpha = r.life * 0.45; curCtx.lineWidth = r.lw || 1.4; curCtx.stroke();
    }

    // Click Bursts / Fireworks / Confetti
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx; b.y += b.vy; b.vx *= b.drag; b.vy = b.vy * b.drag + b.g; b.life -= b.decay; b.rot += b.vrot;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      curCtx.save(); curCtx.translate(b.x, b.y); curCtx.rotate(b.rot);
      curCtx.fillStyle = b.color === 'accent' ? accent : b.color === 'soft' ? soft : b.color;
      curCtx.globalAlpha = b.life * 0.72;
      if (b.rect) { curCtx.fillRect(-b.r, -b.r * 0.5, b.r * 2, b.r); }
      else { curCtx.beginPath(); curCtx.arc(0, 0, b.r * b.life, 0, Math.PI * 2); curCtx.fill(); }
      curCtx.restore();
    }

    // Click Words
    for (let i = floatWords.length - 1; i >= 0; i--) {
      const fw = floatWords[i];
      fw.y -= 1.1; fw.life -= 0.022;
      if (fw.life <= 0) { floatWords.splice(i, 1); continue; }
      curCtx.font = '600 13px ui-monospace, Menlo, monospace';
      curCtx.fillStyle = accent; curCtx.globalAlpha = fw.life;
      curCtx.fillText(fw.text, fw.x - 10, fw.y);
    }

    curCtx.globalAlpha = 1;
  }

  function step() {
    if (!needsLoop()) {
      if (bgCtx) bgCtx.clearRect(0, 0, w, bgH);
      if (curCtx) curCtx.clearRect(0, 0, w, vh);
      if (glowEl) glowEl.style.opacity = '0';
      rafId = null;
      return;
    }
    tick++;
    const pm = html.getAttribute('data-particles') || 'off';
    const cm = html.getAttribute('data-cursor') || 'off';
    const cs = getComputedStyle(html);
    const soft = cs.getPropertyValue('--ink-3').trim() || '#837e73';
    const accent = cs.getPropertyValue('--accent').trim() || '#c85a32';
    drawBg(pm, soft, accent);
    drawCursorAndClick(cm, soft, accent);
    rafId = requestAnimationFrame(step);
  }

  function ensureStart(reseed) {
    resize();
    const pm = html.getAttribute('data-particles') || 'off';
    if (reseed) seedParticles(pm);
    if (!rafId && needsLoop()) rafId = requestAnimationFrame(step);
    if (!needsLoop()) {
      if (bgCtx) bgCtx.clearRect(0, 0, w, bgH);
      if (curCtx) curCtx.clearRect(0, 0, w, vh);
      if (glowEl) glowEl.style.opacity = '0';
    }
  }

  // UI & Reading FX Hooks
  function applyUiFx(justToggled) {
    const set = getUiFxSet();
    VALID_UIFX.forEach(fx => html.classList.toggle('uifx-' + fx, set.has(fx)));
    updateProgress();
    if (justToggled === 'typewriter' && set.has('typewriter')) runTypewriter(true);
    else if (set.has('typewriter')) runTypewriter(false);
    if (justToggled === 'reveal' && set.has('reveal')) replayReveal();
  }

  function replayReveal() {
    const els = document.querySelectorAll('.fx-card, .card, .featured, .style-card');
    els.forEach((el, idx) => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = `fxReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(idx * 25, 350)}ms both`;
    });
  }

  function updateProgress() {
    if (!progEl) return;
    if (!getUiFxSet().has('progress')) { progEl.style.width = '0%'; progEl.style.opacity = '0'; return; }
    progEl.style.opacity = '1';
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(8, (window.scrollY / max) * 100)) : 100;
    progEl.style.width = pct.toFixed(1) + '%';
  }

  function runTypewriter(forceReplay) {
    const candidates = Array.from(document.querySelectorAll('.home-head p')).filter(el => el.offsetParent !== null);
    const p = candidates[0] || document.querySelector('.home-head p');
    if (!p) return;
    if (p.dataset.typedDone && !forceReplay) return;
    if (p._twTimer) clearInterval(p._twTimer);
    const full = p.dataset.fullText || p.textContent;
    p.dataset.fullText = full;
    p.dataset.typedDone = '1';
    p.textContent = '';
    let idx = 0;
    p._twTimer = setInterval(() => {
      idx++;
      p.textContent = full.slice(0, idx);
      if (idx >= full.length) { clearInterval(p._twTimer); p._twTimer = null; }
    }, 24);
  }

  // Card 3D tilt & Card border spotlight glow
  document.addEventListener('mousemove', e => {
    const set = getUiFxSet();
    if (!set.has('tilt') && !set.has('cardglow')) return;
    const card = e.target.closest('.card, .featured, .fx-card, .style-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    if (set.has('cardglow')) {
      card.style.setProperty('--mx', (rx * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (ry * 100).toFixed(1) + '%');
    }
    if (set.has('tilt')) {
      const tx = (0.5 - ry) * 16;
      const ty = (rx - 0.5) * 16;
      card.style.transform = `perspective(650px) rotateX(${tx.toFixed(2)}deg) rotateY(${ty.toFixed(2)}deg) scale(1.025)`;
      card.style.boxShadow = `${(-ty * 0.9).toFixed(1)}px ${(tx * 0.9 + 6).toFixed(1)}px 20px rgba(0,0,0,0.10)`;
    }
  }, { passive: true });

  document.addEventListener('mouseout', e => {
    const card = e.target.closest('.card, .featured, .fx-card, .style-card');
    if (card && !card.contains(e.relatedTarget)) {
      card.style.transform = '';
      card.style.boxShadow = '';
    }
  });

  // Public API
  window.setBlogParticles = function (mode) {
    if (!VALID_PARTICLES.includes(mode)) return;
    html.setAttribute('data-particles', mode);
    localStorage.setItem('blog-particles', mode);
    ensureStart(true);
    window.dispatchEvent(new CustomEvent('blog-fx-change'));
  };

  window.setBlogCursor = function (mode) {
    if (!VALID_CURSOR.includes(mode)) return;
    html.setAttribute('data-cursor', mode);
    localStorage.setItem('blog-cursor', mode);
    trails = []; sparks = [];
    if (glowEl && mode !== 'glow') glowEl.style.opacity = '0';
    ensureStart(false);
    window.dispatchEvent(new CustomEvent('blog-fx-change'));
  };

  window.setBlogClickFx = function (mode) {
    if (!VALID_CLICK.includes(mode)) return;
    html.setAttribute('data-click', mode);
    localStorage.setItem('blog-click', mode);
    window.dispatchEvent(new CustomEvent('blog-fx-change'));
  };

  window.toggleBlogUiFx = function (fx) {
    if (!VALID_UIFX.includes(fx)) return;
    const set = getUiFxSet();
    if (set.has(fx)) set.delete(fx); else set.add(fx);
    const val = Array.from(set).join(',');
    html.setAttribute('data-uifx', val);
    localStorage.setItem('blog-uifx', val);
    applyUiFx(fx);
    window.dispatchEvent(new CustomEvent('blog-fx-change'));
  };

  window.resetAllBlogFx = function () {
    window.setBlogParticles('off');
    window.setBlogCursor('off');
    window.setBlogClickFx('off');
    html.setAttribute('data-uifx', '');
    localStorage.setItem('blog-uifx', '');
    applyUiFx();
    window.dispatchEvent(new CustomEvent('blog-fx-change'));
  };

  window.randomizeBlogFx = function () {
    const pick = arr => arr[1 + Math.floor(Math.random() * (arr.length - 1))];
    window.setBlogParticles(pick(VALID_PARTICLES));
    window.setBlogCursor(pick(VALID_CURSOR));
    window.setBlogClickFx(pick(VALID_CLICK));
    const uiSample = ['progress', 'cardglow', 'gridbg'];
    html.setAttribute('data-uifx', uiSample.join(','));
    localStorage.setItem('blog-uifx', uiSample.join(','));
    applyUiFx();
    window.dispatchEvent(new CustomEvent('blog-fx-change'));
  };

  // Global event listeners
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    pMouse.x = e.clientX; pMouse.y = e.clientY + window.scrollY;
    const cm = html.getAttribute('data-cursor') || 'off';
    if (cm === 'trail' || cm === 'ribbon') {
      trails.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trails.length > (cm === 'ribbon' ? 22 : 24)) trails.shift();
    } else if (cm === 'sparkle' && Math.random() < 0.45) {
      sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.4, vy: -0.4 - Math.random() * 0.9, r: 3 + Math.random() * 3, life: 1 });
    }
    targetRingScale = e.target.closest('a, button') ? 1.55 : 1;
    if (!rafId && needsLoop()) rafId = requestAnimationFrame(step);
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    mouse.x = -9999; mouse.y = -9999; pMouse.x = -9999; pMouse.y = -9999;
    if (glowEl) glowEl.style.opacity = '0';
  });

  window.addEventListener('click', e => {
    const km = html.getAttribute('data-click') || 'off';
    if (km === 'off' || reducedMotion) return;
    const x = e.clientX, y = e.clientY;
    if (km === 'burst') {
      for (let k = 0; k < 12; k++) {
        const ang = (Math.PI * 2 * k) / 12 + (Math.random() - 0.5) * 0.3, spd = 1.6 + Math.random() * 2.4;
        bursts.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, drag: 0.94, g: 0, r: 2.2 + Math.random() * 1.6, life: 1, decay: 0.028, rot: 0, vrot: 0, color: k % 2 === 0 ? 'accent' : 'soft' });
      }
    } else if (km === 'ripple') {
      rings.push({ x, y, rad: 6, speed: 2.4, life: 1, decay: 0.032, lw: 1.5 });
      setTimeout(() => rings.push({ x, y, rad: 4, speed: 2.0, life: 0.85, decay: 0.03, lw: 1.0 }), 90);
    } else if (km === 'shockwave') {
      [0, 80, 160].forEach((d, idx) => setTimeout(() => rings.push({ x, y, rad: 6, speed: 3.1 - idx * 0.3, life: 1, decay: 0.026, lw: 1.8 - idx * 0.4 }), d));
    } else if (km === 'firework') {
      for (let k = 0; k < 22; k++) {
        const ang = Math.random() * Math.PI * 2, spd = 1.8 + Math.random() * 4.2;
        bursts.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.2, drag: 0.96, g: 0.11, r: 2.2 + Math.random() * 2, life: 1, decay: 0.02, rot: 0, vrot: 0, color: CONFETTI_COLORS[k % CONFETTI_COLORS.length] });
      }
    } else if (km === 'confetti') {
      for (let k = 0; k < 20; k++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, spd = 2.4 + Math.random() * 3.6;
        bursts.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, drag: 0.97, g: 0.14, r: 3.5 + Math.random() * 2.5, life: 1, decay: 0.016, rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 0.25, rect: true, color: CONFETTI_COLORS[k % CONFETTI_COLORS.length] });
      }
    } else if (km === 'words') {
      floatWords.push({ x, y: y - 8, text: GEEK_WORDS[Math.floor(Math.random() * GEEK_WORDS.length)], life: 1 });
    }
    if (!rafId) rafId = requestAnimationFrame(step);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => { if (!document.hidden) ensureStart(false); });
  applyUiFx();
  ensureStart(true);
})();
