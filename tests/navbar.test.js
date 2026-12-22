import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { usePathname, useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useRouter: jest.fn(),
}));

const originalFetch = global.fetch;

describe('Next.js navigation shell', () => {
  beforeEach(() => {
    usePathname.mockReturnValue('/');
    useRouter.mockReturnValue({ replace: jest.fn(), refresh: jest.fn() });
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({}) });
  });

  afterEach(() => {
    if (originalFetch) global.fetch = originalFetch;
    else delete global.fetch;
  });

  test('marks the current route and exposes the approved public navigation links', () => {
    usePathname.mockReturnValue('/services');
    render(<Navbar />);

    expect(screen.getByRole('link', { name: 'Services' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'BL Technologys home' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Built on Service')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/faq');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account');
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' }).querySelectorAll('a')).toHaveLength(6);
  });

  test('uses the approved role dashboard for Account and preserves sign out', async () => {
    const replace = jest.fn();
    const refresh = jest.fn();
    useRouter.mockReturnValue({ replace, refresh });
    global.fetch
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ data: { role: 'client' } }) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({}) });
    render(<Navbar />);

    await waitFor(() => expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/client/dashboard'));
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/account?tab=signin&role=client'));
    expect(refresh).toHaveBeenCalled();
    expect(global.fetch).toHaveBeenNthCalledWith(2, '/api/auth/logout', expect.objectContaining({ method: 'POST' }));
  });

  test('opens the mobile menu and closes it when Escape is pressed', () => {
    render(<Navbar />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(nav).toHaveClass('is-open');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(nav).not.toHaveClass('is-open');
  });

  test('closes the mobile menu when navigation changes routes', async () => {
    const { rerender } = render(<Navbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');

    usePathname.mockReturnValue('/about');
    rerender(<Navbar />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    });
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  });
});
