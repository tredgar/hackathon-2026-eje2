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
