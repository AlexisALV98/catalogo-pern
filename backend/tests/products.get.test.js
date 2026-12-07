import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../app.js";
import { createTestDb, sampleProducts } from "./helpers/testDb.js";

process.env.NODE_ENV = "test";

let t;
beforeAll(async () => (t = await createTestDb()));
afterAll(() => t.close());

describe("HU01 · GET /api/products", () => {
  test("con dos productos responde 200 y los devuelve en data", async () => {
    await t.reset({ products: sampleProducts() });
    const res = await request(createApp(t.db)).get("/api/products");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toEqual(
      expect.objectContaining({ id: expect.any(Number), name: expect.any(String), price: expect.any(String), image: expect.any(String) })
    );
  });

  test("con la tabla vacía responde 200 con data: []", async () => {
    await t.reset();
    const res = await request(createApp(t.db)).get("/api/products");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: [] });
  });

  test("si falla la base responde 500 sin exponer el error interno", async () => {
    // Base que falla al consultar (como si se perdiera la conexión)
    const brokenDb = { select: () => { throw new Error("conexión perdida"); } };
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = await request(createApp(brokenDb)).get("/api/products");
    spy.mockRestore();

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(JSON.stringify(res.body)).not.toMatch(/conexión perdida/);
  });

  test("una ruta inexistente responde 404", async () => {
    const res = await request(createApp(t.db)).get("/api/no-existe");
    expect(res.status).toBe(404);
  });
});
