import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Splits a text element into actual visual wrapped lines strictly AFTER
 * `await document.fonts.ready`, animates each line from an overflow-hidden mask
 * on scroll, and cleanly reverts + re-splits on window resize (debounced 200ms).
 */
export function useSplitLinesReveal(
  ref: RefObject<HTMLElement | null>,
  text: string,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let cancelled = false;
    let resizeTimer = 0;
    let hasRevealed = false;
    let animCtx: gsap.Context | null = null;

    const revert = () => {
      animCtx?.revert();
      animCtx = null;
      el.textContent = text;
    };

    const splitAndAnimate = () => {
      if (cancelled || !ref.current) return;
      revert();

      if (prefersReduced) {
        el.textContent = text;
        return;
      }

      // Measure natural word wrapping with current loaded font metrics
      const words = text.trim().split(/\s+/);
      el.textContent = '';

      const wordSpans: HTMLSpanElement[] = [];
      words.forEach((word, idx) => {
        const span = document.createElement('span');
        span.textContent = idx < words.length - 1 ? `${word} ` : word;
        span.style.display = 'inline';
        el.appendChild(span);
        wordSpans.push(span);
      });

      // Group words into visual lines using offsetTop tolerance
      const lines: string[] = [];
      let currentLine: string[] = [];
      let lastTop: number | null = null;

      wordSpans.forEach((span, idx) => {
        const top = Math.round(span.getBoundingClientRect().top);
        if (lastTop !== null && Math.abs(top - lastTop) > 6) {
          lines.push(currentLine.join(' '));
          currentLine = [words[idx]];
          lastTop = top;
        } else {
          currentLine.push(words[idx]);
          if (lastTop === null) lastTop = top;
        }
      });
      if (currentLine.length) lines.push(currentLine.join(' '));

      // Rebuild DOM with clean masked lines
      el.textContent = '';
      const inners: HTMLSpanElement[] = [];
      lines.forEach((lineText) => {
        const mask = document.createElement('span');
        mask.className = 'split-line-mask';
        const inner = document.createElement('span');
        inner.className = 'split-line-inner';
        inner.textContent = lineText;
        mask.appendChild(inner);
        el.appendChild(mask);
        inners.push(inner);
      });

      animCtx = gsap.context(() => {
        if (hasRevealed) {
          gsap.set(inners, { yPercent: 0 });
          return;
        }
        gsap.fromTo(
          inners,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 82%',
              once: true,
              onEnter: () => {
                hasRevealed = true;
              },
            },
          },
        );
      }, el);
    };

    const runAfterFonts = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed if FontFaceSet unavailable
      }
      if (!cancelled) {
        splitAndAnimate();
      }
    };

    runAfterFonts();

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!cancelled) splitAndAnimate();
      }, 200);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      revert();
    };
  }, [ref, text]);
}
