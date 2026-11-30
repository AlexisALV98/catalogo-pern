# Tarjeta del tablero (GitHub Projects) — INV01

Copia desde **Historia** en la descripción del issue **INV01 · Diseñar el acceso por roles**.

---

**Historia:** Investigación aplicada sobre login. Entregar un flujo de inicio de sesión y una matriz de permisos: el visitante consulta y el administrador crea, edita y elimina.

| Campo | Valor |
|-------|-------|
| Jornada | Complementaria |
| Responsable (implementa) | Alexis Acosta Alvarez |
| Revisor | `<nombre de otra persona del equipo>` |
| Depende de | Contrato de la API |
| Rama | `feature/inv01-login-roles` |
| Pull request | `<enlace al PR>` |
| Commit integrado en main | `<hash del merge>` |

### Criterios de aceptación
- [ ] Documento con el flujo de inicio de sesión y la matriz de permisos (`docs/INV01_login.md`).
- [ ] Se indica dónde se comprueban identidad y rol en Express.
- [ ] Pruebas para solicitud sin sesión (**401**), usuario autenticado sin permiso (**403**) y administrador autorizado.
- [ ] Login implementado en la app: el visitante solo consulta; el administrador crea, edita y elimina.

### Subtareas técnicas
- [ ] Tabla `users` con contraseña cifrada (bcrypt) y rol
- [ ] Script `npm run db:users` para crear admin y visitante
- [ ] `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- [ ] JWT en cookie `httpOnly` + `sameSite=lax` (+ `secure` en producción)
- [ ] Middlewares `requireAuth` (401) y `requireRole` (403) en POST/PUT/DELETE
- [ ] Límite de intentos de login (429)
- [ ] Pantalla de login, sesión en Zustand y botones según rol en React
- [ ] Pruebas Jest + Supertest (`backend/tests/auth.test.js`) y carpeta INV01 en Postman

### Evidencia (adjuntar capturas)
- [ ] React como visitante (sin botones de CRUD)
- [ ] Login con contraseña incorrecta
- [ ] React como admin (con Agregar/Editar/Eliminar)
- [ ] Postman: carpeta INV01 en verde (401, 403, login admin)
- [ ] Terminal: `npm test` con las pruebas de INV01

### Bloqueos
Ninguno.
