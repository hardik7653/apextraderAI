
import { headers } from 'next/headers';
import type { User } from 'firebase/auth';

export function getUserFromRequest(): User | null {
  const userHeader = headers().get('x-user');
  if (!userHeader) {
    return null;
  }
  try {
    return JSON.parse(userHeader);
  } catch (e) {
    console.error('Failed to parse user from header:', e);
    return null;
  }
}
