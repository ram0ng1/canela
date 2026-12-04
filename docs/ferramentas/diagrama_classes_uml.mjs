// Gera os diagramas de classes UML (estilo do TCC: caixas P&B, atributos tipados, métodos,
// multiplicidades e rótulos) em PT-BR e EN, em docs/img/uml/<diagrama>-<idioma>.png.
//   node docs/ferramentas/diagrama_classes_uml.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

process.env.PLAYWRIGHT_BROWSERS_PATH ||= 'D:/RStack/bin/playwright/browsers';
const { chromium } = createRequire('D:/RStack/bin/playwright/')('playwright');
const saida = path.resolve(import.meta.dirname, '..', 'img', 'uml');
fs.mkdirSync(saida, { recursive: true });

// Classe: [idPt, idEn, [[attrPt, attrEn, tipo]...], [[metPt, metEn]...]]
const C = {
  User: ['Usuario', 'User', [['id', 'id', 'int'], ['nome', 'username', 'String']], []],
  Post: ['Post', 'Post', [['id', 'id', 'int'], ['conteudo', 'content', 'String']], []],
  Tag: ['Tag', 'Tag', [['id', 'id', 'int'], ['nome', 'name', 'String']], []],
  Perfil: ['PerfilCanela', 'CanelaProfile', [['biografia', 'bio', 'String'], ['localizacao', 'location', 'String'], ['site', 'website', 'String'], ['titulo', 'title', 'String'], ['statusEmoji', 'statusEmoji', 'String'], ['statusAte', 'statusUntil', 'DateTime'], ['capaUrl', 'coverUrl', 'String'], ['dataNascimento', 'birthDate', 'Date'], ['nivelConfianca', 'trustLevel', 'int']], [['atualizar()', 'update()']]],
  Rascunho: ['Rascunho', 'Draft', [['chave', 'key', 'String'], ['dados', 'data', 'JSON'], ['atualizadoEm', 'updatedAt', 'DateTime']], [['salvar()', 'save()'], ['descartar()', 'discard()']]],
  Revisao: ['RevisaoDePost', 'PostRevision', [['numero', 'number', 'int'], ['conteudo', 'content', 'String'], ['criadoEm', 'createdAt', 'DateTime']], [['registrar()', 'record()']]],
  Favorito: ['Favorito', 'Bookmark', [['nome', 'name', 'String'], ['lembreteEm', 'remindAt', 'DateTime']], [['favoritar()', 'bookmark()'], ['remover()', 'remove()']]],
  Distintivo: ['Distintivo', 'Badge', [['slug', 'slug', 'String'], ['nome', 'name', 'String'], ['tipo', 'type', '{domínio}'], ['agrupamento', 'grouping', '{domínio}'], ['concessaoMultipla', 'allowMultiple', 'boolean'], ['habilitado', 'enabled', 'boolean']], [['conceder()', 'award()']]],
  Concedido: ['DistintivoConcedido', 'AwardedBadge', [['motivo', 'reason', 'String'], ['concedidoEm', 'awardedAt', 'DateTime']], [['revogar()', 'revoke()']]],
  Modelo: ['ModeloDePost', 'PostTemplate', [['nome', 'name', 'String'], ['tipo', 'type', '{texto, formulário}'], ['corpo', 'body', 'String'], ['campos', 'fields', 'JSON'], ['obrigatorio', 'required', 'boolean']], [['aplicar()', 'apply()']]],
  Evento: ['Evento', 'Event', [['nome', 'name', 'String'], ['iniciaEm', 'startsAt', 'DateTime'], ['terminaEm', 'endsAt', 'DateTime'], ['fusoHorario', 'timezone', 'String'], ['tipo', 'type', '{domínio}'], ['recorrencia', 'recurrence', 'String'], ['maxParticipantes', 'maxAttendees', 'int'], ['vouCount*', 'goingCount*', 'int'], ['interessadosCount*', 'interestedCount*', 'int']], [['criar()', 'create()'], ['cancelar()', 'cancel()']]],
  ConviteEvento: ['ConviteDeEvento', 'EventInvitee', [['status', 'status', '{domínio}']], [['responder()', 'respond()']]],
  Convite: ['Convite', 'Invite', [['codigo', 'code', 'String'], ['maxResgates', 'maxRedemptions', 'int'], ['expiraEm', 'expiresAt', 'DateTime'], ['resgatesCount*', 'redemptionCount*', 'int']], [['gerar()', 'generate()'], ['resgatar()', 'redeem()']]],
  Relato: ['RelatoDeProblema', 'IssueReport', [['tipo', 'type', '{domínio}'], ['status', 'status', '{domínio}'], ['descricao', 'description', 'String'], ['textoAtual', 'currentText', 'String'], ['textoSugerido', 'suggestedText', 'String'], ['notaAdmin', 'adminNote', 'String']], [['relatar()', 'report()'], ['resolver()', 'resolve()']]],
  Link: ['Link', 'Link', [['urlHash', 'urlHash', 'String'], ['url', 'url', 'String']], [['registrar()', 'register()']]],
  Clique: ['CliqueEmLink', 'LinkClick', [['criadoEm', 'createdAt', 'DateTime']], [['registrar()', 'record()']]],
  Push: ['AssinaturaPush', 'PushSubscription', [['endpoint', 'endpoint', 'String'], ['chavePublica', 'publicKey', 'String']], [['assinar()', 'subscribe()'], ['cancelar()', 'cancel()']]],
  Canal: ['Canal', 'Channel', [['tipo', 'type', '{domínio}'], ['nome', 'name', 'String'], ['slug', 'slug', 'String'], ['status', 'status', 'String'], ['threadsHabilitadas', 'threadsEnabled', 'boolean'], ['autoEntrada', 'autoJoin', 'boolean'], ['mensagensCount*', 'messagesCount*', 'int'], ['usuariosCount*', 'usersCount*', 'int']], [['criar()', 'create()'], ['arquivar()', 'archive()']]],
  Particip: ['Participacao', 'Membership', [['seguindo', 'following', 'boolean'], ['silenciado', 'muted', 'boolean'], ['nivelNotificacao', 'notifyLevel', 'String'], ['favorito', 'starred', 'boolean'], ['ultimaLeitura', 'lastReadAt', 'DateTime']], [['entrar()', 'join()'], ['sair()', 'leave()']]],
  Mensagem: ['Mensagem', 'Message', [['texto', 'text', 'String'], ['html', 'html', 'String'], ['editadaEm', 'editedAt', 'DateTime'], ['excluidaEm', 'deletedAt', 'DateTime']], [['enviar()', 'send()'], ['editar()', 'edit()'], ['excluir()', 'delete()']]],
  Thread: ['Thread', 'Thread', [['titulo', 'title', 'String'], ['status', 'status', 'String'], ['respostasCount*', 'repliesCount*', 'int']], [['abrir()', 'open()'], ['fechar()', 'close()']]],
  PartThread: ['ParticipacaoThread', 'ThreadMembership', [['nivelNotificacao', 'notifyLevel', 'String']], [['seguir()', 'follow()']]],
  Reacao: ['Reacao', 'Reaction', [['emoji', 'emoji', 'String']], [['reagir()', 'react()'], ['remover()', 'remove()']]],
  Mencao: ['Mencao', 'Mention', [['tipo', 'type', 'String']], [['notificar()', 'notify()']]],
  Fixacao: ['Fixacao', 'Pin', [['fixadaEm', 'pinnedAt', 'DateTime']], [['fixar()', 'pin()'], ['desafixar()', 'unpin()']]],
  AnexoChat: ['AnexoChat', 'ChatAttachment', [['caminho', 'path', 'String'], ['nomeOriginal', 'originalName', 'String'], ['mime', 'mime', 'String'], ['tamanho', 'size', 'int']], [['enviar()', 'upload()'], ['remover()', 'remove()']]],
  Discussion: ['Discussao', 'Discussion', [['id', 'id', 'int'], ['titulo', 'title', 'String']], []],
  ConversaIA: ['ConversaIA', 'AIConversation', [['titulo', 'title', 'String'], ['persona', 'persona', 'String'], ['mensagensCount*', 'messagesCount*', 'int']], [['iniciar()', 'start()'], ['excluir()', 'delete()']]],
  MensagemIA: ['MensagemIA', 'AIMessage', [['papel', 'role', '{usuário, assistente}'], ['conteudo', 'content', 'String'], ['modelo', 'model', 'String'], ['tokensEntrada', 'inputTokens', 'int'], ['tokensSaida', 'outputTokens', 'int']], [['responder()', 'reply()']]],
  ResumoIA: ['ResumoIA', 'AISummary', [['resumo', 'summary', 'String'], ['resumoModelo', 'summaryModel', 'String'], ['atualizadoEm', 'updatedAt', 'DateTime'], ['sintese', 'synthesis', 'String']], [['gerar()', 'generate()']]],
  Embedding: ['EmbeddingIA', 'AIEmbedding', [['modelo', 'model', 'String'], ['digest', 'digest', 'String'], ['vetor', 'vector', 'Blob']], [['indexar()', 'index()']]],
  Consumo: ['ConsumoIA', 'AIUsage', [['dia', 'day', 'Date'], ['requisicoes', 'requests', 'int'], ['tokensEntrada', 'inputTokens', 'int'], ['tokensSaida', 'outputTokens', 'int']], [['acumular()', 'accumulate()']]],
  IdiomaPost: ['IdiomaDoPost', 'PostLanguage', [['origem', 'source', '{auto, manual}']], [['detectar()', 'detect()']]],
  TradPost: ['TraducaoDePost', 'PostTranslation', [['html', 'html', 'String'], ['modelo', 'model', 'String']], [['traduzir()', 'translate()']]],
  TradTitulo: ['TraducaoDeTitulo', 'TitleTranslation', [['titulo', 'title', 'String']], [['traduzir()', 'translate()']]],
  Idioma: ['Idioma', 'Language', [['codigo', 'code', 'String'], ['nome', 'name', 'String']], [['listar()', 'list()']]],
  VisTopico: ['VisualizacaoDeTopico', 'TopicView', [['ipHash', 'ipHash', 'String'], ['vistoEm', 'viewedAt', 'DateTime']], [['registrar()', 'record()']]],
  VisDia: ['VisualizacoesPorDia', 'DailyViews', [['data', 'date', 'Date'], ['anonimas', 'anonymous', 'int'], ['logados', 'loggedIn', 'int']], [['agregar()', 'aggregate()']]],
  Visita: ['VisitaDoUsuario', 'UserVisit', [['data', 'date', 'Date'], ['postsLidos', 'postsRead', 'int'], ['tempoLido', 'readTime', 'int'], ['mobile', 'mobile', 'boolean']], [['registrar()', 'record()']]],
  MeToo: ['MeToo', 'MeToo', [['criadoEm', 'createdAt', 'DateTime']], [['apoiar()', 'support()']]],
};
const CORE = new Set(['User', 'Post', 'Tag', 'Discussion']);

