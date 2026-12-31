import type { Metadata } from 'next';
import { ScreenHeader } from '@/ui/ScreenHeader';

export const metadata: Metadata = { title: 'Help' };

export default function Page() {
  return <ScreenHeader title="Help" />;
}
