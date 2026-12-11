import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionOpener from './SectionOpener';
import Magnetic from './Magnetic';
import { PROFILE, SITE_META } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  onReplayIntro: () => void;
}

const CONTACT_LINKS = [
  { label: 'Email', meta: PROFILE.email, href: PROFILE.links.email, external: false },
  { label: 'GitHub', meta: 'github.com/vaibhav200-4', href: PROFILE.links.github, external: true },
  {
    label: 'LinkedIn',
    meta: 'linkedin.com/in/vaibhav-soni-999816274',
    href: PROFILE.links.linkedin,
    external: true,
  },
  {
    label: 'Kaggle',
    meta: 'kaggle.com/vaibhavsoni11121',
    href: PROFILE.links.kaggle,
    external: true,
  },
];

export default function ContactSection({ onReplayIntro }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const words = root.querySelectorAll('.contact-headline-word');

    if (prefersReduced) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: root.querySelector('.contact-headline'),
            start: 'top 82%',
            once: true,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (!cleanName || !cleanEmail || !cleanMsg) {
      setFormError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError(null);
    const subject = `Portfolio Inquiry from ${cleanName}`;
    const body = `${cleanMsg}\n\n---\nFrom: ${cleanName}\nEmail: ${cleanEmail}`;
    const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    const link = document.createElement('a');
    link.href = mailto;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      data-page="07"
      className="relative z-10 bg-[#E8E2D5] text-[#141414]"
    >
      <div className="editorial-container editorial-section pb-12">
        <SectionOpener
          word="CONTACT"
          pageNumber="07"
          label="COLOPHON & INQUIRIES"
          intro="Available for AI/ML engineering roles, generative AI research collaborations, and intelligent software projects."
        />

        {/* Giant Anton Headline constrained cleanly to --fs-section with glowing pulsing coral period */}
        <div className="contact-headline mt-8 border-b border-[#CFC8BA] pb-10 lg:mt-10 lg:pb-12">
          <h3
            className="font-anton leading-[0.9] text-[#141414]"
            style={{ fontSize: 'var(--fs-section)' }}
          >
            {["LET'S", 'BUILD', 'SOMETHING'].map((word) => (
              <span
                key={word}
                className="mr-[0.2em] inline-block overflow-hidden align-top"
              >
                <span className="contact-headline-word inline-block">
                  {word}
                </span>
              </span>
            ))}
            <span className="inline-flex items-baseline overflow-hidden align-top">
              <span className="contact-headline-word inline-flex items-baseline">
                <span>INTELLIGENT</span>
                <span
                  aria-hidden="true"
                  className="animate-coral-dot ml-1.5 inline-block h-[0.18em] w-[0.18em] rounded-full bg-[#FF7A59]"
                />
              </span>
            </span>
          </h3>
        </div>

        {/* Two-Column Contact Spread */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-0">
          {/* Left: Hairline-Underlined Mailto Form */}
          <div className="lg:col-span-6 lg:border-r lg:border-[#CFC8BA] lg:pr-12">
            <span className="editorial-label text-[#C8643B]">
              DIRECT DISPATCH
            </span>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-7 space-y-7"
            >
              <div>
                <label
                  htmlFor="c-name"
                  className="editorial-label block text-[#5A554D]"
                >
                  YOUR NAME
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  className="mt-2 w-full border-0 border-b border-[#CFC8BA] bg-transparent py-2.5 text-[#141414] placeholder:text-[#5A554D]/55 transition-colors focus:border-[#C8643B] focus:outline-none"
                  style={{ fontSize: 'var(--fs-body)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="c-email"
                  className="editorial-label block text-[#5A554D]"
                >
                  EMAIL ADDRESS
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  autoComplete="email"
                  className="mt-2 w-full border-0 border-b border-[#CFC8BA] bg-transparent py-2.5 text-[#141414] placeholder:text-[#5A554D]/55 transition-colors focus:border-[#C8643B] focus:outline-none"
                  style={{ fontSize: 'var(--fs-body)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="c-message"
                  className="editorial-label block text-[#5A554D]"
                >
                  MESSAGE
                </label>
                <textarea
                  id="c-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the AI system, role, or idea you'd like to discuss."
                  className="mt-2 w-full resize-none border-0 border-b border-[#CFC8BA] bg-transparent py-2.5 text-[#141414] placeholder:text-[#5A554D]/55 transition-colors focus:border-[#C8643B] focus:outline-none"
                  style={{ fontSize: 'var(--fs-body)' }}
                />
              </div>

              {formError && (
                <p role="alert" className="editorial-label text-[#C8643B]">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <Magnetic>
                  <button
                    type="submit"
                    className="editorial-label inline-flex items-center gap-3 bg-[#141414] px-6 py-3.5 text-[#F1EDE4] transition-colors hover:bg-[#C8643B] whitespace-nowrap"
                  >
                    <span>Open Mail Draft</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                </Magnetic>
                <span className="editorial-label text-[#5A554D]">
                  PREFILLED MAILTO
                </span>
              </div>
            </form>
          </div>

          {/* Right: Big Hover-Underline Links + Resume Download */}
          <div className="flex flex-col justify-between lg:col-span-6 lg:pl-12">
            <div>
              <span className="editorial-label text-[#C8643B]">
                CHANNELS &amp; PROFILES
              </span>

              <div className="mt-5 border-t border-[#CFC8BA]">
                {CONTACT_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="group flex items-center justify-between gap-4 border-b border-[#CFC8BA] py-4"
                  >
                    <div>
                      <span
                        className="font-serif-editorial relative inline-block text-[#141414] transition-colors group-hover:text-[#C8643B]"
                        style={{ fontSize: 'var(--fs-h3)' }}
                      >
                        {item.label}
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#C8643B] transition-transform duration-300 group-hover:scale-x-100"
                        />
                      </span>
                      <span className="editorial-label mt-1 block text-[#5A554D]">
                        {item.meta}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-2xl text-[#141414] transition-transform duration-300 group-hover:rotate-45 group-hover:text-[#C8643B]"
                    >
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <Magnetic>
                <a
                  href={SITE_META.resumePath}
                  download="Vaibhav_Soni_Resume.pdf"
                  className="editorial-label inline-flex items-center gap-3 border border-[#141414] px-6 py-3.5 text-[#141414] transition-colors hover:border-[#C8643B] hover:bg-[#C8643B] hover:text-[#F1EDE4] whitespace-nowrap"
                >
                  <span>Download Resume (PDF)</span>
                  <span aria-hidden="true">↓</span>
                </a>
              </Magnetic>
              <span
                className="font-signature text-[#141414]/80 select-none"
                style={{ fontSize: 'clamp(2rem, 3vw, 2.75rem)' }}
              >
                Vaibhav Soni
              </span>
            </div>
          </div>
        </div>

        {/* Colophon Footer Line */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#CFC8BA] pt-6 sm:flex-row sm:items-center">
          <p className="editorial-label text-[#5A554D]">
            {SITE_META.edition} — Designed &amp; built by Vaibhav Soni
          </p>
          <button
            type="button"
            onClick={onReplayIntro}
            className="editorial-label text-[#141414] underline decoration-[#C8643B] underline-offset-4 transition-colors hover:text-[#C8643B]"
          >
            Replay AI Core
          </button>
        </div>
      </div>
    </footer>
  );
}
