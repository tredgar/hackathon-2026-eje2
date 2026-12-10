import { ICO } from "./Icons";

const SUBTITULO = { font: "700 11px Inter, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--var)", margin: "16px 0 6px" };
const CAUSAS = { pu: "Puntualidad", qu: "Quejas", np: "Satisfacción", ct: "Contrato", vo: "Volumen" };

/**
 * Inteligencia del caso (dentro del ClientDrawer).
 * Muestra lo que devolvió consultarAsistenteIA: de dónde salieron los casos (base vectorial o reglas),
 * la lectura de la IA y los casos históricos parecidos con qué funcionó y qué no.
 * El mensaje sugerido lo muestra el propio drawer en su sección "Mensaje sugerido al cliente".
 */
export default function AsistenteIA({ resultado: r, cargando, evaluacion }) {
  const vectorial = r?.busqueda === "vectorial";
  const conIA = r?.fuente === "ia";
  const casos = r?.casos ?? [];
  const citados = r?.casosCitados ?? [];
  const funcionaron = casos.filter((c) => c.resultado === "funciono").length;
  const mismaAccion = casos.filter((c) => c.accion === evaluacion.act[0]);
  const mismaAccionOk = mismaAccion.filter((c) => c.resultado === "funciono").length;

  return (
    <section className="cbox" aria-live="polite" aria-busy={cargando}>
      <div className="cbox-head" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {ICO.sparkles} <b>Inteligencia del caso</b>
        {r && !cargando && (
          <>
            <span className={`tag ${vectorial ? "l" : "m"}`}>
              {vectorial ? "Base vectorial activa" : "Casos por reglas"}
            </span>
            <span className={`tag ${conIA ? "l" : "m"}`}>{conIA ? "IA activa" : "Plantilla (sin IA)"}</span>
          </>
        )}
      </div>

      {(cargando || !r) && <p className="note">Buscando casos parecidos y redactando…</p>}

      {r && !cargando && (
        <>
          {r.resumen && (
            <>
              <h3 style={SUBTITULO}>Lectura de la IA</h3>
              <div className="msg" style={{ minHeight: 0 }}>{r.resumen}</div>
            </>
          )}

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
                      {citados.includes(c.codigo) ? " · usado por la IA" : ""}
                    </dt>
                    <dd>
                      <b>{c.accion}.</b> <span style={{ fontWeight: 400 }}>{c.relato}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {r.motivo && <p className="note">{r.motivo}</p>}
        </>
      )}
    </section>
  );
}

const VEREDICTOS = {
  confirmar: { icono: "✔", texto: "La IA confirma esta acción", color: "var(--lo, #2e7d4f)" },
  ajustar: { icono: "⚠", texto: "La IA sugiere considerar otra acción", color: "var(--md, #b7791f)" },
  sin_evidencia: { icono: "?", texto: "No hay casos parecidos con esta acción", color: "var(--var)" },
};

/**
 * Opinión de la IA sobre la acción decidida por reglas (va dentro de la caja «¿Qué hacer?»).
 * La acción oficial no cambia: la IA solo la confirma, sugiere una alternativa respaldada por casos
 * o, si ningún caso parecido funcionó, da recomendaciones generales marcadas como NO probadas.
 */
export function OpinionAccionIA({ resultado: r, cargando }) {
  if (cargando) return <p className="note" style={{ marginTop: 12 }}>{ICO.sparkles} La IA está revisando esta acción…</p>;
  const o = r?.opinionAccion;
  const generales = r?.recomendacionesGenerales ?? [];
  if (!o && !generales.length) return null;
  const v = o ? VEREDICTOS[o.veredicto] ?? VEREDICTOS.confirmar : null;

  return (
    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
      {o && (
        <>
          <dl style={{ margin: 0 }}>
            <dt>
              {ICO.sparkles} Opinión de la IA <span className="ai-badge">IA</span>
            </dt>
          </dl>
          <p style={{ margin: "6px 0 4px", fontWeight: 700, color: v.color }}>
            {v.icono} {v.texto}
            {o.accionAlterna ? `: «${o.accionAlterna}»` : ""}
          </p>
          {o.motivo && <p className="note" style={{ margin: "0 0 6px" }}>{o.motivo}</p>}
          {o.pasos?.length > 0 && (
            <ol style={{ margin: "0 0 4px", paddingLeft: 18, fontSize: 13 }}>
              {o.pasos.map((p) => <li key={p}>{p}</li>)}
            </ol>
          )}
          {o.accionAlterna && (
            <p className="note" style={{ margin: 0 }}>
              La acción oficial sigue siendo la de arriba; decide tú si conviene cambiarla.
            </p>
          )}
        </>
      )}

      {generales.length > 0 && (
        <div style={{ marginTop: 12, padding: 10, border: "1px dashed var(--md, #b7791f)", borderRadius: 10 }}>
          <b>⚠ Recomendaciones generales (no probadas)</b>
          <p className="note" style={{ margin: "4px 0 6px" }}>
            En nuestra base no hay casos parecidos donde algo funcionara. La IA propone estas buenas prácticas
            generales: podrían funcionar, pero no están comprobadas con nuestros clientes.
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
            {generales.map((g) => {
              const [, area, texto] = g.match(/^\[(.+?)\]\s*(.*)$/) ?? [null, null, g];
              return (
                <li key={g}>
                  {area && <b>{area}: </b>}
                  {texto}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
