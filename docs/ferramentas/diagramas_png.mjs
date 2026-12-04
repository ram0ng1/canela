// Gera (1) o modelo lógico no visual do MySQL Workbench (Figura 25 do TCC) por módulo, a partir de schema.json;
// (2) um diagrama de caso de uso UML por UC (Figura 20 do TCC), a partir de casos-de-uso.md.
//   node docs/ferramentas/diagramas_png.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.PLAYWRIGHT_BROWSERS_PATH ||= 'D:/RStack/bin/playwright/browsers';
const { chromium } = createRequire('D:/RStack/bin/playwright/')('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const docs = path.resolve(aqui, '..');
const esquema = JSON.parse(fs.readFileSync(path.join(aqui, 'schema.json'), 'utf8')).tabelas;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const navegador = await chromium.launch();
async function png(svg, w, h, saida) {
  const pag = await (await navegador.newContext({ viewport: { width: Math.ceil(w), height: Math.ceil(h) }, deviceScaleFactor: 2 })).newPage();
  await pag.setContent(`<html><body style="margin:0;background:#fff">${svg}</body></html>`);
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  await pag.screenshot({ path: saida });
  await pag.close();
}

// ---------- 1. Modelo lógico estilo Workbench ----------
const MODULOS = [
  ['01-nucleo', 'Núcleo: rascunhos, revisões, favoritos, estatísticas, links e push',
    ['canela_drafts', 'canela_post_revisions', 'canela_bookmarks', 'canela_me_too', 'canela_topic_views', 'canela_topic_view_stats', 'canela_user_visits', 'canela_links', 'canela_link_clicks', 'canela_push_subscriptions']],
  ['02-distintivos', 'Distintivos (badges)', ['canela_badge_groupings', 'canela_badge_types', 'canela_badges', 'canela_user_badges']],
  ['03-chat', 'Chat', ['canela_channel_types', 'canela_chat_channels', 'canela_chat_memberships', 'canela_chat_threads', 'canela_chat_thread_memberships', 'canela_chat_messages', 'canela_chat_mentions', 'canela_chat_pins', 'canela_chat_reactions', 'canela_chat_uploads', 'canela_dialog_events']],
  ['04-ia-traducao', 'Assistente de IA e tradução', ['canela_locales', 'canela_ai_conversations', 'canela_ai_messages', 'canela_assistant_pending', 'canela_ai_summaries', 'canela_ai_embeddings', 'canela_ai_usage', 'canela_ai_translation_usage', 'canela_ai_post_locales', 'canela_ai_post_translations', 'canela_ai_title_translations', 'canela_ai_page_translations']],
  ['05-convites-eventos-relatos', 'Convites, eventos, relatos e modelos', ['canela_invites', 'canela_invite_redemptions', 'canela_event_types', 'canela_invitee_statuses', 'canela_events', 'canela_event_invitees', 'canela_bug_report_kinds', 'canela_bug_report_statuses', 'canela_bug_reports', 'canela_templates', 'canela_template_tag', 'canela_system_messages']],
];
const usados = new Set(MODULOS.flatMap((m) => m[2]));
const faltam = Object.entries(esquema).filter(([n, t]) => !t.core && !usados.has(n)).map(([n]) => n);
if (faltam.length) console.log('SEM MÓDULO:', faltam.join(', '));

const tipo = (t) => {
  t = t.replace(/ unsigned/, '').replace(/^(tinyint|smallint|mediumint|int|bigint)\((\d+)\)/, (m, a, n) => (a === 'tinyint' && n === '1' ? 'TINYINT(1)' : a.toUpperCase()));
  return /^[a-z]/.test(t) ? t.toUpperCase().replace(/ /g, ' ') : t;
};
const LH = 22, CAB = 28, LARG = 270;
const colCore = { users: ['id', 'username'], discussions: ['id', 'title'], posts: ['id', 'discussion_id'], tags: ['id', 'name'], groups: ['id', 'name_singular'] };

for (const [arq, titulo, lista] of MODULOS) {
  const nomes = [...lista];
  for (const n of lista) for (const f of esquema[n].fks) if (!nomes.includes(f.tabela) && esquema[f.tabela]) nomes.push(f.tabela);
  const cores = nomes.filter((n) => esquema[n].core);
  const proprias = nomes.filter((n) => !esquema[n].core);
  const ordem = [...cores, ...proprias];
  const colunasGrade = ordem.length > 9 ? 4 : 3;
  const info = {};
  for (const n of ordem) {
    const t = esquema[n];
    const cols = t.core ? t.colunas.filter((c) => colCore[n]?.includes(c.nome)) : t.colunas;
    info[n] = { cols, h: CAB + cols.length * LH + 8 };
  }
  // grade: altura de cada linha = maior caixa da linha
  const linhas = [];
  ordem.forEach((n, i) => { (linhas[Math.floor(i / colunasGrade)] ||= []).push(n); });
  const GX = 110, GY = 70, M = 40, TOP = 70;
  let y = TOP;
  linhas.forEach((ln) => {
    const h = Math.max(...ln.map((n) => info[n].h));
    ln.forEach((n, i) => { Object.assign(info[n], { x: M + i * (LARG + GX), y }); });
    y += h + GY;
  });
  const W = M * 2 + colunasGrade * LARG + (colunasGrade - 1) * GX, H = y - GY + M;
  const fkPorTabela = {};
  let linhasSvg = '', caixas = '';
  const ancora = (a, b) => {
    // lado de a voltado para b
    const A = info[a], B = info[b];
    const ac = { x: A.x + LARG / 2, y: A.y + A.h / 2 }, bc = { x: B.x + LARG / 2, y: B.y + B.h / 2 };
    const dx = bc.x - ac.x, dy = bc.y - ac.y;
    if (Math.abs(dy) < 1) return dx > 0 ? { x: A.x + LARG, y: ac.y, d: 'r' } : { x: A.x, y: ac.y, d: 'l' };
    if (Math.abs(dx) > Math.abs(dy) * 1.2) return dx > 0 ? { x: A.x + LARG, y: ac.y, d: 'r' } : { x: A.x, y: ac.y, d: 'l' };
    return dy > 0 ? { x: ac.x, y: A.y + A.h, d: 'b' } : { x: ac.x, y: A.y, d: 't' };
  };
  const desloc = {};
  for (const n of proprias) {
    for (const f of esquema[n].fks) {
      if (!info[f.tabela] || f.tabela === n) continue;
      const nulo = esquema[n].colunas.find((c) => c.nome === f.coluna)?.nulo;
      let p1 = ancora(n, f.tabela), p2 = ancora(f.tabela, n);
      const k1 = n + p1.d, k2 = f.tabela + p2.d;
      desloc[k1] = (desloc[k1] || 0) + 1; desloc[k2] = (desloc[k2] || 0) + 1;
      const o1 = (desloc[k1] - 1) * 9, o2 = (desloc[k2] - 1) * 9;
      const vert = (d) => d === 't' || d === 'b';
      p1 = { ...p1, x: p1.x + (vert(p1.d) ? o1 : 0), y: p1.y + (vert(p1.d) ? 0 : o1) };
      p2 = { ...p2, x: p2.x + (vert(p2.d) ? o2 : 0), y: p2.y + (vert(p2.d) ? 0 : o2) };
      // caminho ortogonal com cotovelo no meio
      let pts;
      if (vert(p1.d) && vert(p2.d)) { const my = (p1.y + p2.y) / 2; pts = [[p1.x, p1.y], [p1.x, my], [p2.x, my], [p2.x, p2.y]]; }
      else if (!vert(p1.d) && !vert(p2.d)) { const mx = (p1.x + p2.x) / 2; pts = [[p1.x, p1.y], [mx, p1.y], [mx, p2.y], [p2.x, p2.y]]; }
      else if (vert(p1.d)) pts = [[p1.x, p1.y], [p1.x, p2.y], [p2.x, p2.y]];
      else pts = [[p1.x, p1.y], [p2.x, p1.y], [p2.x, p2.y]];
      linhasSvg += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#333" stroke-width="1" stroke-dasharray="7 5"/>`;
      // pé de galinha no filho (p1) e barra no pai (p2)
      const dir = { r: [1, 0], l: [-1, 0], b: [0, 1], t: [0, -1] };
      const pe = (p, nuloFlag) => {
        const [ux, uy] = dir[p.d]; const px = -uy, py = ux; const bx = p.x + ux * 12, by = p.y + uy * 12;
        let s = `<line x1="${p.x}" y1="${p.y}" x2="${bx + px * 6}" y2="${by + py * 6}" stroke="#333"/><line x1="${p.x}" y1="${p.y}" x2="${bx - px * 6}" y2="${by - py * 6}" stroke="#333"/><line x1="${bx}" y1="${by}" x2="${p.x}" y2="${p.y}" stroke="#333"/>`;
        if (nuloFlag) s += `<circle cx="${p.x + ux * 20}" cy="${p.y + uy * 20}" r="4" fill="#fff" stroke="#333"/>`;
        else s += `<line x1="${p.x + ux * 17 + px * 5}" y1="${p.y + uy * 17 + py * 5}" x2="${p.x + ux * 17 - px * 5}" y2="${p.y + uy * 17 - py * 5}" stroke="#333"/>`;
        return s;
      };
      const barra = (p) => { const [ux, uy] = dir[p.d]; const px = -uy, py = ux; return `<line x1="${p.x + ux * 8 + px * 5}" y1="${p.y + uy * 8 + py * 5}" x2="${p.x + ux * 8 - px * 5}" y2="${p.y + uy * 8 - py * 5}" stroke="#333"/><line x1="${p.x + ux * 13 + px * 5}" y1="${p.y + uy * 13 + py * 5}" x2="${p.x + ux * 13 - px * 5}" y2="${p.y + uy * 13 - py * 5}" stroke="#333"/>`; };
      linhasSvg += pe(p1, nulo) + barra(p2);
    }
  }
  for (const n of ordem) {
    const { x, y: yy, cols, h } = info[n];
    const fks = new Set((esquema[n].fks || []).map((f) => f.coluna));
    const cab = esquema[n].core ? '#B8B8B8' : '#98BFDA';
    caixas += `<g><rect x="${x}" y="${yy}" width="${LARG}" height="${h}" rx="6" fill="#fff" stroke="#6C93B5" stroke-width="1.5"/><path d="M${x},${yy + CAB} v-${CAB - 6} a6,6 0 0 1 6,-6 h${LARG - 12} a6,6 0 0 1 6,6 v${CAB - 6} z" fill="${cab}"/>`;
    caixas += `<rect x="${x + 8}" y="${yy + 7}" width="14" height="13" fill="#fff" stroke="#3B5F85"/><line x1="${x + 8}" y1="${yy + 12}" x2="${x + 22}" y2="${yy + 12}" stroke="#3B5F85"/><text x="${x + 30}" y="${yy + 19}" font-family="Arial" font-weight="bold" font-size="14" fill="#111">${esc(n)}</text>`;
    cols.forEach((c, i) => {
      const cy = yy + CAB + 4 + i * LH + 14;
      const pk = c.chave === 'PRI', fk = fks.has(c.nome);
      const cx = x + 14;
      let icone;
      if (pk) icone = `<path d="M${cx - 3},${cy - 4} a3.5,3.5 0 1 1 0,0.1 M${cx},${cy - 1} l5,5 M${cx + 3},${cy + 2} l2,-2" stroke="#E0A800" stroke-width="2" fill="none"/>`;
      else if (fk) icone = `<path d="M${cx},${cy - 6} l5,5 l-5,5 l-5,-5 z" fill="${c.nulo ? '#fff' : '#D86F6F'}" stroke="#B04A4A"/>`;
      else icone = `<path d="M${cx},${cy - 6} l5,5 l-5,5 l-5,-5 z" fill="${c.nulo ? '#fff' : '#5FB4DB'}" stroke="#3E91B8"/>`;
      caixas += icone + `<text x="${x + 28}" y="${cy + 3}" font-family="Arial" font-size="12.5" fill="#111">${esc(c.nome)} <tspan fill="#444">${esc(tipo(c.tipo))}</tspan></text>`;
    });
    caixas += '</g>';
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fff"/><text x="${M}" y="40" font-family="Arial" font-size="22" fill="#111">Modelo lógico do banco de dados – ${esc(titulo)}</text>${linhasSvg}${caixas}</svg>`;
  await png(svg, W, H, path.join(docs, 'img', 'modelo-logico-workbench', `${arq}.png`));
  console.log('modelo', arq, ordem.length, 'tabelas', W, 'x', H);
}

// ---------- 2. Casos de uso UML (um por UC) ----------
const md = fs.readFileSync(path.join(docs, 'casos-de-uso.md'), 'utf8');
const ucs = [...md.matchAll(/### (UC\d+) – ([^\n]+)\n[\s\S]*?\| Atores \| ([^|\n]+) \|/g)].map((m) => ({ id: m[1], nome: m[2].trim(), atores: m[3].split(',').map((s) => s.trim()) }));
const boneco = (cx, cy, nome) => `<g stroke="#000" stroke-width="1" fill="none"><circle cx="${cx}" cy="${cy}" r="11"/><line x1="${cx}" y1="${cy + 11}" x2="${cx}" y2="${cy + 40}"/><line x1="${cx - 20}" y1="${cy + 22}" x2="${cx + 20}" y2="${cy + 22}"/><line x1="${cx}" y1="${cy + 40}" x2="${cx - 14}" y2="${cy + 62}"/><line x1="${cx}" y1="${cy + 40}" x2="${cx + 14}" y2="${cy + 62}"/></g><text x="${cx}" y="${cy + 82}" text-anchor="middle" font-family="Arial" font-size="20" fill="#000">${esc(nome)}</text>`;
let n = 0;
for (const uc of ucs) {
  n++;
  const esq = uc.atores.filter((a) => a !== 'Sistema'), dir = uc.atores.filter((a) => a === 'Sistema');
  if (!esq.length) { esq.push(...dir.splice(0)); }
  const alt = Math.max(260, Math.max(esq.length, dir.length) * 120 + 60);
  const W = 1200, H = alt + 150, top = 120;
  const ex = 610, ey = top + alt / 2 - 10;
  let s = `<text x="80" y="50" font-family="Arial" font-size="22" fill="#000">Figura ${n} – Diagrama de caso de uso: ${esc(uc.nome)}</text>`;
  s += `<rect x="350" y="${top - 40}" width="520" height="${alt}" fill="none" stroke="#000"/><text x="610" y="${top - 12}" text-anchor="middle" font-family="Arial" font-size="20" fill="#000">Canela (tema Flarum v2)</text>`;
  s += `<ellipse cx="${ex}" cy="${ey}" rx="175" ry="42" fill="#E6E6FA" stroke="#000"/>`;
  const quebra = uc.nome.length > 26 ? [uc.nome.slice(0, uc.nome.lastIndexOf(' ', 26)), uc.nome.slice(uc.nome.lastIndexOf(' ', 26) + 1)] : [uc.nome];
  quebra.forEach((l, i) => { s += `<text x="${ex}" y="${ey + 7 + (i - (quebra.length - 1) / 2) * 22}" text-anchor="middle" font-family="Arial" font-size="21" fill="#000">${esc(l)}</text>`; });
  const lado = (lista, cx, ladoEsq) => lista.forEach((a, i) => {
    const cy = top + 20 + i * 120 + (alt - 60 - (lista.length - 1) * 120) / 2 - 40;
    s += boneco(cx, cy, a);
    s += `<line x1="${cx + (ladoEsq ? 30 : -30)}" y1="${cy + 22}" x2="${ladoEsq ? ex - 172 : ex + 172}" y2="${ey}" stroke="#000"/>`;
  });
  lado(esq, 190, true); lado(dir, 1030, false);
  s += `<text x="80" y="${H - 30}" font-family="Arial" font-size="18" fill="#000">Fonte: Elaborado pelos autores (2026).</text>`;
  await png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>${s}</svg>`, W, H, path.join(docs, 'img', 'casos-de-uso', `${uc.id.toLowerCase()}.png`));
}
console.log('casos de uso:', ucs.length);
await navegador.close();
