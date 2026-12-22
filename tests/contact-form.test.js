import { act, fireEvent, render, screen } from '@testing-library/react';
import ContactForm from '../components/ContactForm';

let originalFetch;
let fetchMock;

function setMockFetch(implementation) {
  originalFetch = global.fetch;
  fetchMock = jest.fn(implementation);
  global.fetch = fetchMock;
  return fetchMock;
}

function fillRequiredFields() {
  fireEvent.change(screen.getByLabelText(/Full name/), { target: { value: 'Demo Visitor' } });
  fireEvent.change(screen.getByLabelText(/Phone number/), { target: { value: '+91 98765 43210' } });
  fireEvent.change(screen.getByLabelText(/Message/), { target: { value: 'I would like a CCTV quote.' } });
}

afterEach(() => {
  if (originalFetch === undefined) delete global.fetch;
  else global.fetch = originalFetch;
  originalFetch = undefined;
  fetchMock = undefined;
});

describe('Contact form submission workflow', () => {
  test('uses the incoming service selection and keeps optional fields available', () => {
    render(<ContactForm initialService="CCTV" />);

    expect(screen.getByLabelText('Service required')).toHaveValue('CCTV');
    expect(screen.getByLabelText(/Email address/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Message/)).toBeInTheDocument();
  });

  test('shows field validation and focuses the first invalid required input without submitting', () => {
    const fetchSpy = setMockFetch();
    render(<ContactForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));

    expect(screen.getByText('Please enter your full name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your phone number.')).toBeInTheDocument();
    expect(screen.getByText('Please describe your requirement.')).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText(/Full name/));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('rejects malformed optional email before sending', () => {
    const fetchSpy = setMockFetch();
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'not-an-email' } });
    fireEvent.blur(screen.getByLabelText(/Email address/));

    expect(screen.getByText(/Enter a valid email address/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('shows loading while posting, then reports success and resets the form only on HTTP 201', async () => {
    let resolveResponse;
    const fetchSpy = setMockFetch(() => new Promise((resolve) => { resolveResponse = resolve; }));
    render(<ContactForm initialService="GPS Tracking System" />);
    fillRequiredFields();

    const submitButton = screen.getByRole('button', { name: 'Send Request' });
    fireEvent.click(submitButton);

    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-busy', 'true');
    expect(fetchSpy).toHaveBeenCalledWith('/api/contact', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }));
    const requestBody = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(requestBody).toMatchObject({
      name: 'Demo Visitor',
      phone: '+91 98765 43210',
      service: 'GPS Tracking System',
      message: 'I would like a CCTV quote.',
      companyWebsite: '',
    });
    expect(requestBody.submissionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);

    await act(async () => {
      resolveResponse({ status: 201, json: async () => ({ message: 'Saved.' }) });
    });

    expect(await screen.findByRole('status')).toHaveTextContent(/Thank you\. Your request has been received/i);
    expect(screen.getByLabelText(/Full name/)).toHaveValue('');
    expect(screen.getByLabelText('Service required')).toHaveValue('');
  });

  test('reuses the same idempotency key on retry and treats an acknowledged duplicate as success', async () => {
    const fetchSpy = setMockFetch()
      .mockResolvedValueOnce({
        status: 503,
        json: async () => ({ error: 'Please try again.' }),
      })
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({ duplicate: true, message: 'We already received this request.' }),
      });
    render(<ContactForm />);
    fillRequiredFields();

    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    const firstSubmissionId = JSON.parse(fetchSpy.mock.calls[0][1].body).submissionId;

    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/already received this request/i);
    const retryBody = JSON.parse(fetchSpy.mock.calls[1][1].body);
    expect(retryBody.submissionId).toBe(firstSubmissionId);
    expect(screen.getByLabelText(/Full name/)).toHaveValue('');
  });

  test('shows a server error without claiming success when the API rejects a request', async () => {
    setMockFetch().mockResolvedValue({
      status: 429,
      json: async () => ({ error: 'Too many requests. Please try again later.' }),
    });
    render(<ContactForm />);
    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Too many requests/i);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('shows a database service error without claiming success', async () => {
    setMockFetch().mockResolvedValue({
      status: 503,
      json: async () => ({ error: 'We could not send your request right now. Please try again.' }),
    });
    render(<ContactForm />);
    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not send your request/i);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('shows a generic error when the request cannot reach the API', async () => {
    setMockFetch().mockRejectedValue(new Error('private network detail'));
    render(<ContactForm />);
    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not send your request/i);
    expect(screen.queryByText(/private network detail/i)).not.toBeInTheDocument();
  });
});
