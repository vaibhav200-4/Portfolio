import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionOpener from './SectionOpener';
import { EXPERIENCE } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const lineFillRef = useRef<HTMLDivElement | null>(null);
  const travelerDotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    const wrap = timelineWrapRef.current;
    if (!root || !wrap) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const rows = root.querySelectorAll('.exp-row');

    if (prefersReduced) {
      if (lineFillRef.current) gsap.set(lineFillRef.current, { scaleY: 1 });
      gsap.set(rows, { clipPath: 'inset(0% 0 0 0)', opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      if (lineFillRef.current && travelerDotRef.current) {
        gsap.fromTo(
          lineFillRef.current,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 65%',
              end: 'bottom 72%',
              scrub: 0.4,
              onUpdate: (self) => {
                if (travelerDotRef.current) {
                  gsap.set(travelerDotRef.current, {
                    top: `${self.progress * 100}%`,
                  });
                }
              },
            },
          },
        );
      }

      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { clipPath: 'inset(100% 0 0 0)', opacity: 0 },
          {
            clipPath: 'inset(0% 0 0 0)',
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 84%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      data-page="04"
      className="relative z-10 border-b border-[#CFC8BA] bg-[#E8E2D5] text-[#141414]"
    >
      <div className="editorial-container editorial-section">
        <SectionOpener
          word="EXPERIENCE"
          pageNumber="04"
          label="CAREER CHRONOLOGY"
          intro="Hands-on internships delivering NLP code intelligence, generative AI experimentation, and predictive machine learning models."
        />

        {/* Vertical Timeline with Scroll-Drawn Hairline & Traveling Coral Dot */}
        <div
          ref={timelineWrapRef}
          className="relative mt-10 pl-7 sm:pl-12 lg:mt-14 lg:pl-16"
        >
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-2 w-px bg-[#CFC8BA] sm:left-4"
          />
          <div
            ref={lineFillRef}
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-2 w-px bg-[#C8643B] sm:left-4"
          />
          <div
            ref={travelerDotRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF7A59]"
            style={{ boxShadow: '0 0 14px rgba(255, 122, 89, 0.85)' }}
          />

          <div className="divide-y divide-[#CFC8BA] border-y border-[#CFC8BA]">
            {EXPERIENCE.map((item, idx) => (
              <article
                key={item.id}
                className="exp-row grid grid-cols-1 gap-6 py-9 md:grid-cols-12 md:gap-8 md:py-10"
              >
                <div className="md:col-span-4">
                  <span className="editorial-label block text-[#5A554D] tabular-nums">
                    {item.period}
                  </span>
                  <span
                    className="font-anton mt-3 inline-block text-[#CFC8BA]"
                    style={{ fontSize: 'var(--fs-h3)' }}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <div className="md:col-span-8">
                  <h3
                    className="font-serif-editorial text-[#141414]"
                    style={{ fontSize: 'var(--fs-quote)' }}
                  >
                    {item.company}
                  </h3>
                  <p className="editorial-label mt-2 font-semibold text-[#C8643B]">
                    {item.role}
                  </p>

                  <ul
                    className="mt-5 space-y-2.5 border-t border-[#CFC8BA] pt-4 leading-relaxed text-[#141414]/85"
                    style={{ fontSize: 'var(--fs-body)' }}
                  >
                    {item.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[#C8643B]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
