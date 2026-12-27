import Link from 'next/link';
import ArticleShell from '@/components/site/ArticleShell';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import RelatedLinks from '@/components/site/RelatedLinks';
import { articleLd, breadcrumbLd, faqLd, pageMeta, type Faq } from '@/lib/site';

const path = '/guides/video-ad-sizes';
const title = 'Video ad sizes and safe zones';
const description = 'The four video sizes that cover Reels, TikTok, Shorts, feeds and YouTube, in pixels, with the margins to keep clear so app buttons do not cover your text.';
const crumbs = [
  { name: 'Home', path: '/' },
  { name: title, path },
];
const rows = [
  ['Instagram and Facebook Reels, Stories', '9:16', '1080×1920'],
  ['TikTok', '9:16', '1080×1920'],
  ['YouTube Shorts', '9:16', '1080×1920'],
  ['WhatsApp Status', '9:16', '1080×1920'],
  ['Instagram and Facebook feed', '4:5', '1080×1350'],
  ['Square feed and marketplace posts', '1:1', '1080×1080'],
  ['YouTube, website, TV screen', '16:9', '1920×1080'],
];
const faqs: Faq[] = [
  { q: 'What size is a Reel or TikTok?', a: '9:16, which is 1080 pixels wide and 1920 pixels tall.' },
  { q: 'What is a safe zone?', a: 'The part of a vertical video that app buttons, captions and usernames do not cover. Keep text, prices and logos inside it. The picture itself can fill the whole frame.' },
  { q: 'Can I use one video everywhere?', a: 'You can, but a vertical video gets side bars in a landscape player, and a landscape one looks small on a phone. If you can only make one, make it 9:16 for phones.' },
  { q: 'Which file type should I upload?', a: 'MP4 with H.264 video and AAC sound. It is accepted by all the major social and ad platforms.' },
];

export const metadata = pageMeta({ path, title: 'Video Ad Sizes and Safe Zones: Reels, TikTok, YouTube | Videlto', description, type: 'article' });

export default function Page() {
  return (
    <ArticleShell
      crumbs={crumbs}
      title={title}
      intro="Four sizes cover almost every placement: 9:16 (1080×1920) for Reels, TikTok and Shorts, 4:5 (1080×1350) for feeds, 1:1 (1080×1080) for square posts, and 16:9 (1920×1080) for YouTube and websites."
    >
      <JsonLd graph={[articleLd({ title, description, path, published: '2026-12-27', modified: '2026-12-27' }), breadcrumbLd(crumbs), faqLd(faqs)]} />
      <div className="prose-page">
        <h2 className="!mt-0">Which size goes where</h2>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Video sizes by placement">
          <table>
            <thead>
              <tr>
                <th scope="col">Where it runs</th>
                <th scope="col">Shape</th>
                <th scope="col">Pixels</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([where, shape, px]) => (
                <tr key={where}>
                  <td>{where}</td>
                  <td>{shape}</td>
                  <td>{px}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          TikTok lists its accepted sizes and file types in its <a href="https://ads.tiktok.com/help/article/video-ads-specifications?lang=en">video ad specifications</a>.
        </p>

        <h2>Safe zones for vertical video</h2>
        <p>On a phone, the app draws its own buttons and text over a 9:16 video. The bottom is covered the most, then the right side, then the top.</p>
        <figure className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <svg viewBox="0 0 1080 1920" role="img" aria-label="A vertical video with the top 14 percent and bottom 35 percent shaded as covered" className="w-44 shrink-0 rounded-xl">
            <rect width="1080" height="1920" fill="#111418" />
            <rect width="1080" height="269" fill="#FB923C" opacity="0.55" />
            <rect y="1248" width="1080" height="672" fill="#FB923C" opacity="0.55" />
            <rect x="65" y="269" width="950" height="979" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="28 20" />
            <text x="540" y="160" fill="#fff" fontSize="72" fontWeight="700" textAnchor="middle">Top 14%</text>
            <text x="540" y="780" fill="#fff" fontSize="80" fontWeight="700" textAnchor="middle">Text goes here</text>
            <text x="540" y="1610" fill="#fff" fontSize="72" fontWeight="700" textAnchor="middle">Bottom 35%</text>
          </svg>
          <figcaption>
            <p>
              <strong>For paid 9:16 ads</strong>, commonly shared advice is to keep text out of the top 14%, the bottom 35% and about 6% on each side. On a 1080×1920 video that is roughly 270, 670 and 65 pixels.
            </p>
            <p className="mt-3">
              <strong>For ordinary posts</strong> less is covered, because there is no ad button. Leaving about 200 pixels at the top and 370 at the bottom is a reasonable starting point.
            </p>
            <p className="mt-3">These are working margins, not official limits. Apps move their buttons, and captions differ in length, so check the preview in the app before you publish.</p>
          </figcaption>
        </figure>

        <h2>How Videlto handles this</h2>
        <p>
          The <Link href="/create">video ad maker</Link> lays text out again for each size and keeps it inside the margins above. Tick “This is a paid ad” for the larger ones. The preview can also shade the areas that may be covered.
        </p>
      </div>
      <FaqList faqs={faqs} />
      <RelatedLinks paths={['/tools/image-resizer', '/create', '/guides/product-photo-to-video-ad']} />
    </ArticleShell>
  );
}
