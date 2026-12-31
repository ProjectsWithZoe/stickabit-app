import Link from 'next/link';
import { ScreenHeader } from '@/ui/ScreenHeader';

export default function NotFound() {
  return (
    <ScreenHeader title="Nothing here">
      <p>This page has moved or never existed. <Link href="/stories">See all the stories</Link>, or use the tabs below.</p>
    </ScreenHeader>
  );
}