// pos [col,row]; rel [a, multA, b, multB, rotuloPt, rotuloEn, composicao?]
const D = {
  '01-nucleo': {
    pt: 'Diagrama de classes do domínio — núcleo, perfil e distintivos', en: 'Domain class diagram — core, profile and badges',
    pos: { Rascunho: [0, 0], Perfil: [1, 0], Distintivo: [2, 0], Favorito: [0, 1], User: [1, 1], Concedido: [2, 1], Modelo: [3, 1], Revisao: [0, 2], Post: [1, 2], Tag: [3, 2] },
    rel: [['User', '1', 'Perfil', '1', 'estende', 'extends'], ['User', '1', 'Rascunho', '0..*', 'escreve', 'writes'], ['User', '1', 'Favorito', '0..*', 'salva', 'saves'], ['Post', '1', 'Favorito', '0..*', 'é salvo em', 'is saved in'],
      ['Post', '1', 'Revisao', '0..*', 'histórico', 'history', true], ['User', '1', 'Revisao', '0..*', 'autor', 'author'], ['Distintivo', '1', 'Concedido', '0..*', 'concede', 'awards', true], ['User', '1', 'Concedido', '0..*', 'recebe', 'receives'],
      ['Post', '0..1', 'Concedido', '0..*', 'motivo', 'reason'], ['Modelo', '0..*', 'Tag', '0..*', 'aplica-se a', 'applies to']],
  },
  '02-engajamento': {
    pt: 'Diagrama de classes do domínio — convites, eventos, relatos e links', en: 'Domain class diagram — invites, events, reports and links',
    pos: { Convite: [0, 0], Relato: [1, 0], Evento: [2, 0], Post: [3, 0], Push: [0, 1], User: [1, 1], ConviteEvento: [2, 1], Clique: [3, 1], Link: [3, 2] },
    rel: [['User', '1', 'Convite', '0..*', 'gera / resgata', 'creates / redeems'], ['User', '0..1', 'Relato', '0..*', 'relata', 'reports'], ['User', '0..1', 'Evento', '0..*', 'organiza', 'organizes'], ['Post', '1', 'Evento', '0..1', 'descreve', 'describes'],
      ['Evento', '1', 'ConviteEvento', '0..*', 'convidados', 'invitees', true], ['User', '1', 'ConviteEvento', '0..*', 'é convidado', 'is invited'], ['User', '1', 'Push', '0..*', 'assina', 'subscribes'],
      ['Post', '1', 'Clique', '0..*', 'recebe', 'receives'], ['Link', '1', 'Clique', '0..*', 'registra', 'logs', true]],
  },
  '03-chat': {
    pt: 'Diagrama de classes do domínio — chat', en: 'Domain class diagram — chat',
    pos: { Tag: [0, 0], Canal: [1, 0], Particip: [2, 0], Fixacao: [0, 1], Mensagem: [1, 1], User: [3, 1], Thread: [0, 2], Reacao: [1, 2], Mencao: [2, 2], AnexoChat: [3, 2], PartThread: [0, 3] },
    rel: [['Canal', '0..1', 'Tag', '1', 'canal da tag', 'tag channel'], ['Canal', '1', 'Particip', '0..*', 'membros', 'members', true], ['User', '1', 'Particip', '0..*', 'participa', 'joins'], ['Canal', '1', 'Mensagem', '0..*', 'contém', 'contains', true],
      ['User', '0..1', 'Mensagem', '0..*', 'autor', 'author'], ['Canal', '1', 'Fixacao', '0..*', 'fixa', 'pins'], ['Mensagem', '1', 'Fixacao', '0..1', 'é fixada', 'is pinned'], ['Mensagem', '1', 'Thread', '0..1', 'origina', 'starts'],
      ['Thread', '1', 'PartThread', '0..*', 'membros', 'members', true], ['Mensagem', '1', 'Reacao', '0..*', 'recebe', 'receives', true], ['Mensagem', '1', 'Mencao', '0..*', 'cita', 'mentions', true], ['Mensagem', '0..1', 'AnexoChat', '0..*', 'anexos', 'attachments'], ['User', '1', 'AnexoChat', '0..*', 'envia', 'uploads']],
  },
  '04-ia-traducao-estatisticas': {
    pt: 'Diagrama de classes do domínio — IA, tradução e estatísticas', en: 'Domain class diagram — AI, translation and statistics',
    pos: { ConversaIA: [0, 0], MensagemIA: [1, 0], Consumo: [2, 0], Discussion: [1, 1], User: [0, 1], ResumoIA: [2, 1], Embedding: [3, 1], TradTitulo: [1, 2], VisTopico: [2, 2], VisDia: [3, 2], Visita: [0, 2], MeToo: [0, 3] },
    rel: [['User', '1', 'ConversaIA', '0..*', 'conversa', 'chats'], ['ConversaIA', '1', 'MensagemIA', '1..*', 'mensagens', 'messages', true], ['User', '1', 'Consumo', '0..*', 'consome', 'consumes'], ['Discussion', '1', 'ResumoIA', '0..1', 'resumo', 'summary', true],
      ['Discussion', '1', 'Embedding', '0..1', 'vetor', 'vector', true], ['Discussion', '1', 'TradTitulo', '0..*', 'títulos', 'titles', true], ['Discussion', '1', 'VisTopico', '0..*', 'visualizações', 'views'], ['Discussion', '1', 'VisDia', '0..*', 'por dia', 'per day'],
      ['User', '1', 'Visita', '0..*', 'visita', 'visits'], ['User', '1', 'MeToo', '0..*', 'apoia', 'supports'], ['Discussion', '1', 'MeToo', '0..*', 'recebe', 'receives']],
  },
  '05-traducao': {
    pt: 'Diagrama de classes do domínio — tradução de posts', en: 'Domain class diagram — post translation',
    pos: { IdiomaPost: [0, 0], Post: [1, 0], TradPost: [2, 0], Idioma: [3, 0] },
    rel: [['Post', '1', 'IdiomaPost', '0..1', 'idioma de origem', 'source language', true], ['Post', '1', 'TradPost', '0..*', 'traduções', 'translations', true], ['Idioma', '1', 'TradPost', '0..*', 'em', 'in']],
  },
};

