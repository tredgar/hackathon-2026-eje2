// Vista PROVISIONAL: cartera de clientes + ficha en panel lateral + buscador de casos.
// El equipo puede reemplazarla por las vistas Resumen / Clientes / Seguimiento.
import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import ClientAvatar from "./components/ClientAvatar";
import ClienteDetalle from "./components/ClienteDetalle";
import BuscadorCasos from "./components/BuscadorCasos";
import { obtenerClientes, registrarQueja, actualizarEstadoSeguimiento } from "./services/clientesService";
import { evaluarRiesgo, generarFraseResumen, CLASES_RIESGO, NIVELES } from "./utils/riskEngine";

export default function App() {
  const [vista, setVista] = useState("clientes");
  const [clientes, setClientes] = useState([]);
  const [seleccionId, setSeleccionId] = useState(null);

  useEffect(() => {
    obtenerClientes().then(setClientes);
  }, []);

  const evaluados = useMemo(
    () => clientes.map((c) => ({ c, r: evaluarRiesgo(c) })).sort((a, b) => b.r.tot - a.r.tot),
    [clientes]
  );
  const seleccionado = evaluados.find((x) => x.c.id === seleccionId) ?? null;

  const cerrar = useCallback(() => setSeleccionId(null), []);

  // Cambia el cliente en pantalla al instante y lo guarda (Supabase o local) en segundo plano.
  const actualizarCliente = (id, cambio) =>
    setClientes((lista) => lista.map((c) => (c.id === id ? { ...c, ...cambio(c) } : c)));

  async function alRegistrarQueja(id, texto) {
    actualizarCliente(id, (c) => ({ qs: [[texto, 0], ...c.qs], ago: 0 }));
    try {
      await registrarQueja(id, texto);
    } catch (e) {
      console.error("No se pudo guardar la queja:", e);
    }
  }

  async function alCambiarEstado(id, estado) {
    actualizarCliente(id, () => ({ estado }));
    try {
      await actualizarEstadoSeguimiento(id, estado);
    } catch (e) {
      console.error("No se pudo guardar el estado:", e);
    }
  }

  return (
    <>
      <Navbar vista={vista} onCambiarVista={setVista} />
      <main>
        <h1>Clientes en riesgo</h1>
        <p className="note">Toca un cliente para ver su ficha, el plan de acción y el mensaje sugerido por la IA.</p>
        <div className="list" style={{ marginTop: 16 }}>
          {evaluados.map(({ c, r }) => (
            <button key={c.id} type="button" className="row" onClick={() => setSeleccionId(c.id)}>
              <ClientAvatar avatarIdx={c.avatarIdx} nombre={c.n} />
              <span className="tx">
                <span className="tt">
                  {c.n} <span className={`tag ${CLASES_RIESGO[r.lvl]}`}>{NIVELES[r.lvl]}</span>
                </span>
                <p>{generarFraseResumen(c, r)}</p>
              </span>
              <span className={`score ${CLASES_RIESGO[r.lvl]}`}>{r.tot}</span>
            </button>
          ))}
        </div>

        <h1 style={{ marginTop: 40 }}>Casos anteriores</h1>
        <BuscadorCasos />
      </main>

      <ClienteDetalle
        item={seleccionado}
        onCerrar={cerrar}
        onRegistrarQueja={alRegistrarQueja}
        onCambiarEstado={alCambiarEstado}
      />
    </>
  );
}
