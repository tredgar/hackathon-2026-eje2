import { useEffect, useState } from "react";
import ClientAvatar from "./ClientAvatar";
import { ICO } from "./Icons";
import { CLASES_RIESGO, NIVELES, haceDias, generarFraseResumen } from "../utils/riskEngine";
import { consultarAsistenteIA } from "../services/iaService";
import AsistenteIA, { OpinionAccionIA } from "./AsistenteIA";

export default function ClientDrawer({ cliente, onCerrar, onAgregarQueja, onCambiarEstado }) {
  const [mensaje, setMensaje] = useState("");
  const [ia, setIa] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [nuevaQueja, setNuevaQueja] = useState("");
  const [guardandoQueja, setGuardandoQueja] = useState(false);

  const clienteId = cliente?.id;

  // Una sola consulta al abrir cada cliente: trae casos parecidos (base vectorial) y el mensaje.
  // Depende solo del id para no volver a llamar a la IA en cada cambio de estado o queja
  // (onCerrar es una función nueva en cada render de App).
  useEffect(() => {
    if (!cliente) return;
    let cancelado = false;

    setGenerando(true);
    setCopiado(false);
    setNuevaQueja("");
    setIa(null);

    consultarAsistenteIA(cliente, cliente.eval).then((res) => {
      if (!cancelado) {
        setIa(res);
        setMensaje(res.mensaje);
        setGenerando(false);
      }
    });

    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clienteId]);

  useEffect(() => {
    if (!clienteId) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [clienteId, onCerrar]);

  if (!cliente) return null;

  const r = cliente.eval;

  const regenerar = async () => {
    setGenerando(true);
    setCopiado(false);
    const res = await consultarAsistenteIA(cliente, r);
    setIa(res);
    setMensaje(res.mensaje);
    setGenerando(false);
  };

  const copiarMensaje = async () => {
    try {
      await navigator.clipboard.writeText(mensaje);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      // Fallback silencioso si el navegador bloquea clipboard sin HTTPS
    }
  };

  const handleSubmitQueja = async (e) => {
    e.preventDefault();
    const texto = nuevaQueja.trim();
    if (!texto || guardandoQueja) return;
    setGuardandoQueja(true);
    await onAgregarQueja(cliente.id, texto);
    setNuevaQueja("");
    setGuardandoQueja(false);
  };

  return (
    <div
      className="scrim on"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <aside className="drawer on" role="dialog" aria-modal="true" aria-label={cliente.n}>
        <div className="drawer-top">
          <div className="dh-id">
            <ClientAvatar avatarIdx={cliente.avatarIdx} nombre={cliente.n} size="sm" />
            <div>
              <h2>{cliente.n}</h2>
              <p className="note">Contrato vence en {cliente.days} días</p>
            </div>
          </div>
          <button type="button" className="btn o sm" onClick={onCerrar}>
            {ICO.x} Cerrar
          </button>
        </div>
        <div className={`dh ${CLASES_RIESGO[r.lvl]}`}>
          <div className="dh-id">
            
            <div>
              
              <div className="dh-score-row">
                <span className="risk-label">RIESGO {NIVELES[r.lvl].toUpperCase()}</span>
                <div className="big">
                  {r.tot}
                  <small>/100</small>
                </div>
              </div>
            </div>
          </div>
          <p>
            {cliente.n} tiene riesgo {NIVELES[r.lvl]}. {generarFraseResumen(cliente, r)} El contrato
            vence en {cliente.days} días.
          </p>
        </div>

        <div className="db">
          <div className="cols">
            <div className="metrics-card">
              <div className="m1">
                <label>
                  <span className="m1-lbl">{ICO.truck} Puntualidad</span>
                  <b>{cliente.p}%</b>
                </label>
                <div className="bar" style={{ "--bc": "var(--lo)" }} role="img" aria-label={`Puntualidad: ${cliente.p}%`}>
                  <i style={{ width: `${Math.max(0, Math.min(100, ((cliente.p - 60) / 40) * 100))}%` }} />
                  <u style={{ left: `${Math.max(0, Math.min(100, ((cliente.p - 60) / 40) * 100))}%`, width: `${Math.max(0, Math.min(100, ((cliente.p0 - 60) / 40) * 100) - Math.max(0, Math.min(100, ((cliente.p - 60) / 40) * 100)))}%` }} />
                </div>
                <small>Bajó de {cliente.p0}% a {cliente.p}%</small>
              </div>
              <div className="m1">
                <label>
                  <span className="m1-lbl">{ICO.smile} Satisfacción (NPS)</span>
                  <b>{cliente.nps}</b>
                </label>
                <div className="bar" style={{ "--bc": "var(--lo)" }} role="img" aria-label={`Satisfacción: ${cliente.nps}`}>
                  <i style={{ width: `${Math.max(0, Math.min(100, (cliente.nps / 10) * 100))}%` }} />
                  <u style={{ left: `${Math.max(0, Math.min(100, (cliente.nps / 10) * 100))}%`, width: `${Math.max(0, Math.min(100, (cliente.n0 / 10) * 100) - Math.max(0, Math.min(100, (cliente.nps / 10) * 100)))}%` }} />
                </div>
                <small>Pasó de {cliente.n0} a {cliente.nps}</small>
              </div>
              <div className="cbox">
                <div className="cbox-head">{ICO.calendar} Vencimiento de contrato</div>
                <br />
                en {cliente.days} días
              </div>
            </div>
            <div className="box">
              <dl style={{ margin: 0 }}>
                <dt>{ICO.target} ¿Qué hacer?</dt>
                <dd>{r.act[0]}</dd>
                <dt>{ICO.user} ¿Quién?</dt>
                <dd>{r.act[1]}</dd>
                <dt>{ICO.clock} ¿Cuándo?</dt>
                <dd>En {r.dias} días</dd>
              </dl>
              {r.lvl > 0 && <OpinionAccionIA resultado={ia} cargando={generando} />}
              {r.lvl > 0 && (
                <>
                  <dl style={{ margin: "12px 0 0" }}>
                    <dt>Estado de la acción</dt>
                  </dl>
                  <div className="seg">
                    {[
                      ["pendiente", "Pendiente"],
                      ["curso", "En curso"],
                      ["hecha", "Hecha"],
                    ].map(([est, label]) => (
                      <button
                        key={est}
                        type="button"
                        aria-pressed={cliente.estado === est || (!cliente.estado && est === "pendiente")}
                        onClick={() => onCambiarEstado(cliente.id, est)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <AsistenteIA resultado={ia} cargando={generando} evaluacion={r} />

          <section>
            <div className="sec-head">
              <h4>
                {ICO.msg} Mensaje sugerido al cliente
                {r.lvl > 0 && <span className="ai-badge">IA</span>}
              </h4>
              {r.lvl > 0 && (
                <button
                  type="button"
                  className="btn sm"
                  onClick={regenerar}
                  disabled={generando}
                >
                  {ICO.sparkles} Regenerar
                </button>
              )}
            </div>
            <textarea className="msg" value={generando ? "Redactando mensaje..." : mensaje} onChange={(e) => setMensaje(e.target.value)} readOnly={generando} />
            {r.lvl > 0 && (
              <div className="msg-actions">
                <button
                  type="button"
                  className="btn o sm"
                  onClick={copiarMensaje}
                  disabled={generando}
                >
                  {copiado ? <>{ICO.check} Copiado</> : <>{ICO.copy} Copiar texto</>}
                </button>
                <a
                  className="btn o sm"
                  href={`mailto:?subject=${encodeURIComponent(
                    `Seguimiento de servicio · ${cliente.n}`
                  )}&body=${encodeURIComponent(mensaje)}`}
                >
                  {ICO.mail} Abrir en correo
                </a>
              </div>
            )}
          </section>

          <section>
            <h4>
              {ICO.alert} Quejas abiertas ({r.q})
            </h4>
            <form className="q-form" onSubmit={handleSubmitQueja}>
              <input
                type="text"
                placeholder="Registrar nueva queja…"
                value={nuevaQueja}
                onChange={(e) => setNuevaQueja(e.target.value)}
              />
              <button type="submit" className="btn sm" disabled={guardandoQueja}>
                {ICO.plus} Registrar
              </button>
            </form>
            {cliente.qs.length ? (
              cliente.qs.map(([texto, dias], idx) => (
                <div className="q" key={`${texto}-${idx}`}>
                  <div className="q-main">
                    <input type="checkbox" aria-label="Marcar resuelta" />
                    <span className="q-ico">{ICO.alert}</span>
                    <b>{texto}</b>
                  </div>
                  <span>{ICO.clock} {haceDias(dias)}</span>
                </div>
              ))
            ) : (
              <div className="cbox">Este cliente no tiene quejas abiertas.</div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}