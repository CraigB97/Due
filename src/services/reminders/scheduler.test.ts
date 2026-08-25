import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateReminderDate,
  calculateReminderSchedule,
} from "./scheduler.ts";

test("calculates reminder dates before an expiry date", () => {
  assert.equal(
    calculateReminderDate("2027-02-18T00:00:00.000Z", 90),
    "2026-11-20T00:00:00.000Z",
  );
  assert.equal(
    calculateReminderDate("2027-02-18T00:00:00.000Z", 30),
    "2027-01-19T00:00:00.000Z",
  );
  assert.equal(
    calculateReminderDate("2027-02-18T00:00:00.000Z", 7),
    "2027-02-11T00:00:00.000Z",
  );
  assert.equal(
    calculateReminderDate("2027-02-18T00:00:00.000Z", 1),
    "2027-02-17T00:00:00.000Z",
  );
});

test("generates the default reminder schedule", () => {
  const schedule = calculateReminderSchedule({
    expiryDate: "2027-02-18T00:00:00.000Z",
    now: new Date("2026-08-22T00:00:00.000Z"),
  });

  assert.deepEqual(
    schedule.map((reminder) => reminder.reminderType),
    ["90_days", "30_days", "7_days", "1_day"],
  );
  assert.deepEqual(
    schedule.map((reminder) => reminder.scheduledDate),
    [
      "2026-11-20T00:00:00.000Z",
      "2027-01-19T00:00:00.000Z",
      "2027-02-11T00:00:00.000Z",
      "2027-02-17T00:00:00.000Z",
    ],
  );
});

test("does not generate reminder dates that are already in the past", () => {
  const schedule = calculateReminderSchedule({
    expiryDate: "2027-02-18T00:00:00.000Z",
    now: new Date("2027-02-01T00:00:00.000Z"),
  });

  assert.deepEqual(
    schedule.map((reminder) => reminder.reminderType),
    ["7_days", "1_day"],
  );
});

test("returns no schedule for already expired items", () => {
  const schedule = calculateReminderSchedule({
    expiryDate: "2026-01-01T00:00:00.000Z",
    now: new Date("2026-08-22T00:00:00.000Z"),
  });

  assert.equal(schedule.length, 0);
});
