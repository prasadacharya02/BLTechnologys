export default function PortalUnavailable() {
  return (
    <section className="portal-content" role="status">
      <div className="portal-placeholder-card">
        <h1>Portal temporarily unavailable</h1>
        <p>Account verification could not be completed. Please try again later.</p>
      </div>
    </section>
  );
}
