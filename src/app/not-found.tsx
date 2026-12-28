import { ArrowLeft } from 'lucide-react';
import { TransitionLink } from '@/components/system/RouteTransition';
import { BrandMark } from '@/components/ui/BrandMark';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center">
      <BrandMark size={36} className="mb-8 text-text" />

      <div className="relative inline-block">
        <p className="type-display-xl text-text select-none">404</p>
        {/* Signature 12° katana diagonal red slash */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 top-1/2 h-[3px] -translate-y-1/2 -rotate-[12deg] bg-accent"
          style={{ boxShadow: '0 0 22px 2px var(--accent-glow)' }}
        />
      </div>

      <h1 className="type-h3 mt-6 text-text">Route not found</h1>
      <p className="type-body mt-3 max-w-md text-text-muted">
        This page doesn&apos;t exist or hasn&apos;t been published yet.
      </p>

      <TransitionLink
        href="/"
        className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-pill bg-text px-7 text-sm font-medium text-bg transition-[transform,background-color,color] duration-200 ease-[var(--ease-ios)] hover:bg-accent hover:text-accent-foreground active:scale-[0.97]"
      >
        <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
        <span>Return to portfolio</span>
      </TransitionLink>
    </main>
  );
}
