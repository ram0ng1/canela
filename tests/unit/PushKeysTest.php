<?php

declare(strict_types=1);

namespace Ramon\Canela\Tests\unit;

use Flarum\Settings\SettingsRepositoryInterface;
use Illuminate\Cache\ArrayStore;
use Illuminate\Cache\Repository;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;
use Ramon\Canela\Push\Push;
use Ramon\Canela\Tests\Support\ArraySettings;

/**
 * A chave pública do push vai nos dados do fórum, em toda página: sem ela o
 * push some, e o site continua no ar.
 */
final class PushKeysTest extends TestCase
{
    #[Test]
    public function uses_the_stored_key(): void
    {
        $settings = new ArraySettings([Push::PUBLIC_KEY => 'publica', Push::PRIVATE_KEY => 'privada']);

        self::assertSame('publica', (new Push($settings, new Repository(new ArrayStore())))->publicKey());
    }

    #[Test]
    public function a_failure_is_null_and_waits_before_the_next_try(): void
    {
        // As configurações que falham dão a mesma exceção em qualquer servidor,
        // com ou sem o openssl.cnf. Uma leitura só: a segunda chamada espera.
        $settings = $this->createMock(SettingsRepositoryInterface::class);
        $settings->expects(self::once())->method('get')->willThrowException(new \RuntimeException('Unable to create the key'));
        $push = new Push($settings, new Repository(new ArrayStore()));

        self::assertNull($push->publicKey());
        self::assertNull($push->publicKey());
    }
}
