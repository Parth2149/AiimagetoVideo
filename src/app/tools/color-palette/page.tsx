import ToolPage from '@/components/site/ToolPage';
import PaletteTool from '@/components/tools/PaletteTool';
import { pageMeta, type Faq } from '@/lib/site';

const description = 'Get the main colours of any photo as hex and RGB codes. Copy them one at a time or as CSS. Free, and the photo stays on your device.';
const faqs: Faq[] = [
  { q: 'How are the colours chosen?', a: 'The tool groups similar pixels and lists up to six groups. It prefers strong colours to extra shades of grey, and leaves out near duplicates. If a small detail is missing, click it on the photo.' },
  { q: 'Which colour should I use for a button?', a: 'Pick a strong colour from the product that stands out from the background, then use the black or white label shown on the swatch for the button text.' },
  { q: 'Is my photo uploaded?', a: 'No. The colours are read inside your browser.' },
];

export const metadata = pageMeta({ path: '/tools/color-palette', title: 'Colour Palette Generator From Image: Hex Codes | Videlto', description });

export default function Page() {
  return (
    <ToolPage
      id="palette"
      title="Find the colours in any photo"
      intro="Add a photo to see its main colours, or click anywhere on it to pick an exact one. Copy the codes for your ad, packaging or website."
      description={description}
      tips={{
        h2: 'Using the colours in an ad',
        items: [
          { term: 'Button', text: 'Use the strongest colour from the product. It stands out and still belongs with the photo.' },
          { term: 'Background', text: 'Use a dark or very pale colour from the photo, so the product stays the brightest thing in view.' },
          { term: 'Text', text: 'Aim for a contrast of 4.5 to 1 or more for small text. The tool shows the number for black or white text.' },
          { term: 'Keep to three', text: 'One background, one text colour and one strong colour are enough for most ads.' },
        ],
      }}
      faqs={faqs}
    >
      <PaletteTool />
    </ToolPage>
  );
}
