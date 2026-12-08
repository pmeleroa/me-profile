// Valores derivados de la colección `experience` (ver openspec/changes/redesign-experience-metro-map/design.md, D2).
// Función pura: el componente solo dibuja lo que devuelve.
import type { CollectionEntry } from 'astro:content';
import { assignTraining } from './training';

export type ExperienceData = CollectionEntry<'experience'>['data'];
type Role = ExperienceData['roles'][number];
type Formation = ExperienceData['formation'][number];
type Dt = { year: number; month?: number };

export type SegmentKind =
  | 'tube' // tramo de formación: de su estación hasta que se une a la carrera
  | 'tube-end' // último tramo del tubo, antes de la curva que lo une a la vía
  | 'tube-dotted' // la línea de formación sin hito: continúa punteada
  | 'road' // vía de la carrera (el tono sale del sector)
  | 'road-service' // vía hacia la estación final
  | 'focus'
  | 'baggage'
  | 'service';

export interface Segment {
  kind: SegmentKind;
  texture?: 'rayada' | 'lisa'; // textura del sector (solo en la vía de la carrera)
}

export interface Lane {
  id: string;
  color?: string;
  top: Segment | null; // tramo que llega a la fila
  bottom: Segment | null; // tramo que sale de la fila
  dot: 'stop' | 'current' | null;
}

export interface TrainingItem {
  title: string;
  org: string;
  dateLabel: string;
  kindLabel: string;
  hours?: number;
}

