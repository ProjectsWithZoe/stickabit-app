import type { Metadata } from 'next';
import { loadStories } from '@/content/stories';
import { toList } from '@/features/stories/listItem';
import { StoryList } from '@/features/stories/StoryList';

export const metadata: Metadata = { title: 'People like me' };

export default function Page() {
  return <StoryList stories={toList(loadStories())} />;
}
