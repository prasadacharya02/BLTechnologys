import { fireEvent, render, screen } from '@testing-library/react';
import FAQPage, { metadata } from '../app/faq/page';

describe('FAQ route', () => {
  test('renders all questions and keeps the single-open accordion interaction', () => {
    render(<FAQPage />);

    const questions = screen.getAllByRole('button');
    expect(questions).toHaveLength(8);
    expect(questions[0]).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(questions[0]);
    expect(questions[0]).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: questions[0].textContent })).toBeInTheDocument();

    fireEvent.click(questions[1]);
    expect(questions[0]).toHaveAttribute('aria-expanded', 'false');
    expect(questions[1]).toHaveAttribute('aria-expanded', 'true');
  });

  test('keeps the contact and WhatsApp actions and route metadata', () => {
    render(<FAQPage />);

    expect(screen.getByRole('link', { name: 'Contact Us' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'WhatsApp Us' })).toHaveAttribute('href', expect.stringContaining('https://wa.me/'));
    expect(metadata.alternates.canonical).toBe('/faq');
    expect(metadata.title).toBe('Frequently Asked Questions');
  });
});
