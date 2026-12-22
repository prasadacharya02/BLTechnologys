import { handleAuthMe } from '../../../../lib/auth-handlers';

export async function GET(request) {
  return handleAuthMe(request);
}
