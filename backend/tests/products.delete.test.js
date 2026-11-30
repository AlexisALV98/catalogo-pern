import request from "supertest";
import { createApp } from "../app.js";
import { createFakeDb, sampleProducts } from "./helpers/fakeDb.js";
import { adminCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

describe("HU04 · DELETE /api/products/:id", () => {
  test("confirmar la baja responde 200 y el producto deja de aparecer en la lista", async () => {
    const db = createFakeDb(sampleProducts());
    const app = createApp(db.sql);

    const res = await request(app).delete("/api/products/1").set("Cookie", adminCookie());
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(1);

    const list = await request(app).get("/api/products");
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data.map((p) => p.id)).not.toContain(1);
  });

  test("si el ID ya no existe la API devuelve 404", async () => {
    const db = createFakeDb(sampleProducts());
    const app = createApp(db.sql);

    await request(app).delete("/api/products/1").set("Cookie", adminCookie());
    const again = await request(app).delete("/api/products/1").set("Cookie", adminCookie()); // segunda vez: ya no existe
    expect(again.status).toBe(404);
    expect(db.rows).toHaveLength(1);
  });

  test("un ID no numérico responde 400", async () => {
    const res = await request(createApp(createFakeDb().sql)).delete("/api/products/abc").set("Cookie", adminCookie());
    expect(res.status).toBe(400);
  });
});
