import robots from '../app/robots';

describe('robots metadata', () => {
  test('allows public pages, excludes internal routes and points to the sitemap', () => {
    const metadata = robots();

    expect(metadata.rules).toMatchObject({
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/account', '/login', '/register', '/client', '/partner'],
    });
    expect(new URL(metadata.sitemap).pathname).toBe('/sitemap.xml');
  });
});
