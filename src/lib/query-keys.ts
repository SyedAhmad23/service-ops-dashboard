import type { RequestListQuery } from "@/shared/service-request";

export const requestKeys = {
  all: ["requests"],
  lists: ["requests", "list"],
  list: (query: RequestListQuery) => ["requests", "list", query],
  details: (id: string) => ["requests", "details", id],
  report: ["requests", "report"],
};

export const providerKeys = { all: ["providers"] };

export const sessionKeys = { current: ["session"] };
