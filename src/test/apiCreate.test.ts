import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/apiCreate";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("BTC Demo Day #7")).toBe("btc-demo-day-7");
  });

  it("strips leading and trailing dashes", () => {
    expect(slugify("  Hello World  ")).toBe("hello-world");
  });
});
