import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionOpener from './SectionOpener';
import ProjectIllustration from './ProjectIllustrations';
import Magnetic from './Magnetic';
import {
  LAB_EXPERIMENTS,
  PROFILE,
  PROJECTS,
  type ProjectItem,
} from '../data/content';

gsap.registerPlugin(ScrollTrigger);

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
}

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [extraRepos, setExtraRepos] = useState<GitHubRepo[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchRepos() {
      try {
        const res = await fetch(
          `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=updated&per_page=100`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const repos: GitHubRepo[] = await res.json();
        if (!Array.isArray(repos)) return;

        const usedIds = new Set<number>();
        const updated = PROJECTS.map((proj) => {
          const match = repos.find((r) => {
            const text = `${r.name} ${r.description ?? ''}`.toLowerCase();
            return proj.repoKeywords.some((kw) => text.includes(kw));
          });
          if (!match) return proj;
          usedIds.add(match.id);
          const cleanLive =
            match.homepage && /^https?:\/\//i.test(match.homepage.trim())
              ? match.homepage.trim()
              : undefined;
          return {
            ...proj,
            githubUrl: match.html_url,
            liveUrl: cleanLive,
          };
        });

        setProjects(updated);
        setExtraRepos(repos.filter((r) => !usedIds.has(r.id)).slice(0, 3));
      } catch {
        // Retain verified links
      }
    }
    fetchRepos();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const pinWrap = pinWrapRef.current;
    const track = trackRef.current;
    if (!pinWrap || !track) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (prefersReduced || !isDesktop) return;

    const ctx = gsap.context(() => {
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 120);

      const horizontalTween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top top',
          end: () => `+=${getScrollAmount()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      const panels = track.querySelectorAll('.project-spread');
      panels.forEach((panel) => {
        const num = panel.querySelector('.project-giant-num');
        const art = panel.querySelector('.project-art-inner');

        if (num) {
          gsap.fromTo(
            num,
            { x: 50 },
            {
              x: -50,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        }

        if (art) {
          gsap.fromTo(
            art,
            { scale: 1.1 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: 'left right',
                end: 'center center',
                scrub: true,
              },
            },
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      data-page="05"
      data-theme="night"
      className="relative z-10 bg-[#0E0D0C] text-[#F1EDE4]"
    >
      {/* Magazine Spread Opener */}
      <div className="editorial-container pt-[clamp(4rem,8vw,7rem)] pb-4">
        <SectionOpener
          word="WORK"
          pageNumber="05"
          label="FEATURED SYSTEMS"
          intro="Selected full-stack AI platforms, RAG compliance engines, remote-sensing analytics, and predictive transit systems."
          inverted
        />
      </div>

      {/* Horizontal Pinned Showcase Track (Desktop) / Stacked Pages (Mobile) */}
      <div
        ref={pinWrapRef}
        className="relative overflow-hidden py-8 lg:flex lg:h-screen lg:items-center lg:py-0"
      >
        <div
          ref={trackRef}
          className="flex flex-col gap-10 px-[clamp(1.25rem,4vw,4rem)] lg:flex-row lg:gap-10"
        >
          {projects.map((project) => (
            <article
              key={project.id}
              className="project-spread flex w-full shrink-0 flex-col border border-[#F1EDE4]/20 bg-[#0E0D0C] lg:h-[76vh] lg:w-[80vw] lg:max-w-[1120px] lg:flex-row"
            >
              {/* Left Panel */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:w-[48%] lg:border-r lg:border-[#F1EDE4]/20 lg:p-9">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className="project-giant-num font-anton anton-outline block"
                      style={{ fontSize: 'var(--fs-section)' }}
                    >
                      {project.number}
                    </span>
                    <span className="editorial-label pt-2 text-right text-[#C8643B]">
                      {project.subtitle}
                    </span>
                  </div>

                  <h3
                    className="font-serif-editorial mt-3 leading-tight text-[#F1EDE4]"
                    style={{ fontSize: 'var(--fs-quote)' }}
                  >
                    {project.name}
                  </h3>

                  <p
                    className="mt-3 leading-relaxed text-[#F1EDE4]/75"
                    style={{ fontSize: 'var(--fs-body)' }}
                  >
                    {project.description}
                  </p>

                  <ul
                    className="mt-4 space-y-2 border-t border-[#F1EDE4]/15 pt-4 text-[#F1EDE4]/80"
                    style={{ fontSize: '0.95rem' }}
                  >
                    {project.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 bg-[#FF7A59]"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="editorial-label border border-[#F1EDE4]/25 px-2.5 py-1 text-[11px] text-[#F1EDE4]/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Magnetic>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-label inline-flex items-center gap-2 bg-[#C8643B] px-5 py-3 text-[#F1EDE4] transition-colors hover:bg-[#FF7A59] whitespace-nowrap"
                      >
                        <span>GitHub</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </Magnetic>

                    {project.liveUrl && (
                      <Magnetic>
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-label inline-flex items-center gap-2 border border-[#F1EDE4]/45 px-5 py-3 text-[#F1EDE4] transition-colors hover:border-[#FF7A59] hover:text-[#FF7A59] whitespace-nowrap"
                        >
                          <span>Live Demo</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </Magnetic>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Panel: Illustrated Visual */}
              <div className="relative h-[280px] overflow-hidden border-t border-[#F1EDE4]/20 sm:h-[340px] lg:h-full lg:w-[52%] lg:border-t-0">
                <div className="project-art-inner h-full w-full will-change-transform">
                  <ProjectIllustration type={project.visualType} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* In The Lab */}
      <div className="border-t border-[#F1EDE4]/15">
        <div className="editorial-container editorial-section">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="editorial-label text-[#C8643B]">
                ONGOING EXPERIMENTS
              </span>
              <h3
                className="font-serif-editorial mt-2 text-[#F1EDE4]"
                style={{ fontSize: 'var(--fs-quote)' }}
              >
                In the Lab
              </h3>
            </div>
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-label inline-flex items-center gap-2 text-[#F1EDE4]/75 transition-colors hover:text-[#FF7A59] whitespace-nowrap"
            >
              <span>github.com/{PROFILE.githubUsername}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 border-t border-[#F1EDE4]/20 md:grid-cols-3 md:divide-x md:divide-[#F1EDE4]/20">
            {extraRepos.length > 0
              ? extraRepos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between border-b border-[#F1EDE4]/20 p-6 transition-colors hover:bg-[#171513] md:p-7"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="editorial-label text-[#C8643B]">
                          {repo.language || 'AI / ML REPO'}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-sm text-[#F1EDE4]/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF7A59]"
                        >
                          ↗
                        </span>
                      </div>
                      <h4
                        className="font-serif-editorial mt-3 text-[#F1EDE4] transition-colors group-hover:text-[#FF7A59]"
                        style={{ fontSize: 'var(--fs-h3)' }}
                      >
                        {repo.name}
                      </h4>
                      <p
                        className="mt-2.5 leading-relaxed text-[#F1EDE4]/65"
                        style={{ fontSize: 'var(--fs-body)' }}
                      >
                        {repo.description ||
                          'Active open-source AI/ML project repository.'}
                      </p>
                    </div>
                  </a>
                ))
              : LAB_EXPERIMENTS.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between border-b border-[#F1EDE4]/20 p-6 transition-colors hover:bg-[#171513] md:p-7"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="editorial-label text-[#C8643B]">
                          {item.focus}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-sm text-[#F1EDE4]/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF7A59]"
                        >
                          ↗
                        </span>
                      </div>
                      <h4
                        className="font-serif-editorial mt-3 text-[#F1EDE4] transition-colors group-hover:text-[#FF7A59]"
                        style={{ fontSize: 'var(--fs-h3)' }}
                      >
                        {item.title}
                      </h4>
                      <p
                        className="mt-2.5 leading-relaxed text-[#F1EDE4]/65"
                        style={{ fontSize: 'var(--fs-body)' }}
                      >
                        {item.description}
                      </p>
                    </div>
                  </a>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
}
