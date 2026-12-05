/*
 * The staff workspace changes data with cookie-authenticated requests.
 * Browsers always send Origin on those, so a request whose Origin is another
 * site is refused even though the cookie rides along.
 */
export function originAllowed(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  const host = request.headers.get('host');
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
