import { ArrowUpRight, Download, ExternalLink, Globe, Smartphone } from 'lucide-react';
import { Magnetic } from '@/components/motion/Magnetic';
import { Button } from '@/components/ui/Button';
import { SocialIcon } from '@/components/ui/SocialIcon';
import type { LinkKind, ProjectLink } from '@/content';

interface ProjectLinksProps {
  links: ProjectLink[];
}

const DEFAULT_LABELS: Record<LinkKind, string> = {
  demo: 'Live Demo',
  github: 'View Source',
  website: 'Visit Website',
  playstore: 'Google Play',
  appstore: 'App Store',
  download: 'Download',
  other: 'Open Link',
};

function renderLinkIcon(kind: LinkKind) {
  switch (kind) {
    case 'github':
      return <SocialIcon kind="github" size={16} />;
    case 'demo':
      return <ExternalLink size={15} strokeWidth={1.6} aria-hidden="true" />;
    case 'website':
      return <Globe size={15} strokeWidth={1.6} aria-hidden="true" />;
    case 'playstore':
    case 'appstore':
      return <Smartphone size={15} strokeWidth={1.6} aria-hidden="true" />;
    case 'download':
      return <Download size={15} strokeWidth={1.6} aria-hidden="true" />;
    default:
      return <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />;
  }
}

/**
 * Dynamic external action buttons per project (F-09):
 * Renders nothing when `links` is empty so private/internal systems stay clean.
 */
export function ProjectLinks({ links }: ProjectLinksProps) {
  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {links.map((link, idx) => (
        <Magnetic key={`${link.kind}-${link.href}`}>
          <Button
            href={link.href}
            external
            variant={idx === 0 ? 'primary' : 'secondary'}
            hoverEffect={idx === 0 ? 'katana' : 'splash'}
            size="md"
          >
            {renderLinkIcon(link.kind)}
            <span>{link.label ?? DEFAULT_LABELS[link.kind]}</span>
          </Button>
        </Magnetic>
      ))}
    </div>
  );
}
