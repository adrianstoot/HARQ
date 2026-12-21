// Keep the interactive distribution separate from the small atlas model.
// Both documents must share an origin to return the visitor's last coordinates.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const revision = 'e27dddf0d6290f79d36af8daf22a664bb6101881';
const url = 'https://github.com/adrianstoot/rodas.git';
const source = 'tmp/rodas-source';
const dest = 'public/rodas';
const stamp = join(dest, 'revision.txt');
// Prime the texture decoder and the largest late requests while the engine
// initializes. Keep these hints in the walk document, never in the globe.
const preload = [
  ['fetch', 'packed/basis_transcoder.js'],
  ['fetch', 'packed/basis_transcoder.wasm'],
  ['image', 'pbr/fossil-Diffuse.webp'],
  ['image', 'pbr/leaves4k-diff.jpg'],
  ['image', 'pbr/leaves4k-nor_gl.jpg'],
  ['image', 'pbr/chiton.webp'],
].map(([as, path]) => `<link rel="preload" as="${as}" crossorigin="anonymous" fetchpriority="low" href="./${path}">`).join('\n');
const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8' }).trim();

function prepare() {
  if (existsSync(stamp) && readFileSync(stamp, 'utf8') === revision &&
      existsSync(join(dest, 'index.html')) && existsSync(join(dest, 'packed/helios.bin')) &&
      readFileSync(join(dest, 'index.html'), 'utf8').includes(preload)) return;

  if (!existsSync(join(source, '.git'))) {
    mkdirSync(source, { recursive: true });
    git('init', '--quiet');
  }
  if (!existsSync(join(source, 'index.html'))) {
    git('fetch', '--depth=1', url, revision);
    git('checkout', '--detach', revision);
  }
  if (git('rev-parse', 'HEAD') !== revision || git('status', '--porcelain')) {
    throw new Error('Expected a clean checkout of adrianstoot/rodas at ' + revision + ' in ' + source);
  }

  mkdirSync(dest, { recursive: true });
  for (const name of git('ls-files', '-z').split('\0')) {
    if (!name || name.startsWith('.')) continue;
    cpSync(join(source, name), join(dest, name));
  }
  const page = join(dest, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8').replace('</head>', preload + '\n</head>'));
  writeFileSync(stamp, revision);
}
prepare();
