import { parsePhoneNumberFromString, CountryCode } from "libphonenumber-js";

/**
 * Normalize a name for comparison only. The stored name is never altered.
 * Ignores capitalization, accents, repeated spaces, and leading/trailing
 * whitespace.
 */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip diacritics
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parse a user-supplied phone string and return it in E.164 format, or null
 * if it is not a valid number. When no country code is present, the number is
 * interpreted using `defaultCountry`.
 */
export function toE164(
  phone: string,
  defaultCountry: CountryCode
): string | null {
  if (!phone || typeof phone !== "string") return null;
  const parsed = parsePhoneNumberFromString(phone.trim(), defaultCountry);
  if (!parsed || !parsed.isValid()) return null;
  return parsed.number; // E.164, e.g. +5511987654321
}
