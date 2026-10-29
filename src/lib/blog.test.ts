import { describe, expect, it } from "vitest";
import { sanitizeBlogHtml, slugify } from "./blog";

describe("blog helpers", () => {
  it("removes scripts and event handlers", () => {
    const out = sanitizeBlogHtml('<p onclick="x()">Hi</p><script>alert(1)</script><img src="https://a.com/x.png" onerror="y()">');
    expect(out).toBe('<p>Hi</p><img src="https://a.com/x.png" alt="" loading="lazy">');
  });
  it("drops javascript links", () => {
    expect(sanitizeBlogHtml('<a href="javascript:alert(1)">x</a>')).toBe("<a>x</a>");
  });
  it("makes clean web addresses from titles", () => {
    expect(slugify("Lagos Port & Customs: 2026 Update!")).toBe("lagos-port-and-customs-2026-update");
  });
});
