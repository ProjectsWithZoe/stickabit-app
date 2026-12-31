import type { Metadata } from 'next';
import { Home } from '@/features/welcome/Home';

export const metadata: Metadata = { title: 'Today' };

export default function Page() {
  return <Home />;
}
