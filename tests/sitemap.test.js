import sitemap from '../app/sitemap';

describe('public route sitemap', () => {
  test('lists every migrated public page and no unimplemented routes', () => {
    const entries = sitemap();
    const routes = entries.map(({ url }) => new URL(url).pathname);
    expect(routes).toEqual(['/', '/about', '/services', '/faq', '/contact']);
    expect(entries.every((entry) => !('lastModified' in entry))).toBe(true);
  });
});
