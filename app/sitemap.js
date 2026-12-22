import { siteUrl } from '../lib/site-config';

// Keep this list limited to routes that are actually implemented in the Next app.
// Add each public route here when its migration phase is complete.
export default function sitemap() {
  return [
    {
      url: new URL('/', siteUrl).toString(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...['about', 'services', 'faq', 'contact'].map((route) => ({
      url: new URL(`/${route}`, siteUrl).toString(),
      changeFrequency: 'monthly',
      priority: 0.8,
    })),
  ];
}
