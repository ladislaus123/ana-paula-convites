import { getDb, initSchema } from "../server/db";

// Creates the `contacts` table if it does not already exist.
initSchema(getDb());
console.log("Database initialized: `contacts` table is ready.");
