import ArticleShell from '@/components/site/ArticleShell';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import RelatedLinks from '@/components/site/RelatedLinks';
import PaletteTool from '@/components/tools/PaletteTool';
import { breadcrumbLd, faqLd, freeToolLd, pageMeta, type Faq } from '@/lib/site';

const path = '/tools/color-palette';
const name = 'Colour palette from image';
const description = 'Get the main colours of any photo as hex and RGB codes. Copy them one at a time or as CSS. Free, and the photo stays on your device.';
const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Free tools', path: '/tools' },
  { name, path },
];
const faqs: Faq[] = [
  { q: 'How are the colours chosen?', a: 'The tool groups similar pixels and lists up to six groups, leaving out near duplicates. Very small areas of colour may not appear.' },
  { q: 'Which colour should I use for a button?', a: 'Pick a strong colour from the product that stands out from the background, then use the black or white label shown on the swatch for the button text.' },
  { q: 'Is my photo uploaded?', a: 'No. The colours are read inside your browser.' },
];

export const metadata = pageMeta({ path, title: 'Colour Palette Generator From Image: Hex Codes | Videlto', description });

export default function Page() {
  return (
    <ArticleShell wide crumbs={crumbs} title="Get a colour palette from an image" intro="Add a photo to see its main colours as hex and RGB codes. Use them to match your ad text, packaging or website to the product.">
      <JsonLd graph={[freeToolLd(name, path, description), breadcrumbLd(crumbs), faqLd(faqs)]} />
      <PaletteTool />
      <FaqList faqs={faqs} />
      <RelatedLinks paths={['/create', '/tools/image-resizer', '/ai-product-video']} />
    </ArticleShell>
  );
}
