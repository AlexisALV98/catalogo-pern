import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../app.js";

process.env.NODE_ENV = "test";

// Cliente SQL falso: imita el tagged template de Neon y devuelve las filas indicadas
const fakeSql = (rows) => async () => rows;
const failingSql = async () => {
  throw new Error("conexión perdida");
};

const sampleRows = [
  { id: 2, name: "Reloj minimalista", price: "1249.50", image: "https://example.com/reloj.jpg" },
  { id: 1, name: "Audífonos inalámbricos", price: "899.00", image: "https://example.com/audifonos.jpg" },
];

describe("HU01 · GET /api/products", () => {
  test("con dos productos responde 200 y los devuelve en data", async () => {
    const res = await request(createApp(fakeSql(sampleRows))).get("/api/products");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toEqual(
      expect.objectContaining({ name: expect.any(String), price: expect.anything(), image: expect.any(String) })
    );
  });

  test("con la tabla vacía responde 200 con data: []", async () => {
    const res = await request(createApp(fakeSql([]))).get("/api/products");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: [] });
  });

  test("si falla la base responde 500 sin exponer el error interno", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = await request(createApp(failingSql)).get("/api/products");
    spy.mockRestore();

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(JSON.stringify(res.body)).not.toMatch(/conexión perdida/);
  });

  test("una ruta inexistente responde 404", async () => {
    const res = await request(createApp(fakeSql([]))).get("/api/no-existe");
    expect(res.status).toBe(404);
  });
});
