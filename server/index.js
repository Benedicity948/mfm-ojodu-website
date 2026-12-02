import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import express from "express";
import { createApp } from "./app.js";
import { initializeDatabase } from "./db.js";

const serverDirectory = dirname(fileURLToPath(import.meta.url));
const databasePath = process.env.CONTACT_DB_PATH
  ? resolve(process.env.CONTACT_DB_PATH)
  : resolve(serverDirectory, "data", "contacts.sqlite");

mkdirSync(dirname(databasePath), { recursive: true });
const database = new DatabaseSync(databasePath);
initializeDatabase(database);

const app = createApp(database);
const port = Number(process.env.PORT || 3001);

app.use(express.static(resolve(serverDirectory, "../dist")));

app.listen(port, () => {
  console.log(`MFM contact API listening on http://localhost:${port}`);
});
