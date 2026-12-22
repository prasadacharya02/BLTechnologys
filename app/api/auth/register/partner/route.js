import { handleRegistration } from '../../../../../lib/registration-handler';

export const runtime = 'nodejs';

export async function POST(request) {
  return handleRegistration(request, 'partner');
}
