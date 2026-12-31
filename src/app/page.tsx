import type { Metadata } from 'next';
import { ScreenHeader } from '@/ui/ScreenHeader';

export const metadata: Metadata = { title: 'Today' };

export default function Page() {
  return <ScreenHeader title="Today" />;
}
