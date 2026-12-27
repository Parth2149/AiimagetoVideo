import { ChevronDown } from 'lucide-react';
import type { Faq } from '@/lib/site';

/** Native <details>, so every answer is in the HTML even while it is closed. */
export default function FaqList({ faqs, title = 'Common questions' }: { faqs: Faq[]; title?: string }) {
  return (
    <section id="faq" className="scroll-mt-24">
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">{title}</h2>
      <div className="mt-6 divide-y divide-border border-y border-border">
        {faqs.map((f, i) => (
          <details key={f.q} open={i === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <h3>{f.q}</h3>
              <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="max-w-prose pb-5 text-sm leading-relaxed text-ink-secondary">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
