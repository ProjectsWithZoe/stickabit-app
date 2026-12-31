import type { Metadata } from 'next';
import { ScreenHeader } from '@/ui/ScreenHeader';

export const metadata: Metadata = { title: 'Stories' };

export default function Page() {
  return <ScreenHeader title="People like me" />;
}
