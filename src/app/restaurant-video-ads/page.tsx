import LandingPage from '@/components/site/LandingPage';
import { LANDINGS } from '@/content/landings';
import { pageMeta } from '@/lib/site';

const page = LANDINGS['restaurant-video-ads'];

export const metadata = pageMeta(page);

export default function Page() {
  return <LandingPage page={page} />;
}
