import type { Metadata } from 'next';
import { loadStories } from '@/content/stories';
import { StoryList } from '@/features/stories/StoryList';

export const metadata: Metadata = { title: 'People like me' };

export default function Page() {
  return <StoryList stories={loadStories()} />;
}
