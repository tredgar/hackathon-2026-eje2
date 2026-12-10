import ClientAvatar from "./ClientAvatar";
import { ICO } from "./Icons";
import {
  CLASES_RIESGO,
  NIVELES,
  generarFraseResumen,
  haceDias,
} from "../utils/riskEngine";

export default function ClientRow({ cliente, onAbrir }) {
  const r = cliente.eval;

  return (
    <li>
      <button
        type="button"
        className="row"
        onClick={() => onAbrir(cliente.id)}
      >
        <ClientAvatar avatarIdx={cliente.avatarIdx} nombre={cliente.n} />
        <span className="tx">
          <span className="tt">
            {cliente.n} <span>· {haceDias(cliente.ago)}</span>
          </span>
          <p>{generarFraseResumen(cliente, r)}</p>
        </span>
        <div className="row-meta">
          <span className="badge-days">
            {ICO.calendar} Contrato: {cliente.days} d
          </span>
          <span
            className={`score ${CLASES_RIESGO[r.lvl]}`}
            aria-label={`Puntaje ${r.tot}, riesgo ${NIVELES[r.lvl]}`}
          >
            {r.tot}
          </span>
        </div>
      </button>
    </li>
  );
}