// Renderiza cada bloco ```mermaid dos .md de docs/ em PNG (docs/img/<arquivo>-<n>-<titulo>.png).
//   node docs/ferramentas/mermaid_para_png.mjs <caminho/mermaid.min.js>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

process.env.PLAYWRIGHT_BROWSERS_PATH ||= 'D:/RStack/bin/playwright/browsers';
const { chromium } = createRequire('D:/RStack/bin/playwright/')('playwright');
const docs = path.resolve(import.meta.dirname, '..');
const mermaidJs = fs.readFileSync(path.resolve(process.argv[2]), 'utf8');
const saida = path.join(docs, 'img');
fs.mkdirSync(saida, { recursive: true });

const nav = await chromium.launch();
const pagina = await (await nav.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 })).newPage();
await pagina.setContent('<html><body style="margin:0;background:#fff"><div id="d"></div></body></html>');
await pagina.addScriptTag({ content: mermaidJs });
await pagina.evaluate(() => mermaid.initialize({ startOnLoad: false, theme: 'default', maxTextSize: 1e6, er: { useMaxWidth: false }, flowchart: { useMaxWidth: false }, class: { useMaxWidth: false } }));

for (const md of fs.readdirSync(docs).filter((f) => f.endsWith('.md'))) {
  const linhas = fs.readFileSync(path.join(docs, md), 'utf8').split(/\r?\n/);
  let titulo = '', n = 0, dentro = false, buf = [];
  for (const l of linhas) {
    if (!dentro && /^#{1,6} /.test(l)) titulo = l.replace(/^#+\s*/, '');
    if (!dentro && l.startsWith('```mermaid')) { dentro = true; buf = []; continue; }
    if (dentro && l.startsWith('```')) {
      dentro = false; n++;
      const slug = titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
      const nome = `${md.replace('.md', '')}-${String(n).padStart(2, '0')}-${slug}.png`;
      try {
        const svg = await pagina.evaluate(async (c) => (await mermaid.render('g' + Math.random().toString(36).slice(2), c)).svg, buf.join('\n'));
        await pagina.evaluate((s) => { document.getElementById('d').innerHTML = s; }, svg);
        await pagina.locator('#d svg').screenshot({ path: path.join(saida, nome) });
        console.log('ok', nome);
      } catch (e) { console.log('ERRO', nome, String(e).slice(0, 200)); }
      continue;
    }
    if (dentro) buf.push(l);
  }
}
await nav.close();
