import { useEffect, useRef } from 'react';

// Animated neural-network background. Nodes drift; links glow near the cursor.
export default function Network() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, raf, mx = -999, my = -999;
    const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    resize();
    const N = Math.min(90, Math.floor((w * h) / 18000));
    const ps = Array.from({ length: N }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    }));
    const move = (e) => { mx = e.clientX; my = e.clientY; };
    addEventListener('resize', resize);
    addEventListener('pointermove', move);
    const line = (a, bx, by, alpha, color) => {
      x.globalAlpha = alpha; x.strokeStyle = color;
      x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(bx, by); x.stroke();
    };
    const draw = () => {
      x.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!still) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        x.globalAlpha = 0.8; x.fillStyle = '#22E1FF'; x.fillRect(p.x, p.y, 2, 2);
      }
      for (let i = 0; i < N; i++) {
        const a = ps[i];
        for (let j = i + 1; j < N; j++) {
          const b = ps[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) line(a, b.x, b.y, (1 - d / 130) * 0.35, '#22E1FF');
        }
        const d = Math.hypot(a.x - mx, a.y - my);
        if (d < 180) line(a, mx, my, (1 - d / 180) * 0.6, '#8B5CF6');
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); };
  }, []);
  return <canvas ref={ref} className="net" aria-hidden="true" />;
}
