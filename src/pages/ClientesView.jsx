import { useMemo } from "react";
import ClientRow from "../components/ClientRow";
import { ICO } from "../components/Icons";

const SORT_LABELS = {
  risk: "ordenados por riesgo",
  contract: "ordenados por vencimiento de contrato",
  recent: "ordenados por alerta más reciente",
};

export default function ClientesView({
  clientes,
  filtros,
  onChangeFiltros,
  onAbrirCliente,
}) {
  const { q, risk, rec, sort } = filtros;

  const filtrados = useMemo(() => {
    return clientes
      .filter((c) => {
        const matchNombre = c.n.toLowerCase().includes(q.toLowerCase());
        const matchRisk = risk === "all" || String(c.eval.lvl) === String(risk);
        const matchRec = rec === "all" || c.ago <= Number(rec);
        return matchNombre && matchRisk && matchRec;
      })
      .sort((a, b) => {
        if (sort === "contract") return a.days - b.days;
        if (sort === "recent") return a.ago - b.ago;
        return b.eval.tot - a.eval.tot;
      });
  }, [clientes, q, risk, rec, sort]);

  const hasFilters =
    q !== "" || risk !== "all" || rec !== "all" || sort !== "risk";

  const actualizar = (campo, valor) => {
    onChangeFiltros((prev) => ({ ...prev, [campo]: valor }));
  };

  const limpiar = () => {
    onChangeFiltros({ q: "", risk: "all", rec: "all", sort: "risk" });
  };

  return (
    <>
      <h1>Clientes</h1>

      <div className="tools">
        <div className="search-wrap">
          {ICO.search}
          <input
            type="search"
            placeholder="Buscar cliente…"
            aria-label="Buscar cliente"
            value={q}
            onChange={(e) => actualizar("q", e.target.value)}
          />
        </div>

        <select
          aria-label="Filtrar por riesgo"
          value={risk}
          onChange={(e) => actualizar("risk", e.target.value)}
        >
          <option value="all">Riesgo: todos</option>
          <option value="2">Riesgo alto</option>
          <option value="1">Riesgo medio</option>
          <option value="0">Riesgo bajo</option>
        </select>

        <select
          aria-label="Filtrar por última alerta"
          value={rec}
          onChange={(e) => actualizar("rec", e.target.value)}
        >
          <option value="all">Última alerta: cualquiera</option>
          <option value="7">Últimos 7 días</option>
          <option value="30">Últimos 30 días</option>
        </select>

        <select
          aria-label="Ordenar por"
          value={sort}
          onChange={(e) => actualizar("sort", e.target.value)}
        >
          <option value="risk">Ordenar: Mayor riesgo</option>
          <option value="contract">Ordenar: Contrato próximo</option>
          <option value="recent">Ordenar: Alerta reciente</option>
        </select>

        {hasFilters && (
          <button type="button" className="btn-clear" onClick={limpiar}>
            {ICO.x} Limpiar filtros
          </button>
        )}
      </div>

      <p className="note" style={{ marginBottom: "12px" }}>
        {filtrados.length} de {clientes.length} clientes, {SORT_LABELS[sort]}.
      </p>

      <ul className="list">
        {filtrados.length ? (
          filtrados.map((c) => (
            <ClientRow key={c.id} cliente={c} onAbrir={onAbrirCliente} />
          ))
        ) : (
          <li className="cbox">Ningún cliente coincide con esos filtros.</li>
        )}
      </ul>
    </>
  );
}