# Tarjeta del tablero (GitHub Projects) — HU01

Copia esto en la tarjeta **HU01 · Consultar catálogo**. Llena lo que está entre `< >`.

---

**HU01 · Consultar catálogo**

**Historia:** Como visitante, quiero ver los productos disponibles para conocer su nombre, precio e imagen.

| Campo | Valor |
|-------|-------|
| Jornada | 1 |
| Responsable (implementa) | `<nombre>` |
| Revisor | `<nombre de otra persona del equipo>` |
| Depende de | Configuración inicial |
| Rama | `feature/hu01-consultar-catalogo` |
| Pull request | `<enlace al PR>` |
| Commit integrado en main | `<hash del merge>` |
| Etiqueta | `u4-j1` |
| Estado | Lista para iniciar → En desarrollo → En revisión → **Liberada** |

### Criterios de aceptación
- [ ] Con dos productos en PostgreSQL, `GET /api/products` responde **200** y React muestra ambos.
- [ ] Con la tabla vacía, la API responde **200** con `data: []` y la vista muestra un estado vacío.

### Subtareas técnicas
- [ ] Configurar backend (Express, dotenv, cors, helmet, morgan) y `.env.example`
- [ ] Crear base en Neon y script SQL del esquema (`backend/db/schema.sql`)
- [ ] Cargar dos productos de ejemplo (`backend/db/seed.sql` / `npm run db:init`)
- [ ] Implementar `GET /api/products` (ruta + controlador)
- [ ] Probar el endpoint en Postman (colección `postman/Catalogo_PERN_CRUD.postman_collection.json`, carpeta HU01)
- [ ] Pruebas automatizadas con Jest + Supertest (`npm test`)
- [ ] Crear frontend con Vite + React + Tailwind + DaisyUI
- [ ] Store de Zustand + Axios para consultar la API
- [ ] Vista del catálogo con estados de carga, vacío y error
- [ ] Explicación del flujo (`docs/HU01_flujo.md`)

### Evidencia (adjuntar capturas en la tarjeta)
- [ ] Postman: petición con 2 productos → 200 y pestaña *Test Results* en verde
- [ ] Postman: petición con tabla vacía → 200 con `data: []`
- [ ] React mostrando los 2 productos
- [ ] React mostrando el estado vacío
- [ ] Terminal con `npm test` → 4 pruebas pasadas
- [ ] Terminal del backend con el log de morgan `GET /api/products 200`

### Resultado de pruebas
`<fecha>` — Jest: 4/4 pasadas. Postman: `<n>`/`<n>` tests en verde.

### Bloqueos
Ninguno. *(Si aparece uno: causa + siguiente paso.)*

---

## Comandos de Git para esta jornada

```bash
git checkout -b feature/hu01-consultar-catalogo

git add .
git commit -m "HU01: configura backend Express y conexión a Neon"
git commit -m "HU01: esquema SQL y datos de ejemplo"
git commit -m "HU01: endpoint GET /api/products y pruebas con Jest/Supertest"
git commit -m "HU01: vista del catálogo en React con Zustand y Axios"
git push -u origin feature/hu01-consultar-catalogo
```

Luego en GitHub: abrir el **Pull request** hacia `main` con "Closes #<número de la tarjeta/issue>", que **otra persona** lo revise y apruebe, hacer el merge y después:

```bash
git checkout main
git pull
git tag -a u4-j1 -m "Jornada 1: HU01 Consultar catálogo"
git push origin u4-j1
```

Por último, pega en la tarjeta el enlace del PR y el hash del merge, adjunta las capturas y muévela a **Liberada**.
