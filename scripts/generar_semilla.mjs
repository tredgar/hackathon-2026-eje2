// Genera supabase/03_semilla.sql a partir de los datos ficticios del proyecto:
//   - src/data/mockClientes.js        (clientes y quejas)
//   - scripts/datos/casosHistoricos.mjs (casos para la búsqueda vectorial)
//
// Uso: node scripts/generar_semilla.mjs
// Si agregas casos, vuelve a correr esto y después scripts/indexar.mjs.

import { writeFile } from "node:fs/promises";
import { MOCK_CLIENTES } from "../src/data/mockClientes.js";
import { CASOS_HISTORICOS } from "./datos/casosHistoricos.mjs";

const t = (s) => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const n = (v) => (v === null || v === undefined ? "null" : String(v));

const clientes = MOCK_CLIENTES.map((c) =>
  `  (${c.id}, ${t(`CLI-${String(c.id).padStart(3, "0")}`)}, ${c.avatarIdx}, ${t(c.n)}, ${c.days}, ${c.p0}, ${c.p}, ${c.n0}, ${c.nps}, ${n(c.vol)}, ${c.ago}, ${t(c.estado)})`
).join(",\n");

const quejas = MOCK_CLIENTES.flatMap((c) => c.qs.map(([d, dias]) => `  (${c.id}, ${t(d)}, ${dias})`)).join(",\n");

const casos = CASOS_HISTORICOS.map(([codigo, sector, cp, q, cn, causa, accion, resultado, renovo, relato]) =>
  `  (${t(codigo)}, ${t(sector)}, ${cp}, ${q}, ${cn}, ${t(causa)}, ${t(accion)}, ${t(resultado)}, ${renovo}, ${t(relato)})`
).join(",\n");

const sql = `-- =====================================================================
-- 03_semilla.sql — Datos FICTICIOS para la demo.
-- GENERADO por scripts/generar_semilla.mjs: no lo edites a mano.
-- Se puede ejecutar varias veces: borra y vuelve a cargar los datos de demo.
-- =====================================================================

truncate public.quejas, public.clientes, public.casos_historicos restart identity cascade;

insert into public.clientes (id, codigo, avatar_idx, nombre, dias_contrato, puntualidad_anterior, puntualidad_actual, nps_anterior, nps_actual, variacion_volumen, dias_ultima_alerta, estado_seguimiento) values
${clientes};

select setval(pg_get_serial_sequence('public.clientes', 'id'), (select max(id) from public.clientes));

insert into public.quejas (cliente_id, descripcion, dias_antiguedad) values
${quejas};

-- ${CASOS_HISTORICOS.length} casos históricos. El "relato" es lo que se vectoriza y lo que la IA lee.
insert into public.casos_historicos (codigo, sector, caida_puntualidad, quejas, caida_nps, causa, accion, resultado, renovo, relato) values
${casos};
`;

await writeFile(new URL("../supabase/03_semilla.sql", import.meta.url), sql, "utf8");
console.log(`Listo: ${MOCK_CLIENTES.length} clientes, ${MOCK_CLIENTES.reduce((a, c) => a + c.qs.length, 0)} quejas, ${CASOS_HISTORICOS.length} casos -> supabase/03_semilla.sql`);
