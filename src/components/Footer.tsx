import Link from 'next/link';
import { inGroup, type SitePage } from '@/content/pages';

const GROUPS: { title: string; group: SitePage['group'] }[] = [
  { title: 'Make', group: 'use' },
  { title: 'Templates', group: 'template' },
  { title: 'Free tools', group: 'tool' },
  { title: 'Guides', group: 'guide' },
  { title: 'Videlto', group: 'company' },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-border bg-canvas-subtle text-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {GROUPS.map((g) => (
            <nav key={g.group} aria-label={g.title}>
              <h2 className="text-sm font-bold">{g.title}</h2>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {inGroup(g.group).map((p) => (
                  <li key={p.path}>
                    <Link href={p.path} className="hover:text-ink hover:underline">
                      {p.path === '/tools' ? 'All tools' : p.path === '/templates' ? 'All templates' : p.name.replace(' video template', '')}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 text-sm text-ink-secondary">
          © {new Date().getFullYear()} Videlto. Free video ads from product photos, made in your browser.
        </p>
      </div>
    </footer>
  );
}
