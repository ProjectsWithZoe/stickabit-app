import type { Metadata } from 'next';
import { ScreenHeader } from '@/ui/ScreenHeader';

export const metadata: Metadata = { title: 'Settings' };

export default function Page() {
  return <ScreenHeader title="Settings" />;
}
