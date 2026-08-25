import assert from "node:assert/strict";
import test from "node:test";
import { createResendEmailProvider } from "./resend.ts";

test("sends the expected payload to Resend", async () => {
  let requestedUrl = "";
  let requestedHeaders: HeadersInit | undefined;
  let requestedBody: unknown;
  const fetcher: typeof fetch = async (url, init) => {
    requestedUrl = String(url);
    requestedHeaders = init?.headers;
    requestedBody = JSON.parse(String(init?.body));

    return Response.json({ id: "email_123" });
  };
  const provider = createResendEmailProvider({
    apiKey: "re_test",
    fetcher,
  });
  const result = await provider.sendEmail({
    from: "Due <reminders@example.com>",
    to: "person@example.com",
    subject: "Reminder",
    html: "<p>Reminder</p>",
    text: "Reminder",
    idempotencyKey: "reminder-id",
  });

  assert.equal(result.ok, true);
  assert.equal(requestedUrl, "https://api.resend.com/emails");
  assert.deepEqual(requestedBody, {
    from: "Due <reminders@example.com>",
    to: ["person@example.com"],
    subject: "Reminder",
    html: "<p>Reminder</p>",
    text: "Reminder",
  });
  assert.equal(
    (requestedHeaders as Record<string, string>)["Authorization"],
    "Bearer re_test",
  );
  assert.equal(
    (requestedHeaders as Record<string, string>)["Idempotency-Key"],
    "reminder-id",
  );
});

test("returns a safe error when Resend rejects the request", async () => {
  const fetcher: typeof fetch = async () =>
    Response.json({ error: { message: "Invalid API key" } }, { status: 403 });
  const provider = createResendEmailProvider({
    apiKey: "bad_key",
    fetcher,
  });
  const result = await provider.sendEmail({
    from: "Due <reminders@example.com>",
    to: "person@example.com",
    subject: "Reminder",
    html: "<p>Reminder</p>",
    text: "Reminder",
  });

  assert.equal(result.ok, false);

  if (!result.ok) {
    assert.equal(result.error, "Invalid API key");
  }
});
