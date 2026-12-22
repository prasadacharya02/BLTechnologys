import Image from 'next/image';

function isLocalImagePath(src) {
  return typeof src === 'string' && src.startsWith('/') && !src.startsWith('//');
}

/** Use Next's image optimizer for same-origin assets while retaining configured external-image support. */
export default function ResponsiveImage({
  src,
  alt,
  width,
  height,
  sizes,
  className,
  loading = 'lazy',
  preload = false,
  quality = 75,
  ...props
}) {
  if (isLocalImagePath(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        className={className}
        loading={preload ? undefined : loading}
        preload={preload}
        quality={quality}
        {...props}
      />
    );
  }

  // External URLs stay on the native image path; Next's default optimizer intentionally only trusts local assets.
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      loading={preload ? 'eager' : loading}
      fetchPriority={preload ? 'high' : undefined}
      decoding="async"
      {...props}
    />
  );
}
