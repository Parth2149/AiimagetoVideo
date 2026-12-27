import ArticleShell from '@/components/site/ArticleShell';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import RelatedLinks from '@/components/site/RelatedLinks';
import CaptionTool from '@/components/tools/CaptionTool';
import { breadcrumbLd, faqLd, freeToolLd, pageMeta, type Faq } from '@/lib/site';

const path = '/tools/caption-generator';
const name = 'Caption and hashtag generator';
const description = 'Type your product, features and offer to get three ready-to-post captions, hashtags and headline ideas. Free, no sign-up, and it never invents claims about your product.';
const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Free tools', path: '/tools' },
  { name, path },
];
const faqs: Faq[] = [
  { q: 'Does this use AI?', a: 'No. It arranges your own words into caption and headline patterns that suit your product type and tone. It works instantly and nothing you type is sent to a server.' },
  { q: 'How many hashtags should I use?', a: 'A few specific ones are more useful than a long list. Keep the tags that describe your product, your town and your niche, and delete the general ones that do not fit.' },
  { q: 'Can I write in another language?', a: 'You can type product details in any language, but the sentence patterns around them are in English.' },
];

export const metadata = pageMeta({ path, title: 'Free Product Caption and Hashtag Generator | Videlto', description });

export default function Page() {
  return (
    <ArticleShell wide crumbs={crumbs} title="Caption and hashtag generator" intro="Type your product and a few facts to get three captions, a set of hashtags and headline ideas. It only uses what you type, so it never makes up a claim about your product.">
      <JsonLd graph={[freeToolLd(name, path, description), breadcrumbLd(crumbs), faqLd(faqs)]} />
      <CaptionTool />
      <FaqList faqs={faqs} />
      <RelatedLinks paths={['/create', '/restaurant-video-ads', '/guides/product-photo-to-video-ad']} />
    </ArticleShell>
  );
}
