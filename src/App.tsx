import { Portfolio } from '@/components/projects/Portfolio';
import { Technologies } from '@/components/technologies/Technologies';
import { technologies } from '@/lib/constants';
import { About } from '@/components/about/About';
import { Contact } from '@/components/contact/Contact';
import { Footer } from '@/components/footer/Footer';
import { Hero } from '@/components/hero/Hero';
import { Navbar } from '@/components/navbar/Navbar';
import { Process } from '@/components/process/Process';
import { Marquee } from '@/components/ui/Marquee';
import { Comparison } from '@/components/ui/Comparison';

function App() {
  return (
    <div className="scanlines noise min-h-screen bg-bg text-text-primary">
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />

        {/* Tech Stack Sliding Banner */}
        <Marquee items={technologies} />

        {/* Capability summary */}
        <section className="py-12 bg-bg-2 border-b border-border">
          <div className="mx-auto grid max-w-7xl grid-cols-3 gap-4 px-5 text-center md:px-8">
            {[
              ['DEV', 'Custom software'],
              ['WEB', 'Products & integrations'],
              ['APPS', 'Mobile & Telegram'],
            ].map(([label, description]) => (
              <div key={label}>
                <div className="stat-number capability-label">{label}</div>
                <div className="mt-2 font-mono text-[0.6rem] tracking-[0.08em] text-text-secondary uppercase">{description}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="red-line" />

        <About />

        <div className="red-line" />

        <Portfolio />

        <Comparison />

        <div className="red-line" />

        <Process />

        <div className="red-line" />

        <Technologies />

        <div className="red-line" />

        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
