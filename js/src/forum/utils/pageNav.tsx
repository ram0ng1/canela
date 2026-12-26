/*
 * A navegação do alto da página quando a barra lateral do tema está desligada:
 * a do core (IndexSidebar), com os links das extensões. A ordem, os nomes, os
 * ícones, os itens escondidos e os links próprios são do admin, guardados em
 * `canela.topnav_items` (src/Support/NavItems.php confere o que vem de lá).
 */
import app from 'flarum/forum/app';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import LinkButton from 'flarum/common/components/LinkButton';
import extractText from 'flarum/common/utils/extractText';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';

import { forumBool } from './settings';

export interface NavEntry {
  key: string;
  hidden?: boolean;
  /** Vazio: o nome que a extensão deu. */
  label?: string;
  icon?: string;
  /** Só nos links criados pelo admin. */
  href?: string;
  newTab?: boolean;
}

/** Um item que a navegação oferece, como a extensão o fez. */
export interface OfferedItem {
  key: string;
  label: string;
  icon: string;
}

/** Os atalhos das tags (separador, cada tag, "Mais…") andam juntos, como um item só. */
export const TAG_LINKS = 'canelaTagLinks';

const TAG_LINK_KEY = /^(separator|moreTags|tag\d+)$/;

/** Enquanto o editor lê o que a navegação oferece, a escolha do admin não vale. */
let reading = false;

export function pageNavOn(): boolean {
  return !forumBool('canelaSidebarEnabled', true);
}

export function navEntries(): NavEntry[] {
  const entries = app.forum.attribute<NavEntry[] | null>('canelaTopnavItems');

  return Array.isArray(entries) ? entries : [];
}

function isForeign(href: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;

  try {
    return new URL(href).host !== window.location.host;
  } catch {
    return true;
  }
}

/** O link do admin é um endereço livre, não uma rota do app: navega como link comum. */
function customLink(entry: NavEntry): Mithril.Children {
  const blank = entry.newTab || isForeign(entry.href!);

  return (
    <LinkButton
      href={entry.href}
      icon={entry.icon || 'fas fa-link'}
      external={true}
      target={blank ? '_blank' : undefined}
      rel={blank ? 'noopener noreferrer' : undefined}
    >
      {entry.label}
    </LinkButton>
  );
}

/** Troca o texto do item e deixa o que houver além dele (um contador, por exemplo). */
function renamed(children: any, label: string): Mithril.Children {
  const list = Array.isArray(children) ? children : [children];

  return [label, ...list.filter((child) => child && typeof child === 'object' && child.tag && child.tag !== '#' && child.tag !== '[')];
}

function tagLinkKeys(items: ItemList<Mithril.Children>): string[] {
  return items
    .toArray()
    .map((item) => item.itemName)
    .filter((key) => TAG_LINK_KEY.test(key));
}

/** Aplica a escolha do admin; um item que ela não conhece fica depois dos escolhidos. */
export function applyNavEntries(items: ItemList<Mithril.Children>): void {
  if (reading) return;

  navEntries().forEach((entry, index) => {
    const priority = 10000 - index;

    if (entry.key === TAG_LINKS) {
      tagLinkKeys(items).forEach((key, position) => {
        if (entry.hidden) items.remove(key);
        else items.setPriority(key, priority - (position + 1) / 1000);
      });

      return;
    }

    if (entry.href) {
      if (!entry.hidden) items.add(entry.key, customLink(entry), priority);

      return;
    }

    if (!items.has(entry.key)) return;

    if (entry.hidden) {
      items.remove(entry.key);

      return;
    }

    const vnode = items.get(entry.key) as any;

    if ((entry.label || entry.icon) && vnode?.tag && vnode.attrs) {
      items.setContent(
        entry.key,
        m(vnode.tag, { ...vnode.attrs, icon: entry.icon || vnode.attrs.icon }, entry.label ? renamed(vnode.children, entry.label) : vnode.children)
      );
    }

    items.setPriority(entry.key, priority);
  });
}

/** O que a navegação oferece a quem está vendo, na ordem de fábrica. */
export function offeredItems(tagLinksLabel: string): OfferedItem[] {
  reading = true;

  try {
    const sidebar = Object.create(IndexSidebar.prototype);
    sidebar.attrs = {};

    const offered: OfferedItem[] = [];

    (sidebar.navItems() as ItemList<any>).toArray().forEach((vnode) => {
      const key: string = vnode.itemName;

      if (TAG_LINK_KEY.test(key)) {
        if (!offered.some((item) => item.key === TAG_LINKS)) offered.push({ key: TAG_LINKS, label: tagLinksLabel, icon: 'fas fa-tags' });
      } else if (vnode.attrs) {
        offered.push({ key, label: extractText(vnode.children).trim() || key, icon: typeof vnode.attrs.icon === 'string' ? vnode.attrs.icon : '' });
      }
    });

    return offered;
  } finally {
    reading = false;
  }
}
