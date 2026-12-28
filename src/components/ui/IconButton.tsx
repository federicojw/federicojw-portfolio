import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SharedProps {
  label: string;
  children: ReactNode;
  className?: string;
}

type IconButtonAsButton = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type IconButtonAsAnchor = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    external?: boolean;
  };

export type IconButtonProps = IconButtonAsButton | IconButtonAsAnchor;

function getIconButtonClasses(className?: string): string {
  return cn(
    'material-glass inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-pill text-text',
    'transition-[transform,border-color,color,background-color] duration-200 ease-[var(--ease-ios)]',
    'hover:border-accent hover:text-accent active:scale-[0.94]',
    'disabled:pointer-events-none disabled:opacity-40',
    className,
  );
}

export function IconButton(props: IconButtonProps) {
  if (typeof props.href === 'string') {
    const { href, external, label, children, className, target, rel, ...anchorProps } = props;
    const isExt = external ?? (href.startsWith('https://') || href.startsWith('http://'));
    return (
      <a
        href={href}
        aria-label={label}
        title={label}
        target={isExt ? '_blank' : target}
        rel={isExt ? 'noopener noreferrer' : rel}
        className={getIconButtonClasses(className)}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  const { type = 'button', label, children, className, ...buttonProps } = props;
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={getIconButtonClasses(className)}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
