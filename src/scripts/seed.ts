import { getDb, initSchema, Contact } from "../server/db";

/**
 * Fictional guests for testing. Each has their own phone number.
 * Add real guests here (or via SQL) following the same shape.
 */
const SEED_CONTACTS: Array<Pick<Contact, "name" | "phoneE164">> = [
  { name: "Mariana Oliveira Souza", phoneE164: "+5511987654321" },
  { name: "João Pedro Almeida", phoneE164: "+5521991234567" },
  { name: "Carla Regina Nunes", phoneE164: "+5531988887777" },
  { name: "Rafael dos Santos Lima", phoneE164: "+5541996665555" },
  { name: "Beatriz Fernandes Costa", phoneE164: "+5511955554444" },
];

function seed(): void {
  const db = getDb();
  initSchema(db);

  // ON CONFLICT on the unique phone column: insert new guests, but leave any
  // existing row (and its RSVP status) untouched. Running seed again is safe.
  const insert = db.prepare(
    `INSERT INTO contacts (name, phoneE164, status)
     VALUES (@name, @phoneE164, 'pending')
     ON CONFLICT(phoneE164) DO NOTHING`
  );

  const insertMany = db.transaction((rows: typeof SEED_CONTACTS) => {
    let added = 0;
    for (const row of rows) {
      const info = insert.run(row);
      added += info.changes;
    }
    return added;
  });

  const added = insertMany(SEED_CONTACTS);
  const total = (db.prepare("SELECT COUNT(*) AS n FROM contacts").get() as {
    n: number;
  }).n;

  console.log(
    `Seed complete. ${added} new contact(s) added, ${total} total. ` +
      `Existing RSVP responses were preserved.`
  );
}

seed();
