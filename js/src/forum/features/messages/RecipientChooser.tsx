/*
 * O campo de destinatários do composer de mensagem: na metade esquerda da
 * linha de cima, "Adicionar usuários(as) ou grupos  +"; clicado, abre colado
 * embaixo o corpo do SelectKit com "Pesquisar…", as escolhas em pílulas com
 * avatar e ✕ e a lista com avatar, nome de usuário e nome.
 *
 * É o mesmo SelectKit do composer de tópico (o seletor de etiquetas): só as
 * linhas vêm da busca de usuários da API, que é assíncrona — o SelectKit pede
 * as linhas a cada desenho, e a resposta chega com um redraw.
 *
 * No flarum/messages 2.1 os grupos que o admin liberou também são
 * destinatários (`groups`); no 2.0 as conversas são só entre pessoas.
 */
import app from 'flarum/forum/app';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Avatar from 'flarum/common/components/Avatar';
import Icon from 'flarum/common/components/Icon';
import classList from 'flarum/common/utils/classList';
import type User from 'flarum/common/models/User';
import type Group from 'flarum/common/models/Group';
import type Mithril from 'mithril';

import SelectKit, { type SelectKitRow } from '../../composer/SelectKit';
import { t } from '../../utils/settings';
import { groupLabel, messageGroup, messageGroupModel } from './util';

export interface RecipientChooserAttrs extends ComponentAttrs {
  /** Um Stream do Flarum: chamado sem argumento lê, com argumento grava. */
  recipients: { (): User[]; (value: User[]): unknown };
  /** Quantos destinatários cabem (o flarum/messages aceita um). */
  max: number;
  /**
   * O grupo da equipe escolhido (um Stream com o id), quando ele pode ser
   * escolhido: "mensagem à equipe" cai na caixa do grupo.
   */
  group?: { (): number | null; (value: number | null): unknown };
  /** Os grupos escolhidos como destinatários (só no flarum/messages 2.1). */
  groups?: { (): Group[]; (value: Group[]): unknown };
  /** Escolher o grupo põe alguém da equipe como destinatário (o composer precisa de um). */
  groupContact?: boolean;
  /** O texto do cabeçalho vazio ("Adicionar usuários(as) ou grupos", "Selecionar…"). */
  placeholder?: string;
  className?: string;
}

const SEARCH_DELAY_MS = 250;
const RESULTS = 6;

export default class RecipientChooser extends Component<RecipientChooserAttrs> {
  query = '';
  results: User[] = [];
  loading = false;
  /** Quem da equipe recebe quando o destinatário é o grupo (fica escondido atrás do chip). */
  contact: User | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private requestId = 0;

  onremove(vnode: Mithril.VnodeDOM<RecipientChooserAttrs, this>) {
    super.onremove(vnode);

    clearTimeout(this.timer);
  }

