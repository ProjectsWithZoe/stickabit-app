import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import '@fontsource/bowlby-one-sc/latin-400.css';
import '@fontsource-variable/sofia-sans/wght.css';
import './globals.css';
import { APP_DESCRIPTION, APP_NAME } from '@/config';
import { AppDataProvider } from '@/data/useAppData';
import { Nav } from '@/ui/Nav';
import { Offline } from '@/ui/Offline';

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: APP_DESCRIPTION,
  referrer: 'no-referrer',
};

export const viewport: Viewport = { themeColor: '#f5f0e7', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <div className="shell">
          <AppDataProvider>
            <main id="main">{children}</main>
          </AppDataProvider>
          <Nav />
          <Offline />
        </div>
        {/* Counts page visits on Vercel. Left out of dev, where it would load a script from another site. */}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  );
}
