import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../app.js";
import { createTestDb, sampleProducts } from "./helpers/testDb.js";
import { adminCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

const valid = { name: "Teclado mecánico", price: 1599.9, image: "https://example.com/teclado.jpg" };

let t, app;
beforeAll(async () => {
  t = await createTestDb();
  app = createApp(t.db);
});
beforeEach(() => t.reset({ products: sampleProducts() }));
afterAll(() => t.close());

const post = (body) => request(app).post("/api/products").set("Cookie", adminCookie()).send(body);

describe("HU02 · POST /api/products", () => {
  test("una alta válida responde 201, devuelve el producto y aparece en la lista", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(expect.objectContaining({ id: 3, name: "Teclado mecánico", price: "1599.90" }));

    const list = await request(app).get("/api/products");
    expect(list.body.data).toHaveLength(3);
    expect(list.body.data.map((p) => p.name)).toContain("Teclado mecánico");
  });

  test("valida el nombre después de quitar espacios y lo guarda limpio", async () => {
    const res = await post({ ...valid, name: "   Mouse   " });
    expect(res.status).toBe(201);
    expect((await t.rows()).at(-1).name).toBe("Mouse");
  });

  test.each([
    ["negativo", -10],
    ["cero", 0],
    ["texto", "abc"],
    ["ausente", undefined],
  ])("un precio inválido (%s) responde 400 y no crea un registro", async (_caso, price) => {
    const res = await post({ ...valid, price });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.objectContaining({ field: "price" })]));
    expect(await t.rows()).toHaveLength(2); // no se creó nada
  });

  test("un nombre que solo tiene espacios responde 400", async () => {
    const res = await post({ ...valid, name: "    " });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("name");
    expect(await t.rows()).toHaveLength(2);
  });

  test("una URL de imagen inválida responde 400", async () => {
    const res = await post({ ...valid, image: "no-es-url" });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("image");
  });

  test("un JSON mal formado responde 400", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = await request(app)
      .post("/api/products")
      .set("Cookie", adminCookie())
      .set("Content-Type", "application/json")
      .send('{"name": "x", ');
    spy.mockRestore();
    expect(res.status).toBe(400);
  });

  test("el ORM usa consultas parametrizadas: un intento de inyección SQL se guarda como texto", async () => {
    const name = "Robert'); DROP TABLE products;--";
    const res = await post({ ...valid, name });
    expect(res.status).toBe(201);

    const rows = await t.rows(); // la tabla sigue existiendo
    expect(rows).toHaveLength(3);
    expect(rows.at(-1).name).toBe(name);
  });
});
