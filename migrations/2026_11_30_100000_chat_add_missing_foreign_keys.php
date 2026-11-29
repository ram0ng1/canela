<?php

/*
 * This file is part of ramon/canela.
 *
 * Copyright (c) 2026 Ramon Guilherme.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Schema\Builder;

/*
 * Integridade referencial que faltava no chat e nos eventos (auditoria RAM-30).
 *
 * - `thread_id`: a chave pode existir porque a coluna é nula: a original nasce
 *   sem fio, o fio é criado e só então a original recebe o `thread_id`.
 * - Todas viram nulo quando a linha apontada some: a mensagem continua legível
 *   (sem o fio, a resposta ou o nome de quem editou/apagou) e o evento só perde
 *   o canal.
 * - Antes de criar cada chave, as referências órfãs viram nulo; senão o banco
 *   recusa a chave. Os ids são lidos antes porque o MySQL não atualiza uma
 *   tabela com subconsulta nela mesma (`in_reply_to_id`).
 *
 * Ficam sem chave, de propósito: `canela_chat_channels.tag_id` e
 * `canela_template_tag.tag_id` (a tabela `tags` é opcional) e
 * `canela_chat_uploads.message_id` (o arquivo em disco é apagado pelo código).
 */
$keys = [
    ['canela_chat_messages', 'thread_id', 'canela_chat_threads'],
    ['canela_chat_messages', 'in_reply_to_id', 'canela_chat_messages'],
    ['canela_chat_messages', 'last_editor_id', 'users'],
    ['canela_chat_messages', 'deleted_by_id', 'users'],
    ['canela_events', 'chat_channel_id', 'canela_chat_channels'],
];

return [
    'up' => static function (Builder $schema) use ($keys): void {
        $db = $schema->getConnection();

        foreach ($keys as [$table, $column, $target]) {
            $orphans = $db->table("$table as t")
                ->leftJoin("$target as r", "r.id", '=', "t.$column")
                ->whereNotNull("t.$column")
                ->whereNull('r.id')
                ->pluck('t.id')
                ->all();

            foreach (array_chunk($orphans, 500) as $ids) {
                $db->table($table)->whereIn('id', $ids)->update([$column => null]);
            }

            $schema->table($table, static function (Blueprint $blueprint) use ($column, $target): void {
                $blueprint->foreign($column)->references('id')->on($target)->nullOnDelete();
            });
        }
    },

    'down' => static function (Builder $schema) use ($keys): void {
        foreach ($keys as [$table, $column]) {
            $schema->table($table, static function (Blueprint $blueprint) use ($column): void {
                $blueprint->dropForeign([$column]);
            });
        }
    },
];
