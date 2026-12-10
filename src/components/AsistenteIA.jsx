import { useEffect, useState } from "react";
import { consultarAsistenteIA } from "../services/iaService";
import { ICO } from "./Icons";

const SUBTITULO = { font: "700 11px Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--var)", margin: "16px 0 6px" };
const CAUSAS = { pu: "Puntualidad", qu: "Quejas", np: "Satisfacción", ct: "Contrato", vo: "Volumen" };

/**
 * Inteligencia del caso: se carga sola al abrir la ficha.
 *  1. Casos históricos parecidos (base vectorial pgvector; respaldo por reglas).
 *  2. Qué funcionó y qué no en esos casos.
 *  3. Mensaje sugerido por la IA (respaldo: plantilla por reglas). Una persona lo revisa y lo copia.
 */
export default function AsistenteIA({ cliente, evaluacion }) {
  const [r, setR] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [copiado, setCopiado] = useState(false);

  // Carga automática al abrir (el componente se vuelve a montar por cliente gracias a su "key").
  useEffect(() => {
    let vigente = true;
    consultarAsistenteIA(cliente, evaluacion).then((res) => {
      if (!vigente) return;
      setR(res);
      setCargando(false);
    });
    return () => {
      vigente = false;
    };
    // Solo al montar: la ficha se vuelve a montar al cambiar de cliente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function regenerar() {
    setCargando(true);
    setCopiado(false);
    setR(await consultarAsistenteIA(cliente, evaluacion));
    setCargando(false);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(r.mensaje);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  const vectorial = r?.busqueda === "vectorial";
  const conIA = r?.fuente === "ia";
  const casos = r?.casos ?? [];
  const funcionaron = casos.filter((c) => c.resultado === "funciono").length;
  const mismaAccion = casos.filter((c) => c.accion === evaluacion.act[0]);
  const mismaAccionOk = mismaAccion.filter((c) => c.resultado === "funciono").length;

  return (
    <section className="cbox" aria-live="polite" aria-busy={cargando}>
      <div className="cbox-head" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {ICO.sparkles} <b>Inteligencia del caso</b>
        {r && (
          <>
            <span className={`tag ${vectorial ? "l" : "m"}`}>
              {vectorial ? "Base vectorial activa" : "Casos por reglas"}
            </span>
            <span className={`tag ${conIA ? "l" : "m"}`}>{conIA ? "IA activa" : "Plantilla (sin IA)"}</span>
          </>
        )}
      </div>

      {cargando && !r && <p className="note">Buscando casos parecidos y redactando…</p>}

      {r && (
        <>
          {/* 1. Lectura de la IA */}
          {r.resumen && (
            <>
              <h3 style={SUBTITULO}>Lectura de la IA</h3>
              <div className="msg">{r.resumen}</div>
            </>
          )}

          {/* 2. Casos parecidos */}
          <h3 style={SUBTITULO}>
            Casos parecidos {vectorial ? "· por significado (pgvector)" : "· por reglas"}
          </h3>
          {casos.length === 0 ? (
            <p className="note">No se encontraron casos parecidos.</p>
          ) : (
            <>
              <p className="note" style={{ marginBottom: 10 }}>
                De {casos.length} casos parecidos, {funcionaron} se resolvieron bien.
                {mismaAccion.length > 0 &&
                  ` La acción recomendada («${evaluacion.act[0]}») funcionó ${mismaAccionOk} de ${mismaAccion.length} veces.`}
              </p>
              <dl className="box">
                {casos.map((c) => (
                  <div key={c.codigo}>
                    <dt>
                      {c.codigo} · {c.sector} · {CAUSAS[c.causa] ?? c.causa} ·{" "}
                      {c.resultado === "funciono" ? "✔ Funcionó" : "✖ No funcionó"}
                      {c.similitud != null ? ` · ${Math.round(c.similitud * 100)}% parecido` : ""}
                      {r.casosCitados.includes(c.codigo) ? " · usado por la IA" : ""}
                    </dt>
                    <dd>
                      <b>{c.accion}.</b> <span style={{ fontWeight: 400 }}>{c.relato}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {/* 3. Mensaje sugerido */}
          <h3 style={SUBTITULO}>Mensaje sugerido para el cliente</h3>
          <div className="msg">{r.mensaje}</div>
          <p className="note">
            {conIA ? "Redactado por IA con base en el expediente y los casos parecidos. Revísalo antes de enviarlo." : "Plantilla por reglas."}
            {r.motivo ? ` ${r.motivo}` : ""}
          </p>
          <div className="msg-actions" style={{ marginTop: 8 }}>
            <button type="button" className="btn o sm" onClick={copiar}>
              {ICO.copy} {copiado ? "Copiado" : "Copiar mensaje"}
            </button>
            <button type="button" className="btn o sm" onClick={regenerar} disabled={cargando}>
              {ICO.rotate} {cargando ? "Generando…" : "Volver a generar"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
