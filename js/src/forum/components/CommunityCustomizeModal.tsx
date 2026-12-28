import type { IInternalModalAttrs } from 'flarum/common/components/Modal';
import Button from 'flarum/common/components/Button';
import Icon from 'flarum/common/components/Icon';
import type Mithril from 'mithril';

import SortableModal from './SortableModal';
import { t } from '../utils/settings';
import { getCommunityMore, getCommunityOrder, setCommunityMore, setCommunityOrder } from '../utils/sidebarPrefs';

export interface CommunityEntry {
  key: string;
  label: string;
  icon?: string;
}

export interface CommunityCustomizeModalAttrs extends IInternalModalAttrs {
  /** Os itens da seção, na ordem em que aparecem agora. */
  entries: CommunityEntry[];
  onsave?: () => void;
}

/**
 * Quais itens da seção principal da barra lateral ficam à vista (os
 * desmarcados vão para dentro do "Mais") e em que ordem.
 */
export default class CommunityCustomizeModal extends SortableModal<CommunityCustomizeModalAttrs> {
  hidden = new Set<string>();

  oninit(vnode: Mithril.Vnode<CommunityCustomizeModalAttrs, this>) {
    super.oninit(vnode);

    this.hidden = new Set(getCommunityMore());
    this.order = this.attrs.entries.map((entry) => entry.key);
  }

  className() {
    return 'CanelaSidebarCustomize Modal--small';
  }

  title() {
    return t('sidebar.customize_community');
  }

  content(): Mithril.Children {
    const byKey = new Map(this.attrs.entries.map((entry) => [entry.key, entry]));

    return (
      <div className="Modal-body">
        <p className="helpText">{t('sidebar.customize_community_help')}</p>

        {this.sortableList(
          (key) => byKey.get(key)!.label,
          (key) => {
            const entry = byKey.get(key)!;

            return (
              <label className="checkbox">
                <input type="checkbox" checked={!this.hidden.has(key)} onchange={() => this.toggle(key)} />
                {entry.icon && <Icon name={entry.icon} />}
                <span>{entry.label}</span>
              </label>
            );
          }
        )}

        <div className="CanelaSidebarCustomize-actions">
          <Button className="Button Button--primary" onclick={() => this.save()}>
            {t('sidebar.customize_save')}
          </Button>
          <Button className="Button Button--link" onclick={() => this.reset()}>
            {t('sidebar.customize_reset')}
          </Button>
        </div>
      </div>
    );
  }

  toggle(key: string) {
    if (this.hidden.has(key)) this.hidden.delete(key);
    else this.hidden.add(key);
  }

  save() {
    setCommunityMore(Array.from(this.hidden));

    // Quem só marcou e desmarcou não congela a ordem: ela continua a padrão
    // (e acompanha o tema). Grava se mudou ou se já havia uma escolhida.
    const moved = this.order.join('\n') !== this.attrs.entries.map((entry) => entry.key).join('\n');

    if (moved || getCommunityOrder().length) setCommunityOrder(this.order);

    this.attrs.onsave?.();
    this.hide();
  }

  reset() {
    setCommunityMore([]);
    setCommunityOrder([]);
    this.attrs.onsave?.();
    this.hide();
  }
}
