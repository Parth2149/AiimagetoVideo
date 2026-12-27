'use client';

import React, { useMemo, useState } from 'react';
import { CopyButton } from '@/components/studio/CopyButton';
import { captions, CATEGORIES, EMPTY_BRIEF, hashtags, hookIdeas, TONES, type BriefInput } from '@/lib/studio/copywriter';

const field = 'w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink';

const EXAMPLE: BriefInput = {
  ...EMPTY_BRIEF,
  product: 'Leather wallet',
  brand: 'Oak & Hide',
  category: 'fashion',
  features: 'Full-grain leather\nHolds 8 cards\nHand stitched',
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

export default function CaptionTool() {
  const [typed, setTyped] = useState<BriefInput>(EMPTY_BRIEF);
  const empty = !typed.product.trim() && !typed.brand.trim() && !typed.features.trim();
  const brief = empty ? { ...EXAMPLE, tone: typed.tone } : typed;
  const set = (key: keyof BriefInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setTyped((b) => ({ ...b, [key]: e.target.value }));

  const posts = useMemo(() => captions(brief), [brief]);
  const tags = useMemo(() => hashtags(brief, 12), [brief]);
  const hooks = useMemo(() => Array.from(new Set(hookIdeas(brief).map((h) => h.join(' ')))).slice(0, 8), [brief]);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.2fr]">
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-2">
        <Field label="Product">
          <input className={field} maxLength={60} value={typed.product} onChange={set('product')} placeholder="Leather wallet" />
        </Field>
        <Field label="Brand (optional)">
          <input className={field} maxLength={40} value={typed.brand} onChange={set('brand')} placeholder="Your shop" />
        </Field>
        <Field label="Type of product">
          <select className={field} value={typed.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tone">
          <select className={field} value={typed.tone} onChange={set('tone')}>
            {TONES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Features, one per line">
            <textarea className={`${field} resize-y`} rows={4} maxLength={400} value={typed.features} onChange={set('features')} placeholder={'Full-grain leather\nHolds 8 cards'} />
          </Field>
        </div>
        <Field label="Offer (optional)">
          <input className={field} maxLength={24} value={typed.offer} onChange={set('offer')} placeholder="20% off" />
        </Field>
        <Field label="Price (optional)">
          <input className={field} maxLength={16} value={typed.price} onChange={set('price')} placeholder="₹499 or $29" />
        </Field>
        <Field label="What should people do?">
          <input className={field} maxLength={28} value={typed.cta} onChange={set('cta')} placeholder="Shop now" />
        </Field>
        <Field label="Website or @handle">
          <input className={field} maxLength={40} value={typed.link} onChange={set('link')} placeholder="yourshop.com" />
        </Field>
      </form>

      <div className="space-y-6">
        {empty && <p className="rounded-xl bg-canvas-subtle p-3 text-sm text-ink-secondary">This is an example. Type your product and it updates as you go.</p>}
        <section>
          <h2 className="text-lg font-bold text-ink">Captions</h2>
          <ul className="mt-3 space-y-3">
            {posts.map((p, i) => (
              <li key={i} className="space-y-3 rounded-2xl border border-border bg-white p-4">
                <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">{p}</p>
                <CopyButton text={p} label="Copy caption" />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-ink">Hashtags</h2>
          <p className="mt-2 break-words text-sm leading-relaxed text-ink-secondary">{tags.join(' ')}</p>
          <div className="mt-3">
            <CopyButton text={tags.join(' ')} label="Copy hashtags" />
          </div>
        </section>
        <section>
          <h2 className="text-lg font-bold text-ink">Headline ideas</h2>
          <ul className="mt-2 divide-y divide-border border-y border-border">
            {hooks.map((h) => (
              <li key={h} className="flex items-center justify-between gap-3 py-2 text-sm text-ink">
                {h}
                <CopyButton text={h} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
