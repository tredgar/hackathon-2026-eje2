// Casos históricos FICTICIOS para la demo de búsqueda vectorial.
// Están escritos a propósito con palabras distintas para el mismo problema
// ("llegó tarde", "demora", "impuntual", "no respetó la ventana"...) para que se note
// que la búsqueda por significado encuentra casos que la búsqueda por palabras no.
//
// Campos: [codigo, sector, caida_puntualidad, quejas, caida_nps, causa, accion, resultado, renovo, relato]
// causa: pu = puntualidad, qu = quejas, np = satisfacción, ct = contrato, vo = volumen

const PU = "Reunión con plan de recuperación de puntualidad";
const QU = "Cerrar las quejas abiertas y confirmar con el cliente";
const NP = "Llamada para entender por qué bajó la satisfacción";
const CT = "Abrir la conversación de renovación con una propuesta de valor";
const VO = "Preguntar por qué el cliente usa menos el servicio";
const SI = "funciono";
const NO = "no_funciono";

export const CASOS_HISTORICOS = [
  // ---------------- Puntualidad: causas distintas, palabras distintas ----------------
  ["H-001", "Manufactura", 6, 2, 2, "pu", PU, SI, true, "La puntualidad cayó varias semanas seguidas porque una obra cerró la vialidad principal de la ruta. Se rediseñó la ruta con salida 15 minutos antes y se mandó un reporte semanal al cliente. En un mes regresó a la meta y el cliente renovó."],
  ["H-004", "Automotriz", 4, 2, 2, "pu", PU, SI, true, "Retrasos recurrentes en el turno nocturno por rotación de operadores. Se asignó un operador fijo de relevo y se presentó un plan por escrito al cliente. La puntualidad se recuperó en tres semanas."],
  ["H-011", "Alimentos", 3, 2, 3, "pu", PU, NO, false, "Entregas incompletas y retrasos sin causa confirmada. Se prometió un plan pero nunca se investigó la causa raíz por ruta y turno. Los retrasos siguieron y el cliente no renovó."],
  ["H-013", "Electrónica", 5, 1, 1, "pu", PU, SI, true, "El personal del cliente se quejaba de que el camión de personal pasaba después de la hora de entrada. Se descubrió que el horario de salida no se actualizó cuando la planta adelantó su turno. Se ajustó el horario y se confirmó por escrito."],
  ["H-014", "Retail", 7, 3, 2, "pu", PU, SI, true, "Las tiendas reportaban que la mercancía no llegaba dentro de la ventana de recepción. El análisis por ruta mostró que una sola unidad hacía demasiadas paradas. Se dividió la ruta en dos y la llegada a tiempo subió de inmediato."],
  ["H-015", "Logística", 4, 0, 1, "pu", PU, NO, true, "Demoras de 20 a 40 minutos en cruces fronterizos. Se pidió paciencia al cliente sin cambiar nada. Siguieron las demoras; el cliente renovó solo después de un descuento que la empresa no quería dar."],
  ["H-016", "Automotriz", 8, 2, 3, "pu", PU, SI, true, "Una unidad vieja se descomponía con frecuencia y dejaba al personal esperando en la parada. Se sustituyó la unidad, se adelantó el mantenimiento preventivo de toda la flota de esa ruta y se informó al cliente cada semana."],
  ["H-017", "Manufactura", 3, 1, 0, "pu", PU, SI, true, "Impuntualidad en días de lluvia por inundaciones en un paso a desnivel. Se definió una ruta alterna para temporada de lluvias y se avisó al cliente con anticipación cuando se activaba."],
  ["H-018", "Alimentos", 5, 2, 2, "pu", PU, NO, false, "Los pedidos refrigerados llegaban tarde a la central de abastos. Se cambió de operador tres veces sin revisar la planeación de carga. El problema era el tiempo de carga en el andén, que nunca se atendió."],
  ["H-019", "Farmacéutico", 2, 1, 1, "pu", PU, SI, true, "El cliente notó que los traslados nocturnos salían tarde porque el operador esperaba la documentación. Se digitalizó la carta porte y la salida se volvió puntual."],
  ["H-020", "Construcción", 6, 1, 2, "pu", PU, SI, true, "El autobús de trabajadores llegaba tarde a la obra porque el GPS sugería una calle cerrada. Se fijó la ruta manualmente en el sistema y se revisa cada lunes."],

  // ---------------- Quejas: trato, cobros, daños, temperatura, seguridad ----------------
  ["H-002", "Alimentos", 1, 1, 0, "qu", QU, SI, true, "El cliente reportó una unidad con refrigeración deficiente. Se sustituyó la unidad en 48 horas, se revisó el mantenimiento de la flota refrigerada y se llamó al cliente para confirmar que quedó resuelto."],
  ["H-003", "Retail", 7, 4, 3, "qu", QU, NO, false, "Se acumularon cuatro quejas sin responsable: entregas fuera de ventana, un cobro duplicado y reclamos sin seguimiento. Se cerraron tarde, sin llamar al cliente, y la satisfacción siguió cayendo. El cliente no renovó."],
  ["H-008", "Químico", 4, 1, 1, "qu", QU, SI, true, "Queja por documentación incompleta en embarques de materiales peligrosos. Se capacitó al personal de documentación, se agregó una lista de verificación y no se repitió el problema."],
  ["H-010", "Farmacéutico", 2, 1, 1, "qu", QU, SI, true, "Temperatura fuera de rango en un traslado de medicamentos. Se revisó el sensor de la caja, se instaló monitoreo en tiempo real y se compartió el reporte con el cliente."],
  ["H-021", "Retail", 0, 2, 1, "qu", QU, SI, true, "Al cliente le cobraron dos veces el mismo servicio en dos meses seguidos. Facturación emitió notas de crédito en una semana y se agregó una revisión antes de timbrar. El cliente agradeció la rapidez."],
  ["H-022", "Electrónica", 1, 1, 1, "qu", QU, SI, true, "Llegaron cajas golpeadas y producto con pantallas rotas. Se revisó el acomodo de la carga y se agregaron separadores y esquineros. Se pagó la mercancía dañada y se cerró la queja con fotos del nuevo acomodo."],
  ["H-023", "Minería", 0, 1, 2, "qu", QU, SI, true, "Un trabajador del cliente dijo que el chofer manejaba a exceso de velocidad. Se revisó la telemetría, se confirmó el exceso, se dio curso de manejo defensivo al operador y se compartió el reporte de velocidad mensual."],
  ["H-024", "Logística", 2, 3, 2, "qu", QU, NO, false, "Tres reclamos por mercancía faltante en entregas. Se respondió con un correo genérico y no se investigó la cadena de custodia. Apareció un cuarto faltante y el cliente cambió de proveedor."],
  ["H-025", "Alimentos", 0, 1, 1, "qu", QU, SI, true, "El cliente encontró la caja refrigerada sucia y con mal olor al recibir su producto. Se lavó y sanitizó la unidad, se creó una bitácora de limpieza firmada por el operador y se envió evidencia al cliente."],
  ["H-026", "Farmacéutico", 1, 2, 2, "qu", QU, SI, true, "Faltaban sellos de seguridad en dos embarques de medicamento controlado. Se cambió el proveedor de sellos, se agregó una foto obligatoria del sello en la entrega y no hubo más incidentes."],
  ["H-027", "Retail", 3, 2, 1, "qu", QU, SI, true, "Los gerentes de tienda decían que nadie contestaba el teléfono cuando el camión no llegaba. Se abrió un grupo de mensajería con el centro de monitoreo y respuesta en menos de 15 minutos."],
  ["H-028", "Químico", 0, 1, 3, "qu", QU, NO, false, "Derrame menor de un químico por un tambor mal sujetado. Se negó la responsabilidad al principio y el cierre tomó más de un mes. El área de seguridad del cliente vetó a la empresa."],
  ["H-029", "Manufactura", 1, 1, 0, "qu", QU, SI, true, "La unidad de personal llegó con el aire acondicionado descompuesto en temporada de calor. Se reparó en dos días, se prestó otra unidad mientras tanto y se llamó al jefe de recursos humanos del cliente para confirmar."],
  ["H-030", "Automotriz", 2, 2, 1, "qu", QU, SI, true, "Se reportaron asientos rotos y cinturones que no abrochaban en el transporte de personal. Se hizo inspección de toda la flota asignada, se corrigió en una semana y se dejó un checklist diario."],

  // ---------------- Satisfacción (NPS): trato, comunicación, percepción ----------------
  ["H-007", "Construcción", 6, 2, 2, "np", NP, NO, false, "La satisfacción bajó de 6 a 4 por trato del operador y retrasos. Solo se hizo una llamada sin plan concreto ni cambio de operador. El cliente buscó otro proveedor al vencer el contrato."],
  ["H-009", "Plásticos", 0, 1, 3, "np", NP, SI, true, "La satisfacción cayó tres puntos con la puntualidad estable. En la llamada el cliente explicó que un operador fue grosero con su personal de almacén. Se cambió al operador y se ofreció disculpa formal; la satisfacción se recuperó."],
  ["H-031", "Manufactura", 0, 0, 2, "np", NP, SI, true, "Sin quejas formales, pero la encuesta bajó dos puntos. En la llamada el cliente dijo que se enteraba de los cambios de unidad por sus propios empleados. Se acordó avisar cualquier cambio con 24 horas y la nota subió."],
  ["H-032", "Retail", 1, 0, 3, "np", NP, SI, true, "El nuevo gerente de compras del cliente no conocía el servicio y lo calificó mal. Se hizo una visita de presentación con indicadores del último semestre y la calificación regresó al nivel anterior."],
  ["H-033", "Alimentos", 2, 1, 2, "np", NP, NO, false, "La satisfacción bajó y se respondió con una encuesta más larga en lugar de una conversación. El cliente no contestó la encuesta y no renovó."],
  ["H-034", "Electrónica", 0, 0, 2, "np", NP, SI, true, "Los trabajadores del cliente se sentían inseguros en una parada oscura de noche. Se movió la parada a un punto iluminado y vigilado y se comunicó a todo el turno; la percepción mejoró."],
  ["H-035", "Farmacéutico", 1, 1, 2, "np", NP, SI, true, "El cliente pedía reportes de temperatura y se los mandaban en PDF una vez al mes. Se le dio acceso al tablero en tiempo real y su calificación subió dos puntos."],
  ["H-036", "Automotriz", 0, 0, 1, "np", NP, SI, true, "El operador de siempre se jubiló y el personal extrañaba su trato. Se presentó al nuevo operador en la planta y se hizo una semana de acompañamiento; la satisfacción se estabilizó."],
  ["H-037", "Minería", 3, 1, 3, "np", NP, NO, false, "Los mineros se quejaban de que el autobús iba lleno y algunos viajaban parados. Se les dijo que era temporal sin agregar unidad. La molestia creció y el sindicato pidió cambiar de proveedor."],

  // ---------------- Contrato por vencer ----------------
  ["H-006", "Logística", 2, 1, 1, "ct", CT, SI, true, "Contrato a 20 días de vencer con una queja reciente por un cambio de tarifa mal comunicado. Dirección comercial explicó el ajuste, ofreció revisión trimestral de tarifas y el cliente renovó."],
  ["H-012", "Minería", 4, 1, 1, "ct", CT, SI, true, "Contrato a 45 días de vencer con un retraso en cita de descarga. Se coordinaron ventanas de descarga con el cliente y se presentó una propuesta de renovación con indicadores mensuales. Renovó por dos años."],
  ["H-038", "Retail", 1, 0, 0, "ct", CT, SI, true, "El contrato vencía en 30 días y el cliente recibía cotizaciones de la competencia más baratas. Se presentó el ahorro por cero mermas del último año y la propuesta de rutas compartidas. Renovó al mismo precio."],
  ["H-039", "Manufactura", 0, 0, 1, "ct", CT, NO, false, "Se esperó a la última semana para hablar de renovación. El cliente ya había firmado con otro proveedor porque nadie le dio seguimiento."],
  ["H-040", "Alimentos", 2, 1, 1, "ct", CT, SI, true, "Contrato por terminar con un cliente que quería crecer a otra ciudad. La propuesta de renovación incluyó la nueva ruta con precio por volumen y el contrato creció."],
  ["H-041", "Químico", 1, 0, 0, "ct", CT, SI, true, "A 60 días del vencimiento se presentó un resumen de cumplimiento de seguridad y cero incidentes. El área de compras del cliente aprobó la renovación sin licitación."],
  ["H-042", "Electrónica", 3, 2, 2, "ct", CT, NO, false, "Se intentó renovar con un descuento sin resolver las quejas abiertas. El cliente respondió que el precio no era el problema y no renovó."],

  // ---------------- Volumen a la baja ----------------
  ["H-005", "Textil", 1, 0, 0, "vo", VO, SI, true, "El volumen de servicios bajó más de 20% sin quejas. Al preguntar, el cliente había cerrado un turno de su planta. Se ajustó la frecuencia de rutas al nuevo horario y se mantuvo la cuenta."],
  ["H-043", "Retail", 0, 0, 1, "vo", VO, SI, true, "El cliente pedía cada vez menos viajes. Resultó que estaba probando a otro transportista en una zona. Se ofreció una prueba de un mes en esa zona con mejores tiempos y se recuperaron los viajes."],
  ["H-044", "Alimentos", 1, 0, 0, "vo", VO, SI, true, "Bajaron los servicios porque el cliente empezó a mandar camiones más llenos. Se propuso una unidad de mayor capacidad que le ahorraba dinero y se mantuvo la relación."],
  ["H-045", "Manufactura", 0, 1, 1, "vo", VO, NO, false, "El volumen cayó 30% y nadie preguntó por qué durante tres meses. Cuando se llamó, el cliente ya había movido casi todo a la competencia."],
  ["H-046", "Construcción", 0, 0, 0, "vo", VO, SI, true, "Menos traslados de personal porque una obra terminó antes. Se preguntó por las próximas obras del cliente y se cotizó el transporte para la siguiente, que se ganó."],
  ["H-047", "Electrónica", 2, 0, 1, "vo", VO, SI, true, "El cliente redujo turnos por baja temporal de pedidos. Se acordó un esquema flexible de rutas por temporada en lugar de cancelar servicio."],

  // ---------------- Casos mixtos (varias señales a la vez) ----------------
  ["H-048", "Automotriz", 5, 3, 3, "qu", QU, SI, true, "Retrasos, trato descortés y una unidad sucia en el mismo mes. Se nombró a un responsable único de la cuenta, se cerraron las tres quejas con llamada al cliente y se mandó reporte semanal por dos meses."],
  ["H-049", "Farmacéutico", 3, 2, 2, "pu", PU, SI, true, "Entregas tarde a hospitales y una queja por temperatura. Se separó la ruta de hospitales de la de farmacias y se agregó monitoreo de temperatura. Cumplimiento arriba de la meta en tres semanas."],
  ["H-050", "Retail", 4, 4, 3, "ct", CT, NO, false, "Contrato a punto de vencer con cuatro quejas abiertas y puntualidad baja. Se mandó la propuesta de renovación sin plan de mejora. El cliente la rechazó."],
  ["H-051", "Minería", 2, 1, 2, "np", NP, SI, true, "La calificación bajó después de un incidente de seguridad menor en la mina. Se hizo una reunión con el área de seguridad del cliente, se presentó el plan de capacitación y la confianza se recuperó."],
  ["H-052", "Plásticos", 6, 2, 2, "pu", PU, SI, true, "El cliente cambió de ubicación de bodega y las rutas no se actualizaron. Se reprogramaron las paradas con el nuevo domicilio y se validó con el jefe de almacén."],
  ["H-053", "Textil", 0, 2, 1, "qu", QU, SI, true, "Quejas porque el operador no esperaba a los trabajadores que salían tarde del turno. Se acordó una tolerancia de 5 minutos documentada y se avisó a ambas partes."],
  ["H-054", "Logística", 1, 1, 2, "np", NP, SI, true, "El cliente se molestó porque el centro de monitoreo no le avisó de un accidente vial que retrasó la entrega. Se creó una alerta automática al cliente ante cualquier evento en ruta."],
  ["H-055", "Alimentos", 3, 3, 2, "qu", QU, NO, false, "Varias quejas por producto descongelado. Se culpó al cliente por abrir las puertas del andén. No se revisó el equipo de frío y las quejas continuaron hasta perder la cuenta."],
];
