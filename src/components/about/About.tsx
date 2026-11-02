import { useEffect, useRef, useState } from 'react';
import { SectionReveal } from '@/components/ui/SectionReveal';

interface TerminalLine {
  type: 'cmd' | 'out' | 'cmt';
  text: string;
  delay: number;
}

const terminalLines: TerminalLine[] = [
  { type: 'cmt', text: '# Illustrative development workflow', delay: 0 },
  { type: 'cmd', text: '$ project scope', delay: 600 },
  { type: 'out', text: '> Define users, goals, and requirements', delay: 1200 },
  { type: 'cmd', text: '$ project plan', delay: 1800 },
  { type: 'out', text: '> Map interfaces, APIs, and data', delay: 2400 },
  { type: 'cmd', text: '$ project build', delay: 3000 },
  { type: 'out', text: '> Implement and review working features', delay: 3600 },
  { type: 'cmd', text: '$ project verify', delay: 4200 },
  { type: 'out', text: '> Check behavior, usability, and performance', delay: 4800 },
  { type: 'cmt', text: '# Review together before launch', delay: 5400 },
];

export function About() {
  const [lineCount, setLineCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timers: ReturnType<typeof setTimeout>[] = [];
    let started = false;
    const showAll = () => {
      if (!motion.matches) return;
      timers.forEach(clearTimeout);
      setLineCount(terminalLines.length);
    };
    if (!('IntersectionObserver' in window)) {
      const timer = setTimeout(() => setLineCount(terminalLines.length), 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        started = true;
        observer.disconnect();
        if (motion.matches) { showAll(); return; }
        terminalLines.forEach((line, index) => {
          timers.push(setTimeout(() => setLineCount(index + 1), line.delay));
        });
      }
    }, { threshold: 0.3 });
    observer.observe(el);
    motion.addEventListener('change', showAll);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
      motion.removeEventListener('change', showAll);
    };
  }, []);

  return (
    <section id="about" className="section bg-bg">
      <div className="section-inner grid gap-12 lg:grid-cols-2 lg:items-start">
        {/* Left Column: text description */}
        <SectionReveal className="flex flex-col">
          <div className="section-label">What we are</div>
          <h2 className="section-title mb-5">
            {/* Closed lab. */}
            {/* <br /> */}
            <span className="text-primary font-bold">Software built with purpose.</span>
          </h2>
          <p className="text-text-secondary text-sm leading-[1.75] mb-4 max-w-[540px]">
            Umbrella Labs is an independent software development brand. We provide web development, mobile apps, backend development, Telegram bots and mini apps, browser extensions, and custom software.
          </p>
          <p className="text-text-secondary text-sm leading-[1.75] max-w-[540px]">
            Work directly with the developer building your product, from planning through implementation and handoff. Development is human-led, with AI agents and AI-assisted tools supporting our internal planning, coding, and review workflow.
          </p>
        </SectionReveal>

        {/* Right Column: Simulated scrolling terminal */}
        <SectionReveal delay={0.15} className="w-full">
          <div ref={containerRef} className="terminal min-h-[260px]" aria-label="Illustrative development workflow">
            {/* Header bar */}
            <div className="terminal-bar">
              <div className="dot w-2 h-2 rounded-full bg-[#ff5f57]" />
              <div className="dot w-2 h-2 rounded-full bg-[#febc2e]" />
              <div className="dot w-2 h-2 rounded-full bg-[#28c840]" />
              <span className="ml-1.5 text-[0.6rem] text-text-muted font-mono">
                umbrella@core:~
              </span>
            </div>
            <p className="sr-only">Define requirements, plan the architecture, implement features, and review before launch.</p>
            {/* Body */}
            <div aria-hidden="true" className="terminal-body flex flex-col font-mono text-[0.7rem] leading-relaxed p-4">
              {terminalLines.map((line, idx) => (
                <div
                  key={idx}
                  className={`${line.type} ${idx < lineCount ? 'animate-[fadeIn_0.3s_ease]' : 'invisible'}`}

                >
                  {line.text}
                </div>
              ))}
              {/* Blinking cursor */}
              {lineCount > 0 && lineCount < terminalLines.length && (
                <span className="text-primary animate-[blink_1s_step-end_infinite]">
                  █
                </span>
              )}
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
