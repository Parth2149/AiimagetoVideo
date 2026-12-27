import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function CreateButton({ href = '/create', children = 'Make a video' }: { href?: string; children?: React.ReactNode }) {
  return (
    <Link href={href} className="btn-glossy inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-4 text-base font-bold sm:w-auto">
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}
