import JsonLd from '@/components/site/JsonLd';
import ToolCards from '@/components/site/ToolCards';
import Studio from '@/components/studio/Studio';
import { getTool } from '@/content/tools';
import { breadcrumbLd, pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  path: '/create',
  title: 'Video Ad Maker: Create a Product Video Free | Videlto',
  description: 'Add up to five product photos, type a few facts, choose a style and music, and download an MP4 in 9:16, 4:5, 1:1 or 16:9. Free, no account, no watermark.',
});

const { tint } = getTool('video');

export default function CreatePage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Video ad maker', path: '/create' },
          ]),
        ]}
      />
      <div className="flex flex-1 flex-col" style={{ background: `linear-gradient(${tint} 0, ${tint} 420px, transparent 420px)` }}>
        <Studio />
      </div>
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">More free tools</h2>
        <ToolCards except="video" />
      </section>
    </>
  );
}
