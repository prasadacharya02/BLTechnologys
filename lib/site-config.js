const configuredSiteUrl = process.env.SITE_URL || 'http://localhost:3001';

export const siteUrl = new URL(configuredSiteUrl);
