import { handleLogout } from '../../../../lib/auth-handlers';

export const runtime = 'nodejs';

// Backward-compatible admin logout route; sessions are shared across roles.
export async function POST(request) {
  return handleLogout(request);
}
