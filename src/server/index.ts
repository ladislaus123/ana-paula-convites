import path from "path";
import express from "express";
import { initSchema } from "./db";
import { handleRsvp } from "./rsvp";
import { eventConfig } from "../config";

const PORT = Number(process.env.PORT) || 3000;

// Ensure the schema exists so the server can run even before `db:init`.
initSchema();

const app = express();
app.use(express.json());

// Public, non-sensitive event details for the invitation page.
app.get("/api/event", (_req, res) => {
  res.json({
    title: eventConfig.title,
    date: eventConfig.date,
    time: eventConfig.time,
    location: eventConfig.location,
  });
});

app.post("/api/rsvp", handleRsvp);

// Serve the compiled frontend. `public/` holds index.html, styles.css and the
// esbuild-bundled app.js.
const publicDir = path.join(__dirname, "..", "..", "public");
app.use(express.static(publicDir));

// Single-page fallback for any non-API GET.
app.get(/^(?!\/api\/).*/, (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`RSVP server listening on http://localhost:${PORT}`);
});
