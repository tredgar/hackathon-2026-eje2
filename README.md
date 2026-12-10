# Eje 2- Clientes en riesgo

## **Problema**
>La detección de clientes en riesto suele ser reactiva.

## **Reto**
>Diseñar una solución (con IA si ayuda) que detecte señales tempranas y siguiera acciones preventivas.

## **Para quien**
El sitema esta dirigiado a una empresa de logistica y transporte en este caso TRAXIÓN, principalmente para los 
 - **Ejecutivos de cuenta**, ya que son los encargados de la relación con uno o varios clientes 
 - **Atención a clientes**
 - **Operaciones** encargados de vigilar el correcto trabajo de entregas.

## **Funcionamiento**
El sistema muestra la información precargada sin posibilidad de agregar nuevos clientes, en ella se muestra varias secciones como:

 **Resumen General** 

Encontraras la información de los clientes, contratos a vencer y las alertas prioritarias
Para revisar el detalle del cliente basta con dar click sobre su tarjeta para mostrar la tarjeta de su información.

    - En ella encontraremos el detalle del cliente con una descripcion propia
    - Las métricas evaluadas con color diferente si se trata de un caso critico.
    - Ademas de dar una sugerencia de que hacer, quien y cuando la deberia hacer, finalmente el estado de la acción que puede ser "Pendiente, en curso o Hecha"
    -Finalmente en la ultima sección muestra las quejas o incidencias que ha tenido ese cliente, indicando el numero de incidencias en la parte superior.

**Clientes**

En la seccion de clientes podemos ver la lista de clientes buscando y aplicando filtros a los resultados de acuerdo a:
    -  Riesgo
    -  Alerta
    -  Orden

**Seguimiento** 
Aqui se visualiza el proceso que llevan los tareas y estas se dividen por 
    - Pendientes
    - En curso
    - Hechas
Podemos arrastrar iniciar desde el Boton de iniciar o arrastrando la tarea a la seccion correspondiente.

## **Prueba Demo**

1.Ingresar a la plataforma mediante el siguiente enlace: https://hackathon-2026-eje2-vercel.vercel.app/

## **Impacto esperado**
Que el sistema detecte señales de riesgo antes de que el cliente se valla, tomando en cuenta las métricas como 
- **Dias de contrato** tiempo restante para la renovación, para priorizar las cuentas próximas a vencer.
- **La puntualidad**  porcentaje de entregas a tiempo.
- **Quejas abiertas** cantidad y motivo.
- **Satisfacción (NPS)** cambios en la calificacion que da el cliente.
Esto permitiría actuar a tiempo, priorizando a los clientes en mayor riesgo, mejorar el servicio  y reducir la perdida de clientes.

## **Limitaciones**
1.-El tiempo limite para la entrega lo cual se limita a solo unas funciones.

2.-Horarios de compañeros la disponibilidad de cada integrante dificulta la coordinación.

3.-Los pocos datos son ficticios nos permite mostrar el funcionamiento pero no se valida con claridad la precisión.

4.-Se realiza con una IA limitada gratuita ya que tiene restricciones de uso y capacidad que puede limitar las prubas o funcionamiento correctamente (El limite para la version usada es de 200 millones de tokens gratuitos).

## **Bitácora de IA**
[Ver Bitacora](BITACORA.md)

