export function isValidMobile(mobile: string) {
  return /^\d{10}$/.test(mobile.trim());
}

export function sanitizeDigits(input: string) {
  return input.replace(/\D/g, '');
}

export function sanitizeText(input: string) {
  return input.trim().replace(/\s+/g, ' ');
}

export function isPositiveAmount(value: number) {
  return Number.isFinite(value) && value > 0;
}
