import Modal, { type IInternalModalAttrs } from 'flarum/common/components/Modal';
import Icon from 'flarum/common/components/Icon';
import classList from 'flarum/common/utils/classList';
import type Mithril from 'mithril';

import { t } from '../utils/settings';
import { prefersReducedMotion } from '../motion/motionUtils';

/** O tempo dos vizinhos deslizando para o lugar novo (ms). */
const SLIDE = 150;

/**
 * Um modal com uma lista que se põe em ordem: cada linha se arrasta pela alça
 * (⋮⋮), com o mouse ou o dedo — Pointer Events, porque o arrastar nativo do
 * HTML não funciona no toque do iOS. Com o foco na alça, as setas do teclado
 * fazem o mesmo. As linhas têm `key`: o elemento arrastado (e o foco)
 * acompanha o item.
 */
export default abstract class SortableModal<Attrs extends IInternalModalAttrs> extends Modal<Attrs> {
  /** As chaves dos itens, na ordem da lista. */
  order: string[] = [];
  dragging: string | null = null;

  /** A lista: `row` devolve o miolo de cada linha, depois da alça. */
  sortableList(label: (key: string) => string, row: (key: string) => Mithril.Children, rowClass?: (key: string) => string): Mithril.Children {
    return (
      <ul className={classList('CanelaSidebarCustomize-list', { 'CanelaSidebarCustomize-list--dragging': this.dragging })}>
        {this.order.map((key) => (
          <li
            key={key}
            data-key={key}
            className={classList('CanelaSidebarCustomize-row', rowClass?.(key), { 'CanelaSidebarCustomize-row--dragging': this.dragging === key })}
          >
            <button
              type="button"
              className="Button--ua-reset CanelaSidebarCustomize-handle"
              aria-label={t('sidebar.customize_drag', { item: label(key) })}
              onpointerdown={(event: PointerEvent) => this.startDrag(event, key)}
              onkeydown={(event: KeyboardEvent) => this.keyMove(event, key)}
            >
              <Icon name="fas fa-grip-vertical" />
            </button>
            {row(key)}
          </li>
        ))}
      </ul>
    );
  }

  /** Põe o item na posição `index` e faz os vizinhos deslizarem até o lugar novo. */
  moveTo(key: string, index: number) {
    const from = this.order.indexOf(key);

    if (from === index || index < 0 || index >= this.order.length) return;

    const list = this.element.querySelector<HTMLElement>('.CanelaSidebarCustomize-list');
    const before = new Map<string, number>();

    list
      ?.querySelectorAll<HTMLElement>('.CanelaSidebarCustomize-row')
      .forEach((row) => before.set(row.dataset.key!, row.getBoundingClientRect().top));

    this.order.splice(from, 1);
    this.order.splice(index, 0, key);
    m.redraw.sync();

    if (!list || prefersReducedMotion()) return;

    // FLIP: cada linha que mudou de lugar parte de onde estava.
    list.querySelectorAll<HTMLElement>('.CanelaSidebarCustomize-row').forEach((row) => {
      const delta = (before.get(row.dataset.key!) ?? 0) - row.getBoundingClientRect().top;

      if (Math.abs(delta) >= 1 && row.dataset.key !== this.dragging) {
        row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], { duration: SLIDE, easing: 'ease-out' });
      }
    });
  }

  /**
   * Arrastar pela alça. A linha muda de lugar assim que o ponteiro passa da
   * metade da vizinha. Os eventos são ouvidos na janela (do mesmo ponteiro):
   * mudar a linha de lugar no DOM solta a captura do ponteiro, e a alça
   * deixaria de recebê-los no meio do arraste.
   */
  startDrag(event: PointerEvent, key: string) {
    if (event.button !== 0) return;

    event.preventDefault();

    const handle = event.currentTarget as HTMLElement;
    const list = handle.closest<HTMLElement>('.CanelaSidebarCustomize-list');

    if (!list) return;

    const pointer = event.pointerId;

    handle.focus({ preventScroll: true });
    this.dragging = key;
    m.redraw.sync();

    const move = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointer) return;

      // A lista rola sozinha quando o ponteiro chega às bordas dela.
      const box = list.getBoundingClientRect();

      if (moveEvent.clientY < box.top + 24) list.scrollTop -= 8;
      else if (moveEvent.clientY > box.bottom - 24) list.scrollTop += 8;

      // O lugar novo: quantas das outras linhas têm o meio acima do ponteiro.
      let index = 0;

      list.querySelectorAll<HTMLElement>('.CanelaSidebarCustomize-row').forEach((row) => {
        if (row.dataset.key === key) return;

        const rect = row.getBoundingClientRect();

        if (moveEvent.clientY > rect.top + rect.height / 2) index++;
      });

      this.moveTo(key, index);
    };

    const end = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== pointer) return;

      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      this.dragging = null;
      m.redraw();
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  /** O teclado na alça: ↑ e ↓ sobem e descem o item; Home e End o levam às pontas. */
  keyMove(event: KeyboardEvent, key: string) {
    const index = this.order.indexOf(key);
    const target = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: this.order.length - 1 }[event.key];

    if (target === undefined) return;

    event.preventDefault();
    this.moveTo(key, target);
  }
}
