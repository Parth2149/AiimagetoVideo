import Link from 'next/link';
import { PAGES } from '@/content/pages';

export default function RelatedLinks({ paths, title = 'Keep going' }: { paths: string[]; title?: string }) {
  const pages = paths.map((p) => PAGES.find((x) => x.path === p)).filter((p) => p !== undefined);
  return (
    <section>
      <h2 className="text-xl font-extrabold tracking-tight text-ink">{title}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {pages.map((p) => (
          <li key={p.path}>
            <Link href={p.path} className="block h-full rounded-2xl border border-border bg-white p-5 hover:border-ink">
              <span className="block font-bold text-ink">{p.name}</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-secondary">{p.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
