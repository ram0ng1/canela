/*
 * Rotas das páginas de entrar e cadastrar. Existem sempre: com a opção
 * desligada, os botões do cabeçalho continuam abrindo os modais do core.
 *
 * Com o Private Forum Facade (sycho/flarum-private-facade) ligado, as rotas
 * ficam de fora: ele tem /login e /signup próprios e manda o visitante de
 * qualquer outra rota para o login dele. As duas páginas no mesmo endereço
 * deixavam o visitante numa tela vazia, sem conseguir entrar. O servidor faz
 * o mesmo (extend/auth.php).
 */
import Extend from 'flarum/common/extenders';
import type Application from 'flarum/common/Application';
import type { IExtensionModule } from 'flarum/common/extenders/IExtender';

import AuthPage from './AuthPage';
import ResetPasswordPage from './ResetPasswordPage';
import { isExtensionEnabled } from '../../utils/settings';

export const PRIVATE_FACADE = 'sycho-private-facade';

export default [
  {
    extend(app: Application, extension: IExtensionModule) {
      // Na hora de aplicar os extenders todas as extensões já carregaram.
      if (isExtensionEnabled(PRIVATE_FACADE)) return;

      // A página tira o modo do nome da rota (o DefaultResolver não passa attrs).
      new Extend.Routes()
        .add('canela.login', '/login', AuthPage)
        .add('canela.signup', '/signup', AuthPage)
        .add('canela.forgot', '/forgot-password', AuthPage)
        // O link do e-mail de redefinição (o servidor dá a página: extend/auth.php).
        .add('resetPassword', '/reset/:token', ResetPasswordPage)
        .extend(app, extension);
    },
  },
];
