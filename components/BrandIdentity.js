
export default function BrandIdentity({ className = '' }) {
  return (
    <span className={`brand-logo ${className}`.trim()}>
      <img
        src="/images/logo/bl-white.png"
        alt="BL Technologies"
        className="brand-logo-image"
        width={160}
        height={80}
      />
    </span>
  );
}
