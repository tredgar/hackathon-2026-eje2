import { useState } from "react";
import { buscarCasos } from "../services/iaService";

const CAUSAS = { pu: "Puntualidad", qu: "Quejas", np: "Satisfacción", ct: "Contrato", vo: "Volumen" };

// Ejemplos escritos con palabras que NO aparecen tal cual en los casos:
// la búsqueda por palabras falla y la vectorial sí los encuentra.
const EJEMPLOS = [
  "El chofer le habló feo a la gente de mi almacén",
  "Mis empleados llegan tarde a la fábrica porque el camión no pasa a tiempo",
  "El producto congelado llegó echado a perder",
  "Nos están cotizando más barato otros transportistas",
  "Ya casi no nos piden viajes y no sabemos por qué",
];

function ListaCasos({ casos, vacio }) {
  if (!casos) return <p className="note">{vacio}</p>;
  if (!casos.length) return <p className="note">Sin resultados.</p>;
  return (
    <dl className="box">
      {casos.map((c) => (
        <div key={c.codigo}>
          <dt>
            {c.codigo} · {c.sector} · {CAUSAS[c.causa] ?? c.causa} ·{" "}
            {c.resultado === "funciono" ? "✔ Funcionó" : "✖ No funcionó"}
            {c.similitud != null ? ` · ${Math.round(c.similitud * 100)}% parecido` : ""}
          </dt>
          <dd>{c.relato}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function BuscadorCasos() {
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [r, setR] = useState(null);

  async function buscar(valor = texto) {
    const t = valor.trim();
    if (t.length < 3) return;
    setTexto(t);
    setCargando(true);
    setR(await buscarCasos(t, true));
    setCargando(false);
  }

  return (
    <section className="cbox">
      <div className="cbox-head">
        <b>Buscar soluciones en casos anteriores</b>
      </div>
      <p className="note">
        Describe el problema con tus palabras. Comparamos la búsqueda por palabras exactas contra la búsqueda por
        significado (base vectorial) y la IA resume qué funcionó.
      </p>

      <form
        className="q-form"
        onSubmit={(e) => {
          e.preventDefault();
          buscar();
        }}
      >
        <input
          value={texto}
          maxLength={300}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Ej. el chofer fue grosero con mis trabajadores"
          aria-label="Problema a buscar"
        />
        <button type="submit" className="btn sm" disabled={cargando || texto.trim().length < 3}>
          {cargando ? "Buscando…" : "Buscar"}
        </button>
      </form>

      <div className="seg" role="group" aria-label="Ejemplos">
        {EJEMPLOS.map((e) => (
          <button key={e} type="button" onClick={() => buscar(e)} disabled={cargando}>
            {e}
          </button>
        ))}
      </div>

      {r && (
        <>
          {r.motivo && <p className="note">{r.motivo}</p>}

          {r.ia && (
            <>
              <h2>Recomendación de la IA</h2>
              <div className="msg">{r.ia.recomendacion}</div>
              <p className="note">Basada solo en los casos encontrados por significado. Revísala antes de actuar.</p>
            </>
          )}

          <div className="cols">
            <div>
              <h2>Por palabras exactas ({r.palabras?.length ?? 0})</h2>
              <ListaCasos casos={r.palabras} vacio="Sin resultados." />
            </div>
            <div>
              <h2>Por significado · vectorial ({r.vectorial?.length ?? 0})</h2>
              <ListaCasos casos={r.vectorial} vacio="No disponible en este momento." />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
