import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { SectionReveal } from '@/components/ui/SectionReveal';
import { sendContact, validatePayload } from '@/lib/contactApi';

interface FormState {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

const initialState: FormState = { name: '', email: '', projectType: '', message: '' };

export function Contact() {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const requestRef = useRef<AbortController | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    if (errors.length > 0) feedbackRef.current?.focus();
  }, [errors]);

  function updateField<Key extends keyof FormState>(field: Key, value: FormState[Key]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors.length > 0) {
      setErrors([]);
    }
    if (success) {
      setSuccess('');
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestRef.current) return;
    setSuccess('');

    const clientErrors = validatePayload(form);
    if (clientErrors.length > 0) {
      setErrors(clientErrors);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await sendContact(form, controller.signal);
      if (controller.signal.aborted) return;
      if (!response.success) {
        setErrors(response.errors ?? ['Unable to send inquiry right now.']);
        return;
      }

      setForm(initialState);
      setSuccess(response.message ?? 'Inquiry sent successfully.');
    } catch {
      if (controller.signal.aborted) return;
      setErrors(['Network error. Please try again shortly.']);
    } finally {
      requestRef.current = null;
      if (!controller.signal.aborted) setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="section bg-bg-2 relative">
      {/* Floating background particles */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {Array.from({ length: 6 }).map((_, r) => (
          <div
            key={r}
            className="particle"
            style={{
              left: `${15 + (12 * r) % 70}%`,
              top: `${10 + (18 * r) % 75}%`,
              animationDelay: `${0.4 * r}s`,
              animationDuration: `${9 + (r % 3) * 2.5}s`,
            }}
          />
        ))}
      </div>

      <div className="section-inner grid gap-10 lg:grid-cols-2 relative z-10">
        {/* Left Column: Heading, description, and status blocks */}
        <SectionReveal className="flex flex-col">
          <div className="section-label">CONTACT</div>
          <h2 className="section-title mb-4">
            Have an idea?
            <br />
            <span className="text-primary font-bold">Let's talk.</span>
          </h2>
          <p className="text-text-secondary text-sm leading-[1.7] mb-6 max-w-[420px]">
            Tell us what you want to build or improve, and share any requirements or deadlines. Use the form or get in touch directly by email or Telegram.
          </p>

          <div className="mt-4 flex flex-col gap-3" aria-label="Direct contact options">
            <a href="mailto:ibo.umbrel@proton.me" className="contact-link card rounded-lg p-4 flex items-center gap-3 max-w-[420px]">
              <Mail size={20} aria-hidden="true" className="shrink-0 text-primary-bright" />
              <span className="min-w-0"><span className="block font-mono text-xs text-text-secondary mb-1">Email</span><span className="text-sm break-all">ibo.umbrel@proton.me</span></span>
            </a>
            <a
              href="https://t.me/IboUmbrel"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-link card rounded-lg p-4 flex items-center gap-3 max-w-[420px]"
              aria-label="Contact @IboUmbrel on Telegram (opens in a new tab)"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" className="shrink-0 text-primary-bright"><path d="M21.8 3.2 18.4 20c-.3 1.2-1 1.5-2 .9l-5.2-3.8-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.3 9.7-8.8c.4-.4-.1-.6-.6-.3l-12 7.6L.5 11.6c-1.1-.3-1.1-1.1.2-1.6L20 2.6c.9-.3 1.7.2 1.8.6Z" /></svg>
              <span><span className="block font-mono text-xs text-text-secondary mb-1">Telegram ↗</span><span className="text-sm">@IboUmbrel</span></span>
            </a>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 max-w-[360px]">
            <div>
              <div className="font-mono text-[0.65rem] tracking-[0.12em] text-text-muted mb-1.5 uppercase">
                LOCATION
              </div>
              <span className="text-xs text-text-primary">Global / Remote</span>
            </div>
            <div>
              <div className="font-mono text-[0.65rem] tracking-[0.12em] text-text-muted mb-1.5 uppercase">
                STATUS
              </div>
              <span className="text-xs text-primary-bright flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-[blink_1.4s_step-end_infinite]" />
                Open for projects
              </span>
            </div>
          </div>
        </SectionReveal>

        {/* Right Column: Cyber form */}
        <SectionReveal delay={0.15} className="w-full">
          {/* index.html registers Netlify fields outside the hydrated tree. */}
          <form
            name="contact"
            method="POST"
            action="/"
            onSubmit={onSubmit}
            aria-busy={submitting}
            aria-describedby="contact-feedback"
            className="card rounded-lg overflow-hidden border border-border"
            noValidate
          >
            {/* Netlify identifier */}
            <input type="hidden" name="form-name" value="contact" />

            {/* Header bar */}
            <div className="flex items-center gap-2 px-4 py-2.5 bg-[#0f0f0f] border-b border-border">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="font-mono text-[0.6rem] tracking-[0.1em] text-text-dim uppercase">
                UMBRELLA LABS — PROJECT INQUIRY
              </span>
            </div>

            {/* Body */}
            <fieldset disabled={submitting} className="p-5 flex flex-col gap-4 min-w-0">
              <legend className="sr-only">Project inquiry — all fields are required</legend>
              <p className="text-xs text-text-secondary">All fields are required.</p>
              <div>
                <label htmlFor="name" className="block font-mono text-[0.65rem] tracking-[0.08em] text-text-muted mb-1.5 uppercase">
                  Name
                </label>
                <input
                  name="name"
                  id="name"
                  type="text"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  className="w-full font-mono text-xs text-text-primary bg-[#050505] border border-border px-3.5 py-2.5 outline-none transition focus:border-primary-bright"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block font-mono text-[0.65rem] tracking-[0.08em] text-text-muted mb-1.5 uppercase">
                  Email
                </label>
                <input
                  name="email"
                  id="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  className="w-full font-mono text-xs text-text-primary bg-[#050505] border border-border px-3.5 py-2.5 outline-none transition focus:border-primary-bright"
                  required
                />
              </div>

              <div>
                <label htmlFor="projectType" className="block font-mono text-[0.65rem] tracking-[0.08em] text-text-muted mb-1.5 uppercase">
                  Project Type
                </label>
                <input
                  name="projectType"
                  id="projectType"
                  placeholder="e.g. Web app, mobile app, Telegram bot"
                  maxLength={120}
                  type="text"
                  value={form.projectType}
                  onChange={(event) => updateField('projectType', event.target.value)}
                  className="w-full font-mono text-xs text-text-primary bg-[#050505] border border-border px-3.5 py-2.5 outline-none transition focus:border-primary-bright"
                  required
                />
              </div>

              <div>
                <label htmlFor="message" className="block font-mono text-[0.65rem] tracking-[0.08em] text-text-muted mb-1.5 uppercase">
                  Message
                </label>
                <textarea
                  name="message"
                  id="message"
                  rows={4}
                  minLength={10}
                  maxLength={5000}
                  placeholder="Describe your goals and the features you need."
                  value={form.message}
                  onChange={(event) => updateField('message', event.target.value)}
                  className="w-full resize-none font-mono text-xs text-text-primary bg-[#050505] border border-border px-3.5 py-2.5 outline-none transition focus:border-primary-bright"
                  required
                />
              </div>

              {/* Status messages */}
              <div id="contact-feedback" ref={feedbackRef} tabIndex={-1} aria-live="polite" aria-atomic="true">
                {submitting && (
                  <div className="font-mono text-[0.6rem] border border-primary-dark bg-primary/5 text-primary-bright px-3 py-2">
                    Sending your message…
                  </div>
                )}

                {errors.length > 0 && (
                  <div className="font-mono text-[0.6rem] border border-red-500/30 bg-red-500/5 text-red-400 p-3">
                    <p className="font-bold mb-1">Please check your message:</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {errors.map((error) => (
                        <li key={error}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {success && (
                  <div className="font-mono text-[0.6rem] border border-emerald-500/30 bg-emerald-500/5 text-emerald-400 px-3 py-2">
                    {success}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full justify-center text-center cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'SENDING…' : 'SEND INQUIRY →'}
              </button>
            </fieldset>
          </form>
        </SectionReveal>
      </div>
    </section>
  );
}
