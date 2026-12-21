import { createServer } from 'vite';
import { writeFile } from 'node:fs/promises';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { MAPPED_WORKS } = await server.ssrLoadModule('/src/data/catalog.ts');
  await writeFile('tmp/image-catalog.json', JSON.stringify(MAPPED_WORKS.map(w => ({
    id: w.id, title: w.title.en, es: w.title.es, image: w.image,
    secondaryImages: w.secondaryImages ?? [], diagram: Boolean(w.study?.diagram),
  }))));
} finally {
  await server.close();
}
