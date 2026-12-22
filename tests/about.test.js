import { render, screen } from '@testing-library/react';
import AboutPage, { metadata } from '../app/about/page';

jest.mock('next/navigation', () => ({ usePathname: () => '/about' }));

describe('About route', () => {
  test('renders the About content sections, contact links and current artwork', () => {
    render(<AboutPage />);

    expect(screen.getByRole('heading', { level: 1, name: /Beyond Expectations, Built on Service/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'How We Work' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mission and Vision' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Our Clients & Partners' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Contact Details' })).toBeInTheDocument();

    const image = screen.getByRole('img', { name: 'Abstract green security technology illustration' });
    expect(image.getAttribute('src')).toContain('about-technology-green.jpg');
    expect(image).toHaveAttribute('width', '1536');
    expect(image).toHaveAttribute('height', '1024');
    expect(image).toHaveAttribute('sizes', '(max-width: 767px) 100vw, 50vw');
    expect(screen.getByRole('link', { name: 'Send an Enquiry' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'WhatsApp Us' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/')
    );
  });

  test('exports page-specific canonical and social metadata', () => {
    expect(metadata.alternates.canonical).toBe('/about');
    expect(metadata.title).toBe('About Us');
    expect(metadata.description).toMatch(/Started in 2022.*after-sales service/i);
    expect(metadata.openGraph.url).toBe('/about');
  });
});
