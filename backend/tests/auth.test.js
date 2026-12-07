import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../app.js";
import { createTestDb, sampleProducts, sampleUsers } from "./helpers/testDb.js";
import { adminCookie, visitorCookie, sessionCookie } from "./helpers/auth.js";

process.env.NODE_ENV = "test";

let t;
beforeAll(async () => (t = await createTestDb()));
beforeEach(() => t.reset({ products: sampleProducts(), users: sampleUsers() }));
afterAll(() => t.close());

// Cada llamada crea una app nueva (con su propio contador del límite de intentos)
const appWith = () => ({ app: createApp(t.db), db: t });
const product = { name: "Monitor", price: 3499, image: "https://example.com/monitor.jpg" };
const cookieOf = (res) => (res.headers["set-cookie"] ?? []).find((c) => c.startsWith("session="));

describe("INV01 · POST /api/auth/login", () => {
  test("con credenciales correctas responde 200 y entrega una cookie httpOnly", async () => {
    const res = await request(appWith().app)
      .post("/api/auth/login")
      .send({ email: "  ADMIN@catalogo.test ", password: "Admin-Catalogo-2026" });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: 1, email: "admin@catalogo.test", role: "admin" });
    expect(res.body.data.password_hash).toBeUndefined();
    const cookie = cookieOf(res);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  test("contraseña incorrecta y correo inexistente responden 401 con el mismo mensaje", async () => {
    const { app } = appWith();
    const wrongPass = await request(app).post("/api/auth/login").send({ email: "admin@catalogo.test", password: "otra-cosa" });
    const noUser = await request(app).post("/api/auth/login").send({ email: "nadie@catalogo.test", password: "otra-cosa" });

    expect(wrongPass.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(wrongPass.body.message).toBe(noUser.body.message); // no revela qué correos existen
    expect(cookieOf(wrongPass)).toBeUndefined();
  });

  test("datos de login inválidos responden 400", async () => {
    const res = await request(appWith().app).post("/api/auth/login").send({ email: "no-es-correo" });
    expect(res.status).toBe(400);
  });

  test("después de 10 intentos responde 429 (límite contra fuerza bruta)", async () => {
    const { app } = appWith();
    let last;
    for (let i = 0; i < 11; i++) {
      last = await request(app).post("/api/auth/login").send({ email: "admin@catalogo.test", password: "mal" });
    }
    expect(last.status).toBe(429);
  });
});

describe("INV01 · sesión", () => {
  test("GET /api/auth/me sin sesión responde 401", async () => {
    const res = await request(appWith().app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  test("GET /api/auth/me con la cookie del login devuelve el usuario y su rol", async () => {
    const { app } = appWith();
    const login = await request(app).post("/api/auth/login").send({ email: "visitante@catalogo.test", password: "Visitante-2026" });
    const me = await request(app).get("/api/auth/me").set("Cookie", cookieOf(login).split(";")[0]);
    expect(me.status).toBe(200);
    expect(me.body.data).toEqual(expect.objectContaining({ email: "visitante@catalogo.test", role: "visitante" }));
  });

  test("un token alterado o vencido responde 401", async () => {
    const { app } = appWith();
    const forged = "session=" + jwt.sign({ role: "admin" }, "otra-clave-que-no-es-la-del-servidor-1234", { subject: "1" });
    const expired = sessionCookie("admin", 1, { expiresIn: -10 });
    expect((await request(app).get("/api/auth/me").set("Cookie", forged)).status).toBe(401);
    expect((await request(app).get("/api/auth/me").set("Cookie", expired)).status).toBe(401);
  });

  test("POST /api/auth/logout borra la cookie", async () => {
    const res = await request(appWith().app).post("/api/auth/logout");
    expect(res.status).toBe(200);
    expect(cookieOf(res)).toMatch(/session=;/);
  });
});

describe("INV01 · matriz de permisos", () => {
  test("el visitante sin sesión puede consultar el catálogo (200)", async () => {
    const { app } = appWith();
    expect((await request(app).get("/api/products")).status).toBe(200);
    expect((await request(app).get("/api/products/1")).status).toBe(200);
  });

  test.each([
    ["POST", (a) => a.post("/api/products").send(product)],
    ["PUT", (a) => a.put("/api/products/1").send(product)],
    ["DELETE", (a) => a.delete("/api/products/1")],
  ])("%s sin sesión responde 401 y no toca la base", async (_m, call) => {
    const { app, db } = appWith();
    const res = await call(request(app));
    expect(res.status).toBe(401);
    const rows = await db.rows();
    expect(rows).toHaveLength(2);
    expect(rows[0].name).toBe("Audífonos inalámbricos");
  });

  test.each([
    ["POST", (a) => a.post("/api/products").send(product)],
    ["PUT", (a) => a.put("/api/products/1").send(product)],
    ["DELETE", (a) => a.delete("/api/products/1")],
  ])("%s con usuario autenticado sin permiso (visitante) responde 403", async (_m, call) => {
    const { app, db } = appWith();
    const res = await call(request(app)).set("Cookie", visitorCookie());
    expect(res.status).toBe(403);
    expect(await db.rows()).toHaveLength(2);
  });

  test("el administrador autorizado crea (201), edita (200) y elimina (200)", async () => {
    const { app, db } = appWith();
    const created = await request(app).post("/api/products").set("Cookie", adminCookie()).send(product);
    expect(created.status).toBe(201);
    const edited = await request(app).put(`/api/products/${created.body.data.id}`).set("Cookie", adminCookie()).send({ ...product, price: 2999 });
    expect(edited.status).toBe(200);
    const deleted = await request(app).delete(`/api/products/${created.body.data.id}`).set("Cookie", adminCookie());
    expect(deleted.status).toBe(200);
    expect(await db.rows()).toHaveLength(2);
  });

  test("sin sesión se responde 401 antes de validar el cuerpo", async () => {
    const res = await request(appWith().app).post("/api/products").send({ price: -1 });
    expect(res.status).toBe(401);
  });
});

// Evita ruido de console.error en pruebas que provocan errores a propósito
beforeAll(() => jest.spyOn(console, "error").mockImplementation(() => {}));
