// Código compartido por las Edge Functions (Supabase publica la carpeta _shared con cada función).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";

// Cliente de Supabase con permisos de "anon" (se aplica RLS).
// Si quien llama trae un JWT de usuario (cuando exista login), se reenvía para que RLS lo use.
// La llave pública se toma del secreto CLAVE_PUBLICA (sb_publishable_...) o de la anon que inyecta Supabase.
export function crearClienteSupabase(req: Request) {
  const clave = Deno.env.get("CLAVE_PUBLICA") ?? Deno.env.get("SUPABASE_ANON_KEY")!;
  const auth = req.headers.get("Authorization") ?? "";
  const esJwtDeUsuario = /^Bearer eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(auth);
  return createClient(Deno.env.get("SUPABASE_URL")!, clave, {
    global: esJwtDeUsuario ? { headers: { Authorization: auth } } : {},
    auth: { persistSession: false },
  });
}

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export const ETIQUETAS: Record<string, string> = {
  pu: "baja de puntualidad",
  qu: "quejas abiertas",
  np: "baja de satisfacción",
  ct: "contrato por vencer",
  vo: "baja de volumen",
};

export const responder = (status: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" },
  });

// Quita correos y teléfonos antes de mandar texto a servicios externos.
export function limpiarTexto(texto: string, max = 500) {
  return String(texto)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[correo]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[telefono]")
    .slice(0, max);
}

// Vector de una consulta con Voyage (input_type "query" para búsquedas).
export async function vectorizarConsulta(texto: string, llave: string): Promise<number[]> {
  const r = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: { authorization: `Bearer ${llave}`, "content-type": "application/json" },
    body: JSON.stringify({ input: [texto], model: "voyage-4", input_type: "query", output_dimension: 1024 }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`voyage ${r.status}`);
  const { data } = await r.json();
  return data[0].embedding;
}

// Rechaza cifras que no aparecen en el material de origen (las IA a veces inventan números).
export function cifrasInventadas(texto: string, origen: unknown): string[] {
  const permitido = JSON.stringify(origen);
  const cifras = texto.match(/\d+(?:[.,]\d+)?/g) ?? [];
  return cifras.filter((n) => !permitido.includes(n.replace(",", ".")));
}

// Cliente de Claude. Si la llave no está ligada a un workspace, Anthropic exige
// el encabezado anthropic-workspace-id: se toma del secreto ANTHROPIC_WORKSPACE_ID.
import Anthropic from "npm:@anthropic-ai/sdk@1.19.0";
export function crearClienteIA(apiKey: string) {
  const workspace = Deno.env.get("ANTHROPIC_WORKSPACE_ID");
  return new Anthropic({
    apiKey,
    timeout: 30_000,
    maxRetries: 1,
    ...(workspace ? { defaultHeaders: { "anthropic-workspace-id": workspace } } : {}),
  });
}
