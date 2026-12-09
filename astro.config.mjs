import { defineConfig } from 'astro/config';
import partytown from '@astrojs/partytown';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://pablomeleroalonso.me',
  compressHTML: true,
  markdown: {
    // El tema por defecto (github-dark) deja los comentarios en 3,04:1 sobre el fondo; este llega a AA (Q03).
    shikiConfig: {
      theme: 'github-dark-high-contrast',
      transformers: [
        {
          // El meta de un bloque (```text copy) lo ve Shiki en build pero no llega al HTML:
          // lo trasladamos a `data-copy` para que el script del artículo lo lea.
          pre(node) {
            const meta = this.options.meta?.__raw ?? '';
            if (meta.split(/\s+/).includes('copy')) node.properties['data-copy'] = '';
          },
        },
      ],
    },
  },
  redirects: {
    '/gamification/test-memoria.html': '/lab/test-memoria',
    '/skills/jira-tooling': '/skills/atlassian-tooling',
    '/skills/python-ml': '/skills/python',
    '/skills/ml-e-ia-en-google-cloud': '/skills/google-cloud-platform',
  },
  integrations: [
    mdx(),
    partytown({
      config: {
        forward: ['dataLayer.push'],
      },
    }),
  ],
});
