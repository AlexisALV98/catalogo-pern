import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../app.js";
import { createFakeDb, sampleProducts } from "./helpers/fakeDb.js";
import { adminCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

const valid = { name: "Teclado mecánico", price: 1599.9, image: "https://example.com/teclado.jpg" };

describe("HU02 · POST /api/products", () => {
  test("una alta válida responde 201, devuelve el producto y aparece en la lista", async () => {
    const db = createFakeDb(sampleProducts());
    const app = createApp(db.sql);

    const res = await request(app).post("/api/products").set("Cookie", adminCookie()).send(valid);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(expect.objectContaining({ id: 3, name: "Teclado mecánico" }));

    const list = await request(app).get("/api/products");
    expect(list.body.data).toHaveLength(3);
    expect(list.body.data.map((p) => p.name)).toContain("Teclado mecánico");
  });

  test("valida el nombre después de quitar espacios y lo guarda limpio", async () => {
    const db = createFakeDb();
    const res = await request(createApp(db.sql)).post("/api/products").set("Cookie", adminCookie()).send({ ...valid, name: "   Mouse   " });
    expect(res.status).toBe(201);
    expect(db.rows[0].name).toBe("Mouse");
  });

  test.each([
    ["negativo", -10],
    ["cero", 0],
    ["texto", "abc"],
    ["ausente", undefined],
  ])("un precio inválido (%s) responde 400 y no crea un registro", async (_caso, price) => {
    const db = createFakeDb(sampleProducts());
    const res = await request(createApp(db.sql)).post("/api/products").set("Cookie", adminCookie()).send({ ...valid, price });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.objectContaining({ field: "price" })]));
    expect(db.rows).toHaveLength(2); // no se creó nada
    expect(db.calls).toHaveLength(0); // ni siquiera se consultó la base
  });

  test("un nombre que solo tiene espacios responde 400", async () => {
    const db = createFakeDb();
    const res = await request(createApp(db.sql)).post("/api/products").set("Cookie", adminCookie()).send({ ...valid, name: "    " });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("name");
    expect(db.rows).toHaveLength(0);
  });

  test("una URL de imagen inválida responde 400", async () => {
    const db = createFakeDb();
    const res = await request(createApp(db.sql)).post("/api/products").set("Cookie", adminCookie()).send({ ...valid, image: "no-es-url" });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("image");
  });

  test("un JSON mal formado responde 400", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = await request(createApp(createFakeDb().sql))
      .post("/api/products").set("Cookie", adminCookie())
      .set("Content-Type", "application/json")
      .send('{"name": "x", ');
    spy.mockRestore();
    expect(res.status).toBe(400);
  });

  test("la consulta es parametrizada: los valores no van dentro del texto SQL", async () => {
    const db = createFakeDb();
    const name = "Robert'); DROP TABLE products;--";
    await request(createApp(db.sql)).post("/api/products").set("Cookie", adminCookie()).send({ ...valid, name });
    expect(db.calls[0].text).not.toContain("DROP TABLE");
    expect(db.calls[0].values).toContain(name);
  });
});
