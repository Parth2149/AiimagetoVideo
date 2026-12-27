import JsonLd from '@/components/site/JsonLd';
import Studio from '@/components/studio/Studio';
import { breadcrumbLd, pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  path: '/create',
  title: 'Video Ad Maker: Create a Product Video Free | Videlto',
  description: 'Add up to five product photos, type a few facts, choose a style and music, and download an MP4 in 9:16, 4:5, 1:1 or 16:9. Free, no account, no watermark.',
});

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
      <Studio />
    </>
  );
}
