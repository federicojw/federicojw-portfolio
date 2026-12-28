import type { SVGProps } from 'react';
import { Mail, MessageCircle, Send } from 'lucide-react';
import type { Social } from '@/content';

interface SocialIconProps extends SVGProps<SVGSVGElement> {
  kind: Social['kind'];
  size?: number;
}

export function SocialIcon({ kind, size = 18, className, ...props }: SocialIconProps) {
  switch (kind) {
    case 'github':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'threads':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path d="M19 12a7 7 0 1 0-2.6 5.45" />
          <path d="M15.8 11.4c-.3-2.5-1.9-3.9-4.1-3.9-2.2 0-3.7 1.3-3.7 3.2 0 1.8 1.3 2.9 3.2 2.9 1.7 0 3.1-.8 3.6-2.2" />
          <path d="M15.8 11.4c.1 1.9-.4 3.4-1.7 4.4-1.1.8-2.6 1.1-4.1.7" />
        </svg>
      );
    case 'facebook':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'discord':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path d="M8.5 14.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="currentColor" />
          <path d="M15.5 14.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="currentColor" />
          <path d="M18.9 5.3A16 16 0 0 0 15 4l-.5 1a14.5 14.5 0 0 0-5 0L9 4a16 16 0 0 0-3.9 1.3C2.7 9 2 12.6 2.3 16.2a16.2 16.2 0 0 0 4.9 2.5l1-1.6a10 10 0 0 1-1.6-.8l.4-.3a11.3 11.3 0 0 0 10 0l.4.3a10 10 0 0 1-1.6.8l1 1.6a16.2 16.2 0 0 0 4.9-2.5c.4-4.2-.7-7.8-2.8-10.9Z" />
        </svg>
      );
    case 'email':
      return <Mail size={size} strokeWidth={1.6} aria-hidden="true" className={className} />;
    case 'telegram':
      return <Send size={size} strokeWidth={1.6} aria-hidden="true" className={className} />;
    default:
      return <MessageCircle size={size} strokeWidth={1.6} aria-hidden="true" className={className} />;
  }
}
