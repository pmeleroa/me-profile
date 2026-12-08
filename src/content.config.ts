import { defineCollection, z, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { assignTraining } from './utils/training';

const seriesCollection = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/series' }),
  schema: z.object({
    title: z.string(),
    description: z.string().min(1),
    image: z.string().startsWith('/').optional(),
    // true = serie cerrada: su parte publicada más alta es la última parte.
    complete: z.boolean().default(false),
    parts: z
      .array(z.object({ title: z.string().min(1), summary: z.string().min(1) }))
      .min(1),
  }),
});

const kebabId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'id en kebab-case');
const dateSchema = z.object({
  year: z.number().int().min(1950).max(2100),
  month: z.number().int().min(1).max(12).optional(),
});
const stopFields = {
  id: kebabId,
  title: z.string().min(1),
  org: z.string().min(1),
  // Vacío o ausente se publica como «Pendiente».
  text: z.string().optional(),
  tags: z.array(z.string().min(1)).default([]),
};
const dateKey = (d: { year: number; month?: number }) => d.year * 12 + (d.month ?? 1) - 1;

const experienceCollection = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/experience' }),
  schema: z
    .object({
      label: z.string().min(1),
      headline: z.string().min(1),
      intro: z.string().min(1),
      sectors: z
        .array(z.object({ id: kebabId, label: z.string().min(1), texture: z.enum(['rayada', 'lisa']) }))
        .min(1),
      domains: z
        .array(
          z.object({
            id: z.string().regex(/^[A-Z]{2,3}$/, 'abreviatura en mayúsculas'),
            name: z.string().min(1),
            color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color #RRGGBB'),
            from: kebabId,
            until: kebabId.optional(),
          }),
        )
        .min(1),
      formation: z
        .array(
          z.object({
            ...stopFields,
            kind: z.enum(['titulacion', 'certificacion', 'curso']),
            date: dateSchema,
          }),
        )
        .min(1),
      roles: z
        .array(
          z.object({
            ...stopFields,
            start: dateSchema,
            sector: kebabId,
            current: z.boolean().default(false),
          }),
        )
        .min(1),
      // Formación complementaria: el rol se calcula por fecha (design.md, D9).
      training: z
        .array(
          z.object({
            title: z.string().min(1),
            org: z.string().min(1),
            kind: z.enum(['certificacion', 'curso']),
            date: dateSchema,
            hours: z.number().int().positive().optional(),
            role: kebabId.optional(),
          }),
        )
        .default([]),
      final: z.object({
        title: z.string().min(1),
        cta: z.object({ label: z.string().min(1), href: z.string().startsWith('/') }),
      }),
    })
    .superRefine((d, ctx) => {
      const fail = (path: (string | number)[], message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path, message });

      const ids = new Map<string, string>();
      [...d.formation.map((s, i) => ['formation', i, s.id] as const), ...d.roles.map((s, i) => ['roles', i, s.id] as const)].forEach(
        ([list, i, id]) => {
          if (ids.has(id)) fail([list, i, 'id'], `id repetido: «${id}»`);
          ids.set(id, list);
        },
      );

      const roleIdx = new Map(d.roles.map((r, i) => [r.id, i]));
      const sectorIds = new Set(d.sectors.map((s) => s.id));
      d.roles.forEach((r, i) => {
        if (!sectorIds.has(r.sector)) fail(['roles', i, 'sector'], `sector inexistente: «${r.sector}»`);
        if (i > 0 && dateKey(r.start) < dateKey(d.roles[i - 1].start))
          fail(['roles', i, 'start'], `«${r.id}» empieza antes que «${d.roles[i - 1].id}»`);
      });
      d.formation.forEach((s, i) => {
        if (i > 0 && dateKey(s.date) < dateKey(d.formation[i - 1].date))
          fail(['formation', i, 'date'], `«${s.id}» es anterior a «${d.formation[i - 1].id}»`);
      });

      const current = d.roles.filter((r) => r.current).length;
      if (current !== 1) fail(['roles'], `debe haber exactamente un rol actual y hay ${current}`);

      d.training.forEach((t, i) => {
        const res = assignTraining(d.roles, t);
        if ('error' in res)
          fail(['training', i, t.role !== undefined && !res.error.includes('anterior') ? 'role' : 'date'], `«${t.title}»: ${res.error}`);
      });

      d.domains.forEach((dom, i) => {
        const from = roleIdx.get(dom.from);
        if (from === undefined) fail(['domains', i, 'from'], `dominio ${dom.id}: el rol «${dom.from}» no existe`);
        if (dom.until !== undefined) {
          const until = roleIdx.get(dom.until);
          if (until === undefined) fail(['domains', i, 'until'], `dominio ${dom.id}: el rol «${dom.until}» no existe`);
          else if (from !== undefined && until <= from)
            fail(['domains', i, 'until'], `dominio ${dom.id}: «until» no es posterior a «from»`);
        }
      });
    }),
});

const blogCollection = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.date(),
    updatedDate: z.date().optional(),
    category: z.enum(['Opinión', 'Análisis', 'Guía', 'Recursos']),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    ctaLabel: z.string().optional(),
    ctaText: z.string().optional(),
    ctaHref: z.string().optional(),
    draft: z.boolean().default(false),
    series: z
      .object({
        id: reference('series'),
        part: z.number().int().positive(),
      })
      .optional(),
    demo: z
      .object({
        slug: z.string(),
        label: z.string().default('Demo interactiva'),
      })
      .optional(),
  }),
});

export const collections = {
  experience: experienceCollection,
  series: seriesCollection,
  blog: blogCollection,
};
  