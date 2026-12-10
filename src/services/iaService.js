import { generarPlantillaFallback } from "../utils/riskEngine";
import { supabase, isSupabaseConfigured } from "./supabaseClient";

// Se activa solo si hay Supabase configurado y VITE_USE_LLM=true en .env
const USE_LLM = import.meta.env.VITE_USE_LLM === "true";

/**
 * Pide a la Edge Function "sugerir-mensaje" un mensaje redactado por IA,
 * apoyado en los casos históricos más parecidos (búsqueda vectorial con pgvector).
 *
 * Siempre resuelve (nunca lanza): si algo falla devuelve la plantilla por reglas.
 * @returns {Promise<{
 *   mensaje: string,
 *   resumen: string | null,
 *   fuente: "ia" | "plantilla",
 *   busqueda: "vectorial" | "reglas" | null,
 *   casos: Array<{codigo, sector, causa, accion, resultado, renovo, relato, similitud, distancia}>,
 *   casosCitados: string[],
 *   opinionAccion?: {veredicto: "confirmar"|"ajustar"|"sin_evidencia", motivo, accionAlterna: string|null, pasos: string[]} | null,
 *   recomendacionesGenerales?: string[],
 *   motivo: string | null
 * }>}
 */
export async function consultarAsistenteIA(cliente, evaluacion, destinatario = "cliente") {
  // Respaldo: plantilla por reglas + casos parecidos por reglas (si la función no trajo casos).
  const plantilla = async (motivo, extra = {}) => {
    const casos = extra.casos?.length ? extra.casos : await casosParecidosPorReglas(cliente, evaluacion);
    return {
      mensaje: generarPlantillaFallback(cliente, evaluacion),
      resumen: null,
      fuente: "plantilla",
      busqueda: extra.busqueda ?? (casos.length ? "reglas" : null),
      casosCitados: [],
      motivo,
      ...extra,
      casos,
    };
  };

  if (!evaluacion.lvl) {
    return { ...(await plantilla(null)), mensaje: "Cuenta estable. Mantener el seguimiento mensual." };
  }

  if (!USE_LLM || !isSupabaseConfigured) {
    return plantilla("IA desactivada (VITE_USE_LLM=false o sin Supabase).");
  }

  try {
    const { data, error } = await supabase.functions.invoke("sugerir-mensaje", {
      body: {
        clienteId: cliente.id,
        accion: evaluacion.act[0],
        diasAccion: evaluacion.dias,
        senal: evaluacion.key,
        destinatario,
      },
    });
    if (error) throw error;

    // La función respondió pero sin IA (sin llave, validación fallida, etc.):
    // usamos la plantilla, pero conservamos los casos parecidos que sí encontró.
    if (data?.fuente !== "ia" || !data.mensaje) {
      return plantilla(data?.motivo ?? "Respuesta vacía del modelo", {
        busqueda: data?.busqueda ?? null,
        casos: data?.casos ?? [],
      });
    }

    return {
      mensaje: data.mensaje,
      resumen: data.resumen ?? null,
      fuente: "ia",
      busqueda: data.busqueda,
      casos: data.casos ?? [],
      casosCitados: data.casosCitados ?? [],
      opinionAccion: data.opinionAccion ?? null,
      recomendacionesGenerales: data.recomendacionesGenerales ?? [],
      motivo: null,
    };
  } catch (err) {
    console.warn("Fallback a plantilla local por indisponibilidad del asistente:", err);
    return plantilla("No se pudo contactar al asistente (sugerir-mensaje).");
  }
}

// ---------------------------------------------------------------------------
// Casos parecidos por REGLAS (respaldo cuando no hay búsqueda vectorial).
// Distancia euclidiana de (caída puntualidad/5, quejas/4, caída NPS/3) + 0.5 si la causa difiere.
// ---------------------------------------------------------------------------
let cacheCasos = null;

async function leerCasosHistoricos() {
  if (cacheCasos) return cacheCasos;
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("casos_historicos").select("*");
    if (!error && data?.length) return (cacheCasos = data);
  }
  const { CASOS_HISTORICOS } = await import("../../scripts/datos/casosHistoricos.mjs");
  return (cacheCasos = CASOS_HISTORICOS.map(
    ([codigo, sector, caida_puntualidad, quejas, caida_nps, causa, accion, resultado, renovo, relato]) => ({
      codigo, sector, caida_puntualidad, quejas, caida_nps, causa, accion, resultado, renovo, relato,
    })
  ));
}

export async function casosParecidosPorReglas(cliente, evaluacion, cantidad = 3) {
  try {
    const casos = await leerCasosHistoricos();
    const caidaP = Math.max(0, cliente.p0 - cliente.p);
    const caidaN = Math.max(0, cliente.n0 - cliente.nps);
    const q = cliente.qs.length;
    return casos
      .map((c) => {
        const d =
          Math.hypot((Number(c.caida_puntualidad) - caidaP) / 5, (c.quejas - q) / 4, (c.caida_nps - caidaN) / 3) +
          (c.causa === evaluacion.key ? 0 : 0.5);
        return { ...c, similitud: null, distancia: Math.round(d * 100) / 100 };
      })
      .filter((c) => c.distancia <= 1)
      .sort((a, b) => a.distancia - b.distancia)
      .slice(0, cantidad);
  } catch (err) {
    console.warn("No se pudieron leer los casos históricos:", err);
    return [];
  }
}

/**
 * Busca casos históricos parecidos a un problema escrito en lenguaje libre.
 * Devuelve la búsqueda por palabras y la búsqueda por significado (vectorial) para compararlas.
 * Sin Supabase solo puede hacer la búsqueda por palabras sobre los datos locales.
 */
async function buscarPorPalabrasLocal(texto, motivo) {
  const { CASOS_HISTORICOS } = await import("../../scripts/datos/casosHistoricos.mjs");
  const terminos = texto.toLowerCase().split(/\s+/).filter((t) => t.length > 3);
  const palabras = CASOS_HISTORICOS
    .filter(([, , , , , , , , , relato]) => terminos.length && terminos.every((t) => relato.toLowerCase().includes(t)))
    .slice(0, 5)
    .map(([codigo, sector, , , , causa, accion, resultado, renovo, relato]) => ({ codigo, sector, causa, accion, resultado, renovo, relato }));
  return { palabras, vectorial: null, ia: null, motivo };
}

export async function buscarCasos(texto, conIA = true) {
  if (!isSupabaseConfigured) {
    return buscarPorPalabrasLocal(texto, "Modo demostración: la búsqueda por significado necesita Supabase y Voyage.");
  }

  try {
    const { data, error } = await supabase.functions.invoke("buscar-casos", { body: { texto, conIA } });
    if (error) throw error;
    return data;
  } catch (err) {
    console.warn("buscar-casos no disponible:", err);
    return buscarPorPalabrasLocal(texto, "No se pudo contactar al buscador en Supabase: solo se muestra la búsqueda por palabras.");
  }
}

// Compatibilidad con el contrato original: devuelve solo el texto.
export async function redactarMensajeIA(cliente, evaluacion) {
  const r = await consultarAsistenteIA(cliente, evaluacion);
  return r.mensaje;
}
