import { useState } from 'react';
import { ArrowUp, Check, Copy, Globe, Mail, Send } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { playClickSound } from '../lib/navigation';

const EMAIL = 'nikelesh2006@gmail.com';

function GithubLogo(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

function LinkedinLogo(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const CONTACT_LINKS = [
  { label: 'GitHub', href: 'https://github.com/Nikelesh006', icon: GithubLogo, external: true },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nikeleshwaran-t', icon: LinkedinLogo, external: true },
  { label: 'Code Craft', href: 'https://www.codecraftnet.com/', icon: Globe, external: true },
  { label: 'Email', href: `mailto:${EMAIL}`, icon: Mail, external: false }
];

export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    playClickSound();
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name || !email || !message) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSending(true);
    playClickSound();

    try {
      const formData = new FormData();
      formData.append(
        'access_key',
        import.meta.env.VITE_WEB3FORMS_KEY || '37b6a74c-d1da-4d5b-b028-73c4a84b0d3b'
      );
      formData.append('subject', `Portfolio Inquiry from ${name}`);
      formData.append('from_name', name);
      formData.append('name', name);
      formData.append('email', email);
      formData.append('replyto', email);
      formData.append('message', message);

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to send message.');
      }

      setSubmitted(true);
    } catch {
      setError(`Could not send automatically. Please email ${EMAIL} directly.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="relative w-full min-h-[100dvh] bg-black text-white flex flex-col justify-between px-[6vw] lg:px-[8vw] pt-[calc(var(--nav-h,72px)+3vh)] pb-8 overflow-hidden"
    >
      <SectionHeading text="Contact" />

      <div className="w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 lg:gap-16 items-center my-auto py-8">
        {/* Left Column: Direct Details & Links */}
        <div className="flex flex-col items-start text-left gap-5">
          <h3
            className="font-bold tracking-tight text-white leading-[1.12]"
            style={{ fontSize: 'clamp(28px, 3.2vw, 48px)' }}
          >
            Let&apos;s build something remarkable together.
          </h3>

          <p
            className="text-white/65 leading-[1.7] max-w-[48ch]"
            style={{ fontSize: 'clamp(14.5px, 1.05vw, 17px)' }}
          >
            Whether you need a scalable Node.js &amp; cloud backend, an interactive React experience, or automated Docker &amp; CI/CD pipelines, my inbox is always open.
          </p>

          {/* Direct Email + Copy Pill */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`mailto:${EMAIL}`}
              onClick={() => playClickSound()}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/[0.06] border border-white/15 text-sm font-medium text-white hover:bg-white hover:text-black transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{EMAIL}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/[0.04] border border-white/12 text-xs font-mono uppercase tracking-wider text-white/80 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
              aria-label="Copy email address"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Links (Logos) */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2" aria-label="Social links">
            {CONTACT_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  onClick={() => playClickSound()}
                  aria-label={item.label}
                  className="group relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.05] border border-white/15 text-white/80 hover:bg-white hover:text-black hover:border-white transition-all duration-200"
                >
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2.5 py-1 rounded-full bg-white text-black text-[11px] font-semibold tracking-wide whitespace-nowrap shadow-sm z-20"
                  >
                    {item.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Contact Form */}
        <div className="w-full rounded-2xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 backdrop-blur-md">
          {submitted ? (
            <div className="flex flex-col items-start gap-4 py-6">
              <div className="w-11 h-11 rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                <Check className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              </div>
              <h4 className="text-xl font-semibold text-white">Message sent</h4>
              <p className="text-sm text-white/65 leading-relaxed">
                Thanks for reaching out! Your message has been sent to{' '}
                <a href={`mailto:${EMAIL}`} className="text-white underline underline-offset-4">
                  {EMAIL}
                </a>
                . I&apos;ll get back to you soon.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', message: '' });
                }}
                className="mt-2 px-5 py-2.5 rounded-full border border-white/25 text-xs font-mono uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-mono uppercase tracking-[0.14em] text-white/60 mb-1.5"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/50 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-mono uppercase tracking-[0.14em] text-white/60 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/50 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-mono uppercase tracking-[0.14em] text-white/60 mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell me about your project or idea..."
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/50 transition-colors resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-400 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="mt-1 inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-white text-black text-xs font-mono font-semibold uppercase tracking-[0.18em] hover:bg-neutral-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>{sending ? 'Sending...' : 'Send Message'}</span>
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer Bar */}
      <footer className="w-full max-w-[1320px] mx-auto pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45 font-mono">
        <span>&copy; 2026 Nikeleshwaran T &middot; Full Stack Developer</span>
        <button
          type="button"
          onClick={() => {
            playClickSound();
            document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1.5 text-white/65 hover:text-white transition-colors uppercase tracking-wider cursor-pointer"
        >
          <span>Back to top</span>
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
}
