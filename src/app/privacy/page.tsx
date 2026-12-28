import ArticleShell from '@/components/site/ArticleShell';
import JsonLd from '@/components/site/JsonLd';
import { breadcrumbLd, pageMeta } from '@/lib/site';

const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'Privacy', path: '/privacy' },
];

export const metadata = pageMeta({
  path: '/privacy',
  title: 'Privacy: What Stays on Your Device | Videlto',
  description: 'Photos added from your device are processed in your browser and not uploaded. See the two optional features that use the network and what is saved on your device.',
});

export default function PrivacyPage() {
  return (
    <ArticleShell
      crumbs={crumbs}
      title="Privacy"
      intro="Videlto makes videos and images inside your browser. Photos, logos, music and voice recordings added from your device are not uploaded. Two optional features do use the network, and they only run when you choose them."
    >
      <JsonLd graph={[breadcrumbLd(crumbs)]} />
      <div className="prose-page">
        <h2 className="!mt-0">Two optional features that send data</h2>
        <ul>
          <li>
            <strong>Image link.</strong> If you paste a link to an image, our server downloads that image and passes it to your browser. We do not save the image.
          </li>
          <li>
            <strong>Write with AI.</strong> If this button is available and you press it, a small copy of your main photo and the product details you typed go through our server to Google Gemini, which returns suggested headlines. We do not save them. Google handles them under its own terms, so do not use the button with photos you want to keep private.
          </li>
        </ul>

        <h2>What is saved on your device</h2>
        <p>Your brand name, logo, colours and settings are kept in this browser’s local storage, so your next video is quicker to make. The wording of the ad you are working on is kept until you close the tab. “Clear everything” in the video maker removes both. Photos are not saved.</p>

        <h2>Cookies and tracking</h2>
        <p>Videlto does not set advertising or analytics cookies for visitors, and there is no visitor account.</p>

        <h2>Server logs</h2>
        <p>Like any website, our server and hosting provider receive your IP address when you open a page. We also use it for a short time to limit how often the two features above can be used.</p>

        <h2>Older video orders</h2>
        <p>An earlier version of Videlto made videos on our server. Photos and videos from those orders may still be stored there until they are deleted.</p>

        <p className="!mt-10 text-sm">Last updated 27 December 2026.</p>
      </div>
    </ArticleShell>
  );
}
