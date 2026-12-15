import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, test } from "node:test";

process.env.DB_PATH = ":memory:";
process.env.ADMIN_TOKEN = "test-admin-token";
const { app } = await import("../src/app");

let base = "";
const server = app.listen(0);
before(() => void (base = `http://localhost:${(server.address() as AddressInfo).port}`));
after(() => void server.close());

const call = (path: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) =>
  fetch(base + path, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

const valid = { name: "Linh", department: "Tech", message: "Merry Christmas!", shape: "ball", color: "#c0392b", icon: "star" };

describe("ornaments module", () => {
  test("create → list → get round-trip with envelope + DTO", async () => {
    const created = await (await call("/api/ornaments", "POST", valid)).json();
    assert.equal(created.success, true);
    assert.match(created.data.createdAt, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(created.data.created_at, undefined);

    const list = await (await call("/api/ornaments?limit=500")).json();
    assert.deepEqual(list.meta, { page: 1, limit: 500, total: 1, totalPages: 1 });

    const one = await (await call(`/api/ornaments/${created.data.id}`)).json();
    assert.equal(one.data.message, "Merry Christmas!");
  });

  test("rejects invalid input with validation_failed details", async () => {
    const res = await call("/api/ornaments", "POST", { ...valid, name: " ", message: "x".repeat(201), color: "red" });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error.code, "validation_failed");
    assert.deepEqual(Object.keys(body.error.details).sort(), ["color", "message", "name"]);
  });

  test("rejects malformed JSON, bad pagination, unknown routes", async () => {
    assert.equal((await call("/api/ornaments", "POST", "{nope")).status, 400);
    assert.equal((await call("/api/ornaments?limit=9999")).status, 400);
    const missing = await call("/api/nope");
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, "not_found");
  });

  test("admin delete requires the token", async () => {
    const { data } = await (await call("/api/ornaments", "POST", valid)).json();
    const path = `/api/admin/ornaments/${data.id}`;
    assert.equal((await call(path, "DELETE")).status, 401);
    assert.equal((await call(path, "DELETE", undefined, { authorization: "Bearer wrong" })).status, 401);
    assert.equal((await call(path, "DELETE", undefined, { authorization: "Bearer test-admin-token" })).status, 200);
    assert.equal((await call(path, "DELETE", undefined, { authorization: "Bearer test-admin-token" })).status, 404);
  });
});
