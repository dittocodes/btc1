import { describe, expect, it } from "vitest";
import { validateProfileImage } from "@/lib/profileImage";

describe("validateProfileImage", () => {
  it("accepts small png files", () => {
    const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
    expect(validateProfileImage(file)).toBeNull();
  });

  it("rejects unsupported types", () => {
    const file = new File([new Uint8Array(10)], "a.pdf", { type: "application/pdf" });
    expect(validateProfileImage(file)).toMatch(/JPEG/);
  });

  it("rejects oversized files", () => {
    const file = new File([new Uint8Array(3 * 1024 * 1024)], "big.png", { type: "image/png" });
    expect(validateProfileImage(file)).toMatch(/2MB/);
  });
});
