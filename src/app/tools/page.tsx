import ArticleShell from '@/components/site/ArticleShell';
import JsonLd from '@/components/site/JsonLd';
import ToolCards from '@/components/site/ToolCards';
import { TOOLS } from '@/content/tools';
import { absolute, breadcrumbLd, pageMeta } from '@/lib/site';

const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Free tools', path: '/tools' },
];

export const metadata = pageMeta({
  path: '/tools',
  title: 'Free Tools for Product Photos and Posts | Videlto',
  description: 'Free browser tools for small shops: a video ad maker, image resizer, caption and hashtag generator, and colour palette picker. No sign-up, and photos stay on your device.',
});

export default function ToolsPage() {
  return (
    <ArticleShell wide crumbs={crumbs} title="Free tools for product photos and posts" intro="Everything here is free and runs in your browser. No sign-up, and photos you add from your device stay on it.">
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          { '@type': 'ItemList', itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: absolute(t.path) })) },
        ]}
      />
      <ToolCards />
    </ArticleShell>
  );
}
