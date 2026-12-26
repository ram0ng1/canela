/*
 * Os links que as extensões põem no cabeçalho, ao lado do logo (o HeaderPrimary
 * do core): cada um é um item, e os que não cabem vão para o menu "…".
 *
 * - A conta do core de quantos cabem supõe os vizinhos na largura em que estão.
 *   Aqui a busca cresce e encolhe com o espaço que sobra, então a conta parte
 *   da grade do cabeçalho e reserva a largura mínima da busca.
 * - No celular o cabeçalho não tem lugar para eles: aparecem na navegação (o
 *   painel lateral ou, sem a barra lateral, a fileira do alto da página).
 */
import app from 'flarum/forum/app';
import { override } from 'flarum/common/extend';
import OverflowingList from 'flarum/common/components/OverflowingList';
import listItems from 'flarum/common/helpers/listItems';
import HeaderPrimary from 'flarum/forum/components/HeaderPrimary';
import type Mithril from 'mithril';

import { forumBool } from '../utils/settings';

/** A largura guardada para a busca: 28% da barra, entre 260px e os 550px dela. */
function searchRoom(width: number): number {
  return forumBool('canelaHeaderSearch', true) ? Math.min(550, Math.max(260, width * 0.28)) : 0;
}

/** O espaço dos links na grade do cabeçalho, ou `null` fora dela (celular). */
function roomInHeader(list: HTMLElement): number | null {
  const primary = list.closest<HTMLElement>('#header-primary');
  const bar = primary?.parentElement;
  const title = document.getElementById('home-link')?.closest<HTMLElement>('.Header-title');

  if (!primary || !bar || !title) return null;

  const style = getComputedStyle(bar);

  if (style.display !== 'grid') return null;

  const rtl = style.direction === 'rtl';
  const gap = parseFloat(style.columnGap) || 0;
  const box = bar.getBoundingClientRect();
  const logo = title.getBoundingClientRect();
  const column = primary.getBoundingClientRect();
  // Com a barra lateral aberta a coluna do logo tem a largura dela; fechada, a
  // do logo, e o resto da coluna é sobra que os links podem ocupar.
  const docked = document.getElementById('app')?.classList.contains('Canela--sidebarOpen');
  const afterLogo = (rtl ? box.right - logo.left : logo.right - box.left) + gap;
  const start = docked ? Math.max(afterLogo, rtl ? box.right - column.right : column.left - box.left) : afterLogo;
  const panel = document.getElementById('header-secondary')?.getBoundingClientRect().width ?? 0;

  return Math.max(0, Math.floor(box.width - start - panel - searchRoom(box.width) - gap * 3));
}

/**
 * Num initializer que roda antes dos das extensões: quem limita a fileira por
 * conta própria (um número fixo de links à vista) embrulha esta conta, e o
 * limite dele continua valendo.
 */
export function installHeaderRoom(): void {
  if (!(OverflowingList as any)?.prototype?.availableWidth) return;

  override(OverflowingList.prototype as any, 'availableWidth', function (original: (list: HTMLElement) => number, ...args: any[]) {
    const list = args[0] as HTMLElement;

    return roomInHeader(list) ?? original(list);
  });
}

/** Os links do cabeçalho como itens de lista, só no celular; vazio nos outros. */
export function phoneHeaderLinks(): Mithril.Children[] {
  if (app.screen() !== 'phone') return [];

  const primary = new (HeaderPrimary as any)() as HeaderPrimary;
  (primary as any).attrs = {};

  return listItems(primary.items().toArray()) as Mithril.Children[];
}
