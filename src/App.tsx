import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AICoreIntro from './components/AICoreIntro';
import HeroSection from './components/HeroSection';
import TopNav from './components/TopNav';
import CustomCursor from './components/CustomCursor';
import { SITE_META } from './data/content';

gsap.registerPlugin(ScrollTrigger);

const AboutSection = lazy(() => import('./components/AboutSection'));
const SkillsSection = lazy(() => import('./components/SkillsSection'));
const ExperienceSection = lazy(() => import('./components/ExperienceSection'));
const ProjectsSection = lazy(() => import('./components/ProjectsSection'));
const AchievementsSection = lazy(
  () => import('./components/AchievementsSection'),
);
const ContactSection = lazy(() => import('./components/ContactSection'));

const SESSION_KEY = 'vs_ai_core_seen_v1';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [irisActive, setIrisActive] = useState<boolean>(false);
  const [heroPlay, setHeroPlay] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [currentPage, setCurrentPage] = useState('01');

  const portfolioLayerRef = useRef<HTMLDivElement | null>(null);
  const heroStartTimerRef = useRef<number>(0);

  const handleIrisStart = useCallback(() => {
    setIrisActive(true);
    const el = portfolioLayerRef.current;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (el && !prefersReduced) {
      gsap.fromTo(
        el,
        { clipPath: 'circle(0% at 50% 50%)' },
        {
          clipPath: 'circle(150% at 50% 50%)',
          duration: 0.62,
          ease: 'power3.inOut',
          onComplete: () => {
            gsap.set(el, { clearProps: 'clipPath' });
          },
        },
      );
    }

    window.clearTimeout(heroStartTimerRef.current);
    heroStartTimerRef.current = window.setTimeout(() => {
      setHeroPlay(true);
    }, prefersReduced ? 0 : 100);
  }, []);

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted iframes
    }
    setShowIntro(false);
    setIrisActive(false);
    setHeroPlay(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    window.setTimeout(() => ScrollTrigger.refresh(), 140);
  }, []);

  const handleReplayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setHeroPlay(false);
    setIrisActive(false);
    setCurrentPage('01');
    setShowIntro(true);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(heroStartTimerRef.current);
  }, []);

  // Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (showIntro) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [showIntro]);

  // Accurate page counter (01–07) driven by ScrollTrigger onToggle for each [data-page] section
  useEffect(() => {
    if (showIntro) return;

    let triggers: ScrollTrigger[] = [];

    const bindSectionTriggers = () => {
      triggers.forEach((t) => t.kill());
      triggers = [];
      const sections = document.querySelectorAll<HTMLElement>('[data-page]');
      sections.forEach((sec) => {
        const page = sec.getAttribute('data-page');
        if (!page) return;
        const st = ScrollTrigger.create({
          trigger: sec,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => {
            if (self.isActive) setCurrentPage(page);
          },
        });
        triggers.push(st);
      });
      ScrollTrigger.refresh();
    };

    bindSectionTriggers();
    // Re-bind once lazy sections resolve into DOM
    const t1 = window.setTimeout(bindSectionTriggers, 450);
    const t2 = window.setTimeout(bindSectionTriggers, 1100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      triggers.forEach((t) => t.kill());
    };
  }, [showIntro]);

  const onDarkSpread = currentPage === '05';

  return (
    <div className="relative min-h-screen bg-[#F1EDE4] text-[#141414]">
      {/* Subtle 4% SVG paper grain overlay across entire experience */}
      <div className="paper-grain" aria-hidden="true" />

      {/* Custom Swiss Cursor (desktop fine-pointer only) */}
      <CustomCursor />

      {/* Fixed Vertical Side Texts (>= 1024px only, centered vertically, never clipped or overlapping content) */}
      {!showIntro && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-1/2 left-3 z-40 hidden -translate-y-1/2 lg:block"
          >
            <span
              className={`editorial-label block rotate-180 whitespace-nowrap transition-colors duration-300 ${
                onDarkSpread ? 'text-[#F1EDE4]/45' : 'text-[#5A554D]'
              }`}
              style={{ writingMode: 'vertical-rl' }}
            >
              {SITE_META.leftRail}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 lg:block"
          >
            <span
              className={`editorial-label block whitespace-nowrap transition-colors duration-300 ${
                onDarkSpread ? 'text-[#F1EDE4]/45' : 'text-[#5A554D]'
              }`}
              style={{ writingMode: 'vertical-rl' }}
            >
              {SITE_META.rightRail}
            </span>
          </div>
        </>
      )}

      {/* Opening Screen: AI Core */}
      {showIntro && (
        <AICoreIntro
          onIrisStart={handleIrisStart}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Main Magazine Portfolio — revealed via circular iris from 0% -> 150% */}
      <div
        ref={portfolioLayerRef}
        className={
          showIntro && irisActive
            ? 'fixed inset-0 z-[65] overflow-hidden bg-[#F1EDE4]'
            : showIntro
              ? 'pointer-events-none fixed inset-0 z-0 opacity-0'
              : 'relative z-10'
        }
      >
        {!showIntro && <TopNav currentPage={currentPage} />}
        <main>
          <HeroSection playIntro={heroPlay} />
          {!showIntro && (
            <Suspense
              fallback={
                <div className="editorial-container editorial-section border-b border-[#CFC8BA] bg-[#E8E2D5]">
                  <span className="editorial-label text-[#5A554D]">
                    LOADING EDITORIAL SPREADS…
                  </span>
                </div>
              }
            >
              <AboutSection />
              <SkillsSection />
              <ExperienceSection />
              <ProjectsSection />
              <AchievementsSection />
              <ContactSection onReplayIntro={handleReplayIntro} />
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
}
