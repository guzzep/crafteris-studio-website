import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
import handler from "../netlify/functions/studio-enquiry.mjs";

function replaceProperty(t, object, key, value) {
  const existed = Object.hasOwn(object, key);
  const previous = object[key];
  object[key] = value;
  t.after(() => { if (existed) object[key] = previous; else delete object[key]; });
}

const source = await readFile(new URL("../src/lib/party-enquiry.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { submitPartyEnquiry, bindPartyEnquiryForm } = await import("data:text/javascript;base64," + Buffer.from(compiled).toString("base64"));
const enquiry = { names: "Example Parent", email: "parent@example.com", reason: "Kids' birthday party", group_size: 20, message: "Package: Big Keepsakes\nPreferred date: 20 March 2027\nNumber of children: 20\nListed package price: €560 including VAT", website: "" };

test("posts complete party details to the existing contact engine", async () => {
  const result = await submitPartyEnquiry(enquiry, async (url, options) => {
    assert.equal(url, "/.netlify/functions/studio-enquiry");
    assert.equal(options.method, "POST");
    assert.equal(options.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(options.body), { ...enquiry, phone: "" });
    return Response.json({ ok: true });
  });
  assert.deepEqual(result, { ok: true });
});

test("only an explicit successful receipt counts as success", async () => {
  for (const response of [Response.json({ ok: false }), new Response("not json"), Response.json({ ok: true }, { status: 500 })]) {
    assert.equal((await submitPartyEnquiry(enquiry, async () => response)).ok, false);
  }
});

test("rate limits, service errors and connection loss remain visible", async () => {
  const limited = await submitPartyEnquiry(enquiry, async () => new Response("Too many requests", { status: 429 }));
  assert.match(limited.error, /few minutes/);
  const unavailable = await submitPartyEnquiry(enquiry, async () => Response.json({ error: "Please try again later." }, { status: 503 }));
  assert.equal(unavailable.error, "Please try again later.");
  const disconnected = await submitPartyEnquiry(enquiry, async () => { throw new Error("offline"); });
  assert.match(disconnected.error, /couldn't confirm/);
});

test("form blocks duplicate sends, confirms receipt and shares the contact cooldown", async (t) => {
  let now = 10000;
  let sends = 0;
  let complete;
  const storage = new Map();
  const button = { disabled: false, textContent: "Send enquiry" };
  const response = { hidden: true, dataset: {}, setAttribute() {} };
  const listeners = new Map();
  const form = {
    querySelector: () => button,
    reportValidity: () => true,
    setAttribute() {}, removeAttribute() {},
    addEventListener: (name, callback) => listeners.set(name, callback),
    removeEventListener: (name) => listeners.delete(name),
  };
  t.mock.method(Date, "now", () => now);
  replaceProperty(t, globalThis, "window", { localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) } });
  replaceProperty(t, globalThis, "FormData", class { get() { return ""; } });
  t.mock.method(globalThis, "fetch", async () => { sends++; return new Promise(resolve => { complete = resolve; }); });
  const unbind = bindPartyEnquiryForm({ form, response, getEnquiry: () => ({ ...enquiry, names: " Example Parent ", email: " PARENT@EXAMPLE.COM " }) });
  const submit = listeners.get("submit");
  const event = { preventDefault() {} };
  await submit(event);
  assert.equal(sends, 0);
  now += 4000;
  const pending = submit(event);
  assert.equal(button.disabled, true);
  await submit(event);
  assert.equal(sends, 1);
  complete(Response.json({ ok: true }));
  await pending;
  assert.equal(button.disabled, false);
  assert.match(response.textContent, /has been received/);
  assert.ok(storage.has("crafteris_contact_last_submission"));
  await submit(event);
  assert.equal(sends, 1);
  assert.match(response.textContent, /few seconds/);
  unbind();
  assert.equal(listeners.size, 0);
});

test("contact engine saves structured party details and prepares both notifications", async (t) => {
  replaceProperty(t, process.env, "NEXT_PUBLIC_SUPABASE_URL", "https://mock-db.invalid");
  replaceProperty(t, process.env, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "mock-public-key");
  replaceProperty(t, process.env, "RESEND_API_KEY", "mock-email-key");
  const notifications = [];
  let saved;
  t.mock.method(globalThis, "fetch", async (input, options) => {
    const request = input instanceof Request ? input : new Request(input, options);
    if (request.url === "https://mock-db.invalid/rest/v1/contact_enquiries") {
      saved = await request.json();
      return new Response(null, { status: 201 });
    }
    assert.equal(request.url, "https://api.resend.com/emails");
    notifications.push(await request.json());
    return Response.json({ id: "mock-email" });
  });
  const result = await handler(new Request("https://studio.example/.netlify/functions/studio-enquiry", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: "https://studio.example" }, body: JSON.stringify(enquiry),
  }));
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { ok: true });
  assert.equal(saved.reason, enquiry.reason);
  assert.equal(saved.group_size, 20);
  assert.equal(saved.message, enquiry.message);
  assert.equal(saved.is_read, false);
  assert.equal(notifications.length, 2);
  assert.match(notifications.find(item => item.to[0] === "info@crafteris.com").text, /€560/);
  assert.match(notifications.find(item => item.to[0] === enquiry.email).text, /not a booking confirmation/);
});

test("a failed database save cannot trigger a receipt or emails", async (t) => {
  replaceProperty(t, process.env, "NEXT_PUBLIC_SUPABASE_URL", "https://mock-db.invalid");
  replaceProperty(t, process.env, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "mock-public-key");
  replaceProperty(t, process.env, "RESEND_API_KEY", "mock-email-key");
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (input, options) => {
    const request = input instanceof Request ? input : new Request(input, options);
    assert.match(request.url, /^https:\/\/mock-db.invalid\//);
    return Response.json({ code: "42501", message: "denied" }, { status: 403 });
  });
  const result = await handler(new Request("https://studio.example/.netlify/functions/studio-enquiry", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(enquiry),
  }));
  assert.equal(result.status, 503);
  assert.equal((await result.json()).ok, undefined);
});
