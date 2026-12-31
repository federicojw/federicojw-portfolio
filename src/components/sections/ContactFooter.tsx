'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent,
} from 'react';
import { useGSAP } from '@gsap/react';
import { useLenis } from 'lenis/react';
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Send,
} from 'lucide-react';
import { HoverSwapText } from '@/components/motion/HoverSwapText';
import { Magnetic } from '@/components/motion/Magnetic';
import { ConstellationBackground } from '@/components/system/ConstellationBackground';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { Toast, type ToastVariant } from '@/components/ui/Toast';
import type { Profile, Social } from '@/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap } from '@/lib/gsap';
import { smoothScrollTo } from '@/lib/scroll';

interface ContactFooterProps {
  profile: Profile;
  socials: Social[];
}

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; text: string }
  | { status: 'error'; text: string };

/**
 * Authentic per-platform brand hover colors + Prismic #16 bottom-up icon fill
 * (Brighter electric LinkedIn blue #1884FF, WhatsApp green, IG gradient, Threads, Facebook, LINE, Telegram)
 */
const BRAND_HOVER: Record<
  Social['kind'],
  { card: string; fill: string; iconText: string; arrow: string }
> = {
  github: {
    card: 'hover:border-text hover:bg-text/10 hover:shadow-[0_12px_28px_-10px_rgba(255,255,255,0.3)]',
    fill: 'bg-text',
    iconText: 'group-hover:text-bg',
    arrow: 'group-hover:text-text',
  },
  linkedin: {
    card: 'hover:border-[#1884FF] hover:bg-[#1884FF]/16 hover:shadow-[0_12px_30px_-8px_rgba(24,132,255,0.65)]',
    fill: 'bg-[#1884FF]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#1884FF]',
  },
  email: {
    card: 'hover:border-accent hover:bg-accent-soft hover:shadow-[0_12px_28px_-10px_var(--accent-glow)]',
    fill: 'bg-accent',
    iconText: 'group-hover:text-accent-foreground',
    arrow: 'group-hover:text-accent-text',
  },
  whatsapp: {
    card: 'hover:border-[#25D366] hover:bg-[#25D366]/16 hover:shadow-[0_12px_28px_-10px_rgba(37,211,102,0.55)]',
    fill: 'bg-[#25D366]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#25D366]',
  },
  instagram: {
    card: 'hover:border-[#E1306C] hover:bg-[#E1306C]/16 hover:shadow-[0_12px_28px_-10px_rgba(225,48,108,0.55)]',
    fill: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#E1306C]',
  },
  threads: {
    card: 'hover:border-text hover:bg-text/12 hover:shadow-[0_12px_28px_-10px_rgba(255,255,255,0.3)]',
    fill: 'bg-text',
    iconText: 'group-hover:text-bg',
    arrow: 'group-hover:text-text',
  },
  facebook: {
    card: 'hover:border-[#1877F2] hover:bg-[#1877F2]/16 hover:shadow-[0_12px_28px_-10px_rgba(24,119,242,0.6)]',
    fill: 'bg-[#1877F2]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#1877F2]',
  },
  line: {
    card: 'hover:border-[#06C755] hover:bg-[#06C755]/16 hover:shadow-[0_12px_28px_-10px_rgba(6,199,85,0.55)]',
    fill: 'bg-[#06C755]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#06C755]',
  },
  telegram: {
    card: 'hover:border-[#26A5E4] hover:bg-[#26A5E4]/16 hover:shadow-[0_12px_28px_-10px_rgba(38,165,228,0.55)]',
    fill: 'bg-[#26A5E4]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#26A5E4]',
  },
  discord: {
    card: 'hover:border-[#5865F2] hover:bg-[#5865F2]/16',
    fill: 'bg-[#5865F2]',
    iconText: 'group-hover:text-white',
    arrow: 'group-hover:text-[#5865F2]',
  },
  tiktok: {
    card: 'hover:border-text hover:bg-text/12',
    fill: 'bg-text',
    iconText: 'group-hover:text-bg',
    arrow: 'group-hover:text-text',
  },
};

const noopSubscribe = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2027;

/**
 * EternaCloud Curtain Reveal Contact Footer + Lazy-Running WebGL2 Constellation:
 * - Constellation pauses automatically when offscreen for lightweight GPU performance
 * - Prismic #16 social media icon effect (bottom-up brand fill + 360° 3D Y-flip on hover)
 * - Balanced 6/6 grid: GitHub + LinkedIn + Email + 3x2 socials (WhatsApp Business, IG, Threads, FB, LINE, Telegram)
 */
