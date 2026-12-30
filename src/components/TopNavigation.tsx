'use client';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { Menu, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { FC, JSX } from 'react';
import { buttonVariants } from '@/components/ui/button-variants';

interface MenuItem {
  name: string;
  href: string;
  openInNewTab?: boolean;
  icon?: JSX.Element;
}

// Show icon over name
const menuItems: MenuItem[] = [
  { name: 'Blog', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Electricity', href: '/electricity' },
  { name: 'Sim', href: '/sim' },
  { name: 'Chat', href: '/chat' },
  {
    name: 'Github',
    href: 'https://github.com/laurimaila/personal-website',
    openInNewTab: true,
    icon: <FaGithub size={24} />,
  },
];

export const TopNavigation: FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  const closeMenu = () => dialogRef.current?.close();

  const isActive = (item: MenuItem) => {
    if (item.href === '/') {
      return pathname === '/' || pathname.startsWith('/blog');
    }
    return pathname.startsWith(item.href);
  };

  return (
    <nav>
      <div className="hidden items-center md:flex">
        {menuItems.map((item) => (
          <div key={item.href} className="ml-4 md:ml-8">
            {item.openInNewTab ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'hover:text-primary-foreground/60 rounded-md py-2',
                  isActive(item) ? 'bg-accent text-accent-foreground' : '',
                )}>
                {item.icon ? item.icon : item.name}
              </a>
            ) : (
              <Link
                href={item.href}
                className={cn(
                  'hover:text-primary-foreground/60 rounded-md px-3 py-2',
                  isActive(item) ? 'bg-accent text-accent-foreground' : '',
                )}>
                {item.icon ? item.icon : item.name}
              </Link>
            )}
          </div>
        ))}
      </div>
      <div className="md:hidden">
        <button
          type="button"
          className="relative"
          aria-label="Toggle navigation menu"
          aria-haspopup="dialog"
          onClick={() => dialogRef.current?.showModal()}>
          <Menu size="24" />
        </button>
      </div>
      {/* Outside the md:hidden wrapper, hiding an open modal would leave the page inert */}
      <dialog
        ref={dialogRef}
        aria-label="Mobile navigation menu"
        // The inner div covers the whole dialog, so only backdrop clicks target the dialog itself
        onClick={(e) => e.target === e.currentTarget && closeMenu()}
        className={cn(
          'bg-background text-foreground fixed inset-y-0 right-0 left-auto h-full max-h-none w-3/4 max-w-none border-l text-sm shadow-lg sm:max-w-sm',
          // Slide and fade, "discrete" keeps the dialog visible until the exit transition ends
          'translate-x-10 opacity-0 transition-[opacity,translate,overlay,display] transition-discrete duration-200 ease-in-out',
          'open:translate-x-0 open:opacity-100 starting:open:translate-x-10 starting:open:opacity-0',
          'backdrop:bg-black/10 backdrop:opacity-0 backdrop:backdrop-blur-xs backdrop:transition-[opacity,overlay,display] backdrop:transition-discrete backdrop:duration-150',
          'open:backdrop:opacity-100 starting:open:backdrop:opacity-0',
        )}>
        <div className="flex h-full flex-col gap-2 overflow-y-auto pt-16">
          {menuItems.map((item) =>
            item.openInNewTab ? (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'mx-7 block rounded-sm py-2 text-center',
                  isActive(item) ? 'bg-accent text-accent-foreground' : '',
                )}>
                {item.name}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={cn(
                  'mx-7 block rounded-sm py-2 text-center',
                  isActive(item) ? 'bg-accent text-accent-foreground' : '',
                )}>
                {item.name}
              </Link>
            ),
          )}
          <button
            type="button"
            aria-label="Close"
            onClick={closeMenu}
            className={buttonVariants({
              variant: 'ghost',
              size: 'icon-sm',
              className: 'absolute top-3 right-3',
            })}>
            <X />
          </button>
        </div>
      </dialog>
    </nav>
  );
};
