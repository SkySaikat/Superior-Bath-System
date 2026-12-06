import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { SITE } from '@/lib/site';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Bathroom Remodeling in Indianapolis`, template: `%s | ${SITE.name}` },
  applicationName: SITE.name,
  verification: { google: '46W4PSI0BFKhmCKXMhB_EYqrEiN1yao2SuQoyE-zmNY' },
  icons: { icon: '/icon.png', apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#001689' };

// Third-party scripts only load on the real production site, never on previews or local builds.
const TRACKING = process.env.NEXT_PUBLIC_TRACKING === 'on';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={inter.variable}>
      <body>
        {children}
        {TRACKING && (
          <>
            <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-NCRMR9T');`}</Script>
            <Script src="//cdn.calltrk.com/companies/803612413/3aed86805c352572fdb0/12/swap.js" strategy="afterInteractive" />
            <Script src="//blazeo.com/scripts/invitation.ashx?company=SuperiorBathSystems" strategy="lazyOnload" />
          </>
        )}
      </body>
    </html>
  );
}
