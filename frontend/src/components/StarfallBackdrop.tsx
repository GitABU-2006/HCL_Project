import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
  sparkle: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

const STAR_COLORS = ['#F0EDF5', '#D6BD91', '#80658E', '#E8D8B9'];

export function StarfallBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const starCount = width < 768 ? 55 : 95;
    const stars: Star[] = Array.from({ length: starCount }, (_, i) => {
      const layer = i % 3;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 0.8 + Math.random() * 0.7 : layer === 1 ? 1.2 + Math.random() * 0.9 : 1.7 + Math.random() * 1.1,
        vy: layer === 0 ? 0.14 : layer === 1 ? 0.28 : 0.44,
        vx: (Math.random() - 0.5) * 0.08,
        alpha: 0.35 + Math.random() * 0.55,
        twinkleSpeed: 0.015 + Math.random() * 0.025,
        twinklePhase: Math.random() * Math.PI * 2,
        color: STAR_COLORS[i % STAR_COLORS.length],
        sparkle: i % 11 === 0,
      };
    });

    const shootingStars: ShootingStar[] = [];
    let tick = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle horizon harmonic sound waves
      const waveConfigs = [
        { y: height * 0.84, amp: 18, freq: 0.0042, speed: 0.009, color: 'rgba(214, 189, 145, 0.12)' },
        { y: height * 0.87, amp: 14, freq: 0.006, speed: -0.012, color: 'rgba(128, 101, 142, 0.15)' },
        { y: height * 0.9, amp: 11, freq: 0.008, speed: 0.007, color: 'rgba(103, 45, 72, 0.16)' },
      ];
      for (const w of waveConfigs) {
        ctx.beginPath();
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 1.25;
        for (let x = 0; x <= width; x += 20) {
          const env = Math.sin((x / width) * Math.PI);
          const py = w.y + Math.sin(x * w.freq + tick * w.speed) * w.amp * env;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }

      // Slowly falling twinkling stars
      for (const s of stars) {
        if (!prefersReduced) {
          s.y += s.vy;
          s.x += s.vx;
          if (s.y > height + 8) {
            s.y = -8;
            s.x = Math.random() * width;
          }
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(tick * s.twinkleSpeed + s.twinklePhase);
        ctx.save();
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.sparkle && twinkle > 0.72) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - s.r * 3.1, s.y);
          ctx.lineTo(s.x + s.r * 3.1, s.y);
          ctx.moveTo(s.x, s.y - s.r * 3.1);
          ctx.lineTo(s.x, s.y + s.r * 3.1);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Occasional subtle shooting stars
      if (!prefersReduced) {
        if (tick % 240 === 90 && shootingStars.length < 2) {
          shootingStars.push({
            x: width * (0.18 + Math.random() * 0.62),
            y: height * (0.05 + Math.random() * 0.25),
            vx: 5.2 + Math.random() * 2.2,
            vy: 2.3 + Math.random() * 1.1,
            length: 75 + Math.random() * 45,
            life: 0,
            maxLife: 48,
          });
        }

        for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
          const st = shootingStars[i];
          st.x += st.vx;
          st.y += st.vy;
          st.life += 1;

          const progress = st.life / st.maxLife;
          const fade = Math.sin(progress * Math.PI);
          const mag = Math.hypot(st.vx, st.vy);
          const tx = st.x - (st.vx / mag) * st.length;
          const ty = st.y - (st.vy / mag) * st.length;

          const grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
          grad.addColorStop(0, `rgba(240, 237, 245, ${0.8 * fade})`);
          grad.addColorStop(0.35, `rgba(214, 189, 145, ${0.45 * fade})`);
          grad.addColorStop(1, 'rgba(128, 101, 142, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          if (st.life >= st.maxLife) {
            shootingStars.splice(i, 1);
          }
        }

        tick += 1;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080D1B]">
      {/* Layered celestial night-sky gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 78% 12%, rgba(103, 45, 72, 0.34) 0%, transparent 48%), radial-gradient(ellipse at 18% 80%, rgba(56, 28, 50, 0.38) 0%, transparent 52%), linear-gradient(160deg, #080D1B 0%, #101A30 55%, #16142A 100%)',
        }}
      />

      {/* Soft drifting nebula light orbs */}
      <div
        className="nebula-orb absolute -top-24 right-[8%] h-[30rem] w-[30rem] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(128,101,142,0.22) 0%, rgba(56,28,50,0.12) 55%, transparent 74%)' }}
      />
      <div
        className="nebula-orb absolute bottom-[10%] -left-24 h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{
          animationDelay: '-9s',
          background: 'radial-gradient(circle, rgba(214,189,145,0.14) 0%, rgba(16,26,48,0.2) 55%, transparent 75%)',
        }}
      />

      {/* Starfall + Shooting Stars + Horizon Soundwave Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
