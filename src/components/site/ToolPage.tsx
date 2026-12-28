import { getTool, type ToolId } from '@/content/tools';
import { breadcrumbLd, faqLd, freeToolLd, type Faq } from '@/lib/site';
import Breadcrumbs from './Breadcrumbs';
import FaqList from './FaqList';
import JsonLd from './JsonLd';
import ToolCards from './ToolCards';

interface Props {
  id: ToolId;
  title: string;
  intro: string;
  description: string;
  tips: { h2: string; items: { term: string; text: string }[] };
  faqs: Faq[];
  /** The tool itself. */
  children: React.ReactNode;
}

/** Coloured top with the title, the working tool overlapping it, then tips, questions and the other tools. */
export default function ToolPage({ id, title, intro, description, tips, faqs, children }: Props) {
  const tool = getTool(id);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Free tools', path: '/tools' },
    { name: tool.name, path: tool.path },
  ];
  return (
    <>
      <JsonLd graph={[freeToolLd(tool.name, tool.path, description), breadcrumbLd(crumbs), faqLd(faqs)]} />
      <div style={{ background: `linear-gradient(${tool.tint} 0, ${tool.tint} 500px, transparent 500px)` }}>
        <div className="mx-auto w-full max-w-6xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8">
          <Breadcrumbs crumbs={crumbs} />
          <div className="mb-8 mt-6 grid gap-4 sm:mb-10 sm:mt-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
            <h1 className="text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.025em] text-ink sm:text-6xl">{title}</h1>
            <p className="max-w-prose text-base leading-relaxed text-ink/85 lg:pb-1">{intro}</p>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-card sm:p-8">{children}</div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl space-y-20 px-4 py-16 sm:px-6 sm:py-20">
        <section className="grid gap-6 lg:grid-cols-[1fr_1.8fr] lg:gap-12">
          <h2 className="text-balance text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tips.h2}</h2>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {tips.items.map((t) => (
              <div key={t.term}>
                <dt className="font-bold text-ink">{t.term}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink-secondary">{t.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <FaqList faqs={faqs} />
        <section>
          <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">More free tools</h2>
          <ToolCards except={id} />
        </section>
      </div>
    </>
  );
}
