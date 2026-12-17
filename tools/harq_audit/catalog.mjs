// Resolve the same TypeScript modules as the app, without generating a build on disk.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(new URL('../../', import.meta.url)),
  stdin: {
    contents: "export { WORKS, ERAS } from './src/data/catalog'; export { CODEX_DIRECTORY } from './src/data/codex';",
    resolveDir: fileURLToPath(new URL('../../', import.meta.url)),
  },
  bundle: true, write: false, platform: 'node', format: 'esm',
});
const data = Buffer.from(outputFiles[0].contents).toString('base64');
const { WORKS, ERAS, CODEX_DIRECTORY } = await import('data:text/javascript;base64,' + data);
process.stdout.write(JSON.stringify({
  obras: WORKS.map(({ id, title, architect, architectId, city, country, eraId, dateLabel, lat, lng }) =>
    ({ id, title, architect: architect.es, architectId, city: city.es, country: country.es, eraId, fecha: dateLabel.es, lat, lng })),
  epocas: ERAS.map(({ id, code, name }) => ({ id, code, nombre: name.es })),
  autores: CODEX_DIRECTORY.map(({ id, name }) => ({ id, name })),
}));
