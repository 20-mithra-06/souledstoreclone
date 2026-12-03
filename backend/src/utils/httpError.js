export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Turns a value into a clean, bounded string.
export function cleanString(value, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// Throws a 400 if a required field is missing.
export function requireFields(body, fields) {
  const missing = fields.filter((f) => body?.[f] === undefined || body?.[f] === '');
  if (missing.length) throw new HttpError(400, `Missing required fields: ${missing.join(', ')}`);
}
