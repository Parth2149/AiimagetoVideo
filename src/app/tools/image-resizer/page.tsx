import ToolPage from '@/components/site/ToolPage';
import ImageResizer from '@/components/tools/ImageResizer';
import { pageMeta, type Faq } from '@/lib/site';

const description = 'Resize one photo for Stories, feeds and YouTube at once. Keep the whole picture with blurred or coloured edges, or crop to fill. Free, and the photo stays on your device.';
const faqs: Faq[] = [
  { q: 'How do I resize an image without cropping it?', a: 'Choose “Blurred edges” or “Plain colour”. The whole photo is kept and only the empty space around it is filled.' },
  { q: 'Will the image lose quality?', a: 'Making a photo smaller keeps it sharp. If the original is smaller than the new size, it is enlarged and looks softer, so start with the largest version you have.' },
  { q: 'Is my photo uploaded?', a: 'No. The photo is resized inside your browser and never sent to a server.' },
];

export const metadata = pageMeta({ path: '/tools/image-resizer', title: 'Free Social Media Image Resizer: 9:16, 4:5, 1:1, 16:9 | Videlto', description });

export default function Page() {
  return (
    <ToolPage
      id="resizer"
      title="Resize one photo for every social feed"
      intro="Add a photo and get it in all four common sizes at once. Keep the whole picture with blurred or coloured edges, or crop it to fill the frame."
      description={description}
      tips={{
        h2: 'Which size goes where',
        items: [
          { term: '9:16 for full screen', text: 'Stories, Reels, Shorts, TikTok and WhatsApp Status. Keep text away from the top and bottom, where apps place their buttons.' },
          { term: '4:5 for phone feeds', text: 'It is taller than a square, so your photo takes up more of the screen while people scroll.' },
          { term: '1:1 for shops and chats', text: 'A safe choice for product grids, marketplaces and sending in a message.' },
          { term: '16:9 for wide screens', text: 'YouTube, websites, presentations and shop displays.' },
        ],
      }}
      faqs={faqs}
    >
      <ImageResizer />
    </ToolPage>
  );
}
