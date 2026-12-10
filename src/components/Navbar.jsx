import { ICO } from "./Icons";

const TABS = [
  { id: "resumen", label: "Resumen general", icon: ICO.dashboard },
  { id: "clientes", label: "Clientes", icon: ICO.users },
  { id: "seguimiento", label: "Seguimiento", icon: ICO.kanban },
];


export default function Navbar({ vista, onCambiarVista, logoSrc = "" }) {
  return (
    <header className="top">
      <div>
        <div className="logo">
          {logoSrc ? (
            <img src={logoSrc} alt="Traxión" />
          ) : (
            <>
              <div className="wm">TRAXIÓN</div>
              <small>Radar de clientes</small>
            </>
          )}
        </div>

        <nav className="tabs" aria-label="Secciones">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={vista === t.id ? "page" : undefined}
              onClick={() => onCambiarVista(t.id)}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>

        <div className="me">
          <span>
            Ana Torres
            <br />
            <small>Ejecutiva de cuenta</small>
          </span>
          <i>AT</i>
        </div>
      </div>
    </header>
  );
}