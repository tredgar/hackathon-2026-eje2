# **Bitacora de IA - EJE 2:CLIENTES EN RIESGO**

> promps utilizados en el proyecto

## Prompt 1: Selección de métricas

**Prompt** "Soy ejecutivo de cuenta de una empresa de logistica y transporte, dame las mestricas que se utilizaria para detectar clientes en riesgo, considerando su nivel de prioridad"

**Que devolvio**: La IA nos proporcionó 5 metricas principales para evaluar el riesgo de la cartera de clientes, nos quedamos solo con 4 metricas.

**Que rechazamos**: Rechazamos la metrica de volumen para limitarlo solo a 4 metricas.

## Prompt 2:Prototipo de la interfaz

Prompt: "Soy ejecutiva de cuenta en Traxión. Diseña una interfaz web de retención ('Radar de clientes') con tres vistas: Resumen general, Clientes y Seguimiento tipo Kanban. Incluye panel lateral de detalle por cliente con métricas comparativas, acciones sugeridas y redacción de mensajes."

**Qué devolvió**: Una interfaz en modo oscuro con 4 tarjetas KPI, lista de clientes con barra de progreso lineal para el puntaje, tablero Kanban operable solo con botones y un panel lateral con 3 métricas (puntualidad, NPS y contrato), sin iconografía ni logotipos.

**Qué corregimos**: Cambiamos a tema claro de alto contraste manteniendo la barra superior oscura de Traxión, incorporamos iconos vectoriales y avatares ilustrados por industria, agregamos el selector de ordenamiento y limpieza rápida de filtros en Clientes, habilitamos Drag & Drop en el Kanban, botón de copiado rápido y captura de quejas en vivo dentro del panel lateral.

**Qué rechazamos**: La IA proponía una pantalla saturada tipo "torre de control" oscura con gráficas de dispersión de burbujas y alertas flotantes en tiempo real. Lo rechazamos porque abruma al ejecutivo de cuenta; en su lugar, priorizamos tarjetas limpias con jerarquía visual clara, badges de riesgo escaneables y un panel lateral enfocado en una sola acción concreta por cliente.


## Prompt 3: Base de datos vectorial e IA (Claude)

Al equipo ya le funciona el esqueleto de la app (React + Supabase). Quiero agregar una base de datos vectorial y el uso de IA. La base vectorial debe guardar casos históricos ficticios de clientes con problemas y cómo se resolvieron, y encontrar los casos parecidos a cada cliente en riesgo. La IA debe usar esos casos para recomendar qué hacer y redactar el mensaje al cliente. Si en la base no hay soluciones que hayan funcionado, que dé recomendaciones generales marcadas como no probadas y enfocadas en empresas de logística y transporte como Traxión."

 Usa Supabase con pgvector como base vectorial, Voyage AI para convertir los casos en vectores y Claude (Anthropic) para generar las recomendaciones y los mensajes. Se crearon 55 casos históricos ficticios y dos funciones en Supabase (sugerir-mensaje y buscar-casos), para que las llaves de la IA nunca estén en el navegador.

**Aceptamos que la IA:**
Muestre en la ficha del cliente los casos parecidos y qué funcionó y qué no.
Opine sobre la acción recomendada (la confirme o sugiera otra respaldada por un caso).
Dé recomendaciones generales no probadas, con el área responsable, cuando ningún caso parecido funcionó.
Redacte el mensaje sugerido para el cliente.
Compare la búsqueda por palabras contra la búsqueda por significado en el buscador de casos.

**Rechazamos** que la IA calcule el puntaje de riesgo o decida la acción oficial: eso lo siguen haciendo las reglas del equipo, porque son siempre iguales y explicables. También limitamos a la IA para que no invente cifras, no ofrezca descuentos, no envíe mensajes por sí sola y no reciba el nombre del cliente. Si la IA o la búsqueda vectorial fallan, la app sigue funcionando con plantillas y casos por reglas.