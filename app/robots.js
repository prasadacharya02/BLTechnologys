import { siteUrl } from '../lib/site-config';

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/account', '/login', '/register', '/client', '/partner'],
    },
    sitemap: new URL('/sitemap.xml', siteUrl).toString(),
  };
}
