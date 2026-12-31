import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadStories } from '@/content/stories';
import { StoryPage } from '@/features/stories/StoryPage';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => loadStories().map(({ slug }) => ({ slug }));

const find = async (params: Props['params']) => {
  const { slug } = await params;
  return loadStories().find((s) => s.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find(params)).question };
}

export default async function Page({ params }: Props) {
  return <StoryPage story={await find(params)} />;
}
