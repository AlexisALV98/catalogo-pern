# INV01 · Investigación aplicada e implementación del login

> Diseñar el acceso por roles: el **visitante** consulta y el **administrador** crea, edita y elimina.

## 1. Decisiones de diseño

| Tema | Decisión | Por qué |
|------|----------|---------|
| Dónde vive la sesión | **JWT firmado** dentro de una **cookie `httpOnly`** llamada `session` | El JavaScript del navegador no puede leer la cookie, así que un ataque XSS no puede robar el token (a diferencia de guardarlo en `localStorage`). |
| Contraseñas | Se guarda solo su **hash con bcrypt** (`bcryptjs`, costo 10) | Si alguien obtiene la tabla `users`, no obtiene las contraseñas. bcrypt es lento a propósito y agrega *salt*. |
| Cookie | `httpOnly`, `sameSite=lax`, `secure` en producción, 8 horas | `lax` evita que otros sitios disparen peticiones con tu sesión (CSRF); `secure` hace que solo viaje por HTTPS. |
| Mensaje de error | Siempre *"Correo o contraseña incorrectos"* | OWASP: no revelar si el correo existe. Además se compara contra un hash de relleno para que la respuesta tarde lo mismo. |
| Fuerza bruta | Máximo **10 intentos de login cada 15 min** por IP (`express-rate-limit`) → **429** | OWASP recomienda limitar los intentos de autenticación. |
| Validación | DTO de login con **Zod** (correo válido, contraseña obligatoria) → **400** | Misma estrategia que el CRUD: lo que no cumple el contrato no llega al controlador. |
| Clave de firma | `JWT_SECRET` (mínimo 32 caracteres) en variables de entorno; la API **no arranca** sin ella | Nunca se escribe en el código ni se sube a Git. |
| Registro de usuarios | No hay registro público: `npm run db:users` crea al administrador y a un visitante de práctica desde `.env` | Evita que cualquiera se cree una cuenta de administrador. |

## 2. Flujo de inicio de sesión

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuario
    participant R as React (LoginPage + useAuthStore)
    participant E as Express /api/auth
    participant N as PostgreSQL (users)

    U->>R: Escribe correo y contraseña → "Entrar"
    R->>E: POST /api/auth/login { email, password }
    Note over E: rate limit (10/15 min) → validateBody(loginSchema)
    E->>N: SELECT id, email, password_hash, role FROM users WHERE email = $1
    N-->>E: usuario (o nada)
    E->>E: bcrypt.compare(password, hash)
    alt Credenciales incorrectas
        E-->>R: 401 "Correo o contraseña incorrectos"
    else Correctas
        E->>E: jwt.sign({ email, role }, JWT_SECRET, { sub: id, expiresIn: 8h })
        E-->>R: 200 { id, email, role } + Set-Cookie: session=JWT, HttpOnly, SameSite=Lax, Secure
        R-->>U: Navbar muestra correo y rol, y aparecen los botones permitidos
    end
    Note over R: Al abrir la app: GET /api/auth/me → recupera la sesión desde la cookie
    U->>R: "Salir" → POST /api/auth/logout → la API borra la cookie
```

## 3. Matriz de permisos

| Recurso / acción | Endpoint | Visitante sin sesión | Usuario `visitante` | `admin` |
|------------------|----------|:--------------------:|:-------------------:|:-------:|
| Consultar catálogo | `GET /api/products` | ✅ 200 | ✅ 200 | ✅ 200 |
| Ver un producto | `GET /api/products/:id` | ✅ 200 | ✅ 200 | ✅ 200 |
| Dar de alta | `POST /api/products` | ❌ 401 | ❌ 403 | ✅ 201 |
| Editar | `PUT /api/products/:id` | ❌ 401 | ❌ 403 | ✅ 200 |
| Eliminar | `DELETE /api/products/:id` | ❌ 401 | ❌ 403 | ✅ 200 |
| Iniciar / cerrar sesión | `POST /api/auth/login`, `/logout` | ✅ | ✅ | ✅ |
| Consultar mi sesión | `GET /api/auth/me` | ❌ 401 | ✅ 200 | ✅ 200 |

## 4. Dónde se comprueban identidad y rol en Express

```
petición → cookieParser → ruta → requireAuth → requireRole("admin") → validateBody (Zod) → controlador → PostgreSQL
                                      │                  │
                              ¿quién eres? (401)   ¿puedes hacerlo? (403)
```

- **Identidad** — `backend/auth/middleware.js` → `requireAuth`: lee la cookie `session`, verifica la firma y la expiración del JWT con `JWT_SECRET` y deja `req.user = { id, email, role }`. Sin cookie, token alterado o vencido → **401**.
- **Rol** — `backend/auth/middleware.js` → `requireRole("admin")`: si `req.user.role` no está permitido → **403**.
- **Dónde se aplican** — `backend/routes/productRoutes.js`: `POST`, `PUT` y `DELETE` llevan `requireAuth, requireRole("admin")` **antes** de validar el cuerpo; los `GET` son públicos.
- **La vista no es la seguridad** — React oculta los botones según el rol (`useIsAdmin`), pero eso es solo comodidad: aunque alguien llame a la API directo (Postman, curl), Express responde 401/403.

## 5. Pruebas propuestas e implementadas

`backend/tests/auth.test.js` (Jest + Supertest) y carpeta **INV01** de Postman:

| Caso | Esperado | Prueba |
|------|----------|--------|
| Solicitud sin sesión a POST/PUT/DELETE | **401** y la base no cambia | `"%s sin sesión responde 401 y no toca la base"` |
| Usuario autenticado sin permiso (visitante) a POST/PUT/DELETE | **403** y la base no cambia | `"%s con usuario autenticado sin permiso (visitante) responde 403"` |
| Administrador autorizado | crea **201**, edita **200**, elimina **200** | `"el administrador autorizado crea (201), edita (200) y elimina (200)"` |
| Login correcto | 200, cookie `HttpOnly` + `SameSite=Lax`, sin `password_hash` en la respuesta | `"con credenciales correctas…"` |
| Contraseña incorrecta / correo inexistente | 401 con **el mismo** mensaje | `"contraseña incorrecta y correo inexistente…"` |
| Token alterado o vencido | 401 | `"un token alterado o vencido responde 401"` |
| 11 intentos de login seguidos | 429 | `"después de 10 intentos responde 429"` |
| Visitante sin sesión consulta | 200 | `"el visitante sin sesión puede consultar el catálogo"` |

## 6. Archivos

| Archivo | Qué hace |
|---------|----------|
| `backend/db/schema.sql` | Tabla `users` (email único, `password_hash`, `role` con `CHECK`). |
| `backend/scripts/createUsers.js` | `npm run db:users`: crea/actualiza admin y visitante con contraseña cifrada. |
| `backend/auth/config.js` | Nombre, duración y opciones de la cookie; lectura de `JWT_SECRET`. |
| `backend/auth/middleware.js` | `requireAuth` (401) y `requireRole` (403). |
| `backend/controllers/authController.js` | `login`, `logout`, `me`. |
| `backend/routes/authRoutes.js` | Rutas `/api/auth/*` y límite de intentos. |
| `frontend/src/store/useAuthStore.js` | Sesión en Zustand y `useIsAdmin`. |
| `frontend/src/pages/LoginPage.jsx` | Formulario de inicio de sesión. |
| `frontend/src/components/Navbar.jsx` | Muestra correo, rol y "Salir", o "Iniciar sesión". |

## Referencias

- OWASP · Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP · Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- Proyecto PERN de Fazt (referencia de autenticación indicada en la práctica)
