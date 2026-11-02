import { SectionReveal } from './SectionReveal';

const items = [
  { label: 'Scope', focus: 'Clear priorities', detail: 'Define the features, constraints, and acceptance criteria before development.' },
  { label: 'Communication', focus: 'Direct collaboration', detail: 'Discuss decisions and feedback directly with the developer building your product.' },
  { label: 'Implementation', focus: 'Connected systems', detail: 'Bring interfaces, backend services, and integrations together around your workflow.' },
  { label: 'Handoff', focus: 'Maintainable code', detail: 'Plan for documentation, deployment, and the next stage of your product.' },
];

export function Comparison() {
  return (
    <section className="section bg-bg-2 border-t border-b border-border">
      <div className="section-inner max-w-[640px]">
        <SectionReveal>
          <div className="section-label">Our approach</div>
          <h2 className="section-title mb-6">Built around <span className="text-primary">your goals</span></h2>
        </SectionReveal>
        <div className="mt-8 flex flex-col">
          {items.map((item, index) => (
            <SectionReveal key={item.label} delay={index * 0.1} className="py-5 border-t border-border">
              <div className="font-mono text-[0.65rem] tracking-[0.1em] text-text-secondary mb-2.5 uppercase">{item.label}</div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <h3 className="p-3 bg-primary/[0.04] border border-primary-dark font-mono text-sm text-primary-bright font-bold">{item.focus}</h3>
                <p className="p-3 bg-white/[0.01] border border-border text-xs text-text-secondary leading-relaxed">{item.detail}</p>
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
