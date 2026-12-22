import { render, screen } from '@testing-library/react';
import ContactPage from '../app/contact/page';

describe('Contact route', () => {
  test('renders the query-selected service, direct contact actions and location map', async () => {
    const page = await ContactPage({
      searchParams: Promise.resolve({ service: 'CCTV' }),
    });
    render(page);

    expect(screen.getByRole('heading', { level: 1, name: 'Contact Us' })).toBeInTheDocument();
    expect(screen.getByLabelText('Service required')).toHaveValue('CCTV');
    expect(screen.getByRole('heading', { name: 'Contact Details' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'Call Now' })).toHaveAttribute('href', 'tel:9164583640');
    expect(screen.getByRole('link', { name: '9164583640' })).toHaveAttribute('href', 'tel:9164583640');
    expect(screen.getByRole('link', { name: '8660308159' })).toHaveAttribute('href', 'tel:8660308159');
    expect(screen.getByTitle(/Google Maps search for BL Technologys' published office address/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('target', '_blank');
  });
});
