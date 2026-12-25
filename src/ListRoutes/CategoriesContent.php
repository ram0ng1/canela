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

namespace Ramon\Canela\ListRoutes;

use Flarum\Extension\ExtensionManager;
use Flarum\Frontend\Document;
use Flarum\Http\UrlGenerator;
use Flarum\Settings\SettingsRepositoryInterface;
use Flarum\Tags\Content\Tags;
use Illuminate\Contracts\Container\Container;
use Psr\Http\Message\ServerRequestInterface;

/**
 * O conteúdo de /categories no servidor: o mesmo da página do flarum/tags (o
 * título, a lista para quem não roda JavaScript e as tags já carregadas).
 *
 * Escolhida como página inicial, ela também responde em `/`, e o endereço
 * canônico das duas passa a ser o do fórum.
 */
final class CategoriesContent
{
    public const PATH = '/categories';

    public function __construct(
        private readonly Container $container,
        private readonly ExtensionManager $extensions,
        private readonly SettingsRepositoryInterface $settings,
        private readonly UrlGenerator $url,
    ) {
    }

    public function __invoke(Document $document, ServerRequestInterface $request): void
    {
        // O flarum/tags é opcional: sem ele, /categories mostra a lista.
        if (! $this->extensions->isEnabled('flarum-tags')) {
            return;
        }

        $this->container->make(Tags::class)($document, $request);

        $home = $this->settings->get('default_route') === self::PATH;
        $document->canonicalUrl = $this->url->to('forum')->base().($home ? '' : self::PATH);
    }
}
