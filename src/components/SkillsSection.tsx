import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionOpener from './SectionOpener';
import { SKILL_GROUPS } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const rows = root.querySelectorAll('.skill-index-row');
    if (prefersReduced) {
      gsap.set(rows, { clipPath: 'inset(0% 0 0 0)', opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { clipPath: 'inset(100% 0 0 0)', opacity: 0 },
        {
          clipPath: 'inset(0% 0 0 0)',
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root.querySelector('.skills-list'),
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
      id="skills"
      ref={sectionRef}
      data-page="03"
      className="relative z-10 border-b border-[#CFC8BA] bg-[#F1EDE4] text-[#141414]"
    >
      <div className="editorial-container editorial-section">
        <SectionOpener
          word="SKILLS"
          pageNumber="03"
          label="TECHNICAL INDEX"
          intro="A structured index of languages, machine learning disciplines, generative AI frameworks, and deployment tooling."
        />

        {/* 5 Numbered Hairline-Separated Editorial Index Bands */}
        <div className="skills-list mt-10 border-t border-[#CFC8BA]">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.number}
              tabIndex={0}
              data-cursor="hover"
              className="skill-index-row group relative overflow-hidden border-b border-[#CFC8BA] focus-visible:outline-2 focus-visible:outline-[#C8643B]"
            >
              {/* Burnt-Orange Fill Sliding from Left on Hover/Focus */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-[#C8643B] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
              />

              <div className="relative z-10 grid grid-cols-1 items-baseline gap-4 px-2 py-6 transition-colors duration-300 sm:px-4 md:grid-cols-12 md:py-7">
                <div className="flex items-baseline gap-5 md:col-span-4">
                  <span
                    className="font-anton text-[#C8643B] transition-colors duration-300 group-hover:text-[#F1EDE4] group-focus-visible:text-[#F1EDE4]"
                    style={{ fontSize: 'var(--fs-h3)' }}
                  >
                    {group.number}
                  </span>
                  <h3
                    className="font-serif-editorial text-[#141414] transition-colors duration-300 group-hover:text-[#F1EDE4] group-focus-visible:text-[#F1EDE4]"
                    style={{ fontSize: 'var(--fs-h3)' }}
                  >
                    {group.title}
                  </h3>
                </div>

                <div
                  className="flex flex-wrap items-center gap-x-3.5 gap-y-2 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-focus-visible:translate-x-3 md:col-span-8"
                  style={{ fontSize: 'var(--fs-body)' }}
                >
                  {group.skills.map((skill, idx) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-3.5 font-medium text-[#141414] transition-colors duration-300 group-hover:text-[#F1EDE4] group-focus-visible:text-[#F1EDE4]"
                    >
                      <span>{skill}</span>
                      {idx < group.skills.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="text-[#C8643B] transition-colors duration-300 group-hover:text-[#F1EDE4]/65"
                        >
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
