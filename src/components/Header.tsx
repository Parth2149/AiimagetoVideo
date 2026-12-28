'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { TOOLS } from '@/content/tools';

const LINKS = [
  ...TOOLS.map((t) => ({ href: t.path, label: t.label })),
  { href: '/templates', label: 'Templates' },
  { href: '/guides/video-ad-sizes', label: 'Size guide' },
  { href: '/about', label: 'About' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-border bg-canvas/95 backdrop-blur"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-small.webp" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
          <span className="text-xl font-extrabold tracking-tight text-ink">Videlto</span>
        </Link>

        <nav aria-label="Main" className="hidden h-full items-center gap-5 text-sm font-medium text-ink-secondary lg:flex xl:gap-7">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined} className="flex h-full items-center whitespace-nowrap border-b-2 border-transparent pt-0.5 hover:text-ink aria-[current=page]:border-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {pathname !== '/create' && (
            <Link href="/create" className="btn-glossy rounded-xl px-4 py-2.5 text-sm font-semibold">
              Make a video
            </Link>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <nav id="mobile-menu" aria-label="Mobile" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border px-4 py-2 lg:hidden">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-ink last:border-0">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
