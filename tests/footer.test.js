import { fireEvent, render, screen, within } from '@testing-library/react';
import Footer from '../components/Footer';

describe('Shared footer', () => {
  test('contains all public route links, contact channels and the map', () => {
    render(<Footer />);
    const nav = screen.getByRole('navigation', { name: 'Footer quick links' });

    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(within(nav).getByRole('link', { name: 'Services' })).toHaveAttribute('href', '/services');
    expect(within(nav).getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/faq');
    expect(within(nav).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(within(nav).getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account');
    expect(screen.getByTitle(/Google Maps search for BL Technologys' published office address/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '9164583640' })).toHaveAttribute('href', 'tel:9164583640');
    expect(screen.getByRole('link', { name: '8660308159' })).toHaveAttribute('href', 'tel:8660308159');
    expect(screen.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('back-to-top control scrolls smoothly when reduced motion is not requested', () => {
    const scrollTo = jest.fn();
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: scrollTo });
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: jest.fn().mockReturnValue({ matches: false }),
    });
    render(<Footer />);

    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  test('uses instant scrolling when reduced motion is requested', () => {
    const scrollTo = jest.fn();
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: scrollTo });
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: jest.fn().mockReturnValue({ matches: true }),
    });
    render(<Footer />);

    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});
