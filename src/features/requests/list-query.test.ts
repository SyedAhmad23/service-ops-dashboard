import { describe, expect, it } from "vitest";
import { DEFAULT_LIST_QUERY, readListQuery, toSearchParams } from "./list-query";

const read = (search: string) => readListQuery(new URLSearchParams(search));

describe("list query in the URL", () => {
  it("survives a round trip, so refresh and shared links work", () => {
    const query = read("search=amina&status=pending&sort=customer&order=asc&page=2");
    expect(readListQuery(toSearchParams(query))).toEqual(query);
    expect(query).toMatchObject({ search: "amina", status: "pending", sort: "customer", page: 2 });
  });

  it("leaves defaults out of the URL", () => {
    expect(toSearchParams(DEFAULT_LIST_QUERY).toString()).toBe("");
  });

  it("replaces only the invalid values with defaults", () => {
    expect(read("status=lost&page=-1&sort=password&order=asc")).toEqual({
      ...DEFAULT_LIST_QUERY,
      order: "asc",
    });
  });
});
