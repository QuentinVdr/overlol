import { headers } from 'next/headers';

/**
 * Get the full URL for a given path in a server component
 * @param path - The path to append to the base URL (should start with /)
 * @returns The full URL including protocol and hostname
 */
export async function getFullUrl(path = ''): Promise<string> {
  const headersList = await headers();

  // Honour proxy headers in production environments (Coolify, nginx, ...)
  const protocol =
    headersList.get('x-forwarded-proto') ??
    (headersList.get('x-forwarded-ssl') === 'on' ? 'https' : 'http');

  return `${protocol}://${headersList.get('host')}${path}`;
}
