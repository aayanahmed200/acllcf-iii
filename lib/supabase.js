const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isConfigured() {
  return Boolean(url && key);
}

export async function sb(path, init = {}) {
  if (!isConfigured()) {
    throw new Error('Supabase is not configured');
  }

  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.headers || {})
    }
  });

  const text = await response.text();

  if (!response.ok) {
    const error = new Error(`Supabase ${response.status}: ${text.slice(0, 300)}`);
    error.status = response.status;
    throw error;
  }

  return text ? JSON.parse(text) : null;
}
