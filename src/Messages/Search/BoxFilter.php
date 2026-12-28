<?php

declare(strict_types=1);

/*
 * This file is part of ramon/canela.
 *
 * Copyright (c) 2026 Ramon Guilherme.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace Ramon\Canela\Messages\Search;

use Flarum\Search\Database\DatabaseSearchState;
use Flarum\Search\Filter\FilterInterface;
use Flarum\Search\SearchState;
use Illuminate\Database\Query\Builder;
use Ramon\Canela\Messages\DialogMembers;
use Ramon\Canela\Messages\MessagesSchema;

/**
 * `filter[canelaBox]`: as caixas de mensagens, sobre as conversas do
 * flarum/messages.
 *
 * - `inbox` ("Últimos"): fora do arquivo e com mensagem de outra pessoa
 *   — uma conversa que só eu comecei e ninguém
 *   respondeu ainda não está na caixa de entrada, só em "Enviadas".
 * - `sent`: fora do arquivo e com mensagem minha.
 * - `new`: fora do arquivo, nunca aberta e com mensagem por ler.
 * - `unread`: fora do arquivo, já aberta e com mensagens depois da última lida.
 * - `archive`: arquivadas por mim.
 * - `group`: a caixa da equipe — as conversas em que estou pelo grupo
 *   (`canela_via_group`), que ficam fora das caixas pessoais acima.
 *
 * A consulta já vem só com as conversas que a pessoa pode ver. A linha dela na
 * `dialog_user` serve para TIRAR das caixas (arquivada, da equipe, já lida), e
 * nunca é exigida: no flarum/messages 2.1 quem recebe por um grupo não tem
 * linha até abrir a conversa, e exigi-la escondia a mensagem de todas as caixas.
 *
 * O arquivo é por pessoa (`dialog_user.canela_archived_at`). Sem a coluna
 * (migration ainda não rodada) nada está arquivado e o Arquivo fica vazio.
 *
 * @implements FilterInterface<DatabaseSearchState>
 */
final class BoxFilter implements FilterInterface
{
    public const KEY = 'canelaBox';

    public const BOXES = ['inbox', 'sent', 'new', 'unread', 'archive', 'group'];

    private const STATE = 'canela_box_state';

    public function __construct(
        private readonly DialogMembers $members,
    ) {
    }

    #[\Override]
    public function getFilterKey(): string
    {
        return self::KEY;
    }

    #[\Override]
    public function filter(SearchState $state, string|array $value, bool $negate): void
    {
        $box = is_array($value) ? (string) reset($value) : $value;
        $actor = $state->getActor();
        $actorId = (int) $actor->id;
        $query = $state->getQuery();
        $hasArchive = MessagesSchema::hasArchive($query->getConnection());
        $hasGroups = MessagesSchema::hasGroups($query->getConnection());

        // Uma caixa desconhecida (ou negada, que não faz sentido aqui) não
        // filtra nada, em vez de derrubar a lista.
        if (! in_array($box, self::BOXES, true) || $negate) {
            return;
        }

        // Caixas que dependem de uma coluna do tema ficam vazias sem ela.
        if (($box === 'group' && ! $hasGroups) || ($box === 'archive' && ! $hasArchive)) {
            $query->whereRaw('1 = 0');

            return;
        }

        // A linha da pessoa na conversa, com as condições dadas.
        $row = static fn (callable $conditions): \Closure => static function (Builder $sub) use ($actorId, $conditions): void {
            $sub->selectRaw('1')
                ->from(MessagesSchema::STATE_TABLE.' as '.self::STATE)
                ->whereColumn(self::STATE.'.dialog_id', 'dialogs.id')
                ->where(self::STATE.'.user_id', $actorId);

            $conditions($sub);
        };

        $archived = $row(static fn (Builder $sub) => $sub->whereNotNull(self::STATE.'.'.MessagesSchema::ARCHIVED_COLUMN));
        $viaGroup = $row(static fn (Builder $sub) => $sub->where(self::STATE.'.'.MessagesSchema::VIA_GROUP_COLUMN, true));
        $opened = $row(static fn (Builder $sub) => $sub->where(self::STATE.'.last_read_message_id', '>', 0));

        if ($box === 'archive') {
            $query->whereExists($archived);

            return;
        }

        if ($hasArchive) {
            $query->whereNotExists($archived);
        }

        if ($box === 'group') {
            $query->whereExists($viaGroup);

            return;
        }

        // As caixas pessoais deixam de fora o que vejo só por ser da equipe.
        if ($hasGroups) {
            $query->whereNotExists($viaGroup);
        }

        switch ($box) {
            case 'inbox':
                // O autor pode ter apagado a conta (`user_id` nulo): a mensagem
                // continua sendo de outra pessoa.
                $query->whereExists($this->messages(static fn (Builder $sub) => $sub
                    ->where(static fn (Builder $by) => $by->where('canela_box_messages.user_id', '!=', $actorId)->orWhereNull('canela_box_messages.user_id'))));
                break;

            case 'sent':
                $query->whereExists($this->messages(static fn (Builder $sub) => $sub->where('canela_box_messages.user_id', $actorId)));
                break;

            case 'new':
                $query->whereNotExists($opened);
                $this->members->wherePending($query, $actor);
                break;

            case 'unread':
                $query->whereExists($opened);
                $this->members->wherePending($query, $actor);
                break;
        }
    }

    /** A conversa tem mensagem escrita por alguém nas condições dadas. */
    private function messages(callable $by): \Closure
    {
        return function (Builder $sub) use ($by): void {
            $sub->selectRaw('1')
                ->from('dialog_messages as canela_box_messages')
                ->whereColumn('canela_box_messages.dialog_id', 'dialogs.id');

            $this->members->onlyComments($sub, 'canela_box_messages');
            $by($sub);
        };
    }
}
