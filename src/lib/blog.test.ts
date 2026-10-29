import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeBlogHtml, slugify } from "./blog.ts";

test("removes scripts and event handlers", () => {
  const out = sanitizeBlogHtml('<p onclick="x()">Hi</p><script>alert(1)</script><img src="https://a.com/x.png" onerror="y()">');
  assert.equal(out, '<p>Hi</p><img src="https://a.com/x.png" alt="" loading="lazy">');
});

test("drops javascript links", () => {
  assert.equal(sanitizeBlogHtml('<a href="javascript:alert(1)">x</a>'), "<a>x</a>");
});

test("makes clean web addresses from titles", () => {
  assert.equal(slugify("Lagos Port & Customs: 2026 Update!"), "lagos-port-and-customs-2026-update");
});
