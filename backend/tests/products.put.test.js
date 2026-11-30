import request from "supertest";
import { createApp } from "../app.js";
import { createFakeDb, sampleProducts } from "./helpers/fakeDb.js";
import { adminCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

const changes = { name: "Reloj deportivo", price: 1399, image: "https://example.com/reloj2.jpg" };

describe("HU03 · GET /api/products/:id", () => {
  test("carga un producto existente por ID", async () => {
    const res = await request(createApp(createFakeDb(sampleProducts()).sql)).get("/api/products/2");
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Reloj minimalista");
  });

  test("un ID inexistente responde 404", async () => {
    const res = await request(createApp(createFakeDb(sampleProducts()).sql)).get("/api/products/999");
    expect(res.status).toBe(404);
  });

  test("un ID no numérico responde 400", async () => {
    const res = await request(createApp(createFakeDb().sql)).get("/api/products/abc");
    expect(res.status).toBe(400);
  });
});

describe("HU03 · PUT /api/products/:id", () => {
  test("una edición válida responde 200 y el cambio persiste", async () => {
    const db = createFakeDb(sampleProducts());
    const app = createApp(db.sql);

    const res = await request(app).put("/api/products/2").set("Cookie", adminCookie()).send(changes);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(expect.objectContaining({ id: 2, name: "Reloj deportivo", price: "1399.00" }));

    const again = await request(app).get("/api/products/2");
    expect(again.body.data.name).toBe("Reloj deportivo");
  });

  test("un ID inexistente recibe 404 y no cambia nada", async () => {
    const db = createFakeDb(sampleProducts());
    const res = await request(createApp(db.sql)).put("/api/products/999").set("Cookie", adminCookie()).send(changes);
    expect(res.status).toBe(404);
    expect(db.rows.find((p) => p.id === 2).name).toBe("Reloj minimalista");
  });

  test("datos inválidos responden 400 y conservan el último dato confirmado", async () => {
    const db = createFakeDb(sampleProducts());
    const res = await request(createApp(db.sql)).put("/api/products/2").set("Cookie", adminCookie()).send({ ...changes, price: -1 });
    expect(res.status).toBe(400);
    expect(db.rows.find((p) => p.id === 2)).toEqual(expect.objectContaining({ name: "Reloj minimalista", price: "1249.50" }));
  });

  test("PUT exige el formulario completo: si falta un campo responde 400", async () => {
    const db = createFakeDb(sampleProducts());
    const res = await request(createApp(db.sql)).put("/api/products/2").set("Cookie", adminCookie()).send({ name: "Solo nombre" });
    expect(res.status).toBe(400);
  });
});