export function ContactFooter({ profile, socials }: ContactFooterProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);
  const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const reducedMotion = useReducedMotion();
  const lenis = useLenis();
  const copyrightYear = useSyncExternalStore(noopSubscribe, getClientYear, getServerYear);

  useEffect(() => {
    return () => window.clearTimeout(toastTimerRef.current);
  }, []);

  useGSAP(
    () => {
      if (reducedMotion || !wrapperRef.current || !innerRef.current) return;
      ensureGsapPlugins();

      // Apply EternaCloud curtain reveal scrub ONLY on desktop (lg+) where footer is sticky;
      // on mobile (<1024px) Contact scrolls naturally so nothing is ever cut off!
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (!wrapperRef.current || !innerRef.current) return;
        gsap.fromTo(
          innerRef.current,
          { y: 36, scale: 0.94, opacity: 0.35 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: wrapperRef, dependencies: [reducedMotion] },
  );

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success', durationMs = 4500) => {
      setToast({ message, variant });
      window.clearTimeout(toastTimerRef.current);
      if (durationMs > 0) {
        toastTimerRef.current = window.setTimeout(() => setToast(null), durationMs);
      }
    },
    [],
  );

  const handleMessageChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitState.status === 'submitting') return;

    setSubmitState({ status: 'submitting' });
    showToast('Sending your message... Please wait a moment.', 'loading', 0);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      });

      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };

      if (!res.ok || !data.ok) {
        const errMsg = data.error || 'Failed to send message. Please check your details.';
        setSubmitState({ status: 'error', text: errMsg });
        showToast(errMsg, 'error', 5500);
        return;
      }

      const okMsg = data.message || 'Message delivered! I will reply soon.';
      setSubmitState({ status: 'success', text: okMsg });
      showToast('Message sent successfully! Thank you for reaching out.', 'success', 5000);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch {
      const netErr =
        'Network error while sending. Please check your connection and try again.';
      setSubmitState({ status: 'error', text: netErr });
      showToast(netErr, 'error', 5500);
    }
  };

  const handleBackToTop = useCallback(() => {
    smoothScrollTo(0, lenis);
  }, [lenis]);

  const updateSplashOrigin = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--splash-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--splash-y', `${e.clientY - rect.top}px`);
  };

  const githubAndLinkedin = socials.filter(
    (s) => s.kind === 'github' || s.kind === 'linkedin',
  );
  const emailSocial = socials.find((s) => s.kind === 'email');
  const secondarySocials = socials.filter(
    (s) => s.kind !== 'github' && s.kind !== 'linkedin' && s.kind !== 'email',
  );

  const inputClasses = cn(
    'w-full rounded-md border border-hairline bg-surface px-3.5 py-2 text-[13px] text-text placeholder:text-text-faint',
    'transition-[border-color,background-color] duration-200 ease-[var(--ease-ios)]',
    'hover:border-hairline-strong focus:border-accent focus:bg-bg focus:outline-none',
  );

  return (
    <>
      <footer
        id="contact"
        ref={wrapperRef}
        aria-label="Contact and Footer"
        className="relative z-10 overflow-hidden bg-bg-elevated lg:sticky lg:bottom-0 lg:flex lg:min-h-[100svh] lg:flex-col"
      >
        {/* Interactive WebGL2 Constellation Background (auto-pauses when offscreen!) */}
        <ConstellationBackground fill={0.25} signals={0} className="z-0 opacity-85" />

        {/* Subtle radial readability vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 80% at 50% 45%, transparent 25%, var(--bg-elevated) 100%)',
            opacity: 0.72,
          }}
        />

        <div
          ref={innerRef}
          className="container-editorial relative z-10 flex flex-1 flex-col justify-between pb-5 pt-24 will-change-transform lg:pb-5 lg:pt-28"
        >
          <div className="my-auto flex w-full items-center py-2">
            <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
              {/* Left Column (6 cols): Fixed clean gap so right-side form alerts NEVER stretch left spacing */}
              <div className="flex flex-col justify-center gap-4 lg:col-span-6">
                <div>
                  <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-text">
                    Let&apos;s build something together.
                  </h2>
                  <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-text-muted">
                    Open for Software Engineering, Fullstack Web, and Mobile Development internships,
                    freelance projects, or technical discussions.
                  </p>
                </div>

                <div className="space-y-2">
                  {/* Large GitHub & LinkedIn Cards with Visible Handles + Prismic #16 3D Icon Flip */}
                  <div className="grid grid-cols-2 gap-2">
                    {githubAndLinkedin.map((social) => {
                      const brand = BRAND_HOVER[social.kind];
                      const shortHandle =
                        social.kind === 'github' ? '@federicojw' : 'in/federicojw';
                      return (
                        <a
                          key={social.id}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            'group flex items-center justify-between gap-2 rounded-lg border border-hairline bg-bg/85 p-2.5',
                            'transition-[border-color,background-color,box-shadow,transform] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 active:scale-[0.98]',
                            brand.card,
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={cn(
                                'relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface text-text transition-colors duration-300',
                                brand.iconText,
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'pointer-events-none absolute inset-0 translate-y-[115%] opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-ios)] group-hover:translate-y-0 group-hover:opacity-100',
                                  brand.fill,
                                )}
                              />
                              <span className="social-icon-3d relative z-10 inline-flex">
                                <SocialIcon kind={social.kind} size={17} />
                              </span>
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-text">
                                {social.label}
                              </p>
                              <p className="truncate text-[11px] text-text-faint">{shortHandle}</p>
                            </div>
                          </div>
                          <ArrowUpRight
                            size={14}
                            strokeWidth={1.7}
                            aria-hidden="true"
                            className={cn(
                              'shrink-0 text-text-faint transition-transform duration-250 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                              brand.arrow,
                            )}
                          />
                        </a>
                      );
                    })}
                  </div>

                  {/* Full-Width Prominent Email Card */}
                  {emailSocial ? (
                    <a
                      href={emailSocial.href}
                      className={cn(
                        'group flex items-center justify-between gap-2.5 rounded-lg border border-hairline bg-bg/85 px-3 py-2.5',
                        'transition-[border-color,background-color,box-shadow,transform] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 active:scale-[0.98]',
                        BRAND_HOVER.email.card,
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            'relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface text-text transition-colors duration-300',
                            BRAND_HOVER.email.iconText,
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'pointer-events-none absolute inset-0 translate-y-[115%] opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-ios)] group-hover:translate-y-0 group-hover:opacity-100',
                              BRAND_HOVER.email.fill,
                            )}
                          />
                          <span className="social-icon-3d relative z-10 inline-flex">
                            <SocialIcon kind="email" size={17} />
                          </span>
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-text">{emailSocial.label}</p>
                          <p className="truncate text-[11px] text-text-faint">
                            {emailSocial.handle}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className={cn(
                          'shrink-0 text-text-faint transition-transform duration-250 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                          BRAND_HOVER.email.arrow,
                        )}
                      />
                    </a>
                  ) : null}

                  {/* Balanced 3x2 Social Grid (WhatsApp Business, Instagram, Threads, Facebook, LINE, Telegram) */}
                  <ul className="grid grid-cols-2 gap-2">
                    {secondarySocials.map((social) => {
                      const isExternal = social.href.startsWith('https://');
                      const brand = BRAND_HOVER[social.kind];
                      return (
                        <li key={social.id}>
                          <a
                            href={social.href}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            className={cn(
                              'group flex h-full items-center justify-between gap-2 rounded-lg border border-hairline bg-bg/85 px-2.5 py-2',
                              'transition-[border-color,background-color,box-shadow,transform] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 active:scale-[0.98]',
                              brand.card,
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={cn(
                                  'relative inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface text-text-muted transition-colors duration-300',
                                  brand.iconText,
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    'pointer-events-none absolute inset-0 translate-y-[115%] opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-ios)] group-hover:translate-y-0 group-hover:opacity-100',
                                    brand.fill,
                                  )}
                                />
                                <span className="social-icon-3d relative z-10 inline-flex">
                                  <SocialIcon kind={social.kind} size={15} />
                                </span>
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-text sm:text-[13px]">
                                  {social.label}
                                </p>
                                <p className="truncate text-[11px] text-text-faint">
                                  {social.handle}
                                </p>
                              </div>
                            </div>
                            <ArrowUpRight
                              size={13}
                              strokeWidth={1.7}
                              aria-hidden="true"
                              className={cn(
                                'shrink-0 text-text-faint transition-transform duration-250 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                                brand.arrow,
                              )}
                            />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Right Column (6 cols): Equal-Height Form with Balanced Message Box */}
              <div className="flex lg:col-span-6">
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="material-glass flex w-full flex-col rounded-xl p-5 md:p-6"
                >
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-text-faint"
                        >
                          Name
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className={inputClasses}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-text-faint"
                        >
                          Email
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          required
                          maxLength={120}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={inputClasses}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-text-faint"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        minLength={2}
                        maxLength={140}
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="What is this about?"
                        className={inputClasses}
                      />
                    </div>

                    <div className="flex flex-1 flex-col">
                      <label
                        htmlFor="contact-message"
                        className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-text-faint"
                      >
                        Message
                      </label>
                      <textarea
                        ref={textareaRef}
                        id="contact-message"
                        name="message"
                        required
                        minLength={3}
                        maxLength={3000}
                        rows={5}
                        value={message}
                        onChange={handleMessageChange}
                        placeholder="Write your message here..."
                        className={cn(
                          inputClasses,
                          'min-h-[145px] flex-1 resize-none overflow-y-auto whitespace-pre-wrap break-words',
                        )}
                      />
                    </div>

                    {/* Honeypot anti-spam trap */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    {/* Live sending / processing indicator */}
                    {submitState.status === 'submitting' ? (
                      <div
                        role="status"
                        className="flex items-center gap-2.5 rounded-md border border-hairline-strong bg-surface px-3 py-2 text-xs text-text"
                      >
                        <Loader2
                          size={15}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="shrink-0 animate-spin text-accent-text"
                        />
                        <span>Sending your message... Please wait a moment.</span>
                      </div>
                    ) : null}

                    {/* Delivery status alerts (Success & Error) */}
                    {submitState.status === 'success' ? (
                      <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-md border border-success/50 bg-success/12 px-3 py-2 text-xs text-text"
                      >
                        <CheckCircle2
                          size={15}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-success"
                        />
                        <span>{submitState.text}</span>
                      </div>
                    ) : null}

                    {submitState.status === 'error' ? (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-md border border-accent/60 bg-accent-soft px-3 py-2 text-xs text-text"
                      >
                        <AlertCircle
                          size={15}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-accent-text"
                        />
                        <span>{submitState.text}</span>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Magnetic>
                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        disabled={submitState.status === 'submitting'}
                      >
                        {submitState.status === 'submitting' ? (
                          <>
                            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Send message</span>
                            <Send size={13} strokeWidth={1.6} aria-hidden="true" />
                          </>
                        )}
                      </Button>
                    </Magnetic>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright, Location & Right-Aligned Back to Top (clean on mobile & desktop) */}
          <div className="mx-auto mt-4 flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 border-t border-hairline pt-3.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-faint">
              <div className="flex items-center gap-2.5">
                <BrandMark size={20} className="text-text" />
                <span>
                  © {copyrightYear} {profile.name}
                </span>
              </div>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <MapPin size={13} strokeWidth={1.7} aria-hidden="true" className="text-accent-text" />
                {profile.location}
              </span>
            </div>

            <button
              type="button"
              onClick={handleBackToTop}
              onPointerEnter={updateSplashOrigin}
              onPointerMove={updateSplashOrigin}
              className="group relative ml-auto inline-flex min-h-9 cursor-pointer items-center gap-2 overflow-hidden rounded-pill border border-hairline bg-bg/75 px-4 text-xs font-medium text-text-muted transition-[border-color,color,transform,box-shadow] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent hover:text-accent-foreground hover:shadow-[0_8px_20px_-8px_var(--accent-glow)] active:scale-[0.97]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[260%] w-[260%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-accent opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out)] group-hover:scale-100 group-hover:opacity-100"
                style={{
                  left: 'var(--splash-x, 50%)',
                  top: 'var(--splash-y, 50%)',
                  aspectRatio: '1 / 1',
                }}
              />
              <span className="relative z-10 inline-flex items-center gap-2">
                <HoverSwapText text="Back to top" hoverClassName="text-accent-foreground" />
                <ArrowUp
                  size={13}
                  strokeWidth={1.7}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </span>
            </button>
          </div>
        </div>
      </footer>

      <Toast message={toast?.message ?? null} variant={toast?.variant ?? 'success'} />
    </>
  );
}
