import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_META } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

interface SectionOpenerProps {
  word: string;
  pageNumber: string;
  label: string;
  intro: string;
  inverted?: boolean;
}

export default function SectionOpener({
  word,
  pageNumber,
  label,
  intro,
  inverted = false,
}: SectionOpenerProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const sweepRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const chars = el.querySelectorAll('.opener-char');

    if (prefersReduced) {
      gsap.set(chars, { yPercent: 0, opacity: 1 });
      if (ruleRef.current) gsap.set(ruleRef.current, { scaleX: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      });

      if (sweepRef.current) {
        tl.fromTo(
          sweepRef.current,
          { scaleX: 0, transformOrigin: 'left center', opacity: 1 },
          { scaleX: 1, duration: 0.65, ease: 'power3.inOut' },
          0,
        ).to(
          sweepRef.current,
          {
            transformOrigin: 'right center',
            scaleX: 0,
            duration: 0.45,
            ease: 'power2.in',
          },
          0.6,
        );
      }

      if (ruleRef.current) {
        tl.fromTo(
          ruleRef.current,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.85, ease: 'power3.out' },
          0.1,
        );
      }

      tl.fromTo(
        chars,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.04,
          ease: 'expo.out',
        },
        0.12,
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="relative pt-4 pb-6 md:pb-8">
      {/* Sweeping thin orange transition accent line */}
      <div
        ref={sweepRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] bg-[#C8643B] opacity-0"
      />

      {/* Balanced 2-Column Opener Row: Heading Left + Label & Intro Right (align-items: end) */}
      <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-2 md:gap-10">
        <h2
          aria-label={word}
          className={`font-anton max-w-full overflow-hidden ${
            inverted ? 'text-[#F1EDE4]' : 'text-[#141414]'
          }`}
          style={{ fontSize: 'var(--fs-section)', lineHeight: 0.85 }}
        >
          {word.split('').map((ch, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="inline-block overflow-hidden align-top"
            >
              <span className="opener-char inline-block">
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            </span>
          ))}
        </h2>

        <div className="flex flex-col items-start justify-end gap-3 md:items-end md:text-right">
          <div
            className={`editorial-label flex flex-wrap items-center gap-4 tabular-nums ${
              inverted ? 'text-[#F1EDE4]/70' : 'text-[#5A554D]'
            }`}
          >
            <span className="text-[#C8643B]">{label}</span>
            <span aria-hidden="true">·</span>
            <span>
              {pageNumber} / {SITE_META.totalPages}
            </span>
          </div>
          <p
            className={`max-w-[44ch] leading-relaxed ${
              inverted ? 'text-[#F1EDE4]/75' : 'text-[#5A554D]'
            }`}
            style={{ fontSize: 'var(--fs-body)' }}
          >
            {intro}
          </p>
        </div>
      </div>

      {/* Drawing Hairline Rule */}
      <div
        ref={ruleRef}
        aria-hidden="true"
        className={`mt-6 h-px w-full ${
          inverted ? 'bg-[#F1EDE4]/20' : 'bg-[#CFC8BA]'
        }`}
      />
    </div>
  );
}
