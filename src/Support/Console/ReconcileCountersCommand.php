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

namespace Ramon\Canela\Support\Console;

use Flarum\Console\AbstractCommand;
use Illuminate\Contracts\Container\Container;
use Illuminate\Database\ConnectionInterface;
use Illuminate\Database\Schema\Builder;
use Symfony\Component\Console\Input\InputOption;

/**
 * `php flarum canela:reconcile-counters` — recalcula os contadores derivados
 * (cache) a partir das linhas que eles resumem, e corrige os que divergiram.
 *
 * Os `*_count` das migrations são atributos derivados guardados de propósito
 * (desnormalização consciente, para a lista não contar a cada leitura). O dado
 * verdadeiro são as linhas filhas; o contador é só um cache dele, e este
 * comando é o que o põe de volta no lugar se um incremento se perder.
 *
 * Fora daqui, por não terem de onde ser recalculados:
 * - `discussions.canela_view_count` e `dialogs.canela_view_count`: contam
 *   acessos, e `canela_topic_views` guarda só pares distintos (e é podada);
 * - `canela_ai_summaries.summary_post_count`: não é cache, é um retrato do
 *   número de posts no momento em que o resumo foi gerado;
 * - `canela_ai_conversations.message_count`: o que ele conta (mensagens ou
 *   trocas) é decidido em BotReply, e a regra ainda não está documentada.
 *
 * `--dry-run` só lista o que divergiria.
 */
final class ReconcileCountersCommand extends AbstractCommand
{
    public function __construct(private readonly Container $container)
    {
        parent::__construct();
    }

    /**
     * Cada contador: [tabela, coluna, tabela filha, coluna de ligação, filtro extra].
     * O filtro é SQL cru e fixo (nunca vem de entrada).
     *
     * `user_count` dos canais diretos conta todas as participações; nos
     * públicos, só quem segue o canal (ver ChatService).
     *
     * @return list<array{0:string,1:string,2:string,3:string,4:string}>
     */
    private function counters(): array
    {
        return [
            ['canela_chat_channels', 'messages_count', 'canela_chat_messages', 'channel_id', 'deleted_at IS NULL'],
            ['canela_chat_channels', 'user_count', 'canela_chat_memberships', 'channel_id', "(following = 1 OR {parent}.type = 'direct')"],
            ['canela_chat_threads', 'replies_count', 'canela_chat_messages', 'thread_id', '{parent}.original_message_id <> {child}.id AND deleted_at IS NULL'],
            ['canela_invites', 'redemption_count', 'canela_invite_redemptions', 'invite_id', '1 = 1'],
            ['canela_events', 'going_count', 'canela_event_invitees', 'event_id', "status = 'going'"],
            ['canela_events', 'interested_count', 'canela_event_invitees', 'event_id', "status = 'interested'"],
            ['canela_events', 'not_going_count', 'canela_event_invitees', 'event_id', "status = 'not_going'"],
        ];
    }

    #[\Override]
    protected function configure(): void
    {
        $this
            ->setName('canela:reconcile-counters')
            ->setDescription('Recalcula os contadores derivados (cache) do tema Canela e corrige os que divergiram.')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Só listar as divergências, sem corrigir');
    }

    #[\Override]
    protected function fire(): int
    {
        /** @var ConnectionInterface $db */
        $db = $this->container->make(ConnectionInterface::class);
        /** @var Builder $schema */
        $schema = $db->getSchemaBuilder();
        $grammar = $db->getQueryGrammar();
        $dryRun = (bool) $this->input->getOption('dry-run');
        $total = 0;

        foreach ($this->counters() as [$table, $column, $child, $link, $filter]) {
            // Recurso desligado ou ainda sem migrar: não há o que reconciliar.
            if (! $schema->hasTable($table) || ! $schema->hasTable($child)) {
                continue;
            }

            $p = $grammar->wrapTable($table);
            $c = $grammar->wrapTable($child);
            $col = $grammar->wrap($column);
            $where = str_replace(['{parent}', '{child}'], [$p, $c], $filter);

            $recount = "(SELECT COUNT(*) FROM $c WHERE $c.{$grammar->wrap($link)} = $p.id AND $where)";

            $diverged = (int) $db->selectOne("SELECT COUNT(*) AS n FROM $p WHERE $p.$col <> $recount")->n;

            if ($diverged > 0 && ! $dryRun) {
                $db->update("UPDATE $p SET $p.$col = $recount WHERE $p.$col <> $recount");
            }

            if ($diverged > 0) {
                $this->info(sprintf('%s.%s: %d %s.', $table, $column, $diverged, $dryRun ? 'divergente(s)' : 'corrigido(s)'));
            }

            $total += $diverged;
        }

        $this->info($total === 0 ? 'Todos os contadores estão em dia.' : "Total: $total.");

        return 0;
    }
}
