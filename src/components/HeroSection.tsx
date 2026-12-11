import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Magnetic from './Magnetic';
import { SITE_META, STATS, type StatItem } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  playIntro: boolean;
}

const HERO_HEADLINE = 'VAIBHAV SONI';

function BrainOrbitCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 15 : 40;

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2,
      rxFrac: 0.25 + (i % 7) * 0.036,
      ryFrac: 0.2 + (i % 6) * 0.034,
      tilt: ((i % 5) - 2) * 0.18,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 6) * 0.09),
      size: 1.4 + (i % 3) * 0.7,
      phase: i * 0.65,
    }));

    let raf = 0;
    let time = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (visible && active) {
        if (!prefersReduced) time += dt;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.48;
        const pts: { x: number; y: number }[] = [];

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const a = p.angle + time * p.speed;
          const ox = Math.cos(a) * (w * p.rxFrac);
          const oy = Math.sin(a) * (h * p.ryFrac);
          const cosT = Math.cos(p.tilt);
          const sinT = Math.sin(p.tilt);
          const x = cx + ox * cosT - oy * sinT;
          const y = cy + ox * sinT + oy * cosT;
          pts.push({ x, y });

          const alpha = 0.4 + 0.5 * Math.sin(time * 2.1 + p.phase);
          ctx.fillStyle = `rgba(255, 122, 89, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.lineWidth = 0.7;
        const maxDist = isMobile ? 38 : 50;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
            if (dist < maxDist) {
              const a = (1 - dist / maxDist) * 0.34;
              ctx.strokeStyle = `rgba(200, 100, 59, ${a.toFixed(2)})`;
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.stroke();
            }
          }
        }
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)]"
    />
  );
}

function CountUpStat({ stat }: { stat: StatItem }) {
  const numRef = useRef<HTMLSpanElement | null>(null);
  const [text, setText] = useState(stat.value);

  useEffect(() => {
    if (stat.numericTarget === undefined || !numRef.current) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) {
      setText(stat.value);
      return;
    }

    const proxy = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        val: stat.numericTarget!,
        duration: 1.3,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: numRef.current,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          setText(`${Math.round(proxy.val)}${stat.suffix ?? ''}`);
        },
        onComplete: () => {
          setText(stat.value);
        },
      });
    }, numRef);

    return () => ctx.revert();
  }, [stat]);

  return (
    <span
      ref={numRef}
      className="font-anton block text-[#141414] tabular-nums"
      style={{ fontSize: 'var(--fs-stat)' }}
    >
      {text}
    </span>
  );
}

export default function HeroSection({ playIntro }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const headlineContainerRef = useRef<HTMLDivElement | null>(null);
  const headlineWrapRef = useRef<HTMLDivElement | null>(null);
  const headlineElRef = useRef<HTMLHeadingElement | null>(null);
  const circleRef = useRef<HTMLDivElement | null>(null);
  const figureWrapRef = useRef<HTMLDivElement | null>(null);
  const brainWrapRef = useRef<HTMLDivElement | null>(null);
  const brainImgRef = useRef<HTMLImageElement | null>(null);
  const stampRef = useRef<HTMLDivElement | null>(null);
  const signatureRef = useRef<HTMLDivElement | null>(null);
  const roleRef = useRef<HTMLParagraphElement | null>(null);
  const orangeRuleRef = useRef<HTMLDivElement | null>(null);

  const [bordersDrawn, setBordersDrawn] = useState(false);
  const [fittedFontSize, setFittedFontSize] = useState<number>(120);
  const hasAnimatedIntroRef = useRef(false);

  // Exact fitText function: measures VAIBHAV SONI at 100px after document.fonts.ready & on ResizeObserver, capped at 24vh
  useEffect(() => {
    const container = headlineContainerRef.current;
    if (!container) return;

    let cancelled = false;
    let probe: HTMLSpanElement | null = null;

    const getProbe = () => {
      if (probe) return probe;
      probe = document.createElement('span');
      probe.setAttribute('aria-hidden', 'true');
      Object.assign(probe.style, {
        position: 'fixed',
        top: '-9999px',
        left: '-9999px',
        visibility: 'hidden',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        fontFamily: '"Anton", Impact, sans-serif',
        fontSize: '100px',
        fontWeight: '400',
        letterSpacing: '-0.01em',
        lineHeight: '0.82',
        textTransform: 'uppercase',
      });
      for (const ch of HERO_HEADLINE) {
        const outer = document.createElement('span');
        outer.style.display = 'inline-block';
        outer.style.verticalAlign = 'top';
        outer.textContent = ch === ' ' ? '\u00A0' : ch;
        probe.appendChild(outer);
      }
      document.body.appendChild(probe);
      return probe;
    };

    const fitText = () => {
      if (cancelled || !headlineContainerRef.current) return;
      const containerWidth = headlineContainerRef.current.clientWidth;
      if (containerWidth <= 0) return;

      const measuredWidth = getProbe().getBoundingClientRect().width;
      if (measuredWidth <= 0) return;

      const rawSize = (100 * containerWidth) / measuredWidth;
      const cap24vh = window.innerHeight * 0.24;
      const nextSize = Math.floor(Math.min(rawSize, cap24vh) * 10) / 10;
      setFittedFontSize(nextSize);
    };

    let ro: ResizeObserver | null = null;

    const init = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed if FontFaceSet unavailable
      }
      if (cancelled) return;
      fitText();

      ro = new ResizeObserver(() => {
        fitText();
      });
      ro.observe(container);
      window.addEventListener('resize', fitText);
    };

    init();

    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', fitText);
      if (probe && probe.parentNode) {
        probe.parentNode.removeChild(probe);
      }
    };
  }, []);

  // Hero Intro GSAP Timeline
  useEffect(() => {
    if (!playIntro) {
      hasAnimatedIntroRef.current = false;
      setBordersDrawn(false);
      return;
    }
    if (hasAnimatedIntroRef.current || !heroRef.current) return;
    hasAnimatedIntroRef.current = true;

    // Trigger pseudo-element border draw-in animation
    setBordersDrawn(true);

    const root = heroRef.current;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const headlineChars = root.querySelectorAll('.hero-headline-char');
    const helloEl = root.querySelector('.hero-hello-label');
    const paraEl = root.querySelector('.hero-para-line');
    const ctas = root.querySelectorAll('.hero-cta-item');

    if (prefersReduced) {
      gsap.set(
        [
          headlineChars,
          helloEl,
          roleRef.current,
          orangeRuleRef.current,
          paraEl,
          signatureRef.current,
          ctas,
          circleRef.current,
          figureWrapRef.current,
          brainWrapRef.current,
          stampRef.current,
        ],
        { clearProps: 'all', opacity: 1 },
      );
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // HELLO, I'M label fades in above headline
      if (helloEl) {
        tl.fromTo(
          helloEl,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' },
          0.05,
        );
      }

      // Per-letter rise mask animation for VAIBHAV SONI
      tl.fromTo(
        headlineChars,
        { yPercent: 112 },
        { yPercent: 0, duration: 1.0, stagger: 0.045, ease: 'expo.out' },
        0.08,
      );

      // Burnt-orange circle scales from center
      if (circleRef.current) {
        tl.fromTo(
          circleRef.current,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.95, ease: 'back.out(1.4)' },
          0.2,
        );
      }

      // Unified Robot + Brain wrapper slides up
      if (figureWrapRef.current) {
        tl.fromTo(
          figureWrapRef.current,
          { yPercent: 34, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.15, ease: 'power3.out' },
          0.32,
        );
      }

      // Brain appears last with unblur + glowing coral float
      if (brainWrapRef.current && brainImgRef.current) {
        tl.fromTo(
          brainWrapRef.current,
          { scale: 0.65, opacity: 0, filter: 'blur(10px)' },
          {
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
          },
          0.56,
        );
        tl.to(
          brainImgRef.current,
          {
            filter: 'drop-shadow(0 0 26px rgba(255,122,89,0.75))',
            duration: 0.55,
            ease: 'power2.out',
            onComplete: () => {
              gsap.to(brainImgRef.current, {
                y: -8,
                duration: 2,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
              });
              gsap.to(brainImgRef.current, {
                filter: 'drop-shadow(0 0 44px rgba(255,122,89,0.95))',
                duration: 2.2,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
              });
            },
          },
          1.0,
        );
      }

      // Role serif headline reveals
      if (roleRef.current) {
        tl.fromTo(
          roleRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
          0.52,
        );
      }

      // Orange hairline wipes left -> right
      if (orangeRuleRef.current) {
        tl.fromTo(
          orangeRuleRef.current,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.75, ease: 'power3.out' },
          0.7,
        );
      }

      // Paragraph fades up
      if (paraEl) {
        tl.fromTo(
          paraEl,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
          0.82,
        );
      }

      // Handwritten signature writing wipe
      if (signatureRef.current) {
        tl.fromTo(
          signatureRef.current,
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power2.inOut' },
          0.92,
        );
      }

      // Buttons & rotating stamp
      tl.fromTo(
        ctas,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' },
        1.05,
      );
      if (stampRef.current) {
        tl.fromTo(
          stampRef.current,
          { scale: 0.75, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.65, ease: 'back.out(1.4)' },
          0.95,
        );
      }
    }, root);

    return () => ctx.revert();
  }, [playIntro]);

  // Desktop Mouse Parallax (quickTo) + Scroll Out Scrub
  useEffect(() => {
    if (!playIntro || !heroRef.current) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    const root = heroRef.current;
    const isDesktop = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (min-width: 1024px)',
    ).matches;

    let onMove: ((e: PointerEvent) => void) | null = null;

    if (isDesktop) {
      const qHeadX = headlineWrapRef.current
        ? gsap.quickTo(headlineWrapRef.current, 'x', { duration: 0.7, ease: 'power3.out' })
        : null;
      const qHeadY = headlineWrapRef.current
        ? gsap.quickTo(headlineWrapRef.current, 'y', { duration: 0.7, ease: 'power3.out' })
        : null;
      const qCircX = circleRef.current
        ? gsap.quickTo(circleRef.current, 'x', { duration: 0.75, ease: 'power3.out' })
        : null;
      const qCircY = circleRef.current
        ? gsap.quickTo(circleRef.current, 'y', { duration: 0.75, ease: 'power3.out' })
        : null;
      const qFigX = figureWrapRef.current
        ? gsap.quickTo(figureWrapRef.current, 'x', { duration: 0.8, ease: 'power3.out' })
        : null;
      const qFigY = figureWrapRef.current
        ? gsap.quickTo(figureWrapRef.current, 'y', { duration: 0.8, ease: 'power3.out' })
        : null;
      const qBrainX = brainWrapRef.current
        ? gsap.quickTo(brainWrapRef.current, 'x', { duration: 0.85, ease: 'power3.out' })
        : null;
      const qBrainY = brainWrapRef.current
        ? gsap.quickTo(brainWrapRef.current, 'y', { duration: 0.85, ease: 'power3.out' })
        : null;

      onMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        qHeadX?.(-nx * 6);
        qHeadY?.(-ny * 6);
        qCircX?.(-nx * 14);
        qCircY?.(-ny * 14);
        qFigX?.(-nx * 22);
        qFigY?.(-ny * 16);
        qBrainX?.(-nx * 10);
        qBrainY?.(-ny * 8);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
    }

    const ctx = gsap.context(() => {
      const scrubConfig = {
        trigger: root,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      };

      if (headlineWrapRef.current) {
        gsap.to(headlineWrapRef.current, {
          yPercent: -18,
          ease: 'none',
          scrollTrigger: scrubConfig,
        });
      }
      if (circleRef.current) {
        gsap.to(circleRef.current, {
          scale: 1.15,
          ease: 'none',
          scrollTrigger: scrubConfig,
        });
      }
      if (figureWrapRef.current) {
        gsap.to(figureWrapRef.current, {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: scrubConfig,
        });
      }
      if (brainWrapRef.current) {
        gsap.to(brainWrapRef.current, {
          yPercent: -22,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: scrubConfig,
        });
      }
    }, root);

    return () => {
      if (onMove) window.removeEventListener('pointermove', onMove);
      ctx.revert();
    };
  }, [playIntro]);

  return (
    <section
      id="hero"
      ref={heroRef}
      data-page="01"
      className="hero-shell relative bg-[#F1EDE4] text-[#141414]"
    >
      {/* Single-Screen Swiss Poster Frame — Real Layout Borders Only (Zero Duplicate Lines/Labels) */}
      <div className="border-b border-[#CFC8BA]">
        <div className="editorial-container">
          <div
            className={`hero-frame ${bordersDrawn ? 'hero-borders-drawn' : ''}`}
          >
            {/* ROW 1: "HELLO, I'M" above giant fitted one-line "VAIBHAV SONI" */}
            <div className="hero-headline-row px-4 pt-3 pb-3 sm:px-6 lg:px-8">
              <p className="hero-hello-label editorial-label mb-1.5 text-left text-[#5A554D]">
                HELLO, I&apos;M
              </p>

              <div ref={headlineContainerRef} className="w-full">
                <div ref={headlineWrapRef} className="will-change-transform">
                  <h1
                    ref={headlineElRef}
                    aria-label={HERO_HEADLINE}
                    className="font-anton block w-full whitespace-nowrap text-[#141414] select-none"
                    style={{
                      fontSize: `${fittedFontSize}px`,
                      lineHeight: 0.82,
                      letterSpacing: '-0.01em',
                      textWrap: 'nowrap',
                    }}
                  >
                    {HERO_HEADLINE.split('').map((ch, idx) => (
                      <span
                        key={idx}
                        aria-hidden="true"
                        className="inline-block overflow-hidden align-top"
                      >
                        <span className="hero-headline-char inline-block">
                          {ch === ' ' ? '\u00A0' : ch}
                        </span>
                      </span>
                    ))}
                  </h1>
                </div>
              </div>
            </div>

            {/* ROW 2: 44% Left Cell (border-right) | 56% Right Stage Cell */}
            <div className="hero-row-2">
              {/* LEFT CELL: Vertically centered, gap 1.25rem, role -> orange hairline -> paragraph -> signature -> buttons */}
              <div className="hero-left-cell relative z-20 flex flex-col justify-center gap-5 px-4 py-8 sm:px-6 md:py-6 lg:px-8">
                <p
                  ref={roleRef}
                  className="font-serif-editorial text-[#141414]"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.6vw, 3.75rem)',
                    lineHeight: 1.05,
                    textWrap: 'balance',
                  }}
                >
                  AI/ML &amp; Generative AI Engineer
                </p>

                {/* Orange hairline */}
                <div
                  ref={orangeRuleRef}
                  aria-hidden="true"
                  className="h-px w-full bg-[#C8643B]"
                />

                {/* Supporting Paragraph (max-width 42ch) */}
                <p
                  className="hero-para-line max-w-[42ch] leading-[1.55] text-[#5A554D]"
                  style={{ fontSize: 'var(--fs-body)' }}
                >
                  <span className="text-[#141414]">
                    Building intelligent systems. Turning ideas into AI-powered
                    solutions.
                  </span>{' '}
                  I build AI agents, RAG systems and real-world machine learning
                  applications.
                </p>

                {/* Handwritten Script Signature */}
                <div
                  ref={signatureRef}
                  aria-label="Signature of Vaibhav Soni"
                  className="font-signature leading-none text-[#141414] select-none"
                  style={{ fontSize: 'clamp(1.75rem, 2.4vw, 2.5rem)' }}
                >
                  Vaibhav Soni
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <Magnetic className="hero-cta-item">
                    <a
                      href="#work"
                      className="editorial-label inline-flex items-center gap-2 bg-[#141414] px-5 py-3 text-[#F1EDE4] transition-colors hover:bg-[#C8643B] whitespace-nowrap"
                    >
                      <span>View Work</span>
                      <span aria-hidden="true">↘</span>
                    </a>
                  </Magnetic>

                  <Magnetic className="hero-cta-item">
                    <a
                      href={SITE_META.resumePath}
                      download="Vaibhav_Soni_Resume.pdf"
                      className="editorial-label inline-flex items-center gap-2 border border-[#141414] bg-transparent px-5 py-3 text-[#141414] transition-colors hover:border-[#C8643B] hover:text-[#C8643B] whitespace-nowrap"
                    >
                      <span>Download Resume</span>
                    </a>
                  </Magnetic>
                </div>
              </div>

              {/* RIGHT CELL (STAGE): position relative, overflow visible (cropped cleanly at bottom edge via clip-path) */}
              <div className="hero-stage">
                {/* Burnt-Orange Circle: width min(34vw, 58vh), aspect-ratio 1, centered horizontally at 55%, bottom -8%, z-index 1 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[8%] left-[55%] z-[1] aspect-square -translate-x-1/2"
                  style={{ width: 'min(34vw, 58vh)', minWidth: '240px' }}
                >
                  <div
                    ref={circleRef}
                    className="relative h-full w-full rounded-full bg-[#C8643B] will-change-transform"
                  >
                    {/* Rotating Stamp (110px) on top-right edge of the orange circle */}
                    <div
                      ref={stampRef}
                      className="pointer-events-none absolute -top-2 -right-2 z-20 h-[110px] w-[110px]"
                    >
                      <svg
                        viewBox="0 0 140 140"
                        className="animate-stamp-spin h-full w-full"
                      >
                        <defs>
                          <path
                            id="stampCirclePath"
                            d="M 70,70 m -50,0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                          />
                        </defs>
                        <circle
                          cx="70"
                          cy="70"
                          r="64"
                          fill="none"
                          stroke="#141414"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx="70"
                          cy="70"
                          r="37"
                          fill="none"
                          stroke="#141414"
                          strokeWidth="1"
                        />
                        <text
                          fill="#141414"
                          fontSize="10.2"
                          fontWeight="600"
                          letterSpacing="2.4"
                          fontFamily="Inter Tight, sans-serif"
                        >
                          <textPath href="#stampCirclePath" startOffset="0%">
                            VAIBHAV SONI • AI ENGINEER • 2026 •
                          </textPath>
                        </text>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg
                          viewBox="0 0 32 32"
                          className="h-6 w-6 text-[#141414]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        >
                          <rect
                            x="9"
                            y="9"
                            width="14"
                            height="14"
                            transform="rotate(45 16 16)"
                          />
                          <rect
                            x="12.5"
                            y="12.5"
                            width="7"
                            height="7"
                            transform="rotate(45 16 16)"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ONE Unified Wrapper for robot.png + brain.png: bottom 0, left 50%, translateX(-45%), height 115%, aspect-ratio 609/965, z-index 2 */}
                <div
                  className="pointer-events-none absolute bottom-0 left-1/2 z-[2] h-[94%] -translate-x-[45%] sm:h-[104%] md:h-[115%]"
                  style={{ aspectRatio: '609 / 965' }}
                >
                  <div
                    ref={figureWrapRef}
                    className="relative h-full w-full will-change-transform"
                  >
                    {/* Robot cut-out shifted slightly down so head sits at mid-height of stage and lower body crops at hero bottom */}
                    <div className="relative h-full w-full translate-y-[10%]">
                      <img
                        src={SITE_META.assets.robot}
                        alt="Cybernetic humanoid robot raising its hand toward a glowing coral brain"
                        onError={() =>
                          console.error(
                            'Failed to load hero robot asset:',
                            SITE_META.assets.robot,
                          )
                        }
                        className="block h-full w-full object-contain select-none"
                      />
                      {/* Flickering orange joint lights */}
                      <span
                        aria-hidden="true"
                        className="animate-joint-light pointer-events-none absolute top-[21.5%] left-[37.2%] h-3 w-3 rounded-full bg-[#FF7A59] blur-[3px]"
                        style={{ animationDelay: '0s' }}
                      />
                      <span
                        aria-hidden="true"
                        className="animate-joint-light pointer-events-none absolute top-[32.5%] left-[69.2%] h-3 w-3 rounded-full bg-[#FF7A59] blur-[3px]"
                        style={{ animationDelay: '1.1s' }}
                      />
                      <span
                        aria-hidden="true"
                        className="animate-joint-light pointer-events-none absolute top-[85.5%] left-[75.2%] h-3.5 w-3.5 rounded-full bg-[#FF7A59] blur-[4px]"
                        style={{ animationDelay: '2.1s' }}
                      />
                    </div>

                    {/* brain.png inside the SAME wrapper — floating just above raised hand, z-index 5 overlapping headline's bottom edge */}
                    <div
                      ref={brainWrapRef}
                      className="pointer-events-none absolute -top-[9%] -left-[3%] z-[5] w-[42%] will-change-transform"
                    >
                      <BrainOrbitCanvas active={playIntro} />
                      <img
                        ref={brainImgRef}
                        src={SITE_META.assets.brain}
                        alt="Luminous glowing coral human brain symbolizing artificial intelligence and reasoning"
                        onError={() =>
                          console.error(
                            'Failed to load hero brain asset:',
                            SITE_META.assets.brain,
                          )
                        }
                        className="relative z-10 block h-auto w-full select-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verified 4-Stat Strip Directly Beneath Hero */}
      <div className="border-b border-[#CFC8BA] bg-[#F1EDE4]">
        <div className="editorial-container">
          <div className="grid grid-cols-2 divide-y divide-[#CFC8BA] border-x border-[#CFC8BA] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`px-5 py-7 sm:px-7 sm:py-9 ${
                  idx % 2 === 1 ? 'border-l border-[#CFC8BA] lg:border-l-0' : ''
                }`}
              >
                <CountUpStat stat={stat} />
                <p className="editorial-label mt-2.5 text-[#C8643B]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
