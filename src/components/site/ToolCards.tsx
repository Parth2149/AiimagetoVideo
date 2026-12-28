/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { TOOLS, type ToolId } from '@/content/tools';

const PALETTE = ['#130e0b', '#934a14', '#d58e4d', '#ecb16d', '#e9d52b'];

/** A small picture of what each tool makes. */
function Picture({ id }: { id: ToolId }) {
  const shadow = 'shadow-[0_10px_24px_-8px_rgba(17,20,24,0.45)]';
  if (id === 'video') {
    return (
      <div className="flex h-full items-end justify-center gap-4">
        {['template-festival', 'template-sale', 'template-now-open'].map((n, i) => (
          <img key={n} src={`/showcase/${n}.jpg`} alt="" width={720} height={1280} loading="lazy" className={`w-auto rounded-t-xl object-cover object-top ${shadow} ${i === 1 ? 'h-full' : 'h-[82%]'}`} style={{ aspectRatio: '9 / 13' }} />
        ))}
      </div>
    );
  }
  if (id === 'resizer') {
    return (
      <div className="mx-auto grid h-full max-w-[400px] grid-cols-[108fr_108fr_108fr_192fr] items-center gap-3">
        {['9 / 16', '4 / 5', '1 / 1', '16 / 9'].map((ratio) => (
          <img key={ratio} src="/salad-bowl.jpg" alt="" loading="lazy" className={`w-full rounded-lg object-cover ${shadow}`} style={{ aspectRatio: ratio }} />
        ))}
      </div>
    );
  }
  if (id === 'captions') {
    return (
      <div className="flex h-full items-center justify-center">
        <div className={`flex w-full max-w-[340px] gap-4 rounded-2xl bg-white p-3 ${shadow}`}>
          <img src="/artisan-pizza.jpg" alt="" loading="lazy" className="h-28 w-24 shrink-0 rounded-lg object-cover" />
          <p className="self-center text-sm leading-relaxed text-ink">
            Fresh basil. Melted mozzarella. Wood-fired crust.
            <span className="mt-1 block text-[#a8401c]">#pizza #foodie #margheritapizza</span>
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full items-center justify-center">
      <div className={`flex h-full max-h-[170px] w-full max-w-[340px] overflow-hidden rounded-2xl ${shadow}`}>
        <img src="/masala-dosa.webp" alt="" loading="lazy" className="w-1/2 object-cover" />
        {PALETTE.map((c) => (
          <span key={c} className="flex-1" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

export default function ToolCards({ except }: { except?: ToolId }) {
  const tools = TOOLS.filter((t) => t.id !== except);
  return (
    <ul className={`grid gap-5 sm:grid-cols-2 ${except ? 'lg:grid-cols-3' : ''}`}>
      {tools.map((t) => (
        <li key={t.id}>
          <Link href={t.path} className="group block h-full overflow-hidden rounded-3xl" style={{ background: t.tint }}>
            <div className={`overflow-hidden px-6 pt-6 ${except ? 'h-48' : 'h-56 sm:h-64'} ${t.id === 'video' ? '' : 'pb-2'}`}>
              <Picture id={t.id} />
            </div>
            <div className={`relative p-6 ${t.id === 'video' ? 'border-t border-ink/10' : ''}`} style={{ background: t.tint }}>
              <span className="block text-xl font-extrabold tracking-tight text-ink underline-offset-4 group-hover:underline">{t.name}</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink/80">{t.what}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
