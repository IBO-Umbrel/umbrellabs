import { useEffect, useState } from 'react';
import { navItems } from '@/lib/constants';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={`nav ${scrolled ? 'bg-black/95' : 'bg-[#0a0a0ae0]'}`} aria-label="Main">
        <a href="#home" className="nav-logo" aria-label="Umbrella Labs home" onClick={() => setOpen(false)}>
          <img
            alt="Umbrella logo"
            width="24"
            height="24"
            style={{ width: '24px', height: '24px' }}
            src="/logo-display.png"
          />
          <span>Umbrella Labs</span>
        </a>
        <div className="nav-links">
          {navItems.map((item) => <a key={item.href} href={item.href} className="nav-link">{item.label}</a>)}
        </div>
        <a
          href="https://t.me/IboUmbrel"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact @IboUmbrel on Telegram (opens in a new tab)"
          className="hidden lg:inline-flex font-mono text-[0.65rem] text-primary-bright tracking-[0.1em] no-underline px-3 py-2 border border-primary-dark transition-all duration-300 hover:text-primary-bright hover:border-primary-bright hover:shadow-[0_0_10px_var(--red-glow)]"
        >
          @IboUmbrel
        </a>
        <button type="button" className="md:hidden btn-outline min-h-11" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
          {open ? 'Close' : 'Menu'}
        </button>
        {open && <div id="mobile-navigation" className="mobile-navigation md:hidden" onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); document.querySelector<HTMLButtonElement>('[aria-controls="mobile-navigation"]')?.focus(); } }}>
          {navItems.map((item) => <a key={item.href} href={item.href} className="nav-link" onClick={() => setOpen(false)}>{item.label}</a>)}
        </div>}
      </nav>
      {/* Warning Tape under Navbar */}
      <div className="warning-tape fixed left-0 right-0 z-[999] top-[56px] md:top-[64px]" />
    </>
  );
}
