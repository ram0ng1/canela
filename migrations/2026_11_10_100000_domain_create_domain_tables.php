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
 * Tabelas de domínio (RAM-34, item 3 da auditoria RAM-30): cada lista fixa de
 * valores que hoje vive como texto solto nas colunas passa a ter a sua tabela.
 *
 * A chave primária é o próprio `code` (o texto que as colunas já guardam:
 * 'going', 'gold', 'pt-BR'...). Assim as chaves estrangeiras que vierem depois
 * não exigem converter nenhum dado, e a API e o CSS continuam lendo o mesmo
 * valor. `name` é só o texto de reserva em pt-BR; a tradução vem do locale.
 *
 * Esta migration só cria e semeia as tabelas. Ligar as colunas existentes a
 * elas (chaves estrangeiras) é um passo separado.
 *
 * - canela_locales: idiomas conhecidos. A detecção pode achar outros; quem
 *   grava um idioma novo deve cadastrá-lo aqui antes.
 * - Evento: `canela_events.status` é, na prática, o tipo (público ou avulso).
 * - Status da chat (`canela_chat_channels.status`) fica de fora: é um número
 *   de 0 a 3 sem texto próprio, e os nomes já estão no modelo Channel.
 */
$domains = [
    'canela_locales' => [
        ['pt-BR', 'Português (Brasil)'],
        ['en', 'English'],
        ['ja', '日本語'],
        ['es', 'Español'],
        ['fr', 'Français'],
        ['de', 'Deutsch'],
        ['it', 'Italiano'],
        ['pt', 'Português'],
        ['ru', 'Русский'],
        ['zh', '中文'],
        ['ko', '한국어'],
        ['ar', 'العربية'],
    ],
    'canela_event_types' => [
        ['public', 'Público'],
        ['standalone', 'Avulso'],
    ],
    'canela_invitee_statuses' => [
        ['going', 'Vou'],
        ['interested', 'Interessado'],
        ['not_going', 'Não vou'],
    ],
    'canela_bug_report_kinds' => [
        ['bug', 'Problema'],
        ['content', 'Conteúdo'],
        ['design', 'Design'],
        ['idea', 'Ideia'],
    ],
    'canela_bug_report_statuses' => [
        ['open', 'Aberto'],
        ['reviewed', 'Analisado'],
        ['in_progress', 'Em andamento'],
        ['fixed', 'Resolvido'],
        ['wontfix', 'Não será corrigido'],
    ],
    'canela_badge_types' => [
        ['gold', 'Ouro'],
        ['silver', 'Prata'],
        ['bronze', 'Bronze'],
    ],
    'canela_badge_groupings' => [
        ['getting_started', 'Primeiros passos'],
        ['community', 'Comunidade'],
        ['posting', 'Postagens'],
        ['trust_level', 'Nível de confiança'],
        ['other', 'Outros'],
    ],
    'canela_channel_types' => [
        ['public', 'Público'],
        ['direct', 'Mensagem direta'],
    ],
];

return [
    'up' => static function (Builder $schema) use ($domains): void {
        $connection = $schema->getConnection();

        foreach ($domains as $table => $rows) {
            if (! $schema->hasTable($table)) {
                $schema->create($table, static function (Blueprint $t): void {
                    $t->string('code', 16)->primary();
                    $t->string('name', 100);
                    $t->unsignedSmallInteger('position')->default(0);
                });
            }

            foreach ($rows as $position => [$code, $name]) {
                $connection->table($table)->updateOrInsert(
                    ['code' => $code],
                    ['name' => $name, 'position' => $position]
                );
            }
        }
    },

    'down' => static function (Builder $schema) use ($domains): void {
        foreach (array_keys($domains) as $table) {
            $schema->dropIfExists($table);
        }
    },
];
