import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import AccountPageClient from '../components/AccountPageClient';
import AuthLoginForm from '../components/AuthLoginForm';
import RegistrationForm from '../components/RegistrationForm';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

const originalFetch = global.fetch;

beforeEach(() => {
  useRouter.mockReturnValue({ replace: jest.fn(), refresh: jest.fn() });
});

afterEach(() => {
  if (originalFetch) global.fetch = originalFetch;
  else delete global.fetch;
});

test('unifies sign-in and registration while keeping public Admin registration disabled', () => {
  render(<AccountPageClient initialTab="register" initialRole="admin" serviceId="cctv-surveillance" />);

  expect(screen.getByText('Selected service:')).toBeInTheDocument();
  const registrationRole = screen.getByLabelText('Account type');
  expect(Array.from(registrationRole.options, (option) => option.value)).toEqual(['client', 'partner']);
  expect(screen.queryByRole('option', { name: 'Administrator' })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', { name: 'Sign In' }));
  expect(screen.getByRole('option', { name: 'Administrator' })).toBeInTheDocument();
});

test('preserves the selected service after a successful Client sign-in', async () => {
  const router = { replace: jest.fn(), refresh: jest.fn() };
  useRouter.mockReturnValue(router);
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ role: 'client' }),
  });
  render(<AuthLoginForm initialRole="client" serviceId="cctv-surveillance" />);

  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'client@example.test' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Synthetic-Pass-2026' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

  await waitFor(() => {
    expect(router.replace).toHaveBeenCalledWith('/client/enquiries/new?service=cctv-surveillance');
  });
  expect(global.fetch).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({ method: 'POST' }));
});

test('shows the pending-approval next step and keeps service context after Client registration', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => ({ message: 'Registration submitted. Your account is pending administrator approval.' }),
  });
  const { container } = render(<RegistrationForm role="client" serviceId="cctv-surveillance" />);

  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Synthetic Client' } });
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'client@example.test' } });
  fireEvent.change(screen.getByLabelText('Password (12–72 characters)'), { target: { value: 'Synthetic-Pass-2026' } });
  fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'Synthetic-Pass-2026' } });
  fireEvent.submit(container.querySelector('form'));

  expect(await screen.findByText(/pending administrator approval/i)).toBeInTheDocument();
  expect(screen.getByText(/CCTV/)).toBeInTheDocument();
  expect(screen.getByText(/after an administrator approves the account/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Sign in after approval' })).toHaveAttribute(
    'href',
    '/account?tab=signin&role=client&service=cctv-surveillance'
  );
  expect(global.fetch).toHaveBeenCalledWith('/api/auth/register/client', expect.objectContaining({ method: 'POST' }));
});
