import { metadata as homeMetadata } from '../app/page';
import { metadata as aboutMetadata } from '../app/about/page';
import { metadata as servicesMetadata } from '../app/services/page';
import { metadata as faqMetadata } from '../app/faq/page';
import { metadata as contactMetadata } from '../app/contact/page';

const publicPages = [
  ['Home', homeMetadata, '/', 'BL Technologys | Services in Bangalore'],
  ['About', aboutMetadata, '/about', 'About Us'],
  ['Services', servicesMetadata, '/services', 'Our Services'],
  ['FAQ', faqMetadata, '/faq', 'Frequently Asked Questions'],
  ['Contact', contactMetadata, '/contact', 'Contact Us'],
];

describe('public route SEO metadata', () => {
  test.each(publicPages)('%s has canonical and social metadata', (_name, metadata, path, expectedTitle) => {
    const documentTitle = typeof metadata.title === 'string' ? metadata.title : metadata.title?.absolute;

    expect(documentTitle).toBe(expectedTitle);
    expect(metadata.description).toBeTruthy();
    expect(metadata.alternates.canonical).toBe(path);
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      locale: 'en_IN',
      siteName: 'BL Technologys',
      url: path,
    });
    expect(metadata.openGraph.images[0]).toMatchObject({
      url: '/images/og-image.jpg',
      width: 1200,
      height: 630,
      alt: 'BL Technologys services',
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(metadata.twitter.images[0].alt).toBe('BL Technologys services');
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });
});
