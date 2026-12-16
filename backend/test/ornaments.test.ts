import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, test } from "node:test";

process.env.DB_PATH = ":memory:";
process.env.ADMIN_TOKEN = "test-admin-token";
const { app } = await import("../src/app");
const { db } = await import("../src/config/database");

let base = "";
const server = app.listen(0);
before(() => void (base = `http://localhost:${(server.address() as AddressInfo).port}`));
after(() => void server.close());
beforeEach(() => void db.exec("DELETE FROM ornaments"));

const ADMIN = { authorization: "Bearer test-admin-token" };
const call = (path: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) =>
  fetch(base + path, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
const create = async (body: Record<string, unknown>) => (await call("/api/ornaments", "POST", body)).json();

const valid = { name: "Linh", department: "HR", message: "Merry Christmas!", shape: "ball", color: "#4896AC", icon: "star" };
// Smallest valid PNG (1×1 transparent pixel).
const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

describe("ornaments module", () => {
  test("create → list → get round-trip with envelope + DTO", async () => {
    const created = await create(valid);
    assert.equal(created.success, true);
    assert.match(created.data.createdAt, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(created.data.created_at, undefined);
    assert.equal(created.data.name_key, undefined);
    assert.equal(created.data.kind, "template");
    assert.equal(created.data.slot, 0);
    assert.equal(created.data.hasDrawing, false);

    const list = await (await call("/api/ornaments?limit=500")).json();
    assert.deepEqual(list.meta, { page: 1, limit: 500, total: 1, totalPages: 1 });

    const one = await (await call(`/api/ornaments/${created.data.id}`)).json();
    assert.equal(one.data.message, "Merry Christmas!");
  });

  test("rejects invalid input with validation_failed details", async () => {
    const res = await call("/api/ornaments", "POST", { ...valid, name: " ", message: "x".repeat(181), color: "red", department: "Tech" });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error.code, "validation_failed");
    assert.deepEqual(Object.keys(body.error.details).sort(), ["color", "department", "message", "name"]);
  });

  test("department is optional", async () => {
    const { data } = await create({ ...valid, department: "" });
    assert.equal(data.department, null);
  });

  test("one ornament per name, ignoring case and extra spaces", async () => {
    await create({ ...valid, name: "Minh Anh" });
    const res = await call("/api/ornaments", "POST", { ...valid, name: "  minh   ANH " });
    assert.equal(res.status, 409);
    assert.equal((await res.json()).error.code, "duplicate_name");
  });

  test("drawings are stored as PNG and served separately", async () => {
    const { data } = await create({ ...valid, kind: "drawing", drawing: PNG, shape: undefined });
    assert.equal(data.kind, "drawing");
    assert.equal(data.shape, "ball");
    assert.equal(data.hasDrawing, true);

    const list = await (await call("/api/ornaments")).json();
    assert.equal(list.data[0].drawing, undefined, "list must not carry drawing bytes");

    const png = await call(`/api/ornaments/${data.id}/drawing.png`);
    assert.equal(png.status, 200);
    assert.equal(png.headers.get("content-type"), "image/png");

    const bad = await call("/api/ornaments", "POST", { ...valid, name: "Bad", kind: "drawing", drawing: "data:image/png;base64,AAAA" });
    assert.deepEqual(Object.keys((await bad.json()).error.details), ["drawing"]);
  });

  test("slots are unique, reused after delete, and the tree fills up at 48", async () => {
    const a = (await create({ ...valid, name: "A" })).data;
    const b = (await create({ ...valid, name: "B" })).data;
    assert.deepEqual([a.slot, b.slot], [0, 1]);
    await call(`/api/admin/ornaments/${a.id}`, "DELETE", undefined, ADMIN);
    assert.equal((await create({ ...valid, name: "C" })).data.slot, 0);

    for (let i = 0; i < 46; i++) await create({ ...valid, name: `Member ${i}` });
    const full = await call("/api/ornaments", "POST", { ...valid, name: "One too many" });
    assert.equal(full.status, 409);
    assert.equal((await full.json()).error.code, "tree_full");
  });

  test("rejects malformed JSON, bad pagination, unknown routes", async () => {
    assert.equal((await call("/api/ornaments", "POST", "{nope")).status, 400);
    assert.equal((await call("/api/ornaments?limit=9999")).status, 400);
    const missing = await call("/api/nope");
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, "not_found");
  });

  test("admin can clear the whole tree, only with ?confirm=all", async () => {
    await create({ ...valid, name: "X" });
    await create({ ...valid, name: "Y" });
    assert.equal((await call("/api/admin/ornaments?confirm=all", "DELETE")).status, 401);
    assert.equal((await call("/api/admin/ornaments", "DELETE", undefined, ADMIN)).status, 400);
    const res = await (await call("/api/admin/ornaments?confirm=all", "DELETE", undefined, ADMIN)).json();
    assert.equal(res.data.removed, 2);
    assert.equal((await (await call("/api/ornaments")).json()).meta.total, 0);
  });

  test("admin delete requires the token", async () => {
    const { data } = await create(valid);
    const path = `/api/admin/ornaments/${data.id}`;
    assert.equal((await call(path, "DELETE")).status, 401);
    assert.equal((await call(path, "DELETE", undefined, { authorization: "Bearer wrong" })).status, 401);
    assert.equal((await call(path, "DELETE", undefined, ADMIN)).status, 200);
    assert.equal((await call(path, "DELETE", undefined, ADMIN)).status, 404);
  });
});
