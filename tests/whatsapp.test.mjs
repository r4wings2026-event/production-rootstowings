import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWhatsAppGroupUrl } from "../src/lib/utils/whatsapp.ts";

const invite = "https://chat.whatsapp.com/ExampleGroupInvite2026";

test("preserves the event-specific invite code and WhatsApp query parameters", () => {
  assert.equal(normalizeWhatsAppGroupUrl(`${invite}?mode=gi_t`), `${invite}?mode=gi_t`);
  assert.equal(normalizeWhatsAppGroupUrl(`${invite}/`), `${invite}/`);
});

test("normalizes surrounding whitespace and host casing without changing the invite code", () => {
  assert.equal(normalizeWhatsAppGroupUrl(`  ${invite}  `), invite);
  assert.equal(normalizeWhatsAppGroupUrl("https://CHAT.WHATSAPP.COM/CaseSensitiveInvite"), "https://chat.whatsapp.com/CaseSensitiveInvite");
});

test("empty or absent values represent website registration", () => {
  for (const value of [null, undefined, "", "   ", 1, {}]) {
    assert.equal(normalizeWhatsAppGroupUrl(value), null);
  }
});

test("rejects other destinations, unsafe schemes, misleading hosts and credentials", () => {
  for (const value of [
    "http://chat.whatsapp.com/ExampleGroupInvite2026",
    "javascript:alert(1)",
    "https://wa.me/1234567890",
    "https://example.com/group",
    "https://chat.whatsapp.com.example.com/group",
    "https://chat.whatsapp.com@evil.example/group",
    "https://user:password@chat.whatsapp.com/group",
    "https://chat.whatsapp.com:444/group",
    "//chat.whatsapp.com/group",
  ]) assert.equal(normalizeWhatsAppGroupUrl(value), null, value);
});

test("rejects missing invite codes, nested paths, fragments, whitespace and oversized links", () => {
  for (const value of [
    "https://chat.whatsapp.com/",
    "https://chat.whatsapp.com/a/b",
    `${invite}#other`,
    "https://chat.whatsapp.com/Invite Code",
    "https://chat.whatsapp.com/Invite\nCode",
    `https://chat.whatsapp.com/${"a".repeat(501)}`,
  ]) assert.equal(normalizeWhatsAppGroupUrl(value), null, value);
});
