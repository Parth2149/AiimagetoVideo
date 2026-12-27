import ArticleShell from '@/components/site/ArticleShell';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import RelatedLinks from '@/components/site/RelatedLinks';
import ImageResizer from '@/components/tools/ImageResizer';
import { breadcrumbLd, faqLd, freeToolLd, pageMeta, type Faq } from '@/lib/site';

const path = '/tools/image-resizer';
const name = 'Image resizer';
const description = 'Resize one photo for Stories, feeds and YouTube at once. Keep the whole picture with blurred or coloured edges, or crop to fill. Free, and the photo stays on your device.';
const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Free tools', path: '/tools' },
  { name, path },
];
const faqs: Faq[] = [
  { q: 'How do I resize an image without cropping it?', a: 'Choose “Blurred edges” or “Plain colour”. The whole photo is kept and only the empty space around it is filled.' },
  { q: 'Will the image lose quality?', a: 'Making a photo smaller keeps it sharp. If the original is smaller than the new size, it is enlarged and looks softer, so start with the largest version you have.' },
  { q: 'Is my photo uploaded?', a: 'No. The photo is resized inside your browser and never sent to a server.' },
];

export const metadata = pageMeta({ path, title: 'Free Social Media Image Resizer: 9:16, 4:5, 1:1, 16:9 | Videlto', description });

export default function Page() {
  return (
    <ArticleShell wide crumbs={crumbs} title="Resize an image for social media" intro="Add one photo and get it in all four common sizes: 1080×1920, 1080×1350, 1080×1080 and 1920×1080. Keep the whole picture with blurred or coloured edges, or crop it to fill the frame.">
      <JsonLd graph={[freeToolLd(name, path, description), breadcrumbLd(crumbs), faqLd(faqs)]} />
      <ImageResizer />
      <FaqList faqs={faqs} />
      <RelatedLinks paths={['/guides/video-ad-sizes', '/create', '/tools/color-palette']} />
    </ArticleShell>
  );
}
