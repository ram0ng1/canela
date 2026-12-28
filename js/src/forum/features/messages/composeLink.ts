/*
 * Os links de composição do flarum/messages 2.1 (`/messages/compose?to=…`):
 * ele guarda o link, vai para `/messages` e lá abre o composer. No tema
 * `/messages` leva à caixa de entrada do perfil, e o composer se perdia na
 * troca de página: aqui o link é lido de novo e aberto quando a caixa aparece.
 */
import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import DefaultResolver from 'flarum/common/resolvers/DefaultResolver';

const RESOLVER = 'forum/resolvers/ComposeLinkResolver';

let query: string | null = null;

export function watchComposeLinks(): void {
  // O 2.0 não tem esses links.
  if (!flarum.reg.checkModule('flarum-messages', RESOLVER)) return;

  extend((flarum.reg.get('flarum-messages', RESOLVER) as any).prototype, 'onmatch', function (_result: unknown, ...args: any[]) {
    query = String(args[1] ?? '')
      .split('?')
      .slice(1)
      .join('?')
      .split('#')[0];
  });

  // Quem prefere ficar com o rascunho aberto volta para onde estava: o link
  // não pode abrir numa visita seguinte à caixa de entrada.
  extend(DefaultResolver.prototype as any, 'onmatch', function (this: any) {
    if (!/^(messages|user\.messages)/.test(this.routeName)) query = null;
  });
}

/** Chamado pela caixa de entrada, já como página atual. */
export function openWatchedComposeLink(): void {
  if (query === null) return;

  const params = new URLSearchParams(query);
  const list = (key: string) =>
    params
      .getAll(key)
      .flatMap((value) => value.split(','))
      .map((item) => item.trim())
      .filter((item, index, all) => item && all.indexOf(item) === index);

  query = null;

  (flarum.reg.get('flarum-messages', 'forum/utils/openComposeLink') as any)({
    usernames: list('to'),
    groupIds: list('groups'),
    content: params.get('content') ?? '',
    malformed: 0,
  });
}
