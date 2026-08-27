import assert from "node:assert/strict";
import test from "node:test";
import { buildReminderEmail } from "./email-template.ts";
import type { Reminder } from "../reminders/types.ts";

const reminder: Reminder = {
  id: "reminder-id",
  expiryItemId: "expiry-id",
  scheduledDate: "2026-09-12T00:00:00.000Z",
  reminderType: "30_days",
  status: "pending",
  sentAt: null,
  createdAt: "2026-08-22T00:00:00.000Z",
};

test("builds a premium reminder email payload", () => {
  const email = buildReminderEmail({
    appUrl: "https://due.example",
    assetName: "example.com SSL Certificate",
    assetType: "SSL Certificate",
    expiryDate: "2026-10-12T00:00:00.000Z",
    sourceDetails: "example.com",
    reminder,
  });

  assert.equal(
    email.subject,
    "Due reminder: example.com SSL Certificate expires soon",
  );
  assert.match(email.text, /Due/);
  assert.match(email.text, /Never miss an expiry/);
  assert.match(email.text, /Due remembered this for you/);
  assert.match(email.text, /Expiry date: 12 October 2026/);
  assert.match(email.html, /Open Due Vault/);
});

test("escapes reminder email HTML values", () => {
  const email = buildReminderEmail({
    appUrl: "https://due.example",
    assetName: "AWS <script>",
    assetType: "Certification",
    expiryDate: "2027-02-18T00:00:00.000Z",
    sourceDetails: "User text <b>input</b>",
    reminder,
  });

  assert.match(email.html, /AWS &lt;script&gt;/);
  assert.match(email.html, /User text &lt;b&gt;input&lt;\/b&gt;/);
  assert.doesNotMatch(email.html, /<script>/);
  assert.doesNotMatch(email.html, /<b>input<\/b>/);
});
