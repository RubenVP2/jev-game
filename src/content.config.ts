import {defineCollection} from 'astro:content';
import {glob} from 'astro/loaders';
import {z} from 'astro/zod';

// Un article par épisode : episodes/NNN-slug/article.md du dépôt des vidéos (skill « article »),
// récupéré dans contenu/ par scripts/contenu.mjs.
// Le reste (numéro, source, statut, verdict, date) vient des fichiers de l'épisode.
const articles = defineCollection({
  loader: glob({pattern: '*/article.md', base: './contenu/episodes', generateId: ({entry}) => entry.split('/')[0]}),
  // Les limites (titre ≤ 65, description 80 à 165) sont vérifiées dans src/lib/episodes.ts :
  // un article hors limites est écarté avec un avertissement, au lieu de casser tout le blog.
  schema: z.object({
    titre: z.string(),
    description: z.string(),
  }),
});

export const collections = {articles};
