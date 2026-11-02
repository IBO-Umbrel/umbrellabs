import { useEffect, useState } from 'react';
import { heroPhrases, startTypewriter } from '@/lib/typewriter';

export function Typewriter() {
  const [text, setText] = useState('');

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancel = () => {};

    function start() {
      cancel();
      cancel = startTypewriter(setText, motion.matches);
    }

    start();
    motion.addEventListener('change', start);
    return () => {
      cancel();
      motion.removeEventListener('change', start);
    };
  }, []);

  return (
    <div className="hero-typing font-mono text-[0.78rem] text-text-secondary leading-relaxed max-w-[540px]">
      <p className="sr-only">Human-led software development with AI-assisted workflows. We build web and mobile applications, Telegram bots, mini apps, and custom integrations.</p>
      <div aria-hidden="true" className="grid">
        {/* Each phrase participates in layout so typing never moves the buttons. */}
        {heroPhrases.map((phrase) => <p key={phrase} className="invisible col-start-1 row-start-1">{phrase}<span className="typing-cursor" /></p>)}
        <p className="col-start-1 row-start-1">{text}<span className="typing-cursor" /></p>
      </div>
    </div>
  );
}
