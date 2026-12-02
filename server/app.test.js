import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "./app.js";
import { initializeDatabase } from "./db.js";

const database = new DatabaseSync(":memory:");
initializeDatabase(database);
const server = createApp(database).listen(0);
let baseUrl;

before(async () => {
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  database.close();
});

test("stores a valid contact submission", async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "  Alex Visitor ",
      email: "alex@example.com",
      phone: "",
      visitDate: "2026-12-20",
      message: "  I would like to visit. ",
    }),
  });

  assert.equal(response.status, 201);
  const stored = database.prepare("SELECT * FROM contact_submissions").get();
  assert.equal(stored.name, "Alex Visitor");
  assert.equal(stored.email, "alex@example.com");
  assert.equal(stored.visit_date, "2026-12-20");
  assert.equal(stored.message, "I would like to visit.");
});

test("rejects malformed or oversized submissions without storing them", async () => {
  const malformedResponse = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Visitor",
      email: "not-an-email",
      message: "Hello",
    }),
  });
  const oversizedResponse = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Visitor",
      email: "visitor@example.com",
      message: "x".repeat(2001),
    }),
  });
  const invalidOptionalFieldResponse = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Visitor",
      email: "visitor@example.com",
      phone: 123,
      message: "Hello",
    }),
  });

  assert.equal(malformedResponse.status, 400);
  assert.equal(oversizedResponse.status, 400);
  assert.equal(invalidOptionalFieldResponse.status, 400);
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM contact_submissions").get().count, 1);
});
