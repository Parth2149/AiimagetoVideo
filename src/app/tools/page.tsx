import Link from 'next/link';
import ArticleShell from '@/components/site/ArticleShell';
import JsonLd from '@/components/site/JsonLd';
import { inGroup } from '@/content/pages';
import { absolute, breadcrumbLd, pageMeta } from '@/lib/site';

const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Free tools', path: '/tools' },
];
const tools = [{ path: '/create', name: 'Video ad maker', summary: 'Turn a product photo into an MP4 ad with text, music and your logo.' }, ...inGroup('tool').filter((p) => p.path !== '/tools')];

export const metadata = pageMeta({
  path: '/tools',
  title: 'Free Tools for Product Photos and Posts | Videlto',
  description: 'Free browser tools for small shops: a video ad maker, image resizer, caption and hashtag generator, and colour palette picker. No sign-up, and photos stay on your device.',
});

export default function ToolsPage() {
  return (
    <ArticleShell crumbs={crumbs} title="Free tools for product photos and posts" intro="Everything here is free and runs in your browser. No sign-up, and photos you add from your device stay on it.">
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          { '@type': 'ItemList', itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: absolute(t.path) })) },
        ]}
      />
      <ul className="divide-y divide-border border-y border-border">
        {tools.map((t) => (
          <li key={t.path} className="py-5">
            <Link href={t.path} className="text-lg font-bold text-ink underline underline-offset-4">
              {t.name}
            </Link>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{t.summary}</p>
          </li>
        ))}
      </ul>
    </ArticleShell>
  );
}
