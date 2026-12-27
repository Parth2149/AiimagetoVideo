import type { Crumb } from '@/lib/site';
import Breadcrumbs from './Breadcrumbs';

interface Props {
  crumbs: Crumb[];
  title: string;
  intro: string;
  wide?: boolean;
  children: React.ReactNode;
}

/** Title, short answer, then the content. Used by tools, guides and text pages. */
export default function ArticleShell({ crumbs, title, intro, wide, children }: Props) {
  return (
    <div className={`mx-auto w-full space-y-12 px-4 py-8 sm:px-6 sm:py-12 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>
      <header className="space-y-5">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">{title}</h1>
        <p className="max-w-prose text-base leading-relaxed text-ink-secondary sm:text-lg">{intro}</p>
      </header>
      {children}
    </div>
  );
}
