export function Footer() {
  return (
    <footer className="py-8 bg-bg border-t border-border">
      <div className="section-inner max-w-7xl mx-auto flex flex-col gap-6">
        <div className="warning-tape mb-4" aria-hidden="true" />
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="font-mono text-xs text-text-muted tracking-[0.08em]">UMBRELLA LABS © {new Date().getFullYear()}</span>
          <a href="#contact" className="font-mono text-xs text-text-secondary hover:text-white">Discuss your project →</a>
        </div>
      </div>
    </footer>
  );
}
