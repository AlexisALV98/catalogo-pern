# Tarjeta del tablero (GitHub Projects) — HU02

Copia desde **Historia** hasta antes de *Comandos de Git* en la descripción del issue **HU02 · Dar de alta**.

---

**Historia:** Como responsable del catálogo, quiero registrar un producto para que aparezca en la lista.

| Campo | Valor |
|-------|-------|
| Jornada | 2 |
| Responsable (implementa) | Alexis Acosta Alvarez |
| Revisor | `<nombre de otra persona del equipo>` |
| Depende de | HU01 |
| Rama | `feature/hu02-dar-de-alta` |
| Pull request | `<enlace al PR>` |
| Commit integrado en main | `<hash del merge>` |
| Etiqueta | `u4-j2` |

### Criterios de aceptación
- [ ] Una alta válida responde **201**, aparece en la lista y persiste al recargar.
- [ ] Un precio inválido enviado desde Postman responde **400** y no crea un registro.

### Subtareas técnicas
- [ ] DTO de entrada con `name`, `price` e `image` (`backend/dtos/productDto.js`)
- [ ] Validación con Zod en Express: nombre tras quitar espacios, precio numérico positivo, URL de imagen (`middlewares/validate.js`)
- [ ] `POST /api/products` con consulta parametrizada
- [ ] Manejo de JSON mal formado (400)
- [ ] Formulario de alta en React conectado a la API, con errores por campo
- [ ] Pruebas Jest + Supertest (`backend/tests/products.post.test.js`)
- [ ] Carpeta HU02 en Postman
- [ ] Explicación del flujo (`docs/HU02_flujo.md`)

### Evidencia (adjuntar capturas)
- [ ] React: alta válida aparece en la lista (y sigue tras recargar)
- [ ] React: formulario mostrando el error del precio inválido
- [ ] Postman: POST válido → 201 · POST precio inválido → 400
- [ ] Terminal: `npm test` con las pruebas de HU02 en verde

### Bloqueos
Ninguno. *(Si aparece uno: causa + siguiente paso.)*
