import { formatReminderType } from "../reminders/preferences.ts";
import type { Reminder } from "../reminders/types.ts";
import { escapeHtml } from "./html.ts";

export type ReminderEmailInput = {
  appUrl: string;
  assetName: string;
  assetType: string;
  expiryDate: string;
  sourceDetails: string;
  reminder: Reminder;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function getDaysUntil(expiryDate: string, scheduledDate: string) {
  const expiry = new Date(expiryDate);
  const scheduled = new Date(scheduledDate);
  const expiryUtc = Date.UTC(
    expiry.getUTCFullYear(),
    expiry.getUTCMonth(),
    expiry.getUTCDate(),
  );
  const scheduledUtc = Date.UTC(
    scheduled.getUTCFullYear(),
    scheduled.getUTCMonth(),
    scheduled.getUTCDate(),
  );

  return Math.max(0, Math.round((expiryUtc - scheduledUtc) / 86_400_000));
}

export function buildReminderEmail(input: ReminderEmailInput) {
  const daysUntil = getDaysUntil(
    input.expiryDate,
    input.reminder.scheduledDate,
  );
  const timeRemaining =
    daysUntil === 1 ? "1 day" : `${daysUntil.toLocaleString("en-GB")} days`;
  const subjectAssetName = input.assetName.replace(/[\r\n]+/g, " ").trim();
  const subject = `Due reminder: ${subjectAssetName} expires soon`;
  const expiryDate = formatDate(input.expiryDate);
  const reminderType = formatReminderType(input.reminder.reminderType);
  const dashboardUrl = `${input.appUrl.replace(/\/$/, "")}/dashboard`;
  const escapedAssetName = escapeHtml(input.assetName);
  const escapedAssetType = escapeHtml(input.assetType);
  const escapedSourceDetails = escapeHtml(input.sourceDetails);
  const escapedDashboardUrl = escapeHtml(dashboardUrl);
  const text = [
    "Due",
    "Never miss an expiry.",
    "",
    "Due remembered this for you.",
    "",
    `Asset: ${input.assetName}`,
    `Type: ${input.assetType}`,
    `Source: ${input.sourceDetails}`,
    `Expiry date: ${expiryDate}`,
    `Time remaining: ${timeRemaining}`,
    `Reminder: ${reminderType} before expiry`,
    "",
    `View in Due: ${dashboardUrl}`,
  ].join("\n");
  const html = `
    <div style="margin:0;padding:0;background:#f4eee3;color:#15130f;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
      <div style="max-width:560px;margin:0 auto;padding:48px 24px;">
        <p style="margin:0 0 10px;font-size:18px;font-weight:700;letter-spacing:0;color:#11100d;">Due</p>
        <p style="margin:0 0 40px;font-size:14px;line-height:22px;color:#6d665b;">Never miss an expiry.</p>
        <div style="background:#fff9ef;border:1px solid #dfd2bf;border-radius:24px;padding:28px;box-shadow:0 18px 50px rgba(17,16,13,0.10);">
          <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#6f511f;">${reminderType} reminder</p>
          <h1 style="margin:0;font-size:26px;line-height:34px;font-weight:700;color:#11100d;">Due remembered this for you.</h1>
          <p style="margin:14px 0 0;font-size:15px;line-height:24px;color:#6d665b;">Your ${escapedAssetName} expires on:</p>
          <p style="margin:10px 0 0;font-size:32px;line-height:38px;font-weight:800;color:#11100d;">${expiryDate}</p>
          <div style="margin-top:26px;border-top:1px solid #eee7dc;">
            ${[
              ["Asset", escapedAssetName],
              ["Type", escapedAssetType],
              ["Source", escapedSourceDetails],
              ["Expiry date", expiryDate],
              ["Time remaining", timeRemaining],
            ]
              .map(
                ([label, value]) => `
                  <div style="padding:16px 0;border-bottom:1px solid #eee7dc;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#6d665b;">${label}</p>
                    <p style="margin:0;font-size:15px;line-height:22px;font-weight:700;color:#161513;">${value}</p>
                  </div>
                `,
              )
              .join("")}
          </div>
          <a href="${escapedDashboardUrl}" style="display:inline-block;margin-top:26px;background:#11100d;color:#ffffff;text-decoration:none;border-radius:999px;padding:13px 20px;font-size:14px;font-weight:700;">Open Due Vault</a>
        </div>
      </div>
    </div>
  `;

  return {
    subject,
    html,
    text,
  };
}
