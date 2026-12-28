import Link from 'next/link';
import AutoVideo from '@/components/site/AutoVideo';
import CreateButton from '@/components/site/CreateButton';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import { EXAMPLES, HOME_FAQS, STEPS, STYLE_INFO } from '@/content/home';
import { inGroup } from '@/content/pages';
import { absolute, faqLd, freeToolLd, pageMeta, SITE_SUMMARY, SITE_URL } from '@/lib/site';
import { TEMPLATES } from '@/lib/studio/templates';
import { FORMATS } from '@/lib/studio/types';

const DESCRIPTION =
  'Turn a product photo into a video ad for Reels, TikTok, Shorts and YouTube. Free, no account, no watermark. Videos are made in your browser, so your photos stay with you.';

export const metadata = pageMeta({ path: '/', title: 'Videlto: Free Product Photo to Video Ad Maker', description: DESCRIPTION });

const PUBLISHED = '2026-12-27T00:00:00+00:00';
const SHAPE: Record<string, string> = { '9:16': 'h-24 w-[54px]', '4:5': 'h-24 w-[77px]', '1:1': 'h-24 w-24', '16:9': 'h-[72px] w-32' };

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-20 px-4 py-10 sm:space-y-28 sm:px-6 sm:py-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">Turn a product photo into a video ad</h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink-secondary">
            Add a photo, type a few facts and download an MP4 for Reels, TikTok, Shorts or YouTube. It is free, with no account and no watermark. The video is made in your browser, so your photos are not uploaded.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <CreateButton>Make a video</CreateButton>
            <a href="#styles" className="px-4 py-3 text-center text-sm font-semibold text-ink underline underline-offset-4">
              See the three styles
            </a>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          <AutoVideo
            src={STYLE_INFO[0].video}
            poster={STYLE_INFO[0].poster}
            label={STYLE_INFO[0].alt}
            className="aspect-[9/16] w-[62%] max-w-[270px] rounded-2xl bg-ink object-cover shadow-floating"
          />
          <figure className="w-[34%] max-w-[170px] space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/artisan-pizza.jpg" alt="The original pizza photo used for this video" width={170} height={128} className="w-full rounded-xl object-cover" />
            <figcaption className="text-xs leading-snug text-ink-secondary">Made from this one photo.</figcaption>
          </figure>
        </div>
      </section>

      <section id="styles" className="scroll-mt-24">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Three styles to choose from</h2>
        <ul className="mt-8 grid gap-10 md:grid-cols-3 md:gap-8">
          {STYLE_INFO.map((s) => (
            <li key={s.id} className="flex flex-col">
              <AutoVideo src={s.video} poster={s.poster} label={s.alt} className="mx-auto aspect-[9/16] w-full max-w-[280px] rounded-2xl bg-ink object-cover md:max-w-none" />
              <h3 className="mt-5 text-xl font-bold text-ink">{s.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{s.what}</p>
              <p className="mt-2 text-sm text-ink">
                <span className="font-semibold">Good for:</span> {s.bestFor}
              </p>
              <Link href={`/create?style=${s.id}`} className="mt-4 text-sm font-semibold text-ink underline underline-offset-4">
                Use {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Start from a template</h2>
        <p className="mt-2 max-w-prose text-base text-ink-secondary">Each one sets the style, music and headline for a common kind of ad. You add the photo and the facts.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <li key={t.id}>
              <Link href={`/create?template=${t.id}`} className="block h-full rounded-2xl border border-border bg-white p-5 hover:border-ink">
                <span className="block font-bold text-ink">{t.name}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-secondary">{t.what}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/templates" className="mt-5 inline-block text-sm font-semibold text-ink underline underline-offset-4">
          Watch an example of each template
        </Link>
      </section>

      <section id="how-it-works" className="scroll-mt-24">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.name} className="border-t-2 border-ink pt-4">
              <h3 className="text-lg font-bold text-ink">
                {i + 1}. {s.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="gallery" className="scroll-mt-24">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">From photo to video</h2>
        <p className="mt-2 max-w-prose text-base text-ink-secondary">Sample ads made with Videlto. The brand names and prices are made up.</p>
        <ul className="mt-8 grid gap-10 md:grid-cols-3 md:gap-6">
          {EXAMPLES.map((e) => (
            <li key={e.name}>
              <AutoVideo src={e.video} poster={e.poster} label={`${e.name} video in the ${e.style} style`} className="aspect-square w-full rounded-2xl bg-ink object-cover" />
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={e.photo} alt={`Original photo: ${e.name}`} width={72} height={54} loading="lazy" className="h-[54px] w-[72px] rounded-lg object-cover" />
                <p className="text-sm text-ink-secondary">
                  <span className="block font-semibold text-ink">{e.name}</span>
                  {e.style} style, from this photo
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-8 rounded-3xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Every size from one design</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            Text is laid out again for each size, not cropped. Make one, or all four together.{' '}
            <Link href="/guides/video-ad-sizes" className="font-semibold text-white underline underline-offset-4">
              Which size goes where?
            </Link>
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {FORMATS.map((f) => (
            <li key={f.id} className="flex flex-col justify-end">
              <span aria-hidden="true" className={`${SHAPE[f.id]} max-w-full rounded-lg border-2 border-white/70`} />
              <span className="mt-3 text-sm font-bold">
                {f.id} {f.label.toLowerCase()}
              </span>
              <span className="text-xs text-stone-300">
                {f.width}×{f.height}
              </span>
              <span className="min-h-[2.5rem] text-xs text-stone-300">{f.use}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Free tools and guides</h2>
        <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
          {[...inGroup('tool').filter((p) => p.path !== '/tools'), ...inGroup('guide')].map((p) => (
            <li key={p.path} className="border-t border-border py-4">
              <Link href={p.path} className="font-bold text-ink underline underline-offset-4">
                {p.name}
              </Link>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{p.summary}</p>
            </li>
          ))}
        </ul>
      </section>

      <FaqList faqs={HOME_FAQS} />

      <section className="flex flex-col items-start gap-5 border-t border-border pt-10 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Have a photo ready? Try it now.</h2>
        <CreateButton>Make a video</CreateButton>
      </section>
      <JsonLd
        graph={[
          {
            ...freeToolLd('Videlto', '/', SITE_SUMMARY),
            '@id': `${SITE_URL}/#app`,
            browserRequirements: 'A current version of Chrome, Edge, Safari or Firefox',
            featureList: [
              'Turn one to five photos into a video of 6 to 20 seconds',
              'Export in 9:16, 4:5, 1:1 and 16:9',
              'Explainer, Spotlight and Story styles',
              'Templates for sales, new arrivals, festivals, menus, shop openings and product tours',
              'Built-in music, own music and voiceover',
              'Remove plain photo backgrounds',
              'Brand logo and colours',
              'Caption, hashtag and cover image',
            ],
          },
          {
            '@type': 'HowTo',
            name: 'How to turn a product photo into a video ad',
            step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text, url: absolute('/create') })),
          },
          ...STYLE_INFO.map((s) => ({
            '@type': 'VideoObject',
            name: `${s.name} style example`,
            description: `${s.alt}. ${s.what}`,
            thumbnailUrl: absolute(s.poster),
            contentUrl: absolute(s.video),
            uploadDate: PUBLISHED,
          })),
          faqLd(HOME_FAQS),
        ]}
      />
    </div>
  );
}