const W = 250, GX = 130, GY = 90, LH = 16, PAD = 6;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function render(d, lang) {
  const i = lang === 'pt' ? 0 : 1;
  const nomes = Object.keys(d.pos);
  const box = {};
  for (const k of nomes) {
    const [pt, en, at, me] = C[k];
    const linhas = at.length + me.length;
    const h = LH + 2 * PAD + (CORE.has(k) ? LH : 0) + at.length * LH + (me.length ? 2 * PAD + me.length * LH : PAD);
    box[k] = { k, nome: i ? en : pt, at, me, h, core: CORE.has(k) };
  }
  const cols = Math.max(...nomes.map((k) => d.pos[k][0])) + 1, rows = Math.max(...nomes.map((k) => d.pos[k][1])) + 1;
  const rh = Array(rows).fill(0);
  for (const k of nomes) rh[d.pos[k][1]] = Math.max(rh[d.pos[k][1]], box[k].h);
  const ry = []; let y = 70;
  for (let r = 0; r < rows; r++) { ry[r] = y; y += rh[r] + GY; }
  for (const k of nomes) { const b = box[k]; b.x = 40 + d.pos[k][0] * (W + GX); b.y = ry[d.pos[k][1]]; }
  const totalW = 80 + cols * W + (cols - 1) * GX, totalH = y - GY + 80;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" font-family="Arial, Helvetica, sans-serif" font-size="12"><rect width="100%" height="100%" fill="#fff"/>`;
  s += `<text x="40" y="34" font-size="15" fill="#222">${esc(d[lang])}</text>`;
  const clip = (a, b) => { // ponto na borda de a na direção do centro de b
    const ax = a.x + W / 2, ay = a.y + a.h / 2, bx = b.x + W / 2, by = b.y + b.h / 2, dx = bx - ax, dy = by - ay;
    const t = Math.min(dx ? (W / 2) / Math.abs(dx) : 1e9, dy ? (a.h / 2) / Math.abs(dy) : 1e9);
    return [ax + dx * t, ay + dy * t];
  };
  for (const [a, ma, b, mb, lpt, len, comp] of d.rel) {
    const A = box[a], B = box[b], [x1, y1] = clip(A, B), [x2, y2] = clip(B, A);
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000"/>`;
    if (comp) { // losango no lado do todo (a)
      const px = x1 + ux * 14, py = y1 + uy * 14, nx = -uy * 6, ny = ux * 6, mx = x1 + ux * 7, my = y1 + uy * 7;
      s += `<polygon points="${x1},${y1} ${mx + nx},${my + ny} ${px},${py} ${mx - nx},${my - ny}" fill="#000"/>`;
    }
    const lab = (x, yy, t, anchor = 'middle') => `<text x="${x}" y="${yy}" text-anchor="${anchor}" font-size="11">${esc(t)}</text>`;
    const off = (px, py, ex, ey) => [px + ux * ex - uy * ey, py + uy * ex + ux * ey];
    const [m1x, m1y] = off(x1, y1, 20, -9), [m2x, m2y] = off(x2, y2, -20, -9);
    s += lab(m1x, m1y + 4, ma) + lab(m2x, m2y + 4, mb);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, txt = i ? len : lpt;
    s += `<rect x="${mx - txt.length * 3.1 - 3}" y="${my - 9}" width="${txt.length * 6.2 + 6}" height="14" fill="#fff"/>` + lab(mx, my + 2, txt);
  }
  for (const k of nomes) {
    const b = box[k]; let yy = b.y;
    s += `<rect x="${b.x}" y="${b.y}" width="${W}" height="${b.h}" fill="${b.core ? '#eee' : '#fff'}" stroke="#000"/>`;
    if (b.core) { s += `<text x="${b.x + W / 2}" y="${yy + 14}" text-anchor="middle" font-size="11">«core»</text>`; yy += LH; }
    s += `<text x="${b.x + W / 2}" y="${yy + 16}" text-anchor="middle" font-weight="bold">${esc(b.nome)}</text>`;
    yy += LH + 2 * PAD - 4;
    s += `<line x1="${b.x}" x2="${b.x + W}" y1="${yy}" y2="${yy}" stroke="#000"/>`;
    yy += 4;
    for (const a of b.at) { s += `<text x="${b.x + 8}" y="${yy + 12}">− ${esc(a[i])}: ${esc(i ? a[2].replace('domínio', 'domain').replace('texto, formulário', 'text, form').replace('usuário, assistente', 'user, assistant') : a[2])}</text>`; yy += LH; }
    if (b.me.length) {
      yy += PAD - 2; s += `<line x1="${b.x}" x2="${b.x + W}" y1="${yy}" y2="${yy}" stroke="#000"/>`; yy += 4;
      for (const m of b.me) { s += `<text x="${b.x + 8}" y="${yy + 12}">+ ${esc(m[i])}</text>`; yy += LH; }
    }
  }
  const nota = i ? '* derived attribute stored as cache (see canela:reconcile-counters)' : '* atributo derivado guardado como cache (ver canela:reconcile-counters)';
  s += `<text x="40" y="${totalH - 20}" font-size="11" fill="#444">${esc(nota)}</text></svg>`;
  return s;
}

const nav = await chromium.launch();
const pagina = await (await nav.newContext({ deviceScaleFactor: 2 })).newPage();
for (const [id, d] of Object.entries(D)) {
  for (const lang of ['pt', 'en']) {
    await pagina.setContent(`<html><body style="margin:0">${render(d, lang)}</body></html>`);
    await pagina.locator('svg').screenshot({ path: path.join(saida, `${id}-${lang}.png`) });
    console.log('ok', `${id}-${lang}.png`);
  }
}
await nav.close();
