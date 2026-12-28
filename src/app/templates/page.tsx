import Link from 'next/link';
import AutoVideo from '@/components/site/AutoVideo';
import Breadcrumbs from '@/components/site/Breadcrumbs';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import { templatePage } from '@/content/templates';
import { absolute, breadcrumbLd, faqLd, pageMeta } from '@/lib/site';
import { TEMPLATES } from '@/lib/studio/templates';

const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Ad templates', path: '/templates' },
];

const FAQS = [
  { q: 'Are the templates free?', a: 'Yes. Every template is free to use, with no account and no watermark on the video.' },
  { q: 'What does a template change?', a: 'It chooses the style, the music and the shape of the headline. Your photos, brand, colours and facts stay your own, and you can change any choice afterwards.' },
  { q: 'Will a template add offers or claims for me?', a: 'No. Prices, offers and features only appear if you type them. The examples in the empty fields never go into your video.' },
  { q: 'Which sizes do the templates work in?', a: 'All of them: 9:16, 4:5, 1:1 and 16:9. The text is laid out again for each size.' },
];

export const metadata = pageMeta({
  path: '/templates',
  title: 'Free Video Ad Templates for Small Shops | Videlto',
  description: 'Six free video ad templates: sale, new arrival, festival offer, menu special, now open and product tour. Add a photo, type your facts and download an MP4.',
});

export default function TemplatesPage() {
  const pages = TEMPLATES.map((t) => ({ ...t, page: templatePage(t.id) }));
  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
      <div className="space-y-8">
        <Breadcrumbs crumbs={crumbs} />
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">Free video ad templates</h1>
          <p className="max-w-prose text-base leading-relaxed text-ink-secondary sm:text-lg">
            Pick the kind of ad you need. The template sets the style, music and headline, and you add your photo and facts. The brands and prices in these examples are made up.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
          {pages.map((t) => (
            <li key={t.id} className="flex flex-col">
              <AutoVideo src={t.page.video} poster={t.page.poster} label={t.page.videoLabel} className="aspect-[9/16] w-full rounded-2xl bg-ink object-cover" />
              <h2 className="mt-4 text-lg font-bold text-ink sm:text-xl">{t.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{t.what}.</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink">
                <Link href={t.page.createHref} className="underline underline-offset-4">
                  Use it<span className="sr-only">: {t.name}</span>
                </Link>
                <Link href={t.page.path} className="underline underline-offset-4">
                  {t.name} tips
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <FaqList faqs={FAQS} />
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          { '@type': 'ItemList', name: 'Video ad templates', itemListElement: pages.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.page.h1, url: absolute(t.page.path) })) },
          faqLd(FAQS),
        ]}
      />
    </div>
  );
}
