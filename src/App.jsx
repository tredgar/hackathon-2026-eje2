<<<<<<< HEAD
import { useState } from 'react'
import ListaAlertas from "./components/AlertasPrioritarias.jsx";

const alertas = [
  {
    id: 1,
    nombre: "Retail Plus",
    hace: "Hace 2 días",
    mensaje: "La puntualidad disminuyó.",
    diasContrato: 45,
    puntaje: 91,
  },
];
function App() {
 
    return (
      
      <>
        <ListaAlertas alertas={alertas} />
      </>
    );
}

export default App
=======
import { useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import ClientDrawer from "./components/ClientDrawer";
import ResumenView from "./pages/ResumenView";
import ClientesView from "./pages/ClientesView";
import SeguimientoView from "./pages/SeguimientoView";
import { evaluarRiesgo } from "./utils/riskEngine";
import {
  actualizarEstadoSeguimiento,
  obtenerClientes,
  registrarQueja,
} from "./services/clientesService";

export default function App() {
  const [clientesRaw, setClientesRaw] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [vista, setVista] = useState("resumen");
  const [clienteActivoId, setClienteActivoId] = useState(null);
  const [filtros, setFiltros] = useState({
    q: "",
    risk: "all",
    rec: "all",
    sort: "risk",
  });

  useEffect(() => {
    obtenerClientes().then((data) => {
      setClientesRaw(data);
      setCargando(false);
    });
  }, []);

  const clientes = useMemo(() => {
    return clientesRaw.map((c) => {
      const localEval = evaluarRiesgo(c);
      const evalFinal =
        c.puntajeServidor != null && c.nivelRiesgoServidor != null
          ? {
            ...localEval,
            tot: c.puntajeServidor,
            lvl: c.nivelRiesgoServidor,
          }
          : localEval;
      return { ...c, eval: evalFinal };
    });
  }, [clientesRaw]);

  const clienteActivo = useMemo(
    () => clientes.find((c) => c.id === clienteActivoId) || null,
    [clientes, clienteActivoId]
  );

  const handleAplicarKpi = (filtro) => {
    if (filtro.go) {
      setVista(filtro.go);
      return;
    }
    setFiltros({
      q: "",
      risk: filtro.risk || "all",
      rec: filtro.rec || "all",
      sort: "risk",
    });
    setVista("clientes");
  };

  const handleCambiarEstado = async (clienteId, nuevoEstado) => {
    setClientesRaw((prev) =>
      prev.map((c) => (c.id === clienteId ? { ...c, estado: nuevoEstado } : c))
    );
    await actualizarEstadoSeguimiento(clienteId, nuevoEstado);
  };

  const handleAgregarQueja = async (clienteId, descripcion) => {
    setClientesRaw((prev) =>
      prev.map((c) =>
        c.id === clienteId
          ? {
            ...c,
            ago: 0,
            estado: c.estado || "pendiente",
            qs: [[descripcion, 0], ...c.qs],
          }
          : c
      )
    );
    await registrarQueja(clienteId, descripcion);
  };

  return (
    <>
      <Navbar vista={vista} onCambiarVista={setVista} />

      <main>
        {cargando ? (
          <p className="note">Cargando radar de clientes…</p>
        ) : (
          <>
            {vista === "resumen" && (
              <ResumenView
                clientes={clientes}
                onAbrirCliente={setClienteActivoId}
                onAplicarKpi={handleAplicarKpi}
              />
            )}

            {vista === "clientes" && (
              <ClientesView
                clientes={clientes}
                filtros={filtros}
                onChangeFiltros={setFiltros}
                onAbrirCliente={setClienteActivoId}
              />
            )}

            {vista === "seguimiento" && (
              <SeguimientoView
                clientes={clientes}
                onAbrirCliente={setClienteActivoId}
                onCambiarEstado={handleCambiarEstado}
              />
            )}
          </>
        )}
      </main>

      <ClientDrawer
        cliente={clienteActivo}
        onCerrar={() => setClienteActivoId(null)}
        onAgregarQueja={handleAgregarQueja}
        onCambiarEstado={handleCambiarEstado}
      />
    </>
  );
}
>>>>>>> main
