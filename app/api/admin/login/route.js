import { handleLogin } from '../../../../lib/auth-handlers';

export const runtime = 'nodejs';

// Preserve the established admin API as an admin-only alias of the shared
// role-aware authentication/session implementation.
export async function POST(request) {
  return handleLogin(request, 'admin');
}
