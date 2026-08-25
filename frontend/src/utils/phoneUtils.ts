/**
 * Normalizes a human-formatted phone number string into a clean format suitable for tel: links.
 * E.g., "+971 55 962 0032" -> "+971559620032"
 */
export function normalizePhoneForTel(phoneStr: string | null | undefined): string {
  if (!phoneStr) return '';
  return phoneStr.replace(/[^\d+]/g, '');
}

/**
 * Normalizes a phone string for WhatsApp wa.me links (digits only, no plus or spaces).
 * E.g., "+971 55 962 0032" -> "971559620032"
 */
export function normalizePhoneForWhatsApp(phoneStr: string | null | undefined): string {
  if (!phoneStr) return '';
  return phoneStr.replace(/\D/g, '');
}
