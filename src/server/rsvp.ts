import { Request, Response } from "express";
import { CountryCode } from "libphonenumber-js";
import { getDb, Contact } from "./db";
import { eventConfig } from "../config";
import { normalizeName, toE164 } from "./matching";

const NOT_FOUND_MESSAGE =
  "Desculpe, não encontramos seu nome na lista. Por favor, procure o assessor da sua região.";

const MESSAGES = {
  accepted: "Presença confirmada!",
  denied: "Resposta registrada. Você informou que não vai participar.",
} as const;

/**
 * POST /api/rsvp
 * Body: { name, phone, status } where status is 'accepted' or 'denied'.
 *
 * Looks up the contact by its E.164 phone number, then requires the submitted
 * name to match the stored name (ignoring case/accents/spacing). On a full
 * match, updates only that contact's status. Never creates contacts and never
 * trusts a contact id from the browser.
 */
export function handleRsvp(req: Request, res: Response): void {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name : "";
  const phone = typeof body.phone === "string" ? body.phone : "";
  const status = body.status;

  // Only 'accepted' or 'denied' are accepted from the public form.
  if (status !== "accepted" && status !== "denied") {
    res.status(400).json({ ok: false, message: "Status inválido." });
    return;
  }

  if (!name.trim() || !phone.trim()) {
    res.status(400).json({
      ok: false,
      message: "Informe o nome completo e o telefone.",
    });
    return;
  }

  const phoneE164 = toE164(phone, eventConfig.defaultCountry as CountryCode);
  if (!phoneE164) {
    // Invalid phone => same "not found" message as a name/phone mismatch, so
    // the form never reveals whether the phone or the name was the problem.
    res.status(404).json({ ok: false, message: NOT_FOUND_MESSAGE });
    return;
  }

  const db = getDb();
  const contact = db
    .prepare("SELECT id, name, phoneE164, status FROM contacts WHERE phoneE164 = ?")
    .get(phoneE164) as Contact | undefined;

  if (!contact || normalizeName(contact.name) !== normalizeName(name)) {
    res.status(404).json({ ok: false, message: NOT_FOUND_MESSAGE });
    return;
  }

  // Update only the status. Idempotent: repeating or changing the answer is
  // fine and never creates duplicates.
  db.prepare("UPDATE contacts SET status = ? WHERE id = ?").run(
    status,
    contact.id
  );

  res.json({ ok: true, status, message: MESSAGES[status] });
}
