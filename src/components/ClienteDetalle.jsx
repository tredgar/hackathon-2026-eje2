import { useEffect, useState } from "react";
import ClientAvatar from "./ClientAvatar";
import AsistenteIA from "./AsistenteIA";
import { ICO } from "./Icons";
import { CLASES_RIESGO, NIVELES, generarFraseResumen, haceDias } from "../utils/riskEngine";

// Máximo de puntos de cada señal en riskEngine.js (para dibujar las barras).
const FACTORES = {
  ct: { nombre: "Contrato por vencer", max: 25 },
  pu: { nombre: "Puntualidad", max: 25 },
  np: { nombre: "Satisfacción (NPS)", max: 20 },
  qu: { nombre: "Quejas abiertas", max: 20 },
  vo: { nombre: "Volumen de servicio", max: 15 },
};

const ESTADOS = [
  { id: "pendiente", label: "Pendiente" },
  { id: "curso", label: "En curso" },
  { id: "hecha", label: "Hecha" },
];

function detalleFactor(k, c) {
  switch (k) {
    case "ct": return `Vence en ${c.days} días`;
    case "pu": return `De ${c.p0}% a ${c.p}%`;
    case "np": return `De ${c.n0} a ${c.nps}`;
    case "qu": return c.qs.length === 1 ? "1 queja abierta" : `${c.qs.length} quejas abiertas`;
    case "vo": return c.vol === null ? "Sin dato" : `${c.vol > 0 ? "+" : ""}${c.vol}% de servicios`;
    default: return "";
  }
}

// Formulario para registrar una queja (se reinicia al cambiar de cliente gracias a su "key").
function FormQueja({ onEnviar }) {
  const [texto, setTexto] = useState("");
  return (
    <form
      className="q-form"
      onSubmit={(e) => {
        e.preventDefault();
        const t = texto.trim();
        if (!t) return;
        onEnviar(t);
        setTexto("");
      }}
    >
      <input
        value={texto}
        maxLength={500}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Registrar una nueva queja"
        aria-label="Nueva queja"
      />
      <button type="submit" className="btn sm" disabled={!texto.trim()}>
        {ICO.plus} Agregar
      </button>
    </form>
  );
}

/**
 * Panel lateral con la ficha del cliente: puntaje, causas, plan de acción,
 * quejas, estado de seguimiento y asistente de IA.
 */
export default function ClienteDetalle({ item, onCerrar, onRegistrarQueja, onCambiarEstado }) {
  const abierto = Boolean(item);

  // Cerrar con Escape.
  useEffect(() => {
    if (!abierto) return undefined;
    const alPresionar = (e) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [abierto, onCerrar]);

  return (
    <>
      <div className={`scrim${abierto ? " on" : ""}`} onClick={onCerrar} aria-hidden="true" />
      <aside
        className={`drawer${abierto ? " on" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={item ? `Ficha de ${item.c.n}` : "Ficha del cliente"}
        aria-hidden={!abierto}
      >
        {item && (() => {
          const { c, r } = item;
          const cls = CLASES_RIESGO[r.lvl];
          return (
            <>
              <div className="drawer-top">
                <span className={`tag ${cls}`}>Riesgo {NIVELES[r.lvl]}</span>
                <button type="button" className="btn o sm" onClick={onCerrar} aria-label="Cerrar ficha">
                  {ICO.x} Cerrar
                </button>
              </div>

              {/* Encabezado */}
              <div className={`dh ${cls}`}>
                <div>
                  <div className="dh-id">
                    <ClientAvatar avatarIdx={c.avatarIdx} nombre={c.n} size="lg" />
                    <h2>{c.n}</h2>
                  </div>
                  <div className="dh-score-row">
                    <span className="big">
                      {r.tot}
                      <small> / 100</small>
                    </span>
                  </div>
                </div>
                <p>
                  {generarFraseResumen(c, r)} Última alerta: {haceDias(c.ago).toLowerCase()}.
                </p>
              </div>

              <div className="cols">
                {/* Por qué está en riesgo */}
                <div className={`metrics-card ${cls}`}>
                  <h3 className="cbox-head">{ICO.chart} ¿Por qué este puntaje?</h3>
                  <div className="bar-legend">Puntos que aporta cada señal al riesgo</div>
                  {r.s.map(({ k, pts }) => {
                    const f = FACTORES[k];
                    return (
                      <div className="m1" key={k}>
                        <label>
                          <span className="m1-lbl">{f.nombre}</span>
                          <b>
                            {pts} / {f.max}
                          </b>
                        </label>
                        <div className="bar" style={{ "--bc": pts ? "var(--c)" : "var(--line)" }}>
                          <i style={{ width: `${(pts / f.max) * 100}%` }} />
                        </div>
                        <small>{detalleFactor(k, c)}</small>
                      </div>
                    );
                  })}
                </div>

                {/* Plan de acción */}
                <dl className="box">
                  <dt>{ICO.target} Acción recomendada</dt>
                  <dd>{r.act[0]}</dd>
                  <dt>{ICO.user} Responsable</dt>
                  <dd>{r.act[1]}</dd>
                  <dt>{ICO.calendar} Plazo</dt>
                  <dd>{r.dias} días</dd>
                  <dt>{ICO.clock} Estado del seguimiento</dt>
                  <dd>
                    <div className="seg" role="group" aria-label="Estado del seguimiento">
                      {ESTADOS.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          aria-pressed={c.estado === e.id}
                          onClick={() => onCambiarEstado(c.id, e.id)}
                        >
                          {e.label}
                        </button>
                      ))}
                    </div>
                  </dd>
                </dl>
              </div>

              {/* Asistente de IA + casos parecidos */}
              <h2>Casos parecidos e IA</h2>
              <AsistenteIA key={`ia-${c.id}`}cliente={c} evaluacion={r} />

              {/* Quejas */}
              <h2>Quejas abiertas ({c.qs.length})</h2>
              <FormQueja key={`queja-${c.id}`}onEnviar={(texto) => onRegistrarQueja(c.id, texto)} />
              {c.qs.length === 0 ? (
                <p className="note">Sin quejas abiertas.</p>
              ) : (
                c.qs.map(([desc, dias], i) => (
                  <div className="q" key={`${desc}-${i}`}>
                    <span className="q-main">
                      <span className="q-ico">{ICO.alert}</span>
                      <b>{desc}</b>
                    </span>
                    <span>{haceDias(dias)}</span>
                  </div>
                ))
              )}
            </>
          );
        })()}
      </aside>
    </>
  );
}
