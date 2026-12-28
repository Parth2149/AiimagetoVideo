'use client';

import React, { useMemo, useState } from 'react';
import { CopyButton } from '@/components/studio/CopyButton';
import { captions, CATEGORIES, EMPTY_BRIEF, hashtags, hookIdeas, TONES, type BriefInput } from '@/lib/studio/copywriter';

const field = 'w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink';

const EXAMPLE: BriefInput = {
  ...EMPTY_BRIEF,
  product: 'Margherita pizza',
  brand: 'Forno Nero',
  category: 'food',
  features: 'Fresh basil\nMelted mozzarella\nWood-fired crust',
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
  const [post, setPost] = useState(0);
  const [headline, setHeadline] = useState<string | null>(null);
  const empty = !typed.product.trim() && !typed.brand.trim() && !typed.features.trim();
  const brief = useMemo(() => (empty ? { ...EXAMPLE, tone: typed.tone } : typed), [empty, typed]);
  const set = (key: keyof BriefInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setTyped((b) => ({ ...b, [key]: e.target.value }));

  const posts = useMemo(() => captions(brief), [brief]);
  const tags = useMemo(() => hashtags(brief, 12), [brief]);
  const hooks = useMemo(() => Array.from(new Set(hookIdeas(brief).map((h) => h.join(' ')))).slice(0, 8), [brief]);
  const shownPost = Math.min(post, posts.length - 1);
  const shownHook = headline && hooks.includes(headline) ? headline : hooks[0];
  const name = brief.brand.trim() || 'Your shop';

  return (
    <div className="space-y-10">
      <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-2">
          <h2 className="text-lg font-bold text-ink sm:col-span-2">Your product</h2>
          <Field label="Product">
            <input className={field} maxLength={60} value={typed.product} onChange={set('product')} placeholder={EXAMPLE.product} />
          </Field>
          <Field label="Brand (optional)">
            <input className={field} maxLength={40} value={typed.brand} onChange={set('brand')} placeholder={EXAMPLE.brand} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Features, one per line">
              <textarea className={`${field} resize-y`} rows={3} maxLength={400} value={typed.features} onChange={set('features')} placeholder={EXAMPLE.features} />
            </Field>
          </div>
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

        <div>
          <div className="mx-auto max-w-[420px] overflow-hidden rounded-2xl border border-border bg-white shadow-card">
            <p className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-ink">
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#a8401c] text-sm text-white">
                {Array.from(name)[0].toUpperCase()}
              </span>
              <span className="min-w-0 truncate">{name}</span>
            </p>
            <div className="relative flex aspect-[5/4] items-end bg-[#a8401c] p-5">
              {empty && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/artisan-pizza.jpg" alt="A Margherita pizza with basil leaves" className="absolute inset-0 h-full w-full object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                </>
              )}
              <p className="relative text-balance break-words text-3xl font-extrabold leading-[1.05] tracking-tight text-white">{shownHook}</p>
            </div>
            <div role="group" aria-label="Choose a caption" className="grid grid-cols-3 gap-1 border-b border-border p-2">
              {posts.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={shownPost === i}
                  onClick={() => setPost(i)}
                  className={`rounded-lg py-2.5 text-xs font-bold ${shownPost === i ? 'bg-ink text-white' : 'text-ink-secondary hover:bg-canvas-subtle hover:text-ink'}`}
                >
                  Caption {i + 1}
                </button>
              ))}
            </div>
            <div className="space-y-4 p-4">
              <p className="min-h-[9rem] whitespace-pre-line break-words text-sm leading-relaxed text-ink">{posts[shownPost]}</p>
              <CopyButton text={posts[shownPost]} label="Copy caption" />
            </div>
          </div>
          <p className="mt-3 text-center text-sm text-ink-secondary">
            {empty ? 'This is an example. Type your product and it updates as you go.' : 'This shows how your words could look in a post.'}
          </p>
        </div>
      </div>

      <div className="grid gap-10 border-t border-border pt-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <section>
          <h2 className="text-lg font-bold text-ink">Headlines</h2>
          <p className="mt-1 text-sm text-ink-secondary">Press one to see it on the picture.</p>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {hooks.map((h) => (
              <li key={h} className="flex items-center gap-3">
                <button
                  type="button"
                  aria-pressed={h === shownHook}
                  onClick={() => setHeadline(h)}
                  className={`min-w-0 flex-1 break-words py-3.5 text-left text-base tracking-tight hover:text-ink ${h === shownHook ? 'font-extrabold text-ink' : 'font-medium text-ink-secondary'}`}
                >
                  {h}
                </button>
                <CopyButton text={h} />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-ink">Hashtags</h2>
          <p className="mt-1 text-sm text-ink-secondary">Remove any that do not fit your product.</p>
          <p className="mt-4 break-words text-lg font-semibold leading-relaxed text-[#a8401c]">{tags.join(' ')}</p>
          <div className="mt-4">
            <CopyButton text={tags.join(' ')} label="Copy hashtags" />
          </div>
        </section>
      </div>
    </div>
  );
}
