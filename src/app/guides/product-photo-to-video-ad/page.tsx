import Link from 'next/link';
import ArticleShell from '@/components/site/ArticleShell';
import AutoVideo from '@/components/site/AutoVideo';
import CreateButton from '@/components/site/CreateButton';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import RelatedLinks from '@/components/site/RelatedLinks';
import { articleLd, breadcrumbLd, faqLd, pageMeta, type Faq } from '@/lib/site';

const path = '/guides/product-photo-to-video-ad';
const title = 'How to turn a product photo into a video ad';
const description = 'A step-by-step guide: choose the right photo, write a headline, list real features, pick a size and check the ad before you post it.';
const crumbs = [
  { name: 'Home', path: '/' },
  { name: title, path },
];
const faqs: Faq[] = [
  { q: 'How long should a product video ad be?', a: 'For a single product photo, 6 to 10 seconds is usually enough: one headline, two to four features and a call to action. Go longer only if you have more photos or a voiceover.' },
  { q: 'Do I need video footage?', a: 'No. Camera movement across a sharp photo, with text appearing in time, is enough for a clear ad. Real footage helps when the product has to be seen in use.' },
  { q: 'What should the headline say?', a: 'Name the product or the problem it solves, in about seven words or fewer. Save details for the feature lines.' },
];

export const metadata = pageMeta({ path, title: 'How to Turn a Product Photo Into a Video Ad | Videlto', description, type: 'article' });

export default function Page() {
  return (
    <ArticleShell
      crumbs={crumbs}
      title={title}
      intro="Start with one sharp photo, write a headline of about seven words, list two to four true features, and end with one clear action. Export it in 9:16 for Reels, TikTok and Shorts, then watch it once with the sound off before you post."
    >
      <JsonLd graph={[articleLd({ title, description, path, published: '2026-12-27', modified: '2026-12-27' }), breadcrumbLd(crumbs), faqLd(faqs)]} />
      <AutoVideo src="/showcase/explainer.mp4" poster="/showcase/explainer.jpg" label="Finished example: a pizza ad made from one photo" className="mx-auto aspect-[9/16] w-full max-w-[260px] rounded-2xl bg-ink object-cover" />
      <div className="prose-page">
        <h2>1. Choose the photo</h2>
        <p>Pick the photo where you can tell what the product is at arm’s length on a phone. It should be sharp, evenly lit and at least 1080 pixels on the short side.</p>
        <ul>
          <li>Leave space around the product, so there is room for movement and text.</li>
          <li>Avoid photos that already have text on them. Two layers of text compete.</li>
          <li>If the background is messy, retake the photo against a plain wall. A plain background can then be removed.</li>
        </ul>

        <h2>2. Write one headline</h2>
        <p>Say one thing. If you have a real offer, lead with it. If not, name the product and what makes it worth a look.</p>
        <ul>
          <li><strong>Offer:</strong> “Two pizzas, ₹499, tonight only”</li>
          <li><strong>Product:</strong> “A wallet that holds eight cards”</li>
          <li><strong>Problem:</strong> “Cables everywhere? Try this.”</li>
        </ul>

        <h2>3. List features people can check</h2>
        <p>Use facts, not praise. “Holds 8 cards” is stronger than “amazing quality”, because a buyer can picture it. Two to four is plenty for ten seconds.</p>
        <p>Do not add ratings, awards or health claims you cannot prove. Ad platforms can reject them, and in many countries they are against the law.</p>

        <h2>4. Pick a style</h2>
        <ul>
          <li><strong>Explainer</strong> when the parts matter: ingredients, materials, ports.</li>
          <li><strong>Spotlight</strong> when the price or offer matters most.</li>
          <li><strong>Story</strong> when the photo itself does the selling.</li>
        </ul>

        <h2>5. Export the right size</h2>
        <p>
          Use 9:16 for Reels, TikTok and Shorts, 4:5 or 1:1 for feeds, and 16:9 for YouTube and websites. The <Link href="/guides/video-ad-sizes">size guide</Link> shows where apps cover your text.
        </p>

        <h2>6. Check it before you post</h2>
        <ol>
          <li>Watch it on a phone with the sound off. Is the message still clear?</li>
          <li>Pause at one second. Can you see the product?</li>
          <li>Read every word aloud. Check the price, the date and your handle.</li>
          <li>Open the link or profile it points to and make sure the product is there.</li>
        </ol>
      </div>
      <CreateButton>Make your video</CreateButton>
      <FaqList faqs={faqs} />
      <RelatedLinks paths={['/guides/video-ad-sizes', '/tools/caption-generator', '/tools/image-resizer']} />
    </ArticleShell>
  );
}
