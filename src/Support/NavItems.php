<?php

declare(strict_types=1);

namespace Ramon\Canela\Support;

/**
 * A navegação do alto da página (sem a barra lateral), como o admin a montou:
 * a lista de `canela.topnav_items`, em JSON, com a ordem, os itens escondidos,
 * os nomes e ícones trocados e os links próprios.
 *
 * O que sai daqui vira link na página de todos: endereços só `http(s)` ou do
 * próprio fórum, ícones só no formato de classe do Font Awesome.
 */
final class NavItems
{
    public const SETTING = 'canela.topnav_items';

    private const MAX_ITEMS = 100;

    /**
     * @return list<array{key: string, hidden?: true, label?: string, icon?: string, href?: string, newTab?: true}>
     */
    public static function parse(mixed $value): array
    {
        $decoded = is_string($value) && $value !== '' ? json_decode($value, true) : null;

        if (! is_array($decoded)) {
            return [];
        }

        $items = [];

        foreach (array_slice(array_values($decoded), 0, self::MAX_ITEMS) as $row) {
            $item = is_array($row) ? self::item($row) : null;

            // A chave se repete só num JSON editado à mão: vale a primeira.
            if ($item !== null) {
                $items[$item['key']] ??= $item;
            }
        }

        return array_values($items);
    }

    /**
     * @param array<array-key, mixed> $row
     * @return array{key: string, hidden?: true, label?: string, icon?: string, href?: string, newTab?: true}|null
     */
    private static function item(array $row): ?array
    {
        $key = self::text($row['key'] ?? null, 100);

        if ($key === '') {
            return null;
        }

        $item = ['key' => $key];
        $label = self::text($row['label'] ?? null, 80);
        $icon = self::text($row['icon'] ?? null, 80);

        if (array_key_exists('href', $row)) {
            $href = self::text($row['href'], 2000);

            // Um link sem nome ou com endereço inválido não tem o que mostrar.
            if ($label === '' || ! preg_match('~^(https?://|/)~i', $href)) {
                return null;
            }

            $item['href'] = $href;

            if (! empty($row['newTab'])) {
                $item['newTab'] = true;
            }
        }

        if (! empty($row['hidden'])) {
            $item['hidden'] = true;
        }

        if ($label !== '') {
            $item['label'] = $label;
        }

        if (preg_match('/^fa[a-z-]*(\s+fa-[a-z0-9-]+)+$/i', $icon)) {
            $item['icon'] = $icon;
        }

        return $item;
    }

    private static function text(mixed $value, int $max): string
    {
        return is_string($value) ? mb_substr(trim($value), 0, $max) : '';
    }
}