  view(): Mithril.Children {
    const groupId = this.attrs.group ? this.attrs.group() : null;
    const group = groupId ? messageGroupModel() : null;
    // Com o grupo escolhido, o contato da equipe não aparece como pessoa.
    const contact = group && this.attrs.groupContact ? this.contact : null;
    const selected = this.attrs.recipients().filter((user: User) => user !== contact);
    const placeholder = this.attrs.placeholder || t('messages.composer.users_placeholder');
    // O grupo da equipe e os do flarum/messages, cada um com o seu "tirar".
    const chips: [Group, () => void][] = (this.attrs.groups?.() || []).map((item) => [item, () => this.removeNativeGroup(item)]);

    if (group) chips.unshift([group, () => this.removeGroup()]);

    const hasSelection = selected.length > 0 || chips.length > 0;

    const groupChip = (item: Group, inHeader: boolean) => (
      <span className={inHeader ? 'CanelaRecipients-headerUser CanelaRecipients-headerGroup' : 'CanelaRecipients-chipLabel'}>
        <Icon name="fas fa-user-group" />
        <span>{groupLabel(item)}</span>
      </span>
    );

    return (
      <SelectKit
        className={classList(this.attrs.className || 'CanelaComposerFields-cell', 'CanelaRecipients', {
          'has-selection': hasSelection,
          // Sem nada digitado, mostra só o "Pesquisar…".
          'CanelaRecipients--idle': !this.query.trim(),
        })}
        label={placeholder}
        caret="fas fa-plus"
        caretOpen="fas fa-plus"
        stayOpen={this.attrs.max > 1}
        // Fechado, os escolhidos em texto separado por vírgulas ("RGJ, ondrej,
        // joya +"); um só, com o avatar.
        header={
          hasSelection ? (
            <span className="CanelaComposerFields-value CanelaRecipients-value">
              {chips.map(([item]) => groupChip(item, true))}
              {selected.length === 1 && !chips.length ? (
                <span className="CanelaRecipients-headerUser">
                  <Avatar user={selected[0]} title="" />
                  <span>{selected[0].username()}</span>
                </span>
              ) : (
                <span className="CanelaRecipients-headerNames">{selected.map((user: User) => user.username()).join(', ')}</span>
              )}
            </span>
          ) : (
            <span className="CanelaComposerFields-placeholder">{placeholder}</span>
          )
        }
        before={
          hasSelection ? (
            <div className="CanelaSelectKit-selected">
              {chips.map(([item, remove]) => (
                <button
                  type="button"
                  className="CanelaSelectKit-chip CanelaRecipients-chip"
                  title={t('messages.composer.remove_recipient', { username: groupLabel(item) })}
                  onmousedown={(e: MouseEvent) => e.preventDefault()}
                  onclick={remove}
                >
                  <Icon name="fas fa-xmark" />
                  {groupChip(item, false)}
                </button>
              ))}
              {selected.map((user) => (
                <button
                  type="button"
                  className="CanelaSelectKit-chip CanelaRecipients-chip"
                  title={t('messages.composer.remove_recipient', { username: user.username() })}
                  onmousedown={(e: MouseEvent) => e.preventDefault()}
                  onclick={() => this.remove(user)}
                >
                  <Icon name="fas fa-xmark" />
                  <span>{user.username()}</span>
                </button>
              ))}
            </div>
          ) : null
        }
        rows={(filter: string) => this.rows(filter)}
        onselect={(key: string) => this.choose(key)}
        emptyText={this.emptyText()}
      />
    );
  }

  emptyText(): string {
    if (this.loading) return t('messages.composer.searching');

    return this.query.trim() ? t('messages.composer.no_results') : t('messages.composer.type_to_search');
  }

  rows(filter: string): SelectKitRow[] {
    if (filter !== this.query) {
      this.search(filter);
      // As linhas são pedidas no meio do desenho: a classe do campo (que
      // depende da busca) só acompanha no próximo.
      requestAnimationFrame(() => m.redraw());
    }

    const selected = this.attrs.recipients();
    const me = app.session.user;
    const rows: SelectKitRow[] = [];

    // A equipe como destinatária (`--group-name-first`): aparece quando a
    // busca bate com o nome do grupo.
    const group = messageGroupModel();
    const needle = filter.trim().toLowerCase();

    const groupRow = (key: string, item: Group): SelectKitRow => ({
      key,
      title: groupLabel(item),
      content: (
        <span className="CanelaRecipients-row CanelaRecipients-row--group">
          <Icon name="fas fa-user-group" />
          <span className="CanelaRecipients-identifier">{groupLabel(item)}</span>
        </span>
      ),
    });

    const staffOffered = !!this.attrs.group && !!group && !!needle && !this.attrs.group() && this.groupMatches(group, needle, true);

    if (staffOffered) rows.push(groupRow('group', group!));

    // Os grupos que o flarum/messages 2.1 deixa esta pessoa escrever.
    if (this.attrs.groups && needle) {
      const chosen = this.attrs.groups();

      app.store
        .all<Group>('groups')
        .filter((item) => item.attribute('canMessage') === true && !chosen.includes(item) && !(staffOffered && item === group))
        .filter((item) => this.groupMatches(item, needle))
        .forEach((item) => rows.push(groupRow(`group:${item.id()}`, item)));
    }

    return rows.concat(
      this.results
        // Contas para quem ninguém escreve (anonimizadas pelo flarum/gdpr) nem aparecem.
        .filter((user) => user !== me && !selected.includes(user) && user.attribute('canMessage') !== false)
        .slice(0, RESULTS)
        .map((user) => {
          const unavailable = this.unavailable(user);

          return {
            key: String(user.id()),
            title: unavailable || user.displayName(),
            content: (
              <span className={classList('CanelaRecipients-row', { 'is-unavailable': !!unavailable })}>
                <Avatar user={user} title="" />
                <span className="CanelaRecipients-identifier">{user.username()}</span>
                {user.displayName() !== user.username() ? <span className="CanelaRecipients-name">{user.displayName()}</span> : null}
                {unavailable ? <span className="CanelaRecipients-unavailable">{unavailable}</span> : null}
              </span>
            ),
          };
        })
    );
  }

  /** A caixa da equipe (`staff`) também atende pela palavra "equipe". */
  groupMatches(group: Group, needle: string, staff = false): boolean {
    return [group.namePlural(), group.nameSingular(), staff ? t('messages.composer.staff_keyword') : '']
      .map((name) => String(name || '').toLowerCase())
      .some((name) => name !== '' && (name.includes(needle) || needle.includes(name)));
  }

  /** Escolher o grupo: guarda o id e, no composer, põe o contato da equipe. */
  chooseGroup(): void {
    const group = messageGroup();

    if (!group || !this.attrs.group) return;

    this.attrs.group(group.id);
    this.query = '';
    this.results = [];

    if (this.attrs.groupContact && group.contactUserId) {
      app.store
        .find<User>('users', String(group.contactUserId))
        .then((user) => {
          this.contact = user;
          const current = this.attrs.recipients().filter((item: User) => item !== user);
          this.attrs.recipients(this.attrs.max > 1 ? [user, ...current].slice(0, this.attrs.max) : [user]);
          m.redraw();
        })
        .catch(() => {});
    }
  }

  removeGroup(): void {
    this.attrs.group?.(null);

    if (this.attrs.groupContact && this.contact) {
      const contact = this.contact;
      this.attrs.recipients(this.attrs.recipients().filter((item: User) => item !== contact));
    }

    this.contact = null;
  }

  removeNativeGroup(group: Group): void {
    this.attrs.groups?.(this.attrs.groups().filter((item: Group) => item !== group));
  }

  /** Quem não pode ser escolhido, e por quê: não aceita conversa nova ou não conseguiria responder. */
  unavailable(user: User): string | null {
    const me = app.session.user;

    // Preferência do flarum/messages 2.1.
    if (user.attribute('refusesNewMessages')) {
      return app.translator.trans('flarum-messages.forum.recipient_selection_modal.refuses_new_messages_text', {}, true) as string;
    }

    if (me?.attribute('canMessageUsersWithoutPermission') || user.attribute('canSendAnyMessage') !== false) return null;

    return app.translator.trans('flarum-messages.forum.recipient_selection_modal.cannot_reply_text', {}, true) as string;
  }

  search(query: string): void {
    this.query = query;
    clearTimeout(this.timer);

    const q = query.trim();
    const id = ++this.requestId;

    if (!q) {
      this.results = [];
      this.loading = false;
      return;
    }

    this.loading = true;

    this.timer = setTimeout(() => {
      app.store
        .find<User[]>('users', { filter: { q }, page: { limit: RESULTS + 2 } })
        .then((users) => {
          if (id === this.requestId) this.results = Array.from(users || []);
        })
        .catch(() => {
          if (id === this.requestId) this.results = [];
        })
        .finally(() => {
          if (id !== this.requestId) return;
          this.loading = false;
          m.redraw();
        });
    }, SEARCH_DELAY_MS);
  }

  choose(key: string): void {
    if (key === 'group') return this.chooseGroup();

    if (key.startsWith('group:') && this.attrs.groups) {
      const picked = app.store.getById<Group>('groups', key.slice(6));

      if (picked) this.attrs.groups([...this.attrs.groups(), picked]);
      this.query = '';
      this.results = [];

      return;
    }

    // Uma pessoa no lugar do grupo (o composer tem um destinatário só).
    if (this.attrs.groupContact && this.attrs.group?.() && this.attrs.max <= 1) this.attrs.group(null);

    const user = this.results.find((item) => String(item.id()) === key);

    if (!user || this.unavailable(user)) return;

    const selected = this.attrs.recipients();

    // Num destinatário só, escolher outro troca o escolhido.
    this.attrs.recipients(this.attrs.max > 1 ? [...selected, user].slice(0, this.attrs.max) : [user]);
    this.query = '';
    this.results = [];

    // Escolhido o destinatário, o foco vai para o título.
    requestAnimationFrame(() => {
      const title = document.querySelector<HTMLInputElement>('.Composer .CanelaMessageTitle-input');
      (title || document.querySelector<HTMLTextAreaElement>('.Composer .TextEditor-editor'))?.focus();
    });
  }

  remove(user: User): void {
    this.attrs.recipients(this.attrs.recipients().filter((item: User) => item !== user));
  }
}
