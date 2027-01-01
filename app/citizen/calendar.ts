import type { Reminder } from "./familyVault";

export function calendar(item: Reminder) {
  const date = item.date.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dawa-AI//Reminders//EN",
    "BEGIN:VEVENT", "UID:" + item.id + "@dawa-ai", "DTSTAMP:" + stamp,
    "DTSTART:" + date + "T090000", "DURATION:PT15M", "CLASS:PRIVATE",
    "SUMMARY:Check refill date", "BEGIN:VALARM", "ACTION:DISPLAY",
    "DESCRIPTION:Check refill date", "TRIGGER:PT0S", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", ""
  ].join("\r\n");
}
