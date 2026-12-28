import type { Landing } from '@/content/landings';
import { APP, absolute, breadcrumbLd, faqLd, PUBLISHER } from '@/lib/site';
import AutoVideo from './AutoVideo';
import Breadcrumbs from './Breadcrumbs';
import CreateButton from './CreateButton';
import FaqList from './FaqList';
import JsonLd from './JsonLd';
import RelatedLinks from './RelatedLinks';

export default function LandingPage({ page }: { page: Landing }) {
  const crumbs = [
    { name: 'Home', path: '/' },
    ...(page.parent ? [page.parent] : []),
    { name: page.crumb, path: page.path },
  ];
  return (
    <div className="mx-auto w-full max-w-5xl space-y-16 px-4 py-8 sm:space-y-20 sm:px-6 sm:py-12">
      <div className="space-y-8">
        <Breadcrumbs crumbs={crumbs} />
        <section className="grid items-center gap-10 md:grid-cols-[1.35fr_1fr]">
          <div className="space-y-6">
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">{page.h1}</h1>
            <p className="max-w-prose text-base leading-relaxed text-ink-secondary sm:text-lg">{page.answer}</p>
            <CreateButton href={page.createHref}>{page.cta}</CreateButton>
          </div>
          <figure className="space-y-2 text-center">
            <AutoVideo
              src={page.video}
              poster={page.poster}
              label={page.videoLabel}
              className={`mx-auto w-full rounded-2xl bg-ink object-cover ${page.square ? 'aspect-square max-w-[380px]' : 'aspect-[9/16] max-w-[260px]'}`}
            />
            {page.note && <figcaption className="mx-auto max-w-[260px] text-xs leading-snug text-ink-secondary">{page.note}</figcaption>}
          </figure>
        </section>
      </div>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">How to do it</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {page.steps.map((s, i) => (
            <li key={s.name} className="border-t-2 border-ink pt-4">
              <h3 className="font-bold text-ink">
                {i + 1}. {s.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {page.sections.map((s) => (
        <section key={s.h2} className="grid gap-4 md:grid-cols-[1fr_2fr] md:gap-10">
          <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-ink">{s.h2}</h2>
          <div className="space-y-4 text-base leading-relaxed text-ink-secondary">
            {s.body?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
            {s.list && (
              <dl className="divide-y divide-border border-y border-border">
                {s.list.map((row) => (
                  <div key={row.term} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                    <dt className="font-semibold text-ink">{row.term}</dt>
                    <dd>{row.text}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      ))}

      <FaqList faqs={page.faqs} />
      <RelatedLinks paths={page.related} />
      <JsonLd
        graph={[
          {
            '@type': 'WebPage',
            '@id': absolute(page.path),
            url: absolute(page.path),
            name: page.h1,
            description: page.description,
            about: APP,
            publisher: PUBLISHER,
            breadcrumb: breadcrumbLd(crumbs),
          },
          {
            '@type': 'HowTo',
            name: page.h1,
            step: page.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })),
          },
          faqLd(page.faqs),
        ]}
      />
    </div>
  );
}
