import request from "supertest";
import { createApp } from "../app.js";
import { createTestDb, sampleProducts } from "./helpers/testDb.js";
import { adminCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

const changes = { name: "Reloj deportivo", price: 1399, image: "https://example.com/reloj2.jpg" };

let t, app;
beforeAll(async () => {
  t = await createTestDb();
  app = createApp(t.db);
});
beforeEach(() => t.reset({ products: sampleProducts() }));
afterAll(() => t.close());

const put = (id, body) => request(app).put(`/api/products/${id}`).set("Cookie", adminCookie()).send(body);
const reloj = async () => (await t.rows()).find((p) => p.id === 2);

describe("HU03 · GET /api/products/:id", () => {
  test("carga un producto existente por ID", async () => {
    const res = await request(app).get("/api/products/2");
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Reloj minimalista");
  });

  test("un ID inexistente responde 404", async () => {
    const res = await request(app).get("/api/products/999");
    expect(res.status).toBe(404);
  });

  test("un ID no numérico responde 400", async () => {
    const res = await request(app).get("/api/products/abc");
    expect(res.status).toBe(400);
  });
});

describe("HU03 · PUT /api/products/:id", () => {
  test("una edición válida responde 200 y el cambio persiste", async () => {
    const res = await put(2, changes);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(expect.objectContaining({ id: 2, name: "Reloj deportivo", price: "1399.00" }));

    const again = await request(app).get("/api/products/2");
    expect(again.body.data.name).toBe("Reloj deportivo");
  });

  test("un ID inexistente recibe 404 y no cambia nada", async () => {
    const res = await put(999, changes);
    expect(res.status).toBe(404);
    expect((await reloj()).name).toBe("Reloj minimalista");
  });

  test("datos inválidos responden 400 y conservan el último dato confirmado", async () => {
    const res = await put(2, { ...changes, price: -1 });
    expect(res.status).toBe(400);
    expect(await reloj()).toEqual(expect.objectContaining({ name: "Reloj minimalista", price: "1249.50" }));
  });

  test("PUT exige el formulario completo: si falta un campo responde 400", async () => {
    const res = await put(2, { name: "Solo nombre" });
    expect(res.status).toBe(400);
  });
});
