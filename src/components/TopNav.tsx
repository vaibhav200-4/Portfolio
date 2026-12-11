import { useEffect, useRef, useState } from 'react';
import { SITE_META } from '../data/content';

interface TopNavProps {
  currentPage: string;
}

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Work', href: '#work' },
  { label: 'Awards', href: '#awards' },
  { label: 'Contact', href: '#contact' },
];

export default function TopNav({ currentPage }: TopNavProps) {
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 140 && y > lastY.current + 6) {
        setHidden(true);
        setMobileOpen(false);
      } else if (y < lastY.current - 6 || y <= 80) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-[#CFC8BA] bg-[#F1EDE4] transition-transform duration-300 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
      style={{ height: 'var(--nav-h)' }}
    >
      <div className="editorial-container flex h-full items-center justify-between gap-6">
        {/* Left: Wordmark */}
        <a
          href="#hero"
          className="editorial-label font-semibold text-[#141414] transition-colors hover:text-[#C8643B] whitespace-nowrap shrink-0"
        >
          VAIBHAV SONI
        </a>

        {/* Center: Clean Editorial Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="editorial-label group relative py-1 text-[#5A554D] transition-colors hover:text-[#141414] whitespace-nowrap shrink-0"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#C8643B] transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Right: Live Page Counter + Mobile Menu Button */}
        <div className="flex items-center gap-4 shrink-0">
          <span
            aria-live="polite"
            className="editorial-label font-semibold text-[#141414] tabular-nums whitespace-nowrap"
          >
            {currentPage} / {SITE_META.totalPages}
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="editorial-label border border-[#CFC8BA] px-2.5 py-1.5 text-[#141414] md:hidden"
          >
            {mobileOpen ? 'CLOSE' : 'INDEX'}
          </button>
        </div>
      </div>

      {/* Mobile Hairline Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-b border-[#CFC8BA] bg-[#F1EDE4] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#CFC8BA]">
            {LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="editorial-label py-3 text-[#141414] hover:text-[#C8643B]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
