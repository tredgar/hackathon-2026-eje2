import { useState } from "react";
import ClientAvatar from "../components/ClientAvatar";
import { ICO } from "../components/Icons";

const COLUMNAS = [
  { id: "pendiente", label: "Pendientes", icon: ICO.circleDot },
  { id: "curso", label: "En curso", icon: ICO.loader },
  { id: "hecha", label: "Hechas", icon: ICO.checkCircle },
];

export default function SeguimientoView({
  clientes,
  onAbrirCliente,
  onCambiarEstado,
}) {
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);

  const enRiesgo = clientes.filter((c) => c.eval.lvl > 0);
  const restantes = (c) => c.eval.dias - c.ago;

  const handleDrop = (e, nuevoEstado) => {
    e.preventDefault();
    setOverCol(null);
    if (dragId === null) return;
    const cliente = enRiesgo.find((c) => c.id === dragId);
    if (cliente && (cliente.estado || "pendiente") !== nuevoEstado) {
      onCambiarEstado(cliente.id, nuevoEstado);
    }
    setDragId(null);
  };

  const accionSiguiente = (colId) => {
    if (colId === "pendiente") return ["curso", "Iniciar", ICO.play];
    if (colId === "curso") return ["hecha", "Marcar hecha", ICO.check];
    return ["pendiente", "Reabrir", ICO.rotate];
  };

  return (
    <>
      <h1>Seguimiento</h1>
      <p className="note">
        Una acción por cliente en riesgo. Arrastra las tarjetas entre columnas o
        usa los botones para actualizar el avance.
      </p>

      <div className="board">
        {COLUMNAS.map((col) => {
          const items = enRiesgo
            .filter((c) => (c.estado || "pendiente") === col.id)
            .sort((a, b) => restantes(a) - restantes(b));

          return (
            <section
              key={col.id}
              className={`col ${overCol === col.id ? "drag-over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (overCol !== col.id) setOverCol(col.id);
              }}
              onDragLeave={() => setOverCol(null)}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <h3>
                <span className="col-title">
                  {col.icon} {col.label}
                </span>{" "}
                <span className="cnt">{items.length}</span>
              </h3>

              {items.length ? (
                items.map((c) => {
                  const r = c.eval;
                  const rem = restantes(c);
                  const cls =
                    col.id === "hecha"
                      ? "ok"
                      : rem < 0
                      ? "late"
                      : "";
                  const tx =
                    col.id === "hecha"
                      ? "Completada"
                      : rem < 0
                      ? `Atrasada ${-rem} d`
                      : rem === 0
                      ? "Vence hoy"
                      : `Vence en ${rem} d`;
                  const nx = accionSiguiente(col.id);

                  return (
                    <div
                      key={c.id}
                      className="act"
                      draggable
                      onDragStart={(e) => {
                        setDragId(c.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverCol(null);
                      }}
                    >
                      <div className="act-top">
                        <div className="act-client">
                          <ClientAvatar
                            avatarIdx={c.avatarIdx}
                            nombre={c.n}
                            size="sm"
                          />
                          <button
                            className="lk"
                            type="button"
                            onClick={() => onAbrirCliente(c.id)}
                          >
                            {c.n}
                          </button>
                        </div>
                        <span className="drag-hint" aria-hidden="true">
                          ⋮⋮
                        </span>
                      </div>
                      <p>{r.act[0]}</p>
                      <small>
                        {ICO.user} {r.act[1]}
                      </small>
                      <div className="act-foot">
                        <span className={`due ${cls}`}>
                          {ICO.clock} {tx}
                        </span>
                        <button
                          className="btn o sm"
                          type="button"
                          onClick={() => onCambiarEstado(c.id, nx[0])}
                        >
                          {nx[2]} {nx[1]}
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="note" style={{ padding: "12px 4px" }}>
                  Arrastra una tarjeta aquí.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
