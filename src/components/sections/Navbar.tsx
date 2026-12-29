'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLenis } from 'lenis/react';
import {
  Briefcase,
  Code2,
  FolderKanban,
  GraduationCap,
  Home,
  Mail,
  Menu,
  User,
  X,
} from 'lucide-react';
import { HoverSwapText } from '@/components/motion/HoverSwapText';
import { useRouteTransition } from '@/components/system/RouteTransition';
import { ThemePicker } from '@/components/system/ThemePicker';
import { ThemeToggle } from '@/components/system/ThemeToggle';
import { BrandMark } from '@/components/ui/BrandMark';
import { IconButton } from '@/components/ui/IconButton';
import { profile } from '@/content';
import { cn } from '@/lib/cn';
import { smoothScrollTo } from '@/lib/scroll';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '/#home', Icon: Home },
  { id: 'work', label: 'Projects', href: '/#work', Icon: FolderKanban },
  { id: 'about', label: 'About', href: '/#about', Icon: User },
  { id: 'experience', label: 'Experience', href: '/#experience', Icon: Briefcase },
  { id: 'skills', label: 'Skills', href: '/#skills', Icon: Code2 },
  { id: 'learning', label: 'Education', href: '/#learning', Icon: GraduationCap },
  { id: 'contact', label: 'Contact', href: '/#contact', Icon: Mail },
] as const;

type SectionId = (typeof NAV_ITEMS)[number]['id'];

/**
 * Shared Route-Aware Frosted Navbar (z-[60]):
 * - Works seamlessly on BOTH Home (/) AND Project Detail (/projects/[slug])
 * - Highlights `Projects` automatically on /projects/* pages
 * - On /projects/*, clicking any nav section runs the katana route transition and lands right on that section
 * - On /, runs cached rAF-throttled scroll-spy with zero per-frame layout reflows
 */
export function Navbar() {
  const pathname = usePathname();
  const isProjectDetail = pathname.startsWith('/projects');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollActiveId, setScrollActiveId] = useState<SectionId>('home');
  const lastSyncedRef = useRef<SectionId>('home');
  const lenis = useLenis();
  const { navigate } = useRouteTransition();

  const activeId: SectionId = isProjectDetail ? 'work' : scrollActiveId;

  useEffect(() => {
    if (isProjectDetail) return;

    const mainIds: SectionId[] = ['home', 'work', 'about', 'experience', 'skills', 'learning'];
    let offsets: Array<{ id: SectionId; top: number }> = [];
    let docHeight = document.documentElement.scrollHeight;
    let rafPending = false;

    const measure = () => {
      const scrollY = window.scrollY;
      offsets = mainIds
        .map((id) => {
          const el = document.getElementById(id);
          if (!el) return null;
          return { id, top: el.getBoundingClientRect().top + scrollY };
        })
        .filter((entry): entry is { id: SectionId; top: number } => entry !== null);
      docHeight = document.documentElement.scrollHeight;
    };

    const evaluate = () => {
      rafPending = false;
      // Never mutate URL history mid-route-transition (prevents cancelling router.push to /projects/[slug]!)
      if (document.documentElement.dataset.navigating === '1') return;
      const scrollY = window.scrollY;
      const marker = scrollY + window.innerHeight * 0.36;
      let current: SectionId = 'home';

      for (let i = 0; i < offsets.length; i++) {
        const entry = offsets[i]!;
        if (marker >= entry.top) {
          current = entry.id;
        }
      }

      if (window.innerHeight + scrollY >= docHeight - 240) {
        current = 'contact';
      }

      if (lastSyncedRef.current !== current) {
        lastSyncedRef.current = current;
        setScrollActiveId(current);
        const nextUrl = current === 'home' ? window.location.pathname : `#${current}`;
        window.history.replaceState(null, '', nextUrl);
      }
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(evaluate);
    };

    const onLayoutChange = () => {
      measure();
      evaluate();
    };

    measure();
    evaluate();
    const lateMeasure = window.setTimeout(onLayoutChange, 450);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onLayoutChange, { passive: true });
    window.addEventListener('fjw:layout-change', onLayoutChange);
    return () => {
      window.clearTimeout(lateMeasure);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onLayoutChange);
      window.removeEventListener('fjw:layout-change', onLayoutChange);
    };
  }, [isProjectDetail]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, href: string, id: SectionId) => {
    e.preventDefault();
    setMenuOpen(false);

    // If currently on /projects/[slug], katana-transition directly to Home + exact section hash!
    if (isProjectDetail) {
      navigate(id === 'home' ? '/' : href);
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    setScrollActiveId(id);
    lastSyncedRef.current = id;

    if (id === 'contact') {
      const bottomY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      smoothScrollTo(bottomY, lenis);
    } else if (id === 'home') {
      smoothScrollTo(0, lenis);
    } else {
      smoothScrollTo(target, lenis, { offset: -78 });
    }

    window.history.replaceState(null, '', id === 'home' ? window.location.pathname : `#${id}`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[60] bg-gradient-to-b from-bg via-bg/85 to-transparent px-4 pb-3 pt-4 md:px-6">
      <div className="container-editorial !px-0">
        <nav
          aria-label="Primary navigation"
          className="navbar-surface flex h-14 items-center justify-between rounded-pill px-3 pl-4 md:h-16 md:px-4 md:pl-5"
        >
          {/* Brand */}
          <Link
            href="/#home"
            onClick={(e) => handleAnchorClick(e, '/#home', 'home')}
            className="group flex items-center gap-2.5 text-text"
          >
            <BrandMark size={26} />
            <HoverSwapText
              text={profile.brand}
              className="font-display text-xs font-semibold tracking-tight sm:text-sm"
            />
          </Link>

          {/* Desktop nav links — clean evenly spaced pills, zero gap-causing dots */}
          <ul className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => handleAnchorClick(e, item.href, item.id)}
                    className={cn(
                      'group relative inline-flex min-h-10 items-center justify-center rounded-pill px-4 text-sm font-medium',
                      'transition-[color,background-color,box-shadow] duration-300 ease-[var(--ease-ios)]',
                      isActive
                        ? 'bg-accent-soft text-text shadow-[inset_0_0_0_1px_var(--accent)]'
                        : 'text-text-faint hover:bg-surface hover:text-text',
                    )}
                  >
                    <HoverSwapText text={item.label} />
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <ThemePicker />
            <ThemeToggle className="h-10 w-10" />
            <IconButton
              label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className="h-10 w-10 md:hidden"
            >
              {menuOpen ? (
                <X size={18} strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={1.6} aria-hidden="true" />
              )}
            </IconButton>
          </div>
        </nav>

        {/* Mobile Staggered Dropdown with smooth staggered intro AND reverse-stagger outro */}
        <div
          aria-hidden={!menuOpen}
          className={cn(
            'grid transition-[grid-template-rows,opacity,margin] duration-350 ease-[var(--ease-ios)] md:hidden',
            menuOpen
              ? 'mt-2.5 grid-rows-[1fr] opacity-100'
              : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0 delay-150',
          )}
        >
          <div className="overflow-hidden">
            <ul
              className={cn(
                'navbar-surface flex origin-top flex-col gap-1 rounded-xl p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)] transition-transform duration-350 ease-[var(--ease-ios)]',
                menuOpen ? 'scale-y-100' : 'scale-y-90',
              )}
            >
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeId === item.id;
                const ItemIcon = item.Icon;
                const reverseIdx = NAV_ITEMS.length - 1 - idx;
                return (
                  <li
                    key={item.href}
                    style={{
                      transitionDelay: menuOpen ? `${idx * 38}ms` : `${reverseIdx * 24}ms`,
                    }}
                    className={cn(
                      'transition-[transform,opacity] duration-300 ease-[var(--ease-out)]',
                      menuOpen
                        ? 'translate-y-0 scale-100 opacity-100'
                        : '-translate-y-2 scale-95 opacity-0',
                    )}
                  >
                    <a
                      href={item.href}
                      tabIndex={menuOpen ? 0 : -1}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(e) => handleAnchorClick(e, item.href, item.id)}
                      className={cn(
                        'group flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium',
                        'transition-[background-color,color,transform] duration-200 ease-[var(--ease-ios)] active:scale-[0.98]',
                        isActive
                          ? 'bg-accent-soft text-text shadow-[inset_0_0_0_1px_var(--accent)]'
                          : 'text-text-muted hover:bg-surface hover:text-text',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-200',
                          isActive
                            ? 'bg-accent text-accent-foreground'
                            : 'bg-surface text-text-faint group-hover:bg-accent-soft group-hover:text-accent-text',
                        )}
                      >
                        <ItemIcon size={15} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span>{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
