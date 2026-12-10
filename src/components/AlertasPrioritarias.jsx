const NIVELES = { alto: "h", medio: "m", bajo: "l" };
function ListaAlertas({ alertas = [], onOpen }) {
  return (
    <ul className="list">
      {alertas.map(
        ({
          id,
          nombre,
          logo,
          hace,
          mensaje,
          diasContrato,
          puntaje,
          nivel = "alto",
        }) => (
          <li key={id}>
            <button
              type="button"
              className="row"
              data-open={id}
              onClick={() => onOpen?.(id)}
            >
              <span className="tile">
                <img src={logo} alt={`Logo de ${nombre}`} loading="lazy" />
              </span>
              <span className="tx">
                <span className="tt">
                  {nombre} <span>· {hace}</span>
                </span>
                <p>{mensaje}</p>
              </span>
              <div className="row-meta">
                <span className="badge-days">
                   Contrato: {diasContrato} d
                </span>
                <span 
                  className={`score ${NIVELES[nivel]}`}
                  aria-label={`Puntaje ${puntaje}, riesgo ${nivel}`}
                >
                  {puntaje}
                </span>
              </div>
            </button>
          </li>
        ),
      )}
    </ul>
  );
}
export default ListaAlertas;
