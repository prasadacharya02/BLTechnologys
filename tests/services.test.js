import { render, screen } from '@testing-library/react';
import ServicesPage, { metadata } from '../app/services/page';

describe('Services route', () => {
  test('renders all official services with protected service-request links and no invented detail copy', () => {
    const { container } = render(<ServicesPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Our Services' })).toBeInTheDocument();
    expect(container.querySelectorAll('.service-card')).toHaveLength(7);
    expect(container.querySelectorAll('.mini-service')).toHaveLength(15);
    expect(container.querySelectorAll('.service-card__text, .mini-service__text')).toHaveLength(0);
    expect(screen.getByText('Web Development')).toBeInTheDocument();
    expect(screen.getByText('Mobile App Development')).toBeInTheDocument();
    expect(screen.queryByText('Application Development')).not.toBeInTheDocument();
    expect(screen.queryByText('IT and Security Solutions')).not.toBeInTheDocument();
    expect(screen.queryByText('Desktop Repair')).not.toBeInTheDocument();
    expect(screen.queryByText('Data Recovery')).not.toBeInTheDocument();
    const serviceLinks = Array.from(container.querySelectorAll('.service-card__link, .mini-service'));
    expect(serviceLinks).toHaveLength(22);
    expect(serviceLinks.every((link) => /^\/client\/enquiries\/new\?service=/.test(link.getAttribute('href')))).toBe(true);
    expect(Array.from(container.querySelectorAll('.mini-service__image'), (image) => image.getAttribute('src'))).toEqual([
      '/images/services/gps-tracking.png',
    ]);
    expect(screen.getByRole('link', { name: /Request This Service.*CCTV/i })).toHaveAttribute(
      'href',
      '/client/enquiries/new?service=cctv-surveillance'
    );
    expect(screen.getByRole('link', { name: /Burglar Alarm System/ })).toHaveAttribute(
      'href',
      '/client/enquiries/new?service=burglar-alarm'
    );
    expect(screen.getByRole('link', { name: /Web Development.*Request This Service/ })).toHaveAttribute(
      'href',
      '/client/enquiries/new?service=web-development'
    );
    expect(screen.getByRole('link', { name: /Mobile App Development.*Request This Service/ })).toHaveAttribute(
      'href',
      '/client/enquiries/new?service=application-development'
    );
    expect(screen.getByRole('link', { name: /Call Now/ })).toHaveAttribute('href', 'tel:9164583640');
  });

  test('exports service-route metadata', () => {
    expect(metadata.alternates.canonical).toBe('/services');
    expect(metadata.title).toBe('Our Services');
    expect(metadata.openGraph.url).toBe('/services');
  });
});
