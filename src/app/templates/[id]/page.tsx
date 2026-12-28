import { notFound } from 'next/navigation';
import LandingPage from '@/components/site/LandingPage';
import { templatePage } from '@/content/templates';
import { TEMPLATES, getTemplate } from '@/lib/studio/templates';
import { pageMeta } from '@/lib/site';

export const dynamicParams = false;

export const generateStaticParams = () => TEMPLATES.map((t) => ({ id: t.id }));

export function generateMetadata({ params }: { params: { id: string } }) {
  const template = getTemplate(params.id);
  return template ? pageMeta(templatePage(template.id)) : {};
}

export default function Page({ params }: { params: { id: string } }) {
  const template = getTemplate(params.id);
  if (!template) notFound();
  return <LandingPage page={templatePage(template.id)} />;
}
