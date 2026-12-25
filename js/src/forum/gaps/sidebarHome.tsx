/*
 * A seção do topo da barra lateral para quem está logado: "⌂ Início",
 * "Tópicos •", "Minhas postagens", "Minhas mensagens (N)" e "Mais".
 *
 * - "Início" leva ao destino escolhido no admin (a página inicial do fórum,
 *   as categorias ou um endereço). Quando Início e Tópicos dariam no mesmo
 *   lugar, fica só o Início. Sem a barra lateral, ele entra na navegação da
 *   página, a do core.
 * - "Minhas mensagens" (flarum/messages) ganha a contagem de conversas não
 *   lidas e fica ativa também dentro de uma conversa; o link "Mensagens" que
 *   o flarum/messages põe na navegação some daqui, porque repetiria o mesmo.
 * - O ponto de novidades ao lado de cada categoria com tópicos novos ou não
 *   lidos (o de "Tópicos" é do recurso de estatísticas).
 */
import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import IndexPage from 'flarum/forum/components/IndexPage';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import LinkButton from 'flarum/common/components/LinkButton';
import type Discussion from 'flarum/common/models/Discussion';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';

import CanelaSidebar from '../components/CanelaSidebar';
import { forumString } from './settings';
import { forumBool, isExtensionEnabled, t } from '../utils/settings';
import { homeRouteName } from '../utils/home';
import { categoriesRouteName, categoriesUrl, currentTag, isTagsEnabled } from '../utils/tags';
import { draftCount, draftsOn } from '../features/composer/drafts/fofDrafts';

type HomeTarget = 'index' | 'categories' | 'url';

function homeTarget(): HomeTarget {
  const value = forumString('canelaSidebarHome');

  if (value === 'categories' && isTagsEnabled()) return 'categories';
  if (value === 'url' && forumString('canelaSidebarHomeUrl')) return 'url';

  return 'index';
}

function onIndexWithoutFilter(): boolean {
  return app.current.matches(IndexPage) && app.current.get('routeName') === 'index' && !currentTag();
}

/** O Início e "Todas as Discussões" levam à mesma lista. */
function homeIsList(): boolean {
  return homeTarget() === 'index' && homeRouteName() === 'index';
}

function homeLink(): Mithril.Children {
  const target = homeTarget();

  if (target === 'url') {
    const href = forumString('canelaSidebarHomeUrl');

    return (
      <LinkButton href={href} icon="fas fa-house" external={true}>
        {t('gaps.sidebar.home')}
      </LinkButton>
    );
  }

  const href = target === 'categories' ? categoriesUrl() : app.route(homeRouteName());
  const active = homeIsList()
    ? onIndexWithoutFilter() && !app.search.state.params().sort
    : app.current.get('routeName') === (target === 'categories' ? categoriesRouteName() : homeRouteName());

  return (
    <LinkButton href={href} icon="fas fa-house" active={active}>
      {t('gaps.sidebar.home')}
    </LinkButton>
  );
}

/** Os filhos de um vnode como lista, para acrescentar mais um. */
function withChild(vnode: any, child: Mithril.Children): any {
  const children = Array.isArray(vnode.children) ? vnode.children : vnode.children == null ? [] : [vnode.children];

  return m(vnode.tag, { ...vnode.attrs }, [...children, child]);
}

/**
 * Tags com tópicos novos ou não lidos entre os que o leitor já tem
 * carregados. O Flarum não manda contagem por tag; o servidor do tema manda
 * `canelaHasUnread` quando o backend dos recursos está ligado (gaps.php).
 */
function tagsWithNews(): Set<string> {
  const ids = new Set<string>();

  if (!app.session.user) return ids;

  app.store.all<Discussion>('discussions').forEach((discussion) => {
    if (!discussion.isUnread()) return;

    const tags = (discussion.tags?.() || []) as any[];

    tags.forEach((tag) => {
      if (!tag) return;

      ids.add(String(tag.id()));

      const parent = tag.parent?.();
      if (parent) ids.add(String(parent.id()));
    });
  });

  app.store.all<any>('tags').forEach((tag) => {
    if (tag.attribute('canelaHasUnread')) ids.add(String(tag.id()));
  });

  return ids;
}

