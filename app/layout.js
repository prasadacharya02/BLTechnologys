import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import './App.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SiteChrome from '../components/SiteChrome';
import { COMPANY } from '../data/siteData';
import { SOCIAL_IMAGE } from '../lib/metadata';
import { siteUrl } from '../lib/site-config';

const defaultTitle = 'BL Technologys | Services in Bangalore';
const defaultDescription = COMPANY.description;

export const metadata = {
  metadataBase: siteUrl,
  title: {
    default: defaultTitle,
    template: '%s | BL Technologys',
  },
  description: defaultDescription,
  applicationName: 'BL Technologys',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: '/logo192.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'BL Technologys',
    title: defaultTitle,
    description: defaultDescription,
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: [{ url: SOCIAL_IMAGE.url, alt: SOCIAL_IMAGE.alt }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: '#0B3D2E',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteChrome publicHeader={<Navbar />} publicFooter={<Footer />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
