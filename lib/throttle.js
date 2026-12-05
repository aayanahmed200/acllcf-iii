const WINDOW = 10 * 60 * 1000;
const LIMIT = 6;

const attempts = new Map();

function bucket(key) {
  const now = Date.now();
  const record = attempts.get(key);

  if (!record || now - record.start > WINDOW) {
    // One entry per address; a long-lived instance must not grow without bound.
    if (attempts.size > 5000) attempts.clear();
    const fresh = { start: now, count: 0 };
    attempts.set(key, fresh);
    return fresh;
  }

  return record;
}

export function clientKey(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const address = forwarded.split(',')[0].trim();
  return address || request.headers.get('x-real-ip') || 'unknown';
}

export function blocked(key) {
  const record = bucket(key);
  return record.count >= LIMIT;
}

export function recordFailure(key) {
  const record = bucket(key);
  record.count += 1;
}

export function clearFailures(key) {
  attempts.delete(key);
}

export function retryAfterMinutes(key) {
  const record = attempts.get(key);
  if (!record) return 10;
  return Math.max(1, Math.ceil((WINDOW - (Date.now() - record.start)) / 60000));
}
