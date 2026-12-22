import { render, screen } from '@testing-library/react';
import HomePage from '../app/page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Next.js home route', () => {
  test('renders the home hero and all primary content sections', () => {
    const { container } = render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Your business/i);
    expect(screen.getByRole('heading', { name: /Our Services/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Frequently Asked Questions/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Our Clients', exact: true })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Hear From Our Clients/i })).toBeInTheDocument();
    expect(container.querySelectorAll('.service-card')).toHaveLength(7);
    expect(screen.queryByText('Web Development')).not.toBeInTheDocument();
    expect(screen.queryByText('Data Recovery')).not.toBeInTheDocument();
    expect(Array.from(container.querySelectorAll('.service-card__image'), (image) => image.getAttribute('src'))).toEqual([
      '/images/services/cctv-surveillance.png',
      '/images/services/biometric-systems.png',
      '/images/services/projector-installation.png',
      '/images/services/burglar-alarm.png',
      '/images/services/epbax-intercom.png',
      '/images/services/fire-suppression.png',
      '/images/services/networking-solutions.png',
    ]);
    expect(container.querySelectorAll('.faq-item__button')).toHaveLength(8);
    expect(container.querySelectorAll('.client-grid__item')).toHaveLength(24);
    expect(
      Array.from(container.querySelectorAll('.client-grid[aria-label="Client logos"] img'), (image) => image.getAttribute('src'))
    ).toEqual([
      '/images/clients/vro-hospitality.png',
      '/images/clients/ultrafilter-international.png',
      '/images/clients/lal.png',
      '/images/clients/paradise-residential-school.png',
      '/images/clients/garg-traders.png',
      '/images/clients/jubilant-foodworks.png',
      '/images/clients/erm-group.png',
      '/images/clients/techno-pack.png',
      '/images/clients/gi-passion-to-perform.png',
      '/images/clients/vnr-precisions.png',
      '/images/clients/mbm-green-woods.png',
      '/images/clients/auk-computing.png',
    ]);
    expect(
      Array.from(container.querySelectorAll('.client-grid[aria-label="Partner logos"] img'), (image) => image.getAttribute('src'))
    ).toEqual([
      '/images/partners/macbook.png',
      '/images/partners/hp.png',
      '/images/partners/lenovo.png',
      '/images/partners/dell.png',
      '/images/partners/asus.png',
      '/images/partners/hikvision.png',
      '/images/partners/bosch.png',
      '/images/partners/system-sensor.png',
      '/images/partners/essl.png',
      '/images/partners/samsung.png',
      '/images/partners/honeywell.png',
      '/images/partners/dahua.png',
    ]);
  });

  test('keeps service-specific request links and the primary contact call to action', () => {
    render(<HomePage />);

    expect(
      screen.getAllByRole('link', { name: 'Contact Us', exact: true }).some((link) => link.getAttribute('href') === '/contact')
    ).toBe(true);
    expect(screen.getByRole('link', { name: /Request This Service.*CCTV/i })).toHaveAttribute(
      'href',
      '/client/enquiries/new?service=cctv-surveillance'
    );
    expect(screen.getByRole('link', { name: 'View all services' })).toHaveAttribute('href', '/services');
  });

  test('renders only non-sensitive WebSite structured data on the initial route', () => {
    render(<HomePage />);

    const jsonLd = document.querySelector('script[type="application/ld+json"]');
    expect(jsonLd).toBeInTheDocument();
    expect(JSON.parse(jsonLd.textContent)).toMatchObject({
      '@type': 'WebSite',
      name: 'BL Technologys',
    });
    expect(jsonLd.textContent).not.toMatch(/9XXXXXXXXX|info@/i);
  });
});
