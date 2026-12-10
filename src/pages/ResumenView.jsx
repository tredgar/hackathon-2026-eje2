import ClientAvatar from "../components/ClientAvatar";
import ClientRow from "../components/ClientRow";
import { ICO } from "../components/Icons";

export default function ResumenView({ clientes, onAbrirCliente, onAplicarKpi }) {
  const hi = clientes.filter((c) => c.eval.lvl === 2).length;
  const md = clientes.filter((c) => c.eval.lvl === 1).length;
  const al = clientes.filter((c) => c.ago <= 7).length;
  const pe = clientes.filter((c) => c.estado === "pendiente").length;
  const cu = clientes.filter((c) => c.estado === "curso").length;

  const kpis = [
    {
      label: "Clientes en riesgo alto",
      val: hi,
      sub: "requieren acción inmediata",
      color: "var(--hi)",
      icon: ICO.alert,
      filtro: { risk: "2" },
    },
    {
      label: "Riesgo medio",
      val: md,
      sub: "requieren seguimiento",
      color: "var(--md)",
      icon: ICO.clock,
      filtro: { risk: "1" },
    },
    {
      label: "Alertas recientes",
      val: al,
      sub: "últimos 7 días",
      color: "#6e8700",
      icon: ICO.bell,
      filtro: { rec: "7" },
    },
    {
      label: "Acciones pendientes",
      val: pe,
      sub: `por atender (${cu} en curso)`,
      color: "var(--ink)",
      icon: ICO.checkCircle,
      filtro: { go: "seguimiento" },
    },
  ];

  const porVencer = [...clientes]
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

  const prioritarias = [...clientes]
    .sort((a, b) => b.eval.tot - a.eval.tot)
    .slice(0, 3);

  return (
    <>
      <h1>Resumen general</h1>

      <div className="kpis">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            className="kpi"
            style={{ "--k": k.color }}
            onClick={() => onAplicarKpi(k.filtro)}
          >
            <div className="kpi-head">
              <span>{k.label}</span>
              <span className="kpi-ico">{k.icon}</span>
            </div>
            <b>{k.val}</b>
            <small>{k.sub}</small>
          </button>
        ))}
      </div>

      <h2>Contratos por vencer</h2>
      <div className="three">
        {porVencer.map((c) => (
          <button
            key={c.id}
            type="button"
            className="cc"
            onClick={() => onAbrirCliente(c.id)}
          >
            <ClientAvatar avatarIdx={c.avatarIdx} nombre={c.n} />
            <span>
              <b>{c.n}</b>
              <em>
                {ICO.calendar} Vence en {c.days} días
              </em>
            </span>
          </button>
        ))}
      </div>

      <h2>Alertas prioritarias</h2>
      <ul className="list">
        {prioritarias.map((c) => (
          <ClientRow key={c.id} cliente={c} onAbrir={onAbrirCliente} />
        ))}
      </ul>
    </>
  );
}