// Junta tudo num único HTML que abre sem servidor.
//   npm run build           -> dist/index.html (versão pública)
//   npm run build:pessoal   -> deck-3d.html, com os dados de pessoal/particular.js
const { build } = require('esbuild'), fs = require('fs'), path = require('path');

const raiz = path.join(__dirname, '..'), pessoal = process.argv.includes('--pessoal');
const particular = path.join(raiz, 'pessoal', 'particular.js');
const saida = path.join(raiz, pessoal ? 'deck-3d.html' : 'dist/index.html');

// Na versão pessoal, quem importa particular.js recebe o arquivo da pasta pessoal/
const trocaDados = {
  name: 'dados-pessoais',
  setup(b) { b.onResolve({ filter: /\/particular\.js$/ }, () => ({ path: particular })); },
};

async function montar() {
  if (pessoal && !fs.existsSync(particular)) throw new Error('Falta pessoal/particular.js. Copie src/particular.js para lá e preencha.');
  const r = await build({
    entryPoints: [path.join(raiz, 'src', 'principal.js')], bundle: true, minify: true, write: false,
    format: 'iife', target: 'es2021', legalComments: 'none', plugins: pessoal ? [trocaDados] : [],
  });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = fs.readFileSync(path.join(raiz, 'src', 'modelo.html'), 'utf8').replace('/*__JS__*/', () => js);
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, html);
  console.log(`${path.relative(raiz, saida)} pronto (${Math.round(html.length / 1024)} KB)`);
}

montar().catch(e => { console.error(e.message); process.exit(1); });
