import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const artigos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artigos' }),
  schema: z.object({
    titulo: z.string(),
    subtitulo: z.string().optional(),
    data: z.coerce.date(),
    categoria: z.enum(['Arquitetura', 'Urbanismo', 'Patrimônio', 'Design de Interiores', 'Meio Ambiente', 'Arte']),
    capa: z.string().optional(),
    capaAlt: z.string().optional(),
    credito: z.string().optional(),
    ficha: z.array(z.object({ rotulo: z.string(), valor: z.string() })).optional(),
    resumo: z.string(),
  }),
});
export const collections = { artigos };
