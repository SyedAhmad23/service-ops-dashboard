import { expect, it } from "vitest";
import type { ServiceRequest } from "@/shared/service-request";
import { toCsv } from "./requests-csv";

const request: ServiceRequest = {
  id: "REQ-1001",
  customer: "Amina Abbott",
  providerId: null,
  providerName: null,
  status: "pending",
  pickup: { lat: 25.1, lng: -0.5 },
  destination: { lat: 25.2, lng: 55.3 },
  createdAt: "2026-01-15T12:00:00.000Z",
  updatedAt: "2026-01-15T12:05:00.000Z",
  version: 1,
};
const customerCell = (customer: string) =>
  toCsv([{ ...request, customer }]).split("\r\n")[1]?.split("REQ-1001,")[1]?.split(",,pending")[0];

it("writes a header and one line for each request", () => {
  expect(toCsv([request])).toBe(
    "\uFEFFRequest ID,Customer,Provider,Status,Pickup latitude,Pickup longitude," +
      "Destination latitude,Destination longitude,Created (UTC),Last updated (UTC)\r\n" +
      "REQ-1001,Amina Abbott,,pending,25.1,-0.5,25.2,55.3," +
      "2026-01-15T12:00:00.000Z,2026-01-15T12:05:00.000Z\r\n",
  );
});

it("quotes text that contains commas, quotes or line breaks", () => {
  expect(customerCell('Abbott, "Amina"')).toBe('"Abbott, ""Amina"""');
});

it.each(["=1+1", "+1", "-1", "@SUM(A1)"])("stops %s from running as a formula", (customer) => {
  expect(customerCell(customer)).toBe(`'${customer}`);
});
