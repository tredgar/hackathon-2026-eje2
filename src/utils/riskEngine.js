export const NIVELES = ["bajo", "medio", "alto"];
export const CLASES_RIESGO = ["l", "m", "h"];

export function iniciales(nombre) {
  return nombre.split(" ").slice(0, 2).map((w) => w[0]).join("");
}

export function haceDias(d) {
  return d === 0 ? "Hoy" : d === 1 ? "Hace 1 día" : `Hace ${d} días`;
}

export function evaluarRiesgo(c) {
  const q = c.qs.length;
  const pd = c.p0 - c.p;
  const nd = c.n0 - c.nps;

  const ct = c.days <= 30 ? 25 : c.days <= 90 ? 18 : c.days <= 180 ? 8 : 0;
  const pu = Math.min(25, (pd >= 5 ? 25 : pd >= 3 ? 15 : pd >= 1 ? 6 : 0) + (c.p < 90 ? 5 : 0));
  const np = nd >= 3 ? 20 : nd >= 2 ? 12 : nd >= 1 ? 5 : 0;
  const qu = q >= 3 ? 20 : q === 2 ? 12 : q === 1 ? 5 : 0;
  const vo = c.vol === null ? 0 : c.vol <= -20 ? 15 : c.vol <= -10 ? 8 : 0;

  const s = [
    { k: "ct", pts: ct },
    { k: "pu", pts: pu },
    { k: "np", pts: np },
    { k: "qu", pts: qu },
    { k: "vo", pts: vo },
  ];

  let tot = Math.min(100, ct + pu + np + qu + vo);
  let forced = false;

  if (c.days <= 30 && q >= 1 && tot < 60) {
    tot = 60;
    forced = true;
  }

  const lvl = tot >= 60 ? 2 : tot >= 30 ? 1 : 0;
  s.sort((a, b) => b.pts - a.pts);
  const key = forced ? "ct" : s[0].pts ? s[0].k : null;

  const ACCIONES = {
    pu: ["Reunión con plan de recuperación de puntualidad", "Gerente de Operaciones y Ejecutivo de cuenta"],
    qu: ["Cerrar las quejas abiertas y confirmar con el cliente", "Servicio al Cliente"],
    np: ["Llamada para entender por qué bajó la satisfacción", "Ejecutivo de cuenta"],
    ct: ["Abrir la conversación de renovación con una propuesta de valor", "Dirección Comercial y Ejecutivo de cuenta"],
    vo: ["Preguntar por qué el cliente usa menos el servicio", "Ejecutivo de cuenta"],
  };

  return {
    tot,
    lvl,
    s,
    key,
    act: lvl ? ACCIONES[key] : ["Seguimiento mensual, sin acción especial", "Ejecutivo de cuenta"],
    dias: lvl === 2 ? (c.days <= 30 ? 2 : 5) : lvl === 1 ? 15 : 30,
    q,
  };
}

export function generarFraseResumen(c, r) {
  const P = {
    pu: "la puntualidad disminuyó",
    np: "la satisfacción bajó",
    qu: r.q === 1 ? "existe 1 queja abierta" : `existen ${r.q} quejas abiertas`,
    ct: "el contrato vence pronto",
    vo: "bajó el volumen de servicio",
  };
  const t = r.s.filter((x) => x.pts > 0).slice(0, 2).map((x) => P[x.k]);
  if (!t.length) return "Sin señales de alerta.";
  const s = t.join(" y ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

export function generarPlantillaFallback(c, r) {
  if (!r.lvl) return "Cuenta estable. Mantener el seguimiento mensual.";
  const t = `Hola, equipo de ${c.n}: queremos revisar juntos cómo va el servicio. `;
  const M = {
    pu: `La puntualidad bajó de ${c.p0}% a ${c.p}% y queremos presentarles un plan para recuperarla. `,
    qu: `Tienen ${r.q} queja(s) abierta(s) y queremos cerrarlas con ustedes. `,
    np: `Su satisfacción bajó de ${c.n0} a ${c.nps} y queremos escuchar qué mejorar. `,
    ct: `Su contrato vence en ${c.days} días y queremos platicar cómo seguir creciendo juntos. `,
    vo: "Vimos menos servicios en los últimos meses y queremos entender si cambió su necesidad. ",
  };
  return `${t}${M[r.key]}¿Podemos agendar una llamada en los próximos ${r.dias} días?`;
}