import app from 'flarum/forum/app';
import type { IInternalModalAttrs } from 'flarum/common/components/Modal';
import Button from 'flarum/common/components/Button';
import Icon from 'flarum/common/components/Icon';
import type Mithril from 'mithril';

import SortableModal from './SortableModal';
import { t } from '../utils/settings';
import { TAG_LINKS, navEntries, offeredItems, type NavEntry, type OfferedItem } from '../utils/pageNav';

const HREF = /^(https?:\/\/\S+|\/\S*)$/i;

/**
 * A navegação do alto da página, para o admin: quais links aparecem, em que
 * ordem, com que nome e ícone, e os links próprios do fórum. Vale para todos.
 */
export default class NavCustomizeModal extends SortableModal<IInternalModalAttrs> {
  offered = new Map<string, OfferedItem>();
  entries = new Map<string, NavEntry>();
  /** O item com os campos abertos. */
  editing: string | null = null;
  saving = false;

  oninit(vnode: Mithril.Vnode<IInternalModalAttrs, this>) {
    super.oninit(vnode);
    this.load(navEntries());
  }

  /** Os itens escolhidos antes, os novos no fim; sem escolha, a ordem de fábrica. */
  load(saved: NavEntry[]) {
    const offered = offeredItems(t('page_nav.tag_links'));

    this.offered = new Map(offered.map((item) => [item.key, item]));
    this.entries = new Map(saved.map((entry) => [entry.key, { ...entry }]));
    offered.forEach(({ key }) => this.entries.has(key) || this.entries.set(key, { key }));

    // O que uma extensão desligada oferecia continua guardado, mas fora da lista.
    this.order = Array.from(this.entries.values())
      .filter((entry) => entry.href !== undefined || this.offered.has(entry.key))
      .map((entry) => entry.key);
  }

  className() {
    return 'CanelaSidebarCustomize CanelaNavCustomize Modal--small';
  }

  title() {
    return t('page_nav.customize');
  }

  label(key: string): string {
    return this.entries.get(key)?.label || this.offered.get(key)?.label || t('page_nav.new_link');
  }

  icon(key: string): string {
    const entry = this.entries.get(key);

    return entry?.icon || this.offered.get(key)?.icon || (entry?.href !== undefined ? 'fas fa-link' : '');
  }

  content(): Mithril.Children {
    return (
      <div className="Modal-body">
        <p className="helpText">{t('page_nav.customize_help')}</p>

        {this.sortableList(
          (key) => this.label(key),
          (key) => this.row(key),
          (key) => (this.editing === key ? 'CanelaNavCustomize-row--open' : '')
        )}

        <Button className="Button Button--link CanelaNavCustomize-add" icon="fas fa-plus" onclick={() => this.addLink()}>
          {t('page_nav.add_link')}
        </Button>

        <div className="CanelaSidebarCustomize-actions">
          <Button className="Button Button--primary" loading={this.saving} onclick={() => this.save()}>
            {t('sidebar.customize_save')}
          </Button>
          <Button className="Button Button--link" disabled={this.saving} onclick={() => this.store([])}>
            {t('sidebar.customize_reset')}
          </Button>
        </div>
      </div>
    );
  }

  row(key: string): Mithril.Children {
    const entry = this.entries.get(key)!;
    const icon = this.icon(key);
    const open = this.editing === key;

    return [
      <label className="checkbox">
        <input type="checkbox" checked={!entry.hidden} onchange={() => (entry.hidden = !entry.hidden)} />
        {icon && <Icon name={icon} />}
        <span>{this.label(key)}</span>
      </label>,
      key !== TAG_LINKS && (
        <Button
          className="Button Button--icon Button--link CanelaNavCustomize-edit"
          icon={open ? 'fas fa-chevron-up' : 'fas fa-pencil'}
          aria-label={t('page_nav.edit', { item: this.label(key) })}
          aria-expanded={open ? 'true' : 'false'}
          onclick={() => (this.editing = open ? null : key)}
        />
      ),
      open && this.fields(key, entry),
    ];
  }

  fields(key: string, entry: NavEntry): Mithril.Children {
    const custom = entry.href !== undefined;
    const field = (name: 'label' | 'icon' | 'href', placeholder: string) => (
      <label className="CanelaNavCustomize-field">
        <span>{t(`page_nav.${name}`)}</span>
        <input
          className="FormControl"
          type="text"
          value={entry[name] ?? ''}
          placeholder={placeholder}
          oninput={(event: InputEvent) => (entry[name] = (event.target as HTMLInputElement).value)}
        />
      </label>
    );

    return (
      <div className="CanelaNavCustomize-fields">
        {field('label', this.offered.get(key)?.label ?? '')}
        {custom && field('href', 'https://')}
        {field('icon', this.offered.get(key)?.icon || 'fas fa-link')}
        {custom && (
          <label className="checkbox">
            <input type="checkbox" checked={!!entry.newTab} onchange={() => (entry.newTab = !entry.newTab)} />
            <span>{t('page_nav.new_tab')}</span>
          </label>
        )}
        {custom && (
          <Button className="Button Button--link CanelaNavCustomize-remove" icon="far fa-trash-can" onclick={() => this.removeLink(key)}>
            {t('page_nav.remove_link')}
          </Button>
        )}
      </div>
    );
  }

  addLink() {
    const key = `canelaLink-${Date.now().toString(36)}`;

    this.entries.set(key, { key, label: '', href: '' });
    this.order.push(key);
    this.editing = key;

    // O campo do nome já com o foco: a linha nova entra no fim da lista.
    m.redraw.sync();
    this.element.querySelector<HTMLInputElement>(`[data-key="${key}"] .FormControl`)?.focus();
  }

  removeLink(key: string) {
    this.entries.delete(key);
    this.order = this.order.filter((item) => item !== key);
    this.editing = null;
  }

  save() {
    const invalid = this.order.find((key) => {
      const entry = this.entries.get(key)!;

      return entry.href !== undefined && (!entry.label?.trim() || !HREF.test(entry.href.trim()));
    });

    if (invalid) {
      this.editing = invalid;
      this.alertAttrs = { type: 'error', content: t('page_nav.invalid_link') };

      return;
    }

    // Os de extensões desligadas vão no fim, para voltarem como estavam.
    const absent = Array.from(this.entries.keys()).filter((key) => !this.order.includes(key));

    this.store([...this.order, ...absent].map((key) => this.clean(this.entries.get(key)!)));
  }

  /** Só o que foi preenchido. */
  clean(entry: NavEntry): NavEntry {
    const out: NavEntry = { key: entry.key };
    const text = (value?: string) => (value ?? '').trim();

    if (entry.hidden) out.hidden = true;
    if (text(entry.label)) out.label = text(entry.label);
    if (text(entry.icon)) out.icon = text(entry.icon);
    if (text(entry.href)) out.href = text(entry.href);
    if (entry.href && entry.newTab) out.newTab = true;

    return out;
  }

  store(entries: NavEntry[]) {
    this.saving = true;

    return app
      .request({
        method: 'POST',
        url: `${app.forum.attribute('apiUrl')}/settings`,
        body: { 'canela.topnav_items': entries.length ? JSON.stringify(entries) : '' },
        errorHandler: (error: any) => {
          this.alertAttrs = error.alert;
        },
      })
      .then(() => {
        app.forum.pushAttributes({ canelaTopnavItems: entries });
        this.hide();
      })
      .catch(() => {})
      .then(() => {
        this.saving = false;
        m.redraw();
      });
  }
}
