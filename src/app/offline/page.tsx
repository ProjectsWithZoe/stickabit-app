import type { Metadata } from 'next';
import Link from 'next/link';
import { ScreenHeader } from '@/ui/ScreenHeader';

export const metadata: Metadata = { title: 'No connection' };

export default function Page() {
  return (
    <ScreenHeader title="No connection">
      <p>A story needs a connection the first time you open it. After that it is kept on this device. <Link href="/stories">Back to the stories</Link>, or use the tabs below.</p>
    </ScreenHeader>
  );
}
