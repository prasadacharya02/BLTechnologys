export const SITE_NAME = 'BL Technologys';

export const SOCIAL_IMAGE = Object.freeze({
  url: '/images/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'BL Technologys services',
});

/** Build consistent server-rendered metadata for a public route. */
export function pageMetadata({ title, description, path, absoluteTitle = false }) {
  const documentTitle = absoluteTitle ? { absolute: title } : title;
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: documentTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      url: path,
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [{ url: SOCIAL_IMAGE.url, alt: SOCIAL_IMAGE.alt }],
    },
    robots: { index: true, follow: true },
  };
}
