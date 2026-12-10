import { MOCK_CLIENTES } from "../data/mockClientes";
import { supabase, isSupabaseConfigured } from "./supabaseClient";


const USE_SUPABASE = import.meta.env.VITE_USE_SUPABASE === "true";

function mapearClienteDesdeSupabase(row) {
  return {
    id: row.id,
    avatarIdx: row.avatar_idx,
    n: row.nombre,
    days: row.dias_contrato,
    p0: Number(row.puntualidad_anterior),
    p: Number(row.puntualidad_actual),
    n0: row.nps_anterior,
    nps: row.nps_actual,
    vol: row.variacion_volumen !== null ? Number(row.variacion_volumen) : null,
    ago: row.dias_ultima_alerta,
    estado: row.estado_seguimiento, // 'pendiente' | 'curso' | 'hecha' | null
    qs: (row.quejas || []).map((q) => [q.descripcion, q.dias_antiguedad]),
    // Campos calculados directamente en PostgreSQL (vista clientes_evaluados)
    puntajeServidor: row.puntaje ?? null,
    nivelRiesgoServidor: row.nivel_riesgo ?? null,
  };
}

export async function obtenerClientes() {
  if (!USE_SUPABASE || !isSupabaseConfigured) {
    return structuredClone(MOCK_CLIENTES);
  }

  try {
    const { data, error } = await supabase
      .from("clientes_evaluados")
      .select("*, quejas(id, descripcion, dias_antiguedad)")
      .order("id", { ascending: true });

    if (error) throw error;
    return data.map(mapearClienteDesdeSupabase);
  } catch (err) {
    console.error("Error leyendo clientes de Supabase, usando respaldo local:", err);
    return structuredClone(MOCK_CLIENTES);
  }
}

export async function registrarQueja(clienteId, descripcion) {
  if (!USE_SUPABASE || !isSupabaseConfigured) {
    return { ok: true, fuente: "local" };
  }

  const { error: errorQueja } = await supabase.from("quejas").insert({
    cliente_id: clienteId,
    descripcion,
    dias_antiguedad: 0,
  });
  if (errorQueja) throw errorQueja;

  const { error: errorCliente } = await supabase
    .from("clientes")
    .update({ dias_ultima_alerta: 0 })
    .eq("id", clienteId);
  if (errorCliente) throw errorCliente;

  return { ok: true, fuente: "supabase" };
}

export async function actualizarEstadoSeguimiento(clienteId, nuevoEstado) {
  if (!USE_SUPABASE || !isSupabaseConfigured) {
    return { ok: true, fuente: "local" };
  }

  const { error } = await supabase
    .from("clientes")
    .update({ estado_seguimiento: nuevoEstado })
    .eq("id", clienteId);

  if (error) throw error;
  return { ok: true, fuente: "supabase" };
}