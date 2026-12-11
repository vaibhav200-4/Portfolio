import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SITE_META } from '../data/content';

interface AICoreIntroProps {
  onIrisStart: () => void;
  onComplete: () => void;
}

interface Trace {
  pts: { x: number; y: number }[];
  delay: number;
  duration: number;
}

interface Dust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  angle: number;
  dist: number;
  speed: number;
  alpha: number;
}

const BOOT_MESSAGE = 'INITIALIZING PERSONAL AI EXPERIENCE';

export default function AICoreIntro({
  onIrisStart,
  onComplete,
}: AICoreIntroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chipWrapRef = useRef<HTMLDivElement | null>(null);
  const chipImgRef = useRef<HTMLImageElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const cornersRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [typedText, setTypedText] = useState('');
  const [readyToEnter, setReadyToEnter] = useState(false);

  const triggerEnterRef = useRef<((skip?: boolean) => void) | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Lock body scrolling while intro is mounted
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Boot typewriter + progress hairline sequence
    let typeIdx = 0;
    let typeTimer = 0;

    const finishBootText = () => {
      setTypedText(BOOT_MESSAGE);
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: prefersReduced ? 0.2 : 1.2,
            ease: 'power2.inOut',
            onComplete: () => setReadyToEnter(true),
          },
        );
      } else {
        setReadyToEnter(true);
      }
    };

    if (prefersReduced) {
      finishBootText();
    } else {
      typeTimer = window.setInterval(() => {
        typeIdx += 1;
        setTypedText(BOOT_MESSAGE.slice(0, typeIdx));
        if (typeIdx >= BOOT_MESSAGE.length) {
          clearInterval(typeTimer);
          finishBootText();
        }
      }, 28);
    }

    // Idle breathing glow on AI chip
    let breatheTween: gsap.core.Tween | null = null;
    if (!prefersReduced && chipImgRef.current) {
      breatheTween = gsap.fromTo(
        chipImgRef.current,
        { filter: 'drop-shadow(0 0 20px rgba(255,122,89,0.55))' },
        {
          filter: 'drop-shadow(0 0 60px rgba(255,122,89,0.95))',
          duration: 2.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        },
      );
    }

    // HTML Canvas 2D: 24 right-angle PCB traces + staggered coral pulses + 60 dust + warp tunnel
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const state = {
      traceOpacity: 0.3,
      pulseSpeed: 1,
      warp: 0,
      canvasScale: 1,
      entering: false,
      px: 0,
      py: 0,
    };

    let traces: Trace[] = [];
    let dusts: Dust[] = [];
    let cw = window.innerWidth;
    let ch = window.innerHeight;

    const buildSceneGeometry = () => {
      cw = window.innerWidth;
      ch = window.innerHeight;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const cx = cw / 2;
      const cy = ch / 2;
      const chipRadius = Math.min(cw, ch) * 0.17;
      const maxReach = Math.max(cw, ch) * 0.56;

      // 24 PCB right-angle traces (6 per side)
      const built: Trace[] = [];
      const perSide = 6;
      for (let side = 0; side < 4; side++) {
        for (let i = 0; i < perSide; i++) {
          const frac = (i / (perSide - 1)) * 2 - 1; // -1..1
          const offset = frac * chipRadius * 0.85;
          const leg1 = 42 + ((i * 37 + side * 23) % 78);
          const bend = (frac >= 0 ? 1 : -1) * (36 + ((i * 29 + side * 17) % 90));
          const leg2 = maxReach * (0.58 + ((i * 19 + side * 11) % 40) / 100);

          let pts: { x: number; y: number }[];
          if (side === 0) {
            // Top
            const sx = cx + offset;
            const sy = cy - chipRadius;
            pts = [
              { x: sx, y: sy },
              { x: sx, y: sy - leg1 },
              { x: sx + bend, y: sy - leg1 },
              { x: sx + bend, y: sy - leg1 - leg2 },
            ];
          } else if (side === 1) {
            // Bottom
            const sx = cx + offset;
            const sy = cy + chipRadius;
            pts = [
              { x: sx, y: sy },
              { x: sx, y: sy + leg1 },
              { x: sx + bend, y: sy + leg1 },
              { x: sx + bend, y: sy + leg1 + leg2 },
            ];
          } else if (side === 2) {
            // Left
            const sx = cx - chipRadius;
            const sy = cy + offset;
            pts = [
              { x: sx, y: sy },
              { x: sx - leg1, y: sy },
              { x: sx - leg1, y: sy + bend },
              { x: sx - leg1 - leg2, y: sy + bend },
            ];
          } else {
            // Right
            const sx = cx + chipRadius;
            const sy = cy + offset;
            pts = [
              { x: sx, y: sy },
              { x: sx + leg1, y: sy },
              { x: sx + leg1, y: sy + bend },
              { x: sx + leg1 + leg2, y: sy + bend },
            ];
          }

          built.push({
            pts,
            delay: (side * 0.22 + i * 0.17) % 1.6,
            duration: 1.6,
          });
        }
      }
      traces = built;

      // 60 drifting dust particles (convert to radial warp streaks during enter transition)
      dusts = Array.from({ length: 60 }, (_, idx) => {
        const angle = (idx / 60) * Math.PI * 2 + (idx % 7) * 0.11;
        const dist = 30 + Math.random() * Math.max(cw, ch) * 0.55;
        return {
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          r: 0.9 + (idx % 3) * 0.65,
          angle,
          dist,
          speed: 0.6 + Math.random() * 1.1,
          alpha: 0.2 + Math.random() * 0.5,
        };
      });
    };

    buildSceneGeometry();
    window.addEventListener('resize', buildSceneGeometry);

    // Mouse parallax (max 12px)
    const quickChipX = chipWrapRef.current
      ? gsap.quickTo(chipWrapRef.current, 'x', { duration: 0.5, ease: 'power3.out' })
      : null;
    const quickChipY = chipWrapRef.current
      ? gsap.quickTo(chipWrapRef.current, 'y', { duration: 0.5, ease: 'power3.out' })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      if (state.entering || prefersReduced) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      state.px = -nx * 10;
      state.py = -ny * 10;
      quickChipX?.(-nx * 12);
      quickChipY?.(-ny * 12);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const drawPolylinePoint = (pts: { x: number; y: number }[], t: number) => {
      // Total Manhattan length
      const segLens: number[] = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        segLens.push(len);
        total += len;
      }
      let target = t * total;
      for (let i = 0; i < segLens.length; i++) {
        if (target <= segLens[i] || i === segLens.length - 1) {
          const frac = segLens[i] > 0 ? target / segLens[i] : 0;
          return {
            x: pts[i].x + (pts[i + 1].x - pts[i].x) * frac,
            y: pts[i].y + (pts[i + 1].y - pts[i].y) * frac,
          };
        }
        target -= segLens[i];
      }
      return pts[pts.length - 1];
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      elapsed += dt * state.pulseSpeed;

      if (ctx) {
        ctx.clearRect(0, 0, cw, ch);
        const cx = cw / 2;
        const cy = ch / 2;

        ctx.save();
        ctx.translate(cx + state.px, cy + state.py);
        ctx.scale(state.canvasScale, state.canvasScale);
        ctx.translate(-cx, -cy);

        // Draw PCB circuit traces & coral pulses
        const traceFade = Math.max(0, 1 - state.warp * 1.1);
        if (traceFade > 0.01) {
          ctx.lineWidth = 1.1;
          for (let i = 0; i < traces.length; i++) {
            const tr = traces[i];
            ctx.beginPath();
            ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
            for (let j = 1; j < tr.pts.length; j++) {
              ctx.lineTo(tr.pts[j].x, tr.pts[j].y);
            }
            ctx.strokeStyle = `rgba(200, 100, 59, ${state.traceOpacity * traceFade})`;
            ctx.stroke();

            // Terminal node pad
            const end = tr.pts[tr.pts.length - 1];
            ctx.fillStyle = `rgba(207, 200, 186, ${state.traceOpacity * 0.7 * traceFade})`;
            ctx.beginPath();
            ctx.arc(end.x, end.y, 2, 0, Math.PI * 2);
            ctx.fill();

            // Traveling coral pulse
            if (!prefersReduced) {
              const t = ((elapsed + tr.delay) % tr.duration) / tr.duration;
              const head = drawPolylinePoint(tr.pts, t);
              const tail = drawPolylinePoint(tr.pts, Math.max(0, t - 0.06));
              const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
              grad.addColorStop(0, 'rgba(255, 122, 89, 0)');
              grad.addColorStop(1, `rgba(255, 122, 89, ${Math.min(1, 0.95 * traceFade)})`);
              ctx.strokeStyle = grad;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(tail.x, tail.y);
              ctx.lineTo(head.x, head.y);
              ctx.stroke();

              ctx.fillStyle = `rgba(255, 210, 194, ${traceFade})`;
              ctx.beginPath();
              ctx.arc(head.x, head.y, 2.3, 0, Math.PI * 2);
              ctx.fill();
              ctx.lineWidth = 1.1;
            }
          }
        }
        ctx.restore();

        // Dust particles -> warp tunnel radial lines
        for (let i = 0; i < dusts.length; i++) {
          const d = dusts[i];
          if (state.warp > 0.02) {
            d.dist += dt * (420 + d.speed * 780) * state.warp;
            const maxD = Math.hypot(cw, ch) * 0.68;
            if (d.dist > maxD) d.dist = 18 + Math.random() * 40;

            const streakLen = (26 + d.speed * 95) * state.warp;
            const x1 = cx + Math.cos(d.angle) * d.dist;
            const y1 = cy + Math.sin(d.angle) * d.dist;
            const x2 = cx + Math.cos(d.angle) * (d.dist + streakLen);
            const y2 = cy + Math.sin(d.angle) * (d.dist + streakLen);

            ctx.strokeStyle =
              i % 3 === 0
                ? `rgba(241, 237, 228, ${Math.min(1, d.alpha + 0.35)})`
                : `rgba(255, 122, 89, ${Math.min(1, d.alpha + 0.45)})`;
            ctx.lineWidth = 1.2 + state.warp * 1.4;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          } else {
            if (!prefersReduced) {
              d.x += d.vx;
              d.y += d.vy;
              if (d.x < 0) d.x = cw;
              if (d.x > cw) d.x = 0;
              if (d.y < 0) d.y = ch;
              if (d.y > ch) d.y = 0;
            }
            ctx.fillStyle =
              i % 4 === 0
                ? `rgba(255, 122, 89, ${d.alpha})`
                : `rgba(241, 237, 228, ${d.alpha * 0.65})`;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    // Master 1.8s GSAP Enter Transition Timeline
    let enterTl: gsap.core.Timeline | null = null;

    const triggerEnter = (skip = false) => {
      if (state.entering) return;
      state.entering = true;
      breatheTween?.kill();

      if (skip || prefersReduced) {
        onIrisStart();
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out',
          onComplete: () => {
            document.body.style.overflow = prevOverflow;
            onComplete();
          },
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          onComplete();
        },
      });
      enterTl = tl;

      // 0.00s: All circuit traces ignite & pulse speed x4
      tl.to(
        state,
        {
          traceOpacity: 1,
          pulseSpeed: 4,
          duration: 0.25,
          ease: 'power2.out',
        },
        0,
      );

      // 0.15s: Chip glow surges to 120px & shakes slightly (2px, 6 times)
      if (chipImgRef.current) {
        tl.to(
          chipImgRef.current,
          {
            filter: 'drop-shadow(0 0 120px rgba(255,122,89,1))',
            duration: 0.25,
            ease: 'power2.in',
          },
          0.15,
        );
      }
      if (chipWrapRef.current) {
        const shakes = [-2, 2, -2, 2, -2, 0];
        shakes.forEach((dx, idx) => {
          tl.to(
            chipWrapRef.current,
            {
              x: dx,
              y: idx % 2 === 0 ? 1.5 : -1.5,
              duration: 0.032,
              ease: 'none',
            },
            0.15 + idx * 0.032,
          );
        });
      }

      // 0.35s: Camera zoom (chip 1->18 power4.in), traces scale & blur, HUD fades, warp tunnel activates
      if (hudRef.current || cornersRef.current) {
        tl.to(
          [hudRef.current, cornersRef.current].filter(Boolean),
          {
            opacity: 0,
            duration: 0.28,
            ease: 'power2.in',
          },
          0.35,
        );
      }

      if (chipWrapRef.current) {
        tl.to(
          chipWrapRef.current,
          {
            scale: 18,
            duration: 0.78,
            ease: 'power4.in',
          },
          0.35,
        );
      }

      tl.to(
        state,
        {
          canvasScale: 4.2,
          warp: 1,
          duration: 0.72,
          ease: 'power3.in',
        },
        0.35,
      );

      // 1.05s: Peak zoom coral flash fills screen
      if (flashRef.current) {
        tl.to(
          flashRef.current,
          {
            opacity: 1,
            duration: 0.18,
            ease: 'power2.in',
          },
          1.05,
        );
      }

      // 1.20s: Trigger circular iris reveal of cream hero (0% -> 150%) while intro holds beneath
      tl.call(() => {
        onIrisStart();
      }, undefined, 1.2);

      // Keep timeline alive until iris completes at ~1.85s
      tl.to({}, { duration: 0.65 }, 1.2);
    };

    triggerEnterRef.current = triggerEnter;

    // Input triggers: wheel, touch swipe, Enter/Space
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 10) triggerEnter(false);
    };

    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0;
      if (Math.abs(touchY - y) > 24) triggerEnter(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        // Avoid intercepting Skip button click via Enter
        if ((e.target as HTMLElement)?.dataset?.skipBtn === 'true') return;
        e.preventDefault();
        triggerEnter(false);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearInterval(typeTimer);
      cancelAnimationFrame(rafId);
      breatheTween?.kill();
      enterTl?.kill();
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', buildSceneGeometry);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onIrisStart, onComplete]);

  return (
    <div
      ref={rootRef}
      data-theme="night"
      role="dialog"
      aria-label="AI Core Opening Screen"
      onClick={() => triggerEnterRef.current?.(false)}
      className="fixed inset-0 z-[60] flex h-screen w-screen cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#0E0D0C] select-none"
    >
      {/* 2D Canvas: PCB traces, staggered coral pulses, dust particles & warp tunnel */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Corner Metadata & Skip Control */}
      <div ref={cornersRef} className="pointer-events-none absolute inset-0 z-10">
        <span className="editorial-label absolute top-6 left-6 text-[#CFC8BA]/75 sm:top-8 sm:left-10">
          SYS.BOOT // V.01
        </span>

        <button
          type="button"
          data-skip-btn="true"
          onClick={(e) => {
            e.stopPropagation();
            triggerEnterRef.current?.(true);
          }}
          className="editorial-label pointer-events-auto absolute top-5 right-6 border border-[#CFC8BA]/35 bg-[#0E0D0C]/80 px-4 py-2 text-[#F1EDE4] transition-colors hover:border-[#FF7A59] hover:text-[#FF7A59] sm:top-7 sm:right-10"
        >
          SKIP →
        </button>

        <span className="editorial-label absolute bottom-6 left-6 text-[#CFC8BA]/75 sm:bottom-8 sm:left-10">
          VAIBHAV SONI
        </span>
        <span className="editorial-label absolute right-6 bottom-6 text-[#CFC8BA]/75 sm:right-10 sm:bottom-8">
          2026
        </span>
      </div>

      {/* Centered AI Processor Chip (~38vmin) */}
      <div
        ref={chipWrapRef}
        className="relative z-10 flex items-center justify-center will-change-transform"
        style={{ width: '38vmin', height: '38vmin', minWidth: 210, minHeight: 210 }}
      >
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden border border-[#C8643B]/35 bg-[#0E0D0C]"
          style={{
            maskImage:
              'radial-gradient(ellipse 76% 74% at 50% 50%, #000 58%, rgba(0,0,0,0.45) 82%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 76% 74% at 50% 50%, #000 58%, rgba(0,0,0,0.45) 82%, transparent 100%)',
          }}
        >
          <img
            ref={chipImgRef}
            src={SITE_META.assets.aiCore}
            alt="Glowing coral AI silicon processor chip"
            className="h-full w-full scale-110 object-cover will-change-transform"
          />
        </div>
      </div>

      {/* Boot Copy & Progress Hairline */}
      <div
        ref={hudRef}
        className="relative z-10 mt-10 flex flex-col items-center px-6 text-center"
      >
        <p className="font-body text-xs font-medium tracking-[0.3em] text-[#F1EDE4] uppercase sm:text-sm">
          {typedText}
          <span
            aria-hidden="true"
            className="animate-block-blink ml-1 inline-block h-3.5 w-2 translate-y-[2px] bg-[#FF7A59]"
          />
        </p>

        {/* Thin Progress Hairline (0 -> 100% in 1.2s) */}
        <div className="mt-4 h-px w-64 overflow-hidden bg-[#CFC8BA]/25 sm:w-80">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#FF7A59]"
          />
        </div>

        {/* Click or Scroll Prompt */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerEnterRef.current?.(false);
          }}
          className={`mt-6 font-body text-xs font-medium tracking-[0.3em] text-[#F1EDE4] uppercase transition-opacity duration-500 hover:text-[#FF7A59] ${
            readyToEnter ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className={readyToEnter ? 'animate-pulse' : ''}>
            CLICK OR SCROLL TO ENTER
          </span>
        </button>
      </div>

      {/* Coral Energy Flash Overlay at peak zoom (1.05s) */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-[#FF7A59] opacity-0"
      />
    </div>
  );
}
