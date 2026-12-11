import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionOpener from './SectionOpener';
import { ACHIEVEMENTS, PUBLICATIONS } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function AchievementsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const clippings = root.querySelectorAll('.trophy-clipping');
    const citations = root.querySelectorAll('.citation-card');

    if (prefersReduced) {
      gsap.set([clippings, citations], { y: 0, rotation: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        clippings,
        { y: 60, rotation: -2, opacity: 0 },
        {
          y: 0,
          rotation: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root.querySelector('.trophy-shelf'),
            start: 'top 80%',
            once: true,
          },
        },
      );

      gsap.fromTo(
        citations,
        { clipPath: 'inset(100% 0 0 0)', opacity: 0 },
        {
          clipPath: 'inset(0% 0 0 0)',
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root.querySelector('.publications-grid'),
            start: 'top 82%',
            once: true,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="awards"
      ref={sectionRef}
      data-page="06"
      className="relative z-10 border-b border-[#CFC8BA] bg-[#F1EDE4] text-[#141414]"
    >
      <div className="editorial-container editorial-section">
        <SectionOpener
          word="AWARDS"
          pageNumber="06"
          label="HONORS & RESEARCH"
          intro="National hackathon recognition, cloud engineering milestones, and peer-reviewed academic scholarship."
        />

        {/* Trophy Shelf */}
        <div className="mt-10">
          <span className="editorial-label text-[#C8643B]">
            TROPHY SHELF · MILESTONES
          </span>

          <div className="trophy-shelf mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {ACHIEVEMENTS.map((item) => (
              <article
                key={item.number}
                className="trophy-clipping flex flex-col justify-between border border-[#CFC8BA] bg-[#F1EDE4] p-6 sm:p-8"
              >
                <div>
                  <div className="flex items-start justify-between border-b border-[#CFC8BA] pb-4">
                    <span
                      className="font-anton text-[#C8643B]"
                      style={{ fontSize: 'var(--fs-stat)' }}
                    >
                      {item.number}
                    </span>
                    <span className="editorial-label max-w-[18ch] text-right text-[#5A554D]">
                      {item.context}
                    </span>
                  </div>

                  <h3
                    className="font-serif-editorial mt-5 leading-snug text-[#141414]"
                    style={{ fontSize: 'var(--fs-h3)' }}
                  >
                    {item.title}
                  </h3>
                </div>

                <p
                  className="mt-4 leading-relaxed text-[#5A554D]"
                  style={{ fontSize: 'var(--fs-body)' }}
                >
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Research Publications */}
        <div className="mt-14 border-t border-[#CFC8BA] pt-12">
          <span className="editorial-label text-[#C8643B]">
            ACADEMIC CITATIONS · PUBLICATIONS
          </span>

          <div className="publications-grid mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {PUBLICATIONS.map((pub) => (
              <article
                key={pub.number}
                className="citation-card flex flex-col justify-between border border-[#CFC8BA] bg-[#E8E2D5]/55 p-6 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-[#CFC8BA] pb-3.5">
                    <span className="editorial-label text-[#141414]">
                      {pub.number}
                    </span>
                    <span className="editorial-label text-[#C8643B]">
                      {pub.type}
                    </span>
                  </div>

                  <h3
                    className="font-serif-editorial mt-5 leading-snug text-[#141414]"
                    style={{ fontSize: 'var(--fs-h3)' }}
                  >
                    &ldquo;{pub.title}&rdquo;
                  </h3>
                </div>

                <div className="mt-6 border-t border-[#CFC8BA] pt-4">
                  <p
                    className="font-serif-editorial text-[#C8643B] italic"
                    style={{ fontSize: 'var(--fs-body)' }}
                  >
                    {pub.venue}
                  </p>
                  <p
                    className="mt-2 text-[#5A554D]"
                    style={{ fontSize: 'var(--fs-body)' }}
                  >
                    {pub.citationNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
