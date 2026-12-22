import { handleLogout } from '../../../../lib/auth-handlers';

export const runtime = 'nodejs';

export async function POST(request) {
  return handleLogout(request);
}
