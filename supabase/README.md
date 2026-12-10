# Base de datos vectorial + IA (Supabase + pgvector)

## Qué demuestra

Un sistema tradicional busca **palabras exactas**: si el ejecutivo escribe *"el chofer le habló feo a mi gente"* y el caso
guardado dice *"el operador fue grosero con su personal"*, no encuentra nada. La base vectorial guarda el **significado**
de cada caso (un vector de 1024 números) y encuentra los parecidos aunque usen otras palabras. Después la IA lee
esos casos y resume qué funcionó y qué no, sin inventar.

```text
Texto libre / datos del cliente
        │
        ▼
Voyage voyage-4 ──► vector de la consulta
        │
        ▼
pgvector: buscar_casos()  ──►  casos más parecidos (similitud coseno)
        │
        ▼
Claude (JSON con esquema) ──► recomendación / mensaje  ──► validación (casos citados, cifras)
```

Datos de demo (todos ficticios): 14 clientes, 19 quejas y **55 casos históricos** en
[`scripts/datos/casosHistoricos.mjs`](../scripts/datos/casosHistoricos.mjs), escritos con vocabulario variado a propósito.
14 de ellos son casos que **no funcionaron**, para que la IA también diga qué evitar.

## Paso a paso (≈ 20 minutos)

### 1. Cuentas y llaves
| Servicio | Para qué | Dónde |
|---|---|---|
| Supabase | Base de datos + pgvector + Edge Functions | supabase.com → New project |
| Voyage AI | Convertir texto en vectores (`voyage-4`) | dash.voyageai.com → API keys (tiene uso gratis) |
| Anthropic | La IA que redacta | console.anthropic.com → API keys |

### 2. `.env` local
Copia `.env.example` a `.env` y llena:
- `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Supabase → Project Settings → API).
- `VOYAGE_API_KEY`.
- `SUPABASE_SERVICE_ROLE_KEY` (misma pantalla, la `service_role`). **Es secreta**: solo en `.env`, que Git ignora.

### 3. Crear las tablas y los datos
En Supabase → **SQL Editor**, pega y ejecuta en orden:
1. `supabase/01_esquema.sql` — tablas y permisos.
2. `supabase/02_vectores.sql` — activa pgvector, tabla `casos_vectores` y función `buscar_casos`.
3. `supabase/03_semilla.sql` — clientes, quejas y los 55 casos.

### 4. Llenar la base vectorial
```powershell
node --env-file=.env scripts/indexar.mjs
```
Lee los 55 casos, pide sus vectores a Voyage y los guarda en `casos_vectores`.
Comprueba en SQL Editor: `select count(*) from casos_vectores;` → 55.

### 5. Publicar las funciones de IA
```powershell
npx supabase login
```
```powershell
npx supabase link --project-ref TU_PROJECT_REF
```
```powershell
npx supabase secrets set ANTHROPIC_API_KEY=... VOYAGE_API_KEY=... LLM_MODEL=claude-sonnet-5-5
```
```powershell
npx supabase functions deploy sugerir-mensaje buscar-casos
```

### 6. Encender la app con datos reales
En `.env`: `VITE_USE_SUPABASE=true` y `VITE_USE_LLM=true`. Luego `npm run dev`.
Prueba el **buscador de casos** con los ejemplos: verás la columna "Por palabras" vacía o pobre y la columna
"Por significado" con los casos correctos, más la recomendación de la IA.

## Agregar más casos
1. Edita `scripts/datos/casosHistoricos.mjs`.
2. `node scripts/generar_semilla.mjs` → vuelve a generar `03_semilla.sql`.
3. Ejecuta `03_semilla.sql` en el SQL Editor (borra y recarga los datos de demo).
4. `node --env-file=.env scripts/indexar.mjs` → vuelve a generar los vectores.

## Notas
- Sin `VOYAGE_API_KEY` los casos se buscan por reglas; sin `ANTHROPIC_API_KEY` se usa la plantilla de `riskEngine.js`. La app no se rompe.
- A Voyage y a Claude se envía el código del cliente (`CLI-001`), nunca su nombre; correos y teléfonos se borran.
- La app aún no tiene inicio de sesión: el rol `anon` puede leer y cambiar solo `estado_seguimiento` / `dias_ultima_alerta`. Cuando haya login, cambiar `anon` por `authenticated`. Falta un límite de llamadas por usuario.
- Las funciones usan `fallbacks: "default"`: si el modelo declina, Anthropic reintenta con otro. Se puede quitar en cada `index.ts`.
