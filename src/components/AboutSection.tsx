import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionOpener from './SectionOpener';
import { useSplitLinesReveal } from '../utils/useSplitLines';
import { PROFILE } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const quoteRef = useRef<HTMLQuoteElement | null>(null);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);

  // Font-ready, resize-safe natural line splitting (no manual <br>, max-width 24ch)
  useSplitLinesReveal(quoteRef, PROFILE.pullQuote);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const eduRows = root.querySelectorAll('.about-edu-row');

    if (prefersReduced) {
      gsap.set(eduRows, { clipPath: 'inset(0% 0 0 0)', opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        eduRows,
        { clipPath: 'inset(100% 0 0 0)', opacity: 0 },
        {
          clipPath: 'inset(0% 0 0 0)',
          opacity: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root.querySelector('.about-edu-table'),
            start: 'top 82%',
            once: true,
          },
        },
      );

      if (marqueeTrackRef.current) {
        const marqueeTween = gsap.to(marqueeTrackRef.current, {
          xPercent: -50,
          duration: 24,
          ease: 'none',
          repeat: -1,
        });

        let decayTween: gsap.core.Tween | null = null;
        ScrollTrigger.create({
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const vel = Math.abs(self.getVelocity());
            const boost = Math.min(4.2, 1 + vel / 550);
            marqueeTween.timeScale(boost);
            decayTween?.kill();
            decayTween = gsap.to(marqueeTween, {
              timeScale: 1,
              duration: 0.75,
              ease: 'power2.out',
              overwrite: true,
            });
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      data-page="02"
      className="relative z-10 border-b border-[#CFC8BA] bg-[#E8E2D5] text-[#141414]"
    >
      <div className="editorial-container editorial-section">
        <SectionOpener
          word="ABOUT"
          pageNumber="02"
          label="PROFILE & ACADEMICS"
          intro="Engineering intelligent applications that pair sound machine learning foundations with practical real-world systems."
        />

        {/* Editorial Two-Column Spread */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-0">
          {/* Left: Natural-Wrap Serif Pull Quote (max-width 24ch, font-ready split lines) */}
          <div className="lg:col-span-7 lg:border-r lg:border-[#CFC8BA] lg:pr-12">
            <span className="editorial-label text-[#C8643B]">
              EDITORIAL STATEMENT
            </span>

            <blockquote
              ref={quoteRef}
              className="font-serif-editorial mt-5 max-w-[24ch] leading-[1.12] tracking-[-0.015em] text-[#141414]"
              style={{ fontSize: 'var(--fs-quote)' }}
            >
              {PROFILE.pullQuote}
            </blockquote>

            <p
              className="mt-7 max-w-[50ch] leading-[1.65] text-[#5A554D]"
              style={{ fontSize: 'var(--fs-body)' }}
            >
              I&apos;m Vaibhav Soni, an aspiring AI/ML and Generative AI
              engineer based in Indore, focused on building real-world machine
              learning pipelines, retrieval-augmented architectures, and
              autonomous agentic applications.
            </p>
          </div>

          {/* Right: Ruled Swiss Education Table */}
          <div className="about-edu-table flex flex-col justify-between lg:col-span-5 lg:pl-12">
            <div>
              <span className="editorial-label text-[#C8643B]">
                EDUCATION RECORD
              </span>

              <div className="mt-5 border-t border-[#CFC8BA]">
                {PROFILE.education.map((row) => (
                  <div
                    key={row.label}
                    className="about-edu-row grid grid-cols-12 items-baseline gap-4 border-b border-[#CFC8BA] py-4"
                  >
                    <span className="editorial-label col-span-5 text-[#5A554D]">
                      {row.label}
                    </span>
                    <span
                      className="font-serif-editorial col-span-7 leading-snug text-[#141414]"
                      style={{ fontSize: 'var(--fs-h3)' }}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[#CFC8BA] pt-4">
              <span className="editorial-label text-[#5A554D]">DISCIPLINE</span>
              <span className="editorial-label text-[#141414]">
                COMPUTER SCIENCE · DATA SCIENCE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contained Marquee Strip inside its own overflow-hidden block (never overlaps nav) */}
      <div className="relative z-10 overflow-hidden border-t border-[#CFC8BA] bg-[#E8E2D5] py-5">
        <div
          ref={marqueeTrackRef}
          className="flex w-max items-center will-change-transform"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {PROFILE.interests.map((topic) => (
                <div
                  key={`${dup}-${topic}`}
                  className="flex shrink-0 items-center"
                >
                  <span
                    className="font-anton px-5 text-[#141414]"
                    style={{ fontSize: 'var(--fs-marquee)' }}
                  >
                    {topic}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[#C8643B]"
                    style={{ fontSize: 'calc(var(--fs-marquee) * 0.6)' }}
                  >
                    ✦
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
