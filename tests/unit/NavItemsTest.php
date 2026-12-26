<?php

declare(strict_types=1);

namespace Ramon\Canela\Tests\unit;

use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;
use Ramon\Canela\Support\NavItems;

final class NavItemsTest extends TestCase
{
    #[Test]
    public function empty_or_broken_values_give_no_items(): void
    {
        foreach ([null, '', 'x', '[', '1', '{}', '[1,"a",null,{}]', 5] as $value) {
            self::assertSame([], NavItems::parse($value));
        }
    }

    #[Test]
    public function keeps_the_order_and_what_was_filled_in(): void
    {
        $items = NavItems::parse(json_encode([
            ['key' => 'tags', 'label' => ' Categorias ', 'icon' => 'fas fa-tags'],
            ['key' => 'following', 'hidden' => true, 'label' => ''],
            ['key' => 'link-1', 'label' => 'Loja', 'href' => 'https://exemplo.com', 'newTab' => true],
            ['key' => 'tags', 'label' => 'De novo'],
        ]));

        self::assertSame([
            ['key' => 'tags', 'label' => 'Categorias', 'icon' => 'fas fa-tags'],
            ['key' => 'following', 'hidden' => true],
            ['key' => 'link-1', 'href' => 'https://exemplo.com', 'newTab' => true, 'label' => 'Loja'],
        ], $items);
    }

    #[Test]
    public function drops_unsafe_links_and_icons(): void
    {
        $items = NavItems::parse(json_encode([
            ['key' => 'a', 'label' => 'A', 'href' => 'javascript:alert(1)'],
            ['key' => 'b', 'label' => '', 'href' => '/p/1'],
            ['key' => 'c', 'label' => 'C', 'href' => '/p/1', 'icon' => '"><script>'],
        ]));

        self::assertSame([['key' => 'c', 'href' => '/p/1', 'label' => 'C']], $items);
    }
}
