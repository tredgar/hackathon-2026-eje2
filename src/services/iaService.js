import { generarPlantillaFallback } from "../utils/riskEngine";
import { supabase, isSupabaseConfigured } from "./supabaseClient";

const USE_LLM = false;

export async function redactarMensajeIA(cliente, evaluacion) {
  if (!evaluacion.lvl) {
    return "Cuenta estable. Mantener el seguimiento mensual.";
  }

  if (!USE_LLM || !isSupabaseConfigured) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return generarPlantillaFallback(cliente, evaluacion);
  }

  try {
    const { data, error } = await supabase.functions.invoke("sugerir-mensaje", {
      body: {
        clienteId: cliente.id,
        accion: evaluacion.act[0],
        diasAccion: evaluacion.dias,
      },
    });

    if (error || !data?.mensaje) {
      throw error || new Error("Respuesta vacía del modelo");
    }

    return data.mensaje;
  } catch (err) {
    console.warn("Fallback a plantilla local por indisponibilidad del LLM:", err);
    return generarPlantillaFallback(cliente, evaluacion);
  }
}