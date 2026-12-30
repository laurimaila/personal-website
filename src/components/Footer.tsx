import { Rss } from 'lucide-react';
import Link from 'next/link';
import type { FC } from 'react';
import { DarkModeToggle } from './DarkModeToggle';
import { buttonVariants } from './ui/button-variants';

const Footer: FC = () => {
  return (
    <section className="mx-5 mt-8 mb-12 md:mt-16">
      <div className="flex items-center justify-between">
        <div className="flex flex-col text-sm text-muted-foreground md:flex-row md:items-baseline">
          <span>© Lauri Maila 2026</span>
          {process.env.NEXT_PUBLIC_APP_VERSION && (
            <span className="text-xs opacity-70 md:ml-2">
              {process.env.NEXT_PUBLIC_APP_VERSION}
            </span>
          )}
        </div>
        <div>
          <Link
            href="/rss"
            prefetch={false}
            aria-label="RSS feed"
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
            <Rss className="h-6 w-6" aria-hidden="true" />
          </Link>
          <DarkModeToggle />
        </div>
      </div>
    </section>
  );
};

export default Footer;
