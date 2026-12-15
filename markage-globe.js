// Lightweight 3D Wireframe Maritime Globe for MarkAge360-inspired Hero
(function initM360Globe() {
  const canvas = document.getElementById('m360GlobeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const CX = W / 2;
  const CY = H / 2;
  const R = W * 0.41;

  // Maritime port hubs (approximate normalized sphere coordinates around Kalimantan / Sulawesi / Sabah)
  const hubs = [
    { name: 'NNK', lat: 4.1 * Math.PI / 180, lon: 117.6 * Math.PI / 180 },
    { name: 'TWU', lat: 4.25 * Math.PI / 180, lon: 117.88 * Math.PI / 180 },
    { name: 'PRE', lat: -4.0 * Math.PI / 180, lon: 119.6 * Math.PI / 180 }
  ];

  // Decorative latitude/longitude dots for clean MarkAge360 tech aesthetic
  const dots = [];
  for (let lat = -75; lat <= 75; lat += 15) {
    const phi = lat * Math.PI / 180;
    const count = Math.max(8, Math.round(Math.cos(phi) * 28));
    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2;
      dots.push({
        x: Math.cos(phi) * Math.cos(theta),
        y: Math.sin(phi),
        z: Math.cos(phi) * Math.sin(theta)
      });
    }
  }

  let rotY = -1.9;
  const tiltX = 0.24;
  const prefersReduced = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || window.innerWidth <= 768;
  let isVisible = true;
  let isScrolling = false;
  let scrollTimer = null;
  let rafId = null;
  let lastDraw = 0;

  function project(x, y, z, ry) {
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    return { sx: CX + x1 * R, sy: CY - y2 * R, z: z2 };
  }

  function render(t) {
    rafId = null;
    if (!prefersReduced && !isVisible) return;

    // Throttle to ~30fps so mobile scroll stays silky 60fps
    if (lastDraw && (t - lastDraw) < 32) {
      rafId = requestAnimationFrame(render);
      return;
    }
    lastDraw = t || 0;

    ctx.clearRect(0, 0, W, H);

    // Subtle outer orbital halo
    const grad = ctx.createRadialGradient(CX - R * 0.25, CY - R * 0.25, R * 0.1, CX, CY, R * 1.12);
    grad.addColorStop(0, 'rgba(140, 203, 255, 0.22)');
    grad.addColorStop(0.65, 'rgba(11, 107, 234, 0.14)');
    grad.addColorStop(1, 'rgba(4, 21, 63, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(CX, CY, R * 1.12, 0, Math.PI * 2);
    ctx.fill();

    // Globe rim circle
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.stroke();

    // Orbital ring
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(140, 203, 255, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.18, R * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Dot-matrix globe
    for (let i = 0; i < dots.length; i++) {
      const p = project(dots[i].x, dots[i].y, dots[i].z, rotY);
      if (p.z < -0.15) continue;
      const alpha = 0.16 + ((p.z + 1) / 2) * 0.62;
      const size = 1.3 + ((p.z + 1) / 2) * 1.4;
      ctx.fillStyle = `rgba(225, 240, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Highlight active route nodes
    const projectedHubs = hubs.map(h => {
      const hx = Math.cos(h.lat) * Math.cos(h.lon);
      const hy = Math.sin(h.lat);
      const hz = Math.cos(h.lat) * Math.sin(h.lon);
      return { ...project(hx, hy, hz, rotY), name: h.name };
    });

    const pulse = (Math.sin((t || 0) * 0.004) + 1) / 2;
    projectedHubs.forEach(h => {
      if (h.z < -0.05) return;
      ctx.fillStyle = `rgba(140, 203, 255, ${(0.25 + pulse * 0.35).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(h.sx, h.sy, 7 + pulse * 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(h.sx, h.sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!prefersReduced && isVisible && !isScrolling) {
      rotY += 0.009;
      rafId = requestAnimationFrame(render);
    }
  }

  // Pause globe animation during active scroll for smooth 60fps
  if (!prefersReduced) {
    window.addEventListener('scroll', () => {
      isScrolling = true;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
        if (isVisible && !rafId) {
          lastDraw = 0;
          rafId = requestAnimationFrame(render);
        }
      }, 160);
    }, { passive: true });
  }

  // Pause globe animation completely when scrolled out of view
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = Boolean(entries[0] && entries[0].isIntersecting);
      if (isVisible && !prefersReduced && !rafId) {
        lastDraw = 0;
        rafId = requestAnimationFrame(render);
      }
    }, { threshold: 0.05 });
    io.observe(canvas);
  }

  rafId = requestAnimationFrame(render);
})();
