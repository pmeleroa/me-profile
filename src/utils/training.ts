// Asignación de la formación complementaria a un rol (design.md, D9).
// Módulo puro y sin dependencias: lo usan el schema (validación) y buildExperience (valores derivados).
type Dt = { year: number; month?: number };
type RoleLike = { id: string; start: Dt };
type TrainingLike = { date: Dt; role?: string };

const key = (d: Dt) => d.year * 12 + (d.month ?? 1) - 1;

// Rango [from, to] en meses que ocupa un elemento: un punto si trae mes, el año entero si no.
const span = (d: Dt): [number, number] => (d.month ? [key(d), key(d)] : [d.year * 12, d.year * 12 + 11]);

// Periodo de un rol: desde su inicio hasta el inicio del siguiente (el actual no tiene fin).
const period = (roles: RoleLike[], i: number): [number, number] => [
  key(roles[i].start),
  i + 1 < roles.length ? key(roles[i + 1].start) - 1 : Infinity,
];

export type Assignment = { role: string } | { error: string };

export function assignTraining(roles: RoleLike[], item: TrainingLike): Assignment {
  const [from, to] = span(item.date);
  const overlapping = roles.filter((_, i) => {
    const [a, b] = period(roles, i);
    return from <= b && to >= a;
  });

  if (item.role !== undefined) {
    const role = roles.find((r) => r.id === item.role);
    if (!role) return { error: `el rol «${item.role}» no existe` };
    if (!overlapping.some((r) => r.id === role.id))
      return { error: `la fecha del elemento no cae en el periodo de «${role.id}»` };
    return { role: role.id };
  }

  if (to < key(roles[0].start)) return { error: 'es anterior al inicio del primer rol: va en «formation»' };
  const straddlesFirst = from < key(roles[0].start);
  if (overlapping.length === 1 && !straddlesFirst) return { role: overlapping[0].id };
  return { error: 'su año cruza un cambio de rol: indica «role» o el mes' };
}
