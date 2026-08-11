/**
 * Normalizes a human-formatted phone number string into a clean format suitable for tel: links.
 * E.g., "+971 4 888 9900" -> "+97148889900"
 * E.g., "+971-4-888-9900" -> "+97148889900"
 */
export function normalizePhoneForTel(phoneStr: string | null | undefined): string {
  if (!phoneStr) return '';
  // Remove spaces, dashes, brackets, keeping digits and leading +
  return phoneStr.replace(/[^\d+]/g, '');
}
