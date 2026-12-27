import ArticleShell from '@/components/site/ArticleShell';
import CreateButton from '@/components/site/CreateButton';
import JsonLd from '@/components/site/JsonLd';
import { APP, absolute, breadcrumbLd, pageMeta, SITE_SUMMARY } from '@/lib/site';

const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
];

export const metadata = pageMeta({
  path: '/about',
  title: 'About Videlto: How the Free Video Ad Maker Works',
  description: 'What Videlto is, how it makes a video inside your browser, and what it does not do.',
});

export default function AboutPage() {
  return (
    <ArticleShell crumbs={crumbs} title="About Videlto" intro={SITE_SUMMARY}>
      <JsonLd graph={[{ '@type': 'AboutPage', url: absolute('/about'), name: 'About Videlto', about: APP }, breadcrumbLd(crumbs)]} />
      <div className="prose-page">
        <h2 className="!mt-0">Who it is for</h2>
        <p>Small shops, restaurants, makers and freelancers who have good product photos but no time or budget for a video shoot. If you can take a clear photo and write a short sentence, you can make an ad.</p>

        <h2>How it works</h2>
        <p>Your browser does the work. It draws each frame of the ad, generates the music, and packs both into a video file on your device. There is no queue and no server doing the rendering, which is why it can be free.</p>
        <p>Headlines and captions come from a set of writing patterns filled in with the facts you type. An optional AI button can suggest wording from your photo. Everything else works without it.</p>

        <h2>What we stick to</h2>
        <ul>
          <li><strong>The product stays real.</strong> Your photo is moved and framed, never redrawn.</li>
          <li><strong>No invented claims.</strong> The built-in writer only uses what you enter.</li>
          <li><strong>Your files stay yours.</strong> There is no account and no watermark, and photos from your device are not uploaded.</li>
        </ul>

        <h2>What it does not do</h2>
        <ul>
          <li>It does not make people or objects inside the photo move.</li>
          <li>It does not edit video footage you already have.</li>
          <li>It does not post to your accounts or run ads for you.</li>
          <li>It does not promise clicks or sales. Those depend on your product, price and audience.</li>
        </ul>
      </div>
      <CreateButton>Make a video</CreateButton>
    </ArticleShell>
  );
}
