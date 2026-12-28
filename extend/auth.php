<?php

/*
 * This file is part of ramon/canela.
 *
 * Copyright (c) 2026 Ramon Guilherme.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

/*
 * As páginas de entrar e de cadastro (/login e /signup): o
 * formulário em página cheia, e não no modal. Só o documento do fórum, sem
 * conteúdo pré-carregado — o JS desenha a página com a lógica dos modais do
 * core (validações, campos de extensões, login social).
 *
 * O core só tem POST /login e POST /register: o GET /login, o /signup e o
 * /forgot-password são livres. O GET /reset/{token} (a página solta do core)
 * vira página do fórum com o mesmo nome de rota, `resetPassword`, que é o que
 * o e-mail de redefinição usa para montar o link; o POST /reset continua o do
 * core. Nada de variáveis soltas: o extend.php faz `require` deste arquivo.
 */

use Flarum\Extend;
use Ramon\Canela\Auth\ResetPasswordContent;

// Com o Private Forum Facade (sycho/flarum-private-facade) ligado, nada disto
// entra: ele tem /login e /signup próprios e manda o visitante de qualquer
// outra rota para o login dele, então as páginas da Canela no mesmo endereço
// deixavam o visitante numa tela vazia. Sem o atributo `canelaAuthRoutes`, o
// cabeçalho e os modais seguem o caminho normal (o do facade). O /reset/{token}
// também fica com a página do core, que o facade já deixa passar.
return [
    (new Extend\Conditional())->whenExtensionDisabled('sycho-private-facade', fn () => [
        // O cabeçalho só leva a estas páginas quando este arquivo está carregado
        // (senão um F5 em /login daria 404): o atributo é a prova disso.
        (new Extend\Settings())
            ->default('canela.auth_routes_backend', true)
            ->serializeToForum('canelaAuthRoutes', 'canela.auth_routes_backend', fn () => true),

        (new Extend\Frontend('forum'))
            ->route('/login', 'canela.login')
            ->route('/signup', 'canela.signup')
            ->route('/forgot-password', 'canela.forgot')
            ->removeRoute('resetPassword')
            ->route('/reset/{token}', 'resetPassword', ResetPasswordContent::class),
    ]),
];
