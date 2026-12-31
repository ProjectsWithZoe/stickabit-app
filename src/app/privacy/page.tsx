import type { Metadata } from 'next';
import Link from 'next/link';
import { ScreenHeader } from '@/ui/ScreenHeader';

export const metadata: Metadata = { title: 'Privacy' };

export default function Page() {
  return (
    <>
      <ScreenHeader title="Privacy"><p>The short version: what you type stays with you.</p></ScreenHeader>
      <div className="section stack">
        <h2>What is saved</h2>
        <p>Your debts, savings, plan and stickers are saved in this browser, on this device. They are never sent to us or anyone else. Stories you open are kept here too, so you can read them again with no connection.</p>
        <h2>What we don’t do</h2>
        <p>There are no accounts and no adverts. We don’t connect to your bank.</p>
        <h2>Counting visits</h2>
        <p>We use Vercel Web Analytics to count visits. It records which pages are opened, the site you came from, your country, and the kind of device and browser. It uses no cookies, does not follow you to other sites, and never sees your debts, savings, plan or stickers.</p>
        <h2>What the host may see</h2>
        <p>Like any website, the company that hosts this one may keep standard visit records, such as the time of a visit, which pages were opened and the internet address it came from. Those records never include what you type here.</p>
        <h2>Shared devices</h2>
        <p>Anyone who can open this browser can open your sheet. You can remove everything from <Link href="/settings">Settings</Link>.</p>
        <h2>Backups</h2>
        <p>A backup is a plain file on your device. Anyone who opens it can read it.</p>
        <h2>Not advice</h2>
        <p>This app gives general information, not debt or money advice. For help with your own situation, <Link href="/help">talk to a free adviser</Link>.</p>
      </div>
    </>
  );
}
