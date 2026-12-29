import type { ServiceRequest } from "@/shared/service-request";

const COLUMNS: [title: string, value: (request: ServiceRequest) => string | number][] = [
  ["Request ID", (request) => request.id],
  ["Customer", (request) => request.customer],
  ["Provider", (request) => request.providerName ?? ""],
  ["Status", (request) => request.status],
  ["Pickup latitude", (request) => request.pickup.lat],
  ["Pickup longitude", (request) => request.pickup.lng],
  ["Destination latitude", (request) => request.destination.lat],
  ["Destination longitude", (request) => request.destination.lng],
  ["Created (UTC)", (request) => request.createdAt],
  ["Last updated (UTC)", (request) => request.updatedAt],
];

// Excel reads a file without this mark as an old Windows encoding and breaks accented names.
const UTF8_MARK = "\uFEFF";

export function toCsv(requests: ServiceRequest[]): string {
  const rows = [
    COLUMNS.map(([title]) => title),
    ...requests.map((request) => COLUMNS.map(([, value]) => value(request))),
  ];
  return UTF8_MARK + rows.map((row) => `${row.map(toCell).join(",")}\r\n`).join("");
}

function toCell(value: string | number): string {
  if (typeof value === "number") return String(value);
  // A spreadsheet runs text that starts like this as a formula. The apostrophe makes it plain text.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
