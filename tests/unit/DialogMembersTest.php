<?php

declare(strict_types=1);

namespace Ramon\Canela\Tests\unit;

use Flarum\Messages\Dialog;
use Flarum\User\User;
use Illuminate\Cache\ArrayStore;
use Illuminate\Cache\Repository;
use Illuminate\Database\Connection;
use Illuminate\Database\ConnectionResolver;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;
use Ramon\Canela\Messages\DialogMembers;
use Ramon\Canela\Support\SchemaCache;
use Ramon\Canela\Tests\Support\TestDatabase;

/**
 * Quem participa de uma conversa e o que ainda não leu, com as tabelas do
 * flarum/messages 2.0 e com as do 2.1 (grupos, saída marcada, avisos).
 */
final class DialogMembersTest extends TestCase
{
    private Connection $db;

    protected function setUp(): void
    {
        $this->db = TestDatabase::connection();
        $resolver = new ConnectionResolver(['default' => $this->db]);
        $resolver->setDefaultConnection('default');
        Model::setConnectionResolver($resolver);
        $this->forgetSchema();
    }

    protected function tearDown(): void
    {
        Model::unsetConnectionResolver();
        $this->forgetSchema();
    }

    /** O esquema fica guardado no processo; cada teste tem as suas tabelas. */
    private function forgetSchema(): void
    {
        foreach (['tables', 'key'] as $property) {
            (new \ReflectionProperty(SchemaCache::class, $property))->setValue(null, null);
        }
    }

    private function members(bool $groups): DialogMembers
    {
        $schema = $this->db->getSchemaBuilder();

        $schema->create('dialogs', static fn (Blueprint $table) => $table->increments('id'));
        $schema->create('dialog_messages', static function (Blueprint $table) use ($groups): void {
            $table->increments('id');
            $table->unsignedInteger('dialog_id');

            if ($groups) {
                $table->string('type')->default('comment');
            }
        });
        $schema->create('dialog_user', static function (Blueprint $table) use ($groups): void {
            $table->increments('id');
            $table->unsignedInteger('dialog_id');
            $table->unsignedInteger('user_id');
            $table->dateTime('joined_at')->nullable();
            $table->unsignedInteger('last_read_message_id')->default(0);
            $table->unique(['dialog_id', 'user_id']);

            if ($groups) {
                $table->boolean('is_recipient')->default(true);
                $table->dateTime('left_at')->nullable();
            }
        });

        if ($groups) {
            $schema->create('dialog_group', static function (Blueprint $table): void {
                $table->unsignedInteger('dialog_id');
                $table->unsignedInteger('group_id');
            });
            $schema->create('group_user', static function (Blueprint $table): void {
                $table->unsignedInteger('group_id');
                $table->unsignedInteger('user_id');
            });
        }

        $this->db->table('dialogs')->insert([['id' => 1], ['id' => 2]]);

        return new DialogMembers($this->db, new SchemaCache($this->db, new Repository(new ArrayStore())));
    }

    private function dialog(int $id): Dialog
    {
        $dialog = new Dialog();
        $dialog->id = $id;

        return $dialog;
    }

    /** @return list<int> */
    private function pending(DialogMembers $members, int $userId, ?int $markedAll = null): array
    {
        $user = new User();
        $user->id = $userId;

        if ($markedAll !== null) {
            $user->setAttribute('marked_all_dialogs_read_id', $markedAll);
        }

        $query = $this->db->table('dialogs')->orderBy('dialogs.id');
        $members->wherePending($query, $user);

        return array_map('intval', $query->pluck('dialogs.id')->all());
    }

    #[Test]
    public function without_recipient_groups_the_row_is_the_participation(): void
    {
        $members = $this->members(false);

        self::assertFalse($members->hasRecipientGroups());
        self::assertTrue($members->add($this->dialog(1), 5, 0));
        self::assertFalse($members->add($this->dialog(1), 5, 0));
        self::assertSame([5], $members->ids($this->dialog(1)));

        self::assertTrue($members->remove($this->dialog(1), 5));
        self::assertFalse($members->remove($this->dialog(1), 5));
        self::assertTrue($members->isEmpty($this->dialog(1)));
        self::assertSame(0, $this->db->table('dialog_user')->count());
    }

    #[Test]
    public function leaving_a_conversation_sent_to_a_group_keeps_a_marked_row(): void
    {
        $members = $this->members(true);
        $this->db->table('dialog_group')->insert(['dialog_id' => 1, 'group_id' => 4]);
        $this->db->table('group_user')->insert(['group_id' => 4, 'user_id' => 6]);
        $members->add($this->dialog(1), 5, 0);

        self::assertTrue($members->remove($this->dialog(1), 5));
        // Quem vê só pelo grupo também sai, e não tinha linha.
        self::assertTrue($members->remove($this->dialog(1), 6));
        // Quem não está nem na conversa nem no grupo não tem de onde sair.
        self::assertFalse($members->remove($this->dialog(1), 7));

        self::assertSame([], $members->ids($this->dialog(1)));
        self::assertSame(2, $this->db->table('dialog_user')->whereNotNull('left_at')->count());
        // O grupo ainda a vê.
        self::assertFalse($members->isEmpty($this->dialog(1)));

        // Convidada de novo, a pessoa volta pela linha que ficou.
        self::assertTrue($members->add($this->dialog(1), 5, 0));
        self::assertSame([5], $members->ids($this->dialog(1)));
    }

    #[Test]
    public function pending_counts_what_someone_wrote_and_the_person_did_not_read(): void
    {
        $members = $this->members(true);
        $this->db->table('dialog_messages')->insert([
            ['id' => 10, 'dialog_id' => 1, 'type' => 'comment'],
            ['id' => 11, 'dialog_id' => 1, 'type' => 'userLeft'],
            ['id' => 12, 'dialog_id' => 2, 'type' => 'comment'],
        ]);
        $this->db->table('dialog_user')->insert(['dialog_id' => 1, 'user_id' => 5, 'last_read_message_id' => 10]);

        // A 1 está lida (o aviso não conta); a 2 não tem linha: nada dela foi lido.
        self::assertSame([2], $this->pending($members, 5));
        self::assertSame([1, 2], $this->pending($members, 6));
        // "Marcar tudo como lido" até a mensagem 10 e até a 12.
        self::assertSame([2], $this->pending($members, 6, 10));
        self::assertSame([], $this->pending($members, 6, 12));
    }
}