export interface Row {
  id: string;
  type: 'formation' | 'role' | 'final';
  title: string;
  org?: string;
  dateLabel?: string;
  kindLabel: string; // «Formación · Titulación», «Consultoría»…
  text?: string;
  tags: string[];
  current: boolean;
  duration?: string; // cota del tramo que sale de un rol
  longest: boolean;
  focus: { id: string; name: string; color: string }[]; // dominios en foco (roles)
  badges: { id: string; color: string }[]; // dominios que entran en esta fila
  training: TrainingItem[]; // formación complementaria asignada al rol (D9)
  joinFormation: boolean; // un tramo de formación se une a la vía de la carrera en esta fila
  lanes: Lane[];
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const KIND_LABEL = { titulacion: 'Titulación', certificacion: 'Certificación', curso: 'Curso' } as const;

const TRAINING_KIND = { certificacion: 'Certificación', curso: 'Curso' } as const;

const key = (d: Dt) => d.year * 12 + (d.month ?? 1) - 1;
const dateLabel = (d: Dt) => (d.month ? `${MONTHS[d.month - 1][0].toUpperCase()}${MONTHS[d.month - 1].slice(1)} ${d.year}` : String(d.year));

function durationLabel(a: Dt, b: Dt): { text: string; months: number } {
  const months = key(b) - key(a);
  if (months < 12) return { text: `${months} ${months === 1 ? 'mes' : 'meses'}`, months };
  // Desde un año, se redondea al medio año más cercano: 17 meses es «1 año y medio», no «1 año».
  const halves = Math.round(months / 6);
  const years = Math.floor(halves / 2);
  return { text: `${years} ${years === 1 ? 'año' : 'años'}${halves % 2 ? ' y medio' : ''}`, months };
}

export function buildExperience(data: ExperienceData, now: Date = new Date()) {
  const sectorById = new Map(data.sectors.map((s) => [s.id, s]));
  const roleIdx = new Map(data.roles.map((r, i) => [r.id, i]));

  type Stop = { type: 'formation'; item: Formation; date: Dt } | { type: 'role'; item: Role; date: Dt };
  const stops: Stop[] = [
    ...data.formation.map((item) => ({ type: 'formation' as const, item, date: item.date })),
    ...data.roles.map((item) => ({ type: 'role' as const, item, date: item.start })),
  ].sort((a, b) => key(a.date) - key(b.date) || (a.type === b.type ? 0 : a.type === 'formation' ? -1 : 1));

  const finalIdx = stops.length;
  const rowOfRole = new Map<string, number>();
  stops.forEach((s, i) => s.type === 'role' && rowOfRole.set(s.item.id, i));
  const rowIdxOfRoleOrder = data.roles.map((r) => rowOfRole.get(r.id)!);
  const currentRole = data.roles.find((r) => r.current)!;
  const currentRow = rowOfRole.get(currentRole.id)!;
  const firstRoleRow = rowIdxOfRoleOrder[0];

  // Cotas: solo entre roles consecutivos; el tramo del rol actual es «En curso».
  const cotas = new Map<string, { text: string; months: number }>();
  data.roles.forEach((r, i) => {
    const next = data.roles[i + 1];
    cotas.set(r.id, next ? durationLabel(r.start, next.start) : { text: 'En curso', months: -1 });
  });
  const longestMonths = Math.max(...[...cotas.values()].map((c) => c.months));

  // Cada hito de formación es un tramo propio: empieza en su fila y termina uniéndose a la vía
  // de la carrera en el primer rol que viene después (rows [inicio, fin) llevan tubo por debajo).
  const mergeRows = new Set<number>();
  const tubeBottom = new Set<number>();
  stops.forEach((st, i) => {
    if (st.type !== 'formation') return;
    const m = stops.findIndex((x, k) => k > i && x.type === 'role');
    if (m === -1) return;
    mergeRows.add(m);
    for (let r = i; r < m; r++) tubeBottom.add(r);
  });

  const firstFormationRow = stops.findIndex((x) => x.type === 'formation');

  const laneIds = ['F', 'V', ...data.domains.map((d) => d.id)];
  const seg = (kind: SegmentKind, texture?: 'rayada' | 'lisa'): Segment => ({ kind, texture });

  // Segmento de un carril entre la fila a y la fila a+1 (a en 0..finalIdx-1).
  const between = (lane: string, a: number): Segment | null => {
    if (lane === 'F') return tubeBottom.has(a) ? seg('tube') : a >= firstFormationRow ? seg('tube-dotted') : null;
    if (lane === 'V') {
      if (a < firstRoleRow) return null;
      if (a >= currentRow) return seg('road-service');
      // sector del rol más reciente (el que sale de la fila anterior a a+1)
      let last: Role = data.roles[0];
      for (const r of data.roles) if (rowOfRole.get(r.id)! <= a) last = r;
      return seg('road', sectorById.get(last.sector)?.texture);
    }
    const dom = data.domains.find((d) => d.id === lane)!;
    const from = rowIdxOfRoleOrder[roleIdx.get(dom.from)!];
    const until = dom.until ? rowIdxOfRoleOrder[roleIdx.get(dom.until)!] : undefined;
    if (a < from) return null;
    if (until === undefined) return a < currentRow ? seg('focus') : seg('service');
    if (a < until) return seg('focus');
    return a < currentRow ? seg('baggage') : null;
  };

  // Formación complementaria por rol, en orden cronológico (empate: orden del YAML).
  const trainingByRole = new Map<string, TrainingItem[]>();
  data.training
    .map((t, order) => ({ t, order }))
    .sort((a, b) => key(a.t.date) - key(b.t.date) || a.order - b.order)
    .forEach(({ t }) => {
      const res = assignTraining(data.roles, t);
      if ('error' in res) throw new Error(`training «${t.title}»: ${res.error}`);
      const list = trainingByRole.get(res.role) ?? [];
      list.push({ title: t.title, org: t.org, dateLabel: dateLabel(t.date), kindLabel: TRAINING_KIND[t.kind], hours: t.hours });
      trainingByRole.set(res.role, list);
    });

  const colorOf = (id: string) => data.domains.find((d) => d.id === id)?.color;

  const rows: Row[] = stops.map((s, i) => {
    const isRole = s.type === 'role';
    const role = isRole ? (s.item as Role) : undefined;
    const roleOrder = role ? roleIdx.get(role.id)! : -1;
    const focus = role
      ? data.domains.filter((d) => {
          const from = roleIdx.get(d.from)!;
          const until = d.until ? roleIdx.get(d.until)! : Infinity;
          return from <= roleOrder && roleOrder < until;
        })
      : [];
    const cota = role ? cotas.get(role.id) : undefined;
    const lanes: Lane[] = laneIds.map((id) => ({
      id,
      color: colorOf(id),
      top: i === 0 ? null : between(id, i - 1),
      bottom: between(id, i),
      dot: null,
    }));
    const lane = (id: string) => lanes.find((l) => l.id === id)!;
    if (mergeRows.has(i) && lane('F').top?.kind === 'tube') lane('F').top = seg('tube-end');
    if (!isRole) lane('F').dot = 'stop';
    else {
      lane('V').dot = role!.current ? 'current' : 'stop';
    }
    return {
      id: s.item.id,
      type: s.type,
      title: s.item.title,
      org: s.item.org,
      dateLabel: dateLabel(s.date),
      kindLabel: isRole
        ? (sectorById.get(role!.sector)?.label ?? '')
        : `Formación · ${KIND_LABEL[(s.item as Formation).kind]}`,
      text: s.item.text?.trim() || undefined,
      tags: s.item.tags,
      current: !!role?.current,
      duration: cota?.text,
      longest: !!cota && cota.months === longestMonths,
      focus: focus.map((d) => ({ id: d.id, name: d.name, color: d.color })),
      badges: isRole ? data.domains.filter((d) => d.from === role!.id).map((d) => ({ id: d.id, color: d.color })) : [],
      training: role ? (trainingByRole.get(role.id) ?? []) : [],
      joinFormation: mergeRows.has(i),
      lanes,
    };
  });

  // Fila final: los carriles que siguen llegan en discontinuo y terminan.
  const finalLanes: Lane[] = laneIds.map((id) => ({
    id,
    color: colorOf(id),
    top: between(id, finalIdx - 1),
    bottom: null,
    dot: null,
  }));

  const years = now.getFullYear() - data.roles[0].start.year;
  return {
    years,
    stations: data.roles.length,
    rows,
    finalLanes,
    laneIds,
    currentId: currentRole.id,
    domains: data.domains,
    sectors: data.sectors,
  };
}
