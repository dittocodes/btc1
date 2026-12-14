import { describe, expect, it } from "vitest";
import { normalizeEvent, normalizeListing, compact } from "@/lib/normalize/domains";

describe("normalizeEvent", () => {
  it("returns null for undefined input", () => {
    expect(normalizeEvent(undefined)).toBeNull();
  });

  it("derives slug from title when missing", () => {
    const e = normalizeEvent({ id: "e99", title: "Bengaluru Meetup", hostId: "u1" });
    expect(e?.slug).toBe("bengaluru-meetup");
  });

  it("preserves explicit slug", () => {
    const e = normalizeEvent({ id: "e1", slug: "demo-day-7", title: "Demo Day" });
    expect(e?.slug).toBe("demo-day-7");
  });
});

describe("normalizeListing", () => {
  it("returns null without id", () => {
    expect(normalizeListing({ title: "x" })).toBeNull();
  });
});

describe("compact", () => {
  it("filters nullish", () => {
    expect(compact([{ id: "1" }, null, undefined, { id: "2" }])).toHaveLength(2);
  });
});
