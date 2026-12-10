// Llena la base vectorial: vectoriza cada caso histórico con Voyage y lo guarda en casos_vectores.
//
// Uso (desde la raíz del proyecto, con .env lleno):
//   node --env-file=.env scripts/indexar.mjs
//
// Variables en .env (nunca se suben al repo):
//   VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY  -> para leer los casos
//   VOYAGE_API_KEY                             -> para generar los vectores
//   SUPABASE_SERVICE_ROLE_KEY (opcional)       -> si está, guarda los vectores directo en Supabase.
//                                                 Si no, escribe supabase/04_vectores_datos.sql para pegarlo en el SQL Editor.

import { writeFile } from "node:fs/promises";

const {
  VITE_SUPABASE_URL: URL_SB,
  VITE_SUPABASE_ANON_KEY: LLAVE_ANON,
  SUPABASE_SERVICE_ROLE_KEY: LLAVE_SERVICIO,
  VOYAGE_API_KEY,
} = process.env;
const MODELO = "voyage-4";
const DIMENSIONES = 1024;
const SALIDA_SQL = new URL("../supabase/04_vectores_datos.sql", import.meta.url);

if (!URL_SB || !LLAVE_ANON || !VOYAGE_API_KEY) {
  console.error("Faltan variables en .env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY y VOYAGE_API_KEY.");
  process.exit(1);
}

// Quita correos y teléfonos antes de mandar texto a un servicio externo.
function limpiarTexto(texto) {
  return String(texto)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[correo]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[telefono]");
}

const ETIQUETAS = {
  pu: "baja de puntualidad",
  qu: "quejas abiertas",
  np: "baja de satisfacción",
  ct: "contrato por vencer",
  vo: "baja de volumen",
};

// Texto que se vectoriza: el relato primero (lo que más significado aporta) y luego el contexto.
function contenidoDelCaso(c) {
  return limpiarTexto(
    [
      c.relato,
      `Sector: ${c.sector ?? "sin dato"}. Señal principal: ${ETIQUETAS[c.causa] ?? c.causa}.`,
      `Acción: ${c.accion}. Resultado: ${c.resultado === "funciono" ? "funcionó" : "no funcionó"}. ${c.renovo ? "Renovó" : "No renovó"}.`,
    ].join(" ")
  );
}

async function supabaseRest(ruta, opciones = {}, llave = LLAVE_ANON) {
  const r = await fetch(`${URL_SB}/rest/v1/${ruta}`, {
    ...opciones,
    headers: {
      apikey: llave,
      // Las llaves nuevas (sb_publishable_ / sb_secret_) van solo en "apikey"; las antiguas (JWT) también en Authorization.
      ...(llave.startsWith("eyJ") ? { authorization: `Bearer ${llave}` } : {}),
      "content-type": "application/json",
      ...opciones.headers,
    },
  });
  if (!r.ok) throw new Error(`Supabase respondió ${r.status}: ${await r.text()}`);
  return r.status === 204 || r.status === 201 ? null : r.json();
}

const esperar = (ms) => new Promise((res) => setTimeout(res, ms));

// Voyage acepta hasta 1000 textos por llamada; mandamos lotes de 50 y reintentamos si hay límite (429).
async function vectorizar(textos) {
  const salida = [];
  for (let i = 0; i < textos.length; i += 50) {
    const lote = textos.slice(i, i + 50);
    for (let intento = 1; ; intento++) {
      const r = await fetch("https://api.voyageai.com/v1/embeddings", {
        method: "POST",
        headers: { authorization: `Bearer ${VOYAGE_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ input: lote, model: MODELO, input_type: "document", output_dimension: DIMENSIONES }),
      });
      if (r.status === 429 && intento < 4) {
        console.log("Voyage pidió esperar (límite de uso). Reintento en 30 s…");
        await esperar(30_000);
        continue;
      }
      if (!r.ok) throw new Error(`Voyage respondió ${r.status}: ${await r.text()}`);
      const { data } = await r.json();
      salida.push(...data.sort((a, b) => a.index - b.index).map((d) => d.embedding));
      break;
    }
    console.log(`  vectorizados ${Math.min(i + 50, textos.length)} de ${textos.length}`);
  }
  return salida;
}

// ------------------------------------------------------------------
const casos = await supabaseRest("casos_historicos?select=*&order=id");
if (!casos.length) {
  console.error("No hay casos en casos_historicos. Ejecuta antes supabase/03_semilla.sql.");
  process.exit(1);
}
console.log(`Leídos ${casos.length} casos de Supabase. Generando vectores con ${MODELO}…`);

const contenidos = casos.map(contenidoDelCaso);
const vectores = await vectorizar(contenidos);
vectores.forEach((v) => {
  if (v.length !== DIMENSIONES) throw new Error(`Vector de ${v.length} dimensiones (se esperaban ${DIMENSIONES})`);
});

const filas = casos.map((c, i) => ({
  caso_id: c.id,
  contenido: contenidos[i],
  modelo: MODELO,
  embedding: `[${vectores[i].join(",")}]`,
}));

if (LLAVE_SERVICIO) {
  // Guardado directo (upsert) con la llave de servicio: solo se usa aquí, en tu computadora.
  await supabaseRest(
    "casos_vectores?on_conflict=caso_id",
    { method: "POST", body: JSON.stringify(filas), headers: { prefer: "resolution=merge-duplicates,return=minimal" } },
    LLAVE_SERVICIO
  );
  console.log(`Listo: ${filas.length} vectores guardados en Supabase (tabla casos_vectores).`);
} else {
  const t = (s) => `'${String(s).replace(/'/g, "''")}'`;
  const sql = `-- Generado por scripts/indexar.mjs el ${new Date().toISOString()} — ${filas.length} casos, ${MODELO}.
insert into public.casos_vectores (caso_id, contenido, modelo, embedding) values
${filas.map((f) => `  (${f.caso_id}, ${t(f.contenido)}, '${f.modelo}', '${f.embedding}')`).join(",\n")}
on conflict (caso_id) do update
  set contenido = excluded.contenido, modelo = excluded.modelo, embedding = excluded.embedding;
`;
  await writeFile(SALIDA_SQL, sql, "utf8");
  console.log("Listo: supabase/04_vectores_datos.sql generado. Pégalo en Supabase > SQL Editor y ejecútalo.");
  console.log("(Tip: si agregas SUPABASE_SERVICE_ROLE_KEY a .env, se guarda directo sin copiar y pegar.)");
}
