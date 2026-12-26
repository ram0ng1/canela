/*
 * Sem a barra lateral, a navegação é a do core, no alto da página:
 *
 * - "Início" (a não ser que ele repita "Todas as Discussões") abre a fileira, e
 *   o "Iniciar discussão" sai de onde a barra da lista já tem o dela.
 * - A escolha do admin (ordem, nomes, ícones, links) entra por último, depois
 *   de tudo que as extensões põem; o lápis no fim da fileira abre o editor, e
 *   o painel do tema chega a ele pelo endereço com `#canela-nav`.
 * - No celular a fileira traz também os links do cabeçalho.
 */
import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import IndexPage from 'flarum/forum/components/IndexPage';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import Button from 'flarum/common/components/Button';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';

import { homeIsList, homeLink } from './sidebarHome';
import { phoneHeaderLinks } from '../shell/headerLinks';
import { forumBool, t } from '../utils/settings';
import { categoriesRouteName, isTagsEnabled } from '../utils/tags';
import { applyNavEntries, pageNavOn } from '../utils/pageNav';

const EDIT_HASH = '#canela-nav';

function openEditor(): void {
  app.modal.show(() => import('../components/NavCustomizeModal'));
}

/** O endereço que o painel do tema abre: vale uma vez, e sai da barra de endereços. */
function openFromHash(): void {
  if (window.location.hash !== EDIT_HASH || !pageNavOn() || !app.session.user?.isAdmin()) return;

  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  setTimeout(openEditor);
}

/** Num initializer comum: as extensões que arrumam a navegação enxergam o Início. */
export function installPageNavHome(): void {
  extend(IndexSidebar.prototype, 'navItems', function (items: ItemList<Mithril.Children>) {
    if (!pageNavOn() || !forumBool('canelaSidebarHomeLink', true) || homeIsList()) return;

    // Acima dos que elas põem em ordem a partir de 1000: o Início vem primeiro.
    items.add('canelaHome', homeLink(), 2000);
  });
}

export default function installPageNav(): void {
  extend(IndexSidebar.prototype, 'navItems', function (items: ItemList<Mithril.Children>) {
    // A barra lateral do tema herda do IndexSidebar: nela esta escolha não vale.
    if (pageNavOn()) applyNavEntries(items);
  });

  extend(IndexSidebar.prototype, 'items', function (items: ItemList<Mithril.Children>) {
    if (!pageNavOn()) return;

    const links = phoneHeaderLinks();

    if (links.length) items.add('canelaHeaderLinks', <ul className="CanelaPageNav-headerLinks">{links}</ul>, -10);

    if (app.session.user?.isAdmin()) {
      items.add(
        'canelaCustomize',
        <Button className="Button Button--link CanelaPageNav-edit" icon="fas fa-pencil" title={t('page_nav.customize')} onclick={openEditor}>
          {t('sidebar.customize_community')}
        </Button>,
        -100
      );
    }

    // A barra da lista só mostra o botão a quem está logado.
    if (!app.session.user || !items.has('newDiscussion')) return;

    const categories = isTagsEnabled() && app.current.get('routeName') === categoriesRouteName();

    if (categories || app.current.matches(IndexPage)) items.remove('newDiscussion');
  });

  // A fileira rola de lado: o item da página aberta começa à vista.
  extend(IndexSidebar.prototype, 'oncreate', function (this: IndexSidebar) {
    if (!pageNavOn()) return;

    const nav = this.element as HTMLElement;
    const active = nav.querySelector<HTMLElement>('.Dropdown-menu > li.active');

    if (active && nav.scrollWidth > nav.clientWidth) active.scrollIntoView({ block: 'nearest', inline: 'center' });
  });

  openFromHash();
  window.addEventListener('hashchange', openFromHash);
}
