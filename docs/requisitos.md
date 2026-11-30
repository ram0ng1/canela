# Requisitos do Canela

Formato dos quadros seguido do TCC do Ramon (`TCC_Ramon_Arthur`, cap. 5): requisitos de negócio (RN), funcionais (RF), não funcionais (RNF), regras de negócio (RG) e matriz de rastreabilidade. Os casos de uso estão em [casos-de-uso.md](casos-de-uso.md) e os processos em [bpmn/](bpmn/).

Perfis (atores): **Visitante** (não autenticado), **Membro**, **Moderador**, **Administrador** e **Sistema** (agendador e filas do Flarum).

## Requisitos de negócio

| ID | Descrição |
|----|-----------|
| RN01 | Dar ao fórum Flarum 2 uma interface inspirada no tema Horizon do Discourse, adaptável à cor primária da marca. |
| RN02 | Facilitar a leitura e a navegação de tópicos (lista em colunas, linha do tempo, mapa do tópico). |
| RN03 | Incentivar participação e retenção (distintivos, níveis de confiança, favoritos, lembretes, eventos). |
| RN04 | Oferecer comunicação em tempo real entre membros (chat, notificações push). |
| RN05 | Apoiar a moderação e a manutenção (relatos de problemas, mensagens de sistema, indicadores). |
| RN06 | Assistir o usuário com IA (assistente, resumo, tradução, tópicos relacionados) sem expor chaves nem dados indevidos. |
| RN07 | Reaproveitar o core do Flarum e as extensões existentes, sem duplicar tabelas (`users`, `discussions`, `posts`, `tags`). |

## Requisitos funcionais

| ID | Descrição | Atende |
|----|-----------|--------|
| RF01 | Exibir barra lateral com seções recolhíveis, busca centralizada e modo claro/escuro/automático. | RN01 |
| RF02 | Gerar a paleta (claro e escuro) a partir da cor primária do Flarum. | RN01 |
| RF03 | Listar tópicos em colunas com visualizações, participantes e contagem de respostas, com abas Novos, Não lidos e Top. | RN02 |
| RF04 | Exibir tópico com linha do tempo, mapa do tópico, tópicos sugeridos e cartão de usuário. | RN02 |
| RF05 | Contar visualizações do tópico (uma por usuário ou IP) e agregar por dia. | RN02 |
| RF06 | Exibir perfil com capa, biografia, status, resumo e abas de atividade. | RN03 |
| RF07 | Salvar rascunhos automaticamente e recuperá-los (`canela_drafts`). | RN03 |
| RF08 | Guardar e exibir o histórico de edição de cada post. | RN02 |
| RF09 | Marcar posts como favoritos, com nome e lembrete opcional; avisar no horário do lembrete. | RN03 |
| RF10 | Conceder distintivos (tipos, agrupamentos, concessão diária) e níveis de confiança. | RN03 |
| RF11 | Oferecer chat com canais, threads, menções, reações, fixados e anexos. | RN04 |
| RF12 | Enviar notificações push a quem assinou. | RN04 |
| RF13 | Permitir "eu também" em um tópico e registrar cliques em links. | RN03 |
| RF14 | Criar e resgatar convites, com contagem de resgates. | RN03 |
| RF15 | Criar eventos com convidados e status de presença (vai, interessado, não vai). | RN03 |
| RF16 | Manter modelos de tópico por tag. | RN02 |
| RF17 | Receber relato de problema (área marcada, captura de tela e contexto da página) e permitir ao administrador acompanhar. | RN05 |
| RF18 | Enviar mensagens de sistema a membros. | RN05 |
| RF19 | Conversar com o assistente de IA (respostas em fluxo, ferramentas de busca e leitura de tópicos). | RN06 |
| RF20 | Resumir tópico com IA e guardar o resumo. | RN06 |
| RF21 | Traduzir posts, títulos e páginas com IA, por idioma, guardando a tradução. | RN06 |
| RF22 | Sugerir tópicos relacionados por embeddings. | RN06 |
| RF23 | Configurar o provedor de IA, testar a conexão e limitar o uso diário por usuário. | RN06 |
| RF24 | Reconciliar contadores derivados (cache) com o dado de origem: `php flarum canela:reconcile-counters`. | RN05, RN07 |
| RF25 | Adaptar `fof/reactions`, `fof/drafts`, `fof/best-answer` e `ramon/chat` ao tema. | RN07 |
| RF26 | Ligar e desligar cada parte do tema no painel de administração. | RN01 |

## Requisitos não funcionais

