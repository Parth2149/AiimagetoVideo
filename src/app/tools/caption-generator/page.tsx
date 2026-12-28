import ToolPage from '@/components/site/ToolPage';
import CaptionTool from '@/components/tools/CaptionTool';
import { pageMeta, type Faq } from '@/lib/site';

const description = 'Type your product, features and offer to get three ready-to-post captions, hashtags and headline ideas. Free, no sign-up, and it never invents claims about your product.';
const faqs: Faq[] = [
  { q: 'Does this use AI?', a: 'No. It arranges your own words into caption and headline patterns that suit your product type and tone. It works instantly and nothing you type is sent to a server.' },
  { q: 'How many hashtags should I use?', a: 'A few specific ones are more useful than a long list. Keep the tags that describe your product, your town and your niche, and delete the general ones that do not fit.' },
  { q: 'Can I write in another language?', a: 'You can type product details in any language, but the sentence patterns around them are in English.' },
];

export const metadata = pageMeta({ path: '/tools/caption-generator', title: 'Free Product Caption and Hashtag Generator | Videlto', description });

export default function Page() {
  return (
    <ToolPage
      id="captions"
      title="Captions and hashtags for your product"
      intro="Type your product and a few facts. You get three captions, a set of hashtags and headline ideas, using only what you type. It never makes up a claim about your product."
      description={description}
      tips={{
        h2: 'Get a caption people finish',
        items: [
          { term: 'Start with a fact', text: '“Holds 8 cards” tells a buyer more than “Amazing quality”. Put the most useful fact on the first line.' },
          { term: 'Ask for one thing', text: 'Choose one action, such as “Order on WhatsApp”. Two requests in one post compete with each other.' },
          { term: 'Add your town', text: 'If you sell locally, add your town or area to the hashtags yourself. The tool cannot know it.' },
          { term: 'Read it once aloud', text: 'Change any line that does not sound like you. These captions are a starting point.' },
        ],
      }}
      faqs={faqs}
    >
      <CaptionTool />
    </ToolPage>
  );
}
