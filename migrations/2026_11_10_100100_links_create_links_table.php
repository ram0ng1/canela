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
 * Cada endereço cadastrado uma só vez (RAM-34, item 5 da auditoria RAM-30):
 * `canela_link_clicks` repete a URL de até 2 000 caracteres a cada clique.
 *
 * `url_hash` (sha1) é único e serve de busca; `url` guarda o endereço inteiro.
 * Aqui só nasce a tabela e recebe as URLs que os cliques já têm. Trocar
 * `url`/`url_hash` de `canela_link_clicks` por `link_id` é um passo separado.
 */
return [
    'up' => static function (Builder $schema): void {
        if (! $schema->hasTable('canela_links')) {
            $schema->create('canela_links', static function (Blueprint $table): void {
                $table->increments('id');
                $table->char('url_hash', 40)->unique();
                $table->string('url', 2000);
                $table->dateTime('created_at')->nullable();
            });
        }

        $connection = $schema->getConnection();

        if (! $schema->hasTable('canela_link_clicks')) {
            return;
        }

        $connection->table('canela_link_clicks')
            ->selectRaw('url_hash, MIN(url) as url, MIN(created_at) as created_at')
            ->groupBy('url_hash')
            ->orderBy('url_hash')
            ->chunk(500, static function ($rows) use ($connection): void {
                $connection->table('canela_links')->insertOrIgnore(
                    $rows->map(static fn ($row) => [
                        'url_hash' => $row->url_hash,
                        'url' => $row->url,
                        'created_at' => $row->created_at,
                    ])->all()
                );
            });
    },

    'down' => static function (Builder $schema): void {
        $schema->dropIfExists('canela_links');
    },
];
