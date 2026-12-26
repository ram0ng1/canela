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

namespace Ramon\Canela\Messages;

use Carbon\Carbon;
use Flarum\Messages\Dialog;
use Flarum\User\User;
use Illuminate\Database\ConnectionInterface;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Query\Builder;
use Ramon\Canela\Support\SchemaCache;

/**
 * Quem está numa conversa, no flarum/messages 2.0 e no 2.1.
 *
 * No 2.0, participar é ter uma linha na `dialog_user`. No 2.1 não basta mais:
 *
 * - quem recebe por um grupo (`dialog_group`) vê a conversa sem ter linha;
 * - quem sai fica com a linha, marcada (`left_at`), e a linha de quem só leu
 *   pelo grupo tem `is_recipient` falso;
 * - "marcar tudo como lido" grava um limite no usuário
 *   (`marked_all_dialogs_read_id`), sem mexer nas linhas;
 * - a conversa guarda também avisos ("fulano saiu"), que não são mensagem de
 *   ninguém e não deixam nada por ler.
 *
 * As colunas são perguntadas ao SchemaCache: o tema atende as duas versões.
 */
final class DialogMembers
{
    private const GROUPS_TABLE = 'dialog_group';

    public function __construct(
        private readonly ConnectionInterface $db,
        private readonly SchemaCache $schema,
    ) {
    }

    /** A conversa pode ser endereçada a um grupo (flarum/messages 2.1). */
    public function hasRecipientGroups(): bool
    {
        return $this->schema->hasColumn(MessagesSchema::STATE_TABLE, 'left_at')
            && $this->schema->hasTable(self::GROUPS_TABLE);
    }

    /** Só o que alguém escreveu: no 2.1, sem os avisos da conversa. */
    public function onlyComments(Builder $messages, string $alias): void
    {
        if ($this->schema->hasColumn('dialog_messages', 'type')) {
            $messages->where($alias.'.type', 'comment');
        }
    }

    /**
     * Só as conversas (`dialogs`) com mensagem que a pessoa não leu. Quem não
     * tem linha na conversa (recebeu pelo grupo) não leu nada dela.
     *
     * @param Builder|EloquentBuilder<Dialog> $dialogs
     */
    public function wherePending(Builder|EloquentBuilder $dialogs, User $user): void
    {
        $latest = $this->db->table('dialog_messages')
            ->select('dialog_messages.id')
            ->whereColumn('dialog_messages.dialog_id', 'dialogs.id')
            // Coberto pelo "marcar tudo como lido" (0 no 2.0, sem a coluna).
            ->where('dialog_messages.id', '>', (int) $user->getAttribute('marked_all_dialogs_read_id'))
            ->orderByDesc('dialog_messages.id')
            ->limit(1);

        $this->onlyComments($latest, 'dialog_messages');

        $read = $this->db->table(MessagesSchema::STATE_TABLE)
            ->select('last_read_message_id')
            ->whereColumn('dialog_id', 'dialogs.id')
            ->where('user_id', $user->id);

        $dialogs->whereRaw(
            '('.$latest->toSql().') > COALESCE(('.$read->toSql().'), 0)',
            [...$latest->getBindings(), ...$read->getBindings()]
        );
    }

    /** @return int[] Quem participa com o próprio nome (não pelo grupo). */
    public function ids(Dialog $dialog): array
    {
        return $this->active($dialog)->pluck('user_id')->map(static fn ($id): int => (int) $id)->all();
    }

    /** Ninguém mais vê a conversa. */
    public function isEmpty(Dialog $dialog): bool
    {
        return ! $this->active($dialog)->exists() && ! $this->sentToGroup($dialog);
    }

    /**
     * Põe alguém na conversa, lida até `$lastRead`. Quem já saiu volta pela
     * linha que ficou.
     *
     * @return bool se a pessoa entrou agora (falso: já participava)
     */
    public function add(Dialog $dialog, int $userId, int $lastRead): bool
    {
        // Sem erro na repetição: dois convites iguais ao mesmo tempo batiam no
        // índice único (dialog_id, user_id).
        $added = $this->db->table(MessagesSchema::STATE_TABLE)->insertOrIgnore([
            'dialog_id' => $dialog->id,
            'user_id' => $userId,
            'joined_at' => Carbon::now(),
            'last_read_message_id' => $lastRead,
        ]) > 0;

        if ($added || ! $this->hasRecipientGroups()) {
            return $added;
        }

        return $this->row($dialog, $userId)
            ->where(static fn (Builder $row) => $row->where('is_recipient', false)->orWhereNotNull('left_at'))
            ->update(['is_recipient' => true, 'left_at' => null]) > 0;
    }

    /**
     * Tira alguém da conversa. Numa conversa endereçada a um grupo a linha
     * fica, marcada: sem ela a pessoa continuaria vendo a conversa pelo grupo.
     *
     * @return bool se a pessoa participava
     */
    public function remove(Dialog $dialog, int $userId): bool
    {
        if (! $this->sentToGroup($dialog)) {
            return $this->row($dialog, $userId)->delete() > 0;
        }

        $left = ['is_recipient' => false, 'left_at' => Carbon::now()];

        if ($this->row($dialog, $userId)->exists()) {
            return $this->row($dialog, $userId)->whereNull('left_at')->update($left) > 0;
        }

        $inGroup = $this->db->table('group_user')
            ->join(self::GROUPS_TABLE, self::GROUPS_TABLE.'.group_id', '=', 'group_user.group_id')
            ->where(self::GROUPS_TABLE.'.dialog_id', $dialog->id)
            ->where('group_user.user_id', $userId)
            ->exists();

        return $inGroup && $this->db->table(MessagesSchema::STATE_TABLE)->insertOrIgnore([
            'dialog_id' => $dialog->id,
            'user_id' => $userId,
            'joined_at' => Carbon::now(),
            ...$left,
        ]) > 0;
    }

    private function sentToGroup(Dialog $dialog): bool
    {
        return $this->hasRecipientGroups()
            && $this->db->table(self::GROUPS_TABLE)->where('dialog_id', $dialog->id)->exists();
    }

    private function row(Dialog $dialog, int $userId): Builder
    {
        return $this->db->table(MessagesSchema::STATE_TABLE)->where('dialog_id', $dialog->id)->where('user_id', $userId);
    }

    private function active(Dialog $dialog): Builder
    {
        return $this->db->table(MessagesSchema::STATE_TABLE)
            ->where('dialog_id', $dialog->id)
            ->when($this->hasRecipientGroups(), static fn (Builder $rows) => $rows->where('is_recipient', true)->whereNull('left_at'));
    }
}