| ID | Descrição | Atende |
|----|-----------|--------|
| RNF01 | **Compatibilidade**: Flarum 2.x, PHP 8.3 ou superior; MySQL/MariaDB e SQLite nos testes. | RN07 |
| RNF02 | **Normalização**: tabelas até a 3FN, tabelas de domínio para listas fixas, sem atributos derivados salvos como fonte da verdade; exceções (contadores) documentadas como cache. | RN07 |
| RNF03 | **Reaproveitamento**: não duplicar tabelas do core; prefixo `canela_` nas próprias; migrations reversíveis (`up` e `down`). | RN07 |
| RNF04 | **Privacidade**: IP guardado apenas como hash; conversa de IA visível só a quem a criou; chave da IA nunca enviada ao navegador. | RN06 |
| RNF05 | **Segurança**: permissões do Flarum respeitadas em cada rota; entrada validada no servidor; limite diário de uso da IA. | RN06 |
| RNF06 | **Desempenho**: resposta de IA e tradução em fluxo (NDJSON/SSE); agregação por dia em vez de varrer a tabela de visualizações; filtros por índice. | RN02 |
| RNF07 | **Responsividade**: uso completo em celular, tablet e desktop. | RN01 |
| RNF08 | **Acessibilidade**: navegação por teclado (atalhos) e contraste adequado nos dois modos. | RN01 |
| RNF09 | **Internacionalização**: português do Brasil, inglês e japonês. | RN01 |
| RNF10 | **Qualidade**: lint, PHPStan e testes unitários/integração verdes no CI antes do merge. | RN07 |
| RNF11 | **Custo**: código aberto (MIT); sem serviço obrigatório pago (IA é opcional). | RN07 |

## Regras de negócio

- **RG1 – Contador é cache**: `*_count` e `view_count` são cópias derivadas; a origem manda e o comando de reconciliação corrige significâncias. Exceções que não são recalculáveis estão documentadas nas migrations.
- **RG2 – Autoria preservada**: ao excluir um usuário, conteúdo é mantido (`SET NULL`); dados pessoais de uso (rascunhos, favoritos, assinaturas) são removidos em cascata.
- **RG3 – Visibilidade da IA**: conversa e mensagens da IA só são visíveis ao dono (e a quem tiver a permissão específica).
- **RG4 – Limite de IA**: cada usuário tem um limite diário de uso (`canela_ai_usage`, `canela_ai_translation_usage`); acima dele a requisição é recusada.
- **RG5 – Visualização única**: uma visualização por usuário (ou por hash de IP, se anônimo) em cada tópico.
- **RG6 – Lista fixa vira tabela de domínio**: tipo, status e categoria fixos ficam em tabela com chave `code`, em vez de texto livre.

## Matriz de rastreabilidade

| Requisito | Origem | Casos de uso | Tabelas |
|-----------|--------|--------------|---------|
| RF01–RF04, RF26 | RN01, RN02 | UC01, UC02 | (configurações do Flarum) |
| RF05 | RN02 | UC02 | `canela_topic_views`, `canela_topic_view_stats` |
| RF06 | RN03 | UC03 | `canela_user_visits` |
| RF07, RF08 | RN02, RN03 | UC04 | `canela_drafts`, `canela_post_revisions` |
| RF09 | RN03 | UC05 | `canela_bookmarks` |
| RF10 | RN03 | UC06 | `canela_badges`, `canela_user_badges`, `canela_badge_types`, `canela_badge_groupings` |
| RF11 | RN04 | UC07 | `canela_chat_*`, `canela_channel_types` |
| RF12 | RN04 | UC08 | `canela_push_subscriptions` |
| RF13 | RN03 | UC09 | `canela_me_too`, `canela_links`, `canela_link_clicks` |
| RF14 | RN03 | UC10 | `canela_invites`, `canela_invite_redemptions` |
| RF15 | RN03 | UC11 | `canela_events`, `canela_event_invitees`, `canela_event_types`, `canela_invitee_statuses` |
| RF16 | RN02 | UC12 | `canela_templates`, `canela_template_tag` |
| RF17 | RN05 | UC13 | `canela_bug_reports`, `canela_bug_report_kinds`, `canela_bug_report_statuses` |
| RF18 | RN05 | UC14 | `canela_system_messages` |
| RF19, RF23 | RN06 | UC15, UC19 | `canela_ai_conversations`, `canela_ai_messages`, `canela_ai_usage` |
| RF20 | RN06 | UC16 | `canela_ai_summaries` |
| RF21 | RN06 | UC17 | `canela_ai_*_translations`, `canela_ai_post_locales`, `canela_locales` |
| RF22 | RN06 | UC18 | `canela_ai_embeddings` |
| RF24 | RN05, RN07 | UC20 | todas as colunas `*_count` |
| RNF02, RNF03, RG6 | RN07 | — | migrations |
