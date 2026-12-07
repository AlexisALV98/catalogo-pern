import request from "supertest";
import { createApp } from "../app.js";
import { createTestDb, sampleProducts } from "./helpers/testDb.js";
import { adminCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

let t, app;
beforeAll(async () => {
  t = await createTestDb();
  app = createApp(t.db);
});
beforeEach(() => t.reset({ products: sampleProducts() }));
afterAll(() => t.close());

const del = (id) => request(app).delete(`/api/products/${id}`).set("Cookie", adminCookie());

describe("HU04 · DELETE /api/products/:id", () => {
  test("confirmar la baja responde 200 y el producto deja de aparecer en la lista", async () => {
    const res = await del(1);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(1);

    const list = await request(app).get("/api/products");
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data.map((p) => p.id)).not.toContain(1);
  });

  test("si el ID ya no existe la API devuelve 404", async () => {
    await del(1);
    const again = await del(1); // segunda vez: ya no existe
    expect(again.status).toBe(404);
    expect(await t.rows()).toHaveLength(1);
  });

  test("un ID no numérico responde 400", async () => {
    const res = await del("abc");
    expect(res.status).toBe(400);
  });
});
