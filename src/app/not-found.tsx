import type { Metadata } from 'next';
import Link from 'next/link';
import CreateButton from '@/components/site/CreateButton';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-5 px-4 py-20 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight text-ink">This page does not exist</h1>
      <p className="text-ink-secondary">The link may be old or mistyped. You can start a video, or go back to the home page.</p>
      <CreateButton>Make a video</CreateButton>
      <Link href="/" className="text-sm font-semibold underline underline-offset-4">
        Home page
      </Link>
    </div>
  );
}
