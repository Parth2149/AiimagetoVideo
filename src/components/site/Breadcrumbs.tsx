import Link from 'next/link';
import type { Crumb } from '@/lib/site';

export default function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-ink-secondary">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex gap-2">
            {i < crumbs.length - 1 ? (
              <>
                <Link href={c.path} className="underline underline-offset-2 hover:text-ink">
                  {c.name}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            ) : (
              <span aria-current="page">{c.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