/**
 * Sem a barra lateral do tema, a navegação é a do core, no alto da página: ela
 * ganha o "Início" (a não ser que ele repita "Todas as Discussões") e perde o
 * "Iniciar discussão" onde a barra da lista já tem o dela.
 */
function installPageNav(): void {
  extend(IndexSidebar.prototype, 'navItems', function (items: ItemList<Mithril.Children>) {
    if (forumBool('canelaSidebarEnabled', true) || !forumBool('canelaSidebarHomeLink', true) || homeIsList()) return;

    items.add('canelaHome', homeLink(), 110);
  });

  extend(IndexSidebar.prototype, 'items', function (items: ItemList<Mithril.Children>) {
    // A barra da lista só mostra o botão a quem está logado.
    if (forumBool('canelaSidebarEnabled', true) || !app.session.user || !items.has('newDiscussion')) return;

    const categories = isTagsEnabled() && app.current.get('routeName') === categoriesRouteName();

    if (categories || app.current.matches(IndexPage)) items.remove('newDiscussion');
  });
}

export default function installSidebarHome(): void {
  installPageNav();

  extend(CanelaSidebar.prototype, 'communityItems', function (items: ItemList<Mithril.Children>) {
    if (forumBool('canelaSidebarHomeLink', true)) {
      items.add('canelaHome', homeLink(), 110);

      // Início e "Todas as Discussões" levariam à mesma lista: fica só o Início.
      if (homeIsList() && items.has('topics')) items.remove('topics');
    }

    if (items.has('myMessages')) {
      if (items.has('messages')) items.remove('messages');

      const vnode = items.get('myMessages') as any;
      const unread = Number(app.session.user?.attribute<number>('unreadDialogCount') || 0);
      const routeName = app.current.get('routeName');

      if (vnode && vnode.attrs) {
        const children = Array.isArray(vnode.children) ? vnode.children : vnode.children == null ? [] : [vnode.children];
        const attrs = { ...vnode.attrs, active: ['messages', 'dialog', 'dialog.message'].includes(routeName) };

        items.setContent(
          'myMessages',
          m(vnode.tag, attrs, unread > 0 ? [...children, <span className="CanelaSidebar-suffix CanelaSidebar-count">{unread}</span>] : children)
        );
      }
    } else if (isExtensionEnabled('flarum-messages') && items.has('messages')) {
      // Sem o item do tema, o do flarum/messages fica com o nome do tema.
      const vnode = items.get('messages') as any;

      if (vnode && vnode.attrs) items.setContent('messages', m(vnode.tag, vnode.attrs, t('gaps.sidebar.my_messages')));
    }
  });

  // "Meus rascunhos" na barra lateral, logo abaixo de Tópicos
  // (100): sempre à mão com o fof/drafts, e com a contagem quando há algum.
  extend(CanelaSidebar.prototype, 'communityItems', function (items: ItemList<Mithril.Children>) {
    const user = app.session.user;
    const count = draftCount();

    if (!user || !draftsOn()) return;

    items.add(
      'canelaDrafts',
      <LinkButton
        icon="fas fa-pen-ruler"
        href={app.route('user.drafts', { username: user.slug() })}
        active={app.current.get('routeName') === 'user.drafts'}
      >
        {t('composer.drafts.sidebar')}
        {count > 0 && <span className="CanelaSidebar-suffix CanelaSidebar-count">{count}</span>}
      </LinkButton>,
      99
    );
  });

  extend(CanelaSidebar.prototype, 'categoryItems', function (items: ItemList<Mithril.Children>) {
    if (!app.session.user || !forumBool('canelaSidebarCategoryDots', true)) return;

    const fresh = tagsWithNews();

    if (!fresh.size) return;

    Object.keys(items.toObject()).forEach((key) => {
      const match = key.match(/^category(\d+)$/);

      if (!match || !fresh.has(match[1])) return;

      const vnode = items.get(key) as any;

      if (!vnode || typeof vnode !== 'object' || !vnode.tag) return;

      items.setContent(
        key,
        withChild(vnode, <span className="CanelaStatsDot CanelaSidebar-newDot" title={t('gaps.sidebar.new_in_category')} aria-hidden="true" />)
      );
    });
  });
}
