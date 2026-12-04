# Dicionário de dados do Canela

Gerado por `docs/ferramentas/gerar_dicionario.py` a partir das migrations reais (rodadas num MariaDB descartável por `extrair_schema.php`): tipos, nulabilidade, chaves e FKs são os do banco, não deduzidos.

Legenda: **PK** chave primária · **FK** chave estrangeira · **UQ** índice único (primeira coluna) · **Nulo** aceita NULL · colunas marcadas **CACHE** são contadores derivados, recalculados por `php flarum canela:reconcile-counters` (RAM-35).

Tabelas do core do Flarum (`users`, `discussions`, `posts`, `tags`) só aparecem com as colunas que o Canela acrescenta.

## `canela_ai_conversations`

As conversas com o bot de IA: uma por pergunta nova, de um usuário só.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `title` | varchar(255) | sim | — | `NULL` | Título. |
| `persona` | varchar(50) | sim | — | `NULL` | Persona usada pelo assistente. |
| `message_count` | int(10) unsigned | não | — | `0` | Mensagens da conversa (não recalculável pelo comando de reconciliação). |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_ai_embeddings`

Os embeddings (vetores) dos tópicos, para os "Tópicos relacionados".

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `discussion_id` | int(10) unsigned | não | PK, FK |  | Tópico. Referencia `discussions.id`. |
| `model` | varchar(100) | não | — |  | Modelo de IA usado. |
| `digest` | char(40) | não | — |  | Hash do conteúdo, usado para saber se mudou. |
| `vector` | mediumtext | não | — |  | Vetor de embedding (binário). |
| `updated_at` | datetime | não | — |  | Data e hora da última alteração. |

## `canela_ai_messages`

As mensagens de cada conversa com a IA: a pergunta de quem usa e a resposta do bot, em Markdown (desenhado no navegador pelo mesmo formatador dos posts).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `conversation_id` | int(10) unsigned | não | FK |  | Conversa com a IA. Referencia `canela_ai_conversations.id`. |
| `role` | varchar(20) | não | — |  | Papel do emissor (usuário ou assistente). |
| `content` | mediumtext | não | — |  | Conteúdo em texto. |
| `tools` | longtext | sim | — | `NULL` | Ferramentas usadas na resposta, em JSON. |
| `model` | varchar(100) | sim | — | `NULL` | Modelo de IA usado. |
| `input_tokens` | int(10) unsigned | não | — | `0` | Tokens de entrada consumidos. |
| `output_tokens` | int(10) unsigned | não | — | `0` | Tokens de saída consumidos. |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_ai_page_translations`

`canela_ai_page_translations`: as páginas da área Sobre (Diretrizes, Termos, Privacidade e as abas extras) traduzidas pela IA, por página e idioma. `source` é a página (`guidelines` ou `page:{id}` do fof/pages); `source_hash` é o sha1 do título e do HTML traduzidos, e a página editada deixa de valer sozinha. `html` vazio guarda "nada a traduzir" (o modelo devolveu o mesmo texto): a página não é pedida de novo.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `source` | varchar(40) | não | PK |  | Origem do dado. |
| `locale` | varchar(16) | não | PK |  | Código do idioma (FK para canela_locales). |
| `source_locale` | varchar(16) | não | — |  | Idioma de origem (FK para canela_locales). |
| `title` | varchar(255) | não | — |  | Título. |
| `html` | mediumtext | não | — |  | Conteúdo HTML. |
| `source_hash` | char(40) | não | — |  | Hash do texto de origem (detecta mudança). |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_ai_post_locales`

As tabelas da tradução automática:

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `post_id` | int(10) unsigned | não | PK, FK |  | Post. Referencia `posts.id`. |
| `locale` | varchar(16) | não | — |  | Código do idioma (FK para canela_locales). |
| `source` | varchar(10) | não | — |  | Origem do dado. |
| `source_hash` | char(40) | não | — |  | Hash do texto de origem (detecta mudança). |
| `updated_at` | datetime | não | — |  | Data e hora da última alteração. |

## `canela_ai_post_translations`

As tabelas da tradução automática:

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `post_id` | int(10) unsigned | não | PK, FK |  | Post. Referencia `posts.id`. |
| `locale` | varchar(16) | não | PK |  | Código do idioma (FK para canela_locales). |
| `source_locale` | varchar(16) | não | — |  | Idioma de origem (FK para canela_locales). |
| `content_html` | mediumtext | não | — |  | Conteúdo renderizado em HTML. |
| `source_hash` | char(40) | não | — |  | Hash do texto de origem (detecta mudança). |
| `model` | varchar(100) | sim | — | `NULL` | Modelo de IA usado. |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_ai_summaries`

Os resumos de IA de cada tópico: o resumo completo ("Resumir", no mapa do tópico) e o resumo curto (gist) que aparece na lista.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `discussion_id` | int(10) unsigned | não | PK, FK |  | Tópico. Referencia `discussions.id`. |
| `summary` | text | sim | — | `NULL` | Texto do resumo. |
| `summary_post_number` | int(10) unsigned | sim | — | `NULL` | Número do último post coberto pelo resumo. |
| `summary_post_count` | int(10) unsigned | sim | — | `NULL` | Posts do tópico quando o resumo foi gerado (retrato do momento). |
| `summary_model` | varchar(100) | sim | — | `NULL` | Modelo de IA que gerou o resumo. |
| `summary_updated_at` | datetime | sim | — | `NULL` | Quando o resumo foi gerado pela última vez. |
| `gist` | varchar(500) | sim | — | `NULL` | Resumo curto (gist) do tópico. |
| `gist_post_number` | int(10) unsigned | sim | — | `NULL` | Número do último post coberto pelo gist. |
| `gist_updated_at` | datetime | sim | — | `NULL` | Quando o gist foi gerado pela última vez. |

## `canela_ai_title_translations`

As tabelas da tradução automática:

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `discussion_id` | int(10) unsigned | não | PK, FK |  | Tópico. Referencia `discussions.id`. |
| `locale` | varchar(16) | não | PK |  | Código do idioma (FK para canela_locales). |
| `source_locale` | varchar(16) | não | — |  | Idioma de origem (FK para canela_locales). |
| `title` | varchar(255) | não | — |  | Título. |
| `source_hash` | char(40) | não | — |  | Hash do texto de origem (detecta mudança). |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_ai_translation_usage`

As tabelas da tradução automática:

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `day` | date | não | PK |  | Dia da contagem. |
| `requests` | int(10) unsigned | não | — | `0` | Quantidade de requisições. |
| `input_tokens` | int(10) unsigned | não | — | `0` | Tokens de entrada consumidos. |
| `output_tokens` | int(10) unsigned | não | — | `0` | Tokens de saída consumidos. |

## `canela_ai_usage`

Quanto cada pessoa usou da IA por dia: pedidos (o limite diário do admin) e tokens (para o admin saber o custo). Uma linha por pessoa e dia, que o contador atualiza no lugar.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `user_id` | int(10) unsigned | não | PK, FK |  | Usuário. Referencia `users.id`. |
| `day` | date | não | PK |  | Dia da contagem. |
| `requests` | int(10) unsigned | não | — | `0` | Quantidade de requisições. |
| `input_tokens` | bigint(20) unsigned | não | — | `0` | Tokens de entrada consumidos. |
| `output_tokens` | bigint(20) unsigned | não | — | `0` | Tokens de saída consumidos. |

## `canela_assistant_pending`

As respostas do assistente que esperam a vez (AssistantQueue), quando o fórum usa a fila síncrona: o agendador publica cada uma no horário.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `discussion_id` | int(10) unsigned | não | FK |  | Tópico. Referencia `discussions.id`. |
| `actor_id` | int(10) unsigned | não | FK |  | Usuário que executou a ação. Referencia `users.id`. |
| `post_id` | int(10) unsigned | sim | — | `NULL` | Post (FK para posts). |
| `due_at` | datetime | não | — |  | Prazo previsto. |

## `canela_badges`

Os emblemas.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `slug` | varchar(100) | não | UQ |  | Identificador legível usado em URLs. |
| `name` | varchar(100) | não | — |  | Nome. |
| `description` | varchar(500) | sim | — | `NULL` | Descrição. |
| `long_description` | text | sim | — | `NULL` | Descrição detalhada. |
| `icon` | varchar(100) | não | — | `'fas fa-certificate'` | Ícone (classe FontAwesome ou emoji). |
| `type` | varchar(10) | não | — | `'bronze'` | Tipo. |
| `grouping` | varchar(30) | não | — | `'other'` | Agrupamento do distintivo (FK para canela_badge_groupings). |
| `position` | int(10) unsigned | não | — | `0` | Ordem de exibição. |
| `multiple_grant` | tinyint(1) | não | — | `0` | Permite conceder o mesmo distintivo mais de uma vez. |
| `enabled` | tinyint(1) | não | — | `1` | Indica se o registro está ativo. |
| `listable` | tinyint(1) | não | — | `1` | Indica se aparece nas listagens públicas. |
| `system` | tinyint(1) | não | — | `0` | Indica registro criado pelo sistema (não editável). |
| `created_at` | datetime | sim | — | `NULL` | Data e hora de criação. |
| `image_url` | varchar(500) | sim | — | `NULL` | URL da imagem. |
| `allow_title` | tinyint(1) | não | — | `0` | Permite título nas threads do canal. |
| `manual_grant` | tinyint(1) | não | — | `1` | Permite concessão manual pelo administrador. |

## `canela_badge_groupings`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_badge_types`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_bookmarks`

Marcadores (bookmarks): cada usuário marca posts, com um nome opcional e um lembrete.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `post_id` | int(10) unsigned | não | FK |  | Post. Referencia `posts.id`. |
| `name` | varchar(100) | sim | — | `NULL` | Nome. |
| `reminder_at` | datetime | sim | — | `NULL` | Momento do lembrete. |
| `reminded_at` | datetime | sim | — | `NULL` | Quando o lembrete foi enviado. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_bug_reports`

Os relatórios do "Relatar problema": o texto, o contexto da página (JSON) e o caminho das capturas no disco privado. Quem reportou pode sair do fórum sem levar o relatório junto (user_id vira nulo).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `kind` | varchar(16) | não | — | `'bug'` | Categoria (FK para a tabela de domínio ou valor controlado). |
| `status` | varchar(20) | não | — | `'open'` | Situação (FK para a tabela de domínio ou valor controlado). |
| `description` | text | não | — |  | Descrição. |
| `current_text` | text | sim | — | `NULL` | Texto atual (antes da sugestão). |
| `suggested_text` | text | sim | — | `NULL` | Texto sugerido pela IA. |
| `url` | varchar(1000) | não | — | `''` | URL. |
| `title` | varchar(200) | não | — | `''` | Título. |
| `context` | mediumtext | sim | — | `NULL` | Contexto da ocorrência. |
| `region_path` | varchar(100) | sim | — | `NULL` | Caminho da região/pasta do canal. |
| `full_path` | varchar(100) | sim | — | `NULL` | Caminho completo (hierarquia) do canal. |
| `admin_note` | text | sim | — | `NULL` | Anotação interna da administração. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_bug_report_kinds`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_bug_report_statuses`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_channel_types`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_chat_channels`

Canais do chat.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `type` | varchar(20) | não | — |  | Tipo. |
| `tag_id` | int(10) unsigned | sim | — | `NULL` | Tag (FK para tags). |
| `name` | varchar(100) | sim | — | `NULL` | Nome. |
| `slug` | varchar(100) | sim | — | `NULL` | Identificador legível usado em URLs. |
| `description` | text | sim | — | `NULL` | Descrição. |
| `emoji` | varchar(64) | sim | — | `NULL` | Emoji. |
| `status` | tinyint(3) unsigned | não | — | `0` | Situação (FK para a tabela de domínio ou valor controlado). |
| `threading_enabled` | tinyint(1) | não | — | `0` | Threads habilitadas no canal. |
| `allow_channel_wide_mentions` | tinyint(1) | não | — | `1` | Permite @todos no canal. |
| `auto_join` | tinyint(1) | não | — | `0` | Entrada automática de novos membros. |
| `direct_key` | varchar(191) | sim | UQ | `NULL` | Chave única da conversa direta (par de usuários). |
| `last_message_id` | int(10) unsigned | sim | — | `NULL` | Última mensagem (FK). |
| `messages_count` | int(10) unsigned | não | — | `0` | CACHE: mensagens do canal (derivado de canela_chat_messages). |
| `user_count` | int(10) unsigned | não | — | `0` | CACHE: membros do canal (derivado de canela_chat_memberships). |
| `created_by_id` | int(10) unsigned | sim | FK | `NULL` | Usuário criador. Referencia `users.id`. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_chat_memberships`

Quem participa de cada canal.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `channel_id` | int(10) unsigned | não | FK |  | Canal de chat. Referencia `canela_chat_channels.id`. |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `following` | tinyint(1) | não | — | `1` | Indica que o usuário acompanha o item. |
| `muted` | tinyint(1) | não | — | `0` | Indica notificações silenciadas. |
| `notification_level` | tinyint(3) unsigned | não | — | `1` | Nível de notificação escolhido. |
| `starred` | tinyint(1) | não | — | `0` | Indica item marcado como favorito. |
| `last_read_message_id` | int(10) unsigned | sim | — | `NULL` | Última mensagem lida pelo usuário (FK). |
| `last_viewed_at` | datetime | sim | — | `NULL` | Data e hora da última visualização. |
| `last_viewed_pins_at` | datetime | sim | — | `NULL` | Última vez que o usuário viu os pins do canal. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_chat_mentions`

Quem foi mencionado em cada mensagem (@fulano, @here, @all). É daqui que sai o contador de menções não lidas de cada canal — o número verde do cabeçalho e da barra lateral — sem varrer o texto das mensagens.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `message_id` | int(10) unsigned | não | FK |  | Mensagem. Referencia `canela_chat_messages.id`. |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `kind` | varchar(10) | não | — | `'user'` | Categoria (FK para a tabela de domínio ou valor controlado). |
| `created_at` | datetime | sim | — | `NULL` | Data e hora de criação. |

## `canela_chat_messages`

As mensagens do chat.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `channel_id` | int(10) unsigned | não | FK |  | Canal de chat. Referencia `canela_chat_channels.id`. |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `thread_id` | int(10) unsigned | sim | — | `NULL` | Thread do chat (FK para canela_chat_threads). |
| `in_reply_to_id` | int(10) unsigned | sim | — | `NULL` | Mensagem respondida (FK). |
| `message` | mediumtext | não | — |  | Texto da mensagem. |
| `cooked` | mediumtext | não | — |  | Conteúdo já processado (HTML) para exibição. |
| `last_editor_id` | int(10) unsigned | sim | — | `NULL` | Último usuário a editar (FK para users). |
| `edited_at` | datetime | sim | — | `NULL` | Data e hora da última edição. |
| `deleted_at` | datetime | sim | — | `NULL` | Data e hora da exclusão lógica (nulo = ativo). |
| `deleted_by_id` | int(10) unsigned | sim | — | `NULL` | Usuário que excluiu (FK para users). |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_chat_pins`

Mensagens fixadas no canal (até 20 por canal). Uma mensagem só pode ser fixada uma vez.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `channel_id` | int(10) unsigned | não | FK |  | Canal de chat. Referencia `canela_chat_channels.id`. |
| `message_id` | int(10) unsigned | não | FK, UQ |  | Mensagem. Referencia `canela_chat_messages.id`. |
| `pinned_by_id` | int(10) unsigned | sim | FK | `NULL` | Usuário que fixou a mensagem. Referencia `users.id`. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_chat_reactions`

Reações com emoji. O emoji é guardado como o caractere (não o atalho ":heart:"), que é o que o seletor do tema e o flarum/emoji produzem. Um mesmo emoji só uma vez por pessoa em cada mensagem (o índice único).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `message_id` | int(10) unsigned | não | FK |  | Mensagem. Referencia `canela_chat_messages.id`. |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `emoji` | varchar(64) | não | — |  | Emoji. |
| `created_at` | datetime | sim | — | `NULL` | Data e hora de criação. |

## `canela_chat_threads`

Fios (threads): a conversa paralela que nasce da resposta a uma mensagem, nos canais com fios ligados.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `channel_id` | int(10) unsigned | não | FK |  | Canal de chat. Referencia `canela_chat_channels.id`. |
| `original_message_id` | int(10) unsigned | não | FK, UQ |  | Mensagem original que deu origem à thread. Referencia `canela_chat_messages.id`. |
| `title` | varchar(100) | sim | — | `NULL` | Título. |
| `last_message_id` | int(10) unsigned | sim | — | `NULL` | Última mensagem (FK). |
| `replies_count` | int(10) unsigned | não | — | `0` | CACHE: respostas da thread (derivado de canela_chat_messages). |
| `status` | tinyint(3) unsigned | não | — | `0` | Situação (FK para a tabela de domínio ou valor controlado). |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_chat_thread_memberships`

Quem acompanha cada fio e até onde leu.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `thread_id` | int(10) unsigned | não | FK |  | Thread do chat. Referencia `canela_chat_threads.id`. |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `last_read_message_id` | int(10) unsigned | sim | — | `NULL` | Última mensagem lida pelo usuário (FK). |
| `notification_level` | tinyint(3) unsigned | não | — | `2` | Nível de notificação escolhido. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_chat_uploads`

Imagens anexadas às mensagens. O envio acontece antes da mensagem existir (a miniatura aparece no composer enquanto se digita), então `message_id` começa nulo; o agendador apaga os envios que nunca viraram mensagem.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `message_id` | int(10) unsigned | sim | — | `NULL` | Mensagem (FK para a tabela de mensagens do chat). |
| `path` | varchar(255) | não | — |  | Caminho do arquivo no disco. |
| `original_name` | varchar(255) | não | — |  | Nome original do arquivo enviado. |
| `mime` | varchar(100) | não | — |  | Tipo MIME do arquivo. |
| `size` | int(10) unsigned | não | — |  | Tamanho em bytes. |
| `width` | smallint(5) unsigned | sim | — | `NULL` | Largura em pixels. |
| `height` | smallint(5) unsigned | sim | — | `NULL` | Altura em pixels. |
| `created_at` | datetime | sim | — | `NULL` | Data e hora de criação. |

## `canela_dialog_events`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `dialog_id` | int(10) unsigned | não | FK |  | Conversa privada do Flarum. Referencia `dialogs.id`. |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `type` | varchar(32) | não | — |  | Tipo. |
| `target_user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário-alvo. Referencia `users.id`. |
| `target_group_id` | int(10) unsigned | sim | — | `NULL` | Grupo-alvo (FK para groups). |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_drafts`

Rascunhos do composer: um por pessoa e por contexto (tópico novo, resposta a um tópico, edição de um post). O índice único em (user_id, draft_key) é o que deixa a API gravar por "upsert" — salvar de novo o mesmo contexto substitui o rascunho em vez de empilhar outro.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `draft_key` | varchar(100) | não | — |  | Chave do rascunho (contexto de composição). |
| `data` | mediumtext | não | — |  | Dados serializados em JSON. |
| `updated_at` | datetime | não | — |  | Data e hora da última alteração. |

## `canela_events`

Eventos: o [event] do primeiro post, um por post.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `post_id` | int(10) unsigned | não | FK, UQ |  | Post. Referencia `posts.id`. |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `name` | varchar(200) | sim | — | `NULL` | Nome. |
| `starts_at` | datetime | não | — |  | Início do evento. |
| `ends_at` | datetime | sim | — | `NULL` | Fim do evento. |
| `timezone` | varchar(64) | sim | — | `NULL` | Fuso horário. |
| `status` | varchar(20) | não | — | `'public'` | Situação (FK para a tabela de domínio ou valor controlado). |
| `recurrence` | varchar(30) | sim | — | `NULL` | Regra de recorrência do evento. |
| `recurrence_until` | datetime | sim | — | `NULL` | Data final da recorrência. |
| `url` | varchar(1000) | sim | — | `NULL` | URL. |
| `location` | varchar(255) | sim | — | `NULL` | Local do evento. |
| `description` | text | sim | — | `NULL` | Descrição. |
| `max_attendees` | int(10) unsigned | sim | — | `NULL` | Limite de participantes. |
| `chat_enabled` | tinyint(1) | não | — | `0` | Chat habilitado para o item. |
| `chat_channel_id` | int(10) unsigned | sim | — | `NULL` | Canal de chat vinculado (FK para canela_chat_channels). |
| `going_count` | int(10) unsigned | não | — | `0` | CACHE: participantes confirmados (derivado de canela_event_invitees). |
| `interested_count` | int(10) unsigned | não | — | `0` | CACHE: interessados (derivado de canela_event_invitees). |
| `not_going_count` | int(10) unsigned | não | — | `0` | CACHE: recusas (derivado de canela_event_invitees). |
| `reminded_start` | datetime | sim | — | `NULL` | Quando o aviso de início foi enviado. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_event_invitees`

A presença de cada pessoa num evento: vou, interessado ou não vou. Uma linha por pessoa e evento (o índice único): responder de novo troca a resposta.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `event_id` | int(10) unsigned | não | FK |  | Evento. Referencia `canela_events.id`. |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `status` | varchar(20) | não | — |  | Situação (FK para a tabela de domínio ou valor controlado). |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_event_types`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_invitee_statuses`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_invites`

Links de convite: quem convida gera um link com validade e um número máximo de usos; cada cadastro feito por ele conta um uso.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `code` | varchar(40) | não | UQ |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `max_redemptions` | smallint(5) unsigned | não | — | `1` | Limite de usos do convite. |
| `redemption_count` | smallint(5) unsigned | não | — | `0` | CACHE: usos do convite (derivado de canela_invite_redemptions). |
| `expires_at` | datetime | sim | — | `NULL` | Data e hora de expiração. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_invite_redemptions`

Quem entrou por qual convite — o "Convidado por". Um usuário entra por um convite só (a chave primária é o usuário).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `user_id` | int(10) unsigned | não | PK, FK |  | Usuário. Referencia `users.id`. |
| `invite_id` | int(10) unsigned | não | FK |  | Convite. Referencia `canela_invites.id`. |
| `created_at` | datetime | sim | — | `NULL` | Data e hora de criação. |

## `canela_links`

Cada endereço cadastrado uma só vez (RAM-34, item 5 da auditoria RAM-30): `canela_link_clicks` repete a URL de até 2 000 caracteres a cada clique.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `url_hash` | char(40) | não | UQ |  | Hash da URL (índice único sem estourar o limite de chave). |
| `url` | varchar(2000) | não | — |  | URL. |
| `created_at` | datetime | sim | — | `NULL` | Data e hora de criação. |

## `canela_link_clicks`

Um clique por linha num link de postagem: daqui saem o número ao lado do link no post, os "Links populares" do mapa do tópico e os "Melhores links" do resumo do perfil.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `post_id` | int(10) unsigned | não | FK |  | Post. Referencia `posts.id`. |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `url_hash` | char(40) | não | — |  | Hash da URL (índice único sem estourar o limite de chave). |
| `url` | varchar(2000) | não | — |  | URL. |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_locales`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `code` | varchar(16) | não | PK |  | Código estável (chave natural da tabela de domínio ou do registro). |
| `name` | varchar(100) | não | — |  | Nome. |
| `position` | smallint(5) unsigned | não | — | `0` | Ordem de exibição. |

## `canela_me_too`

Quem disse "Eu também" em cada tópico: uma linha por pessoa por tópico. A chave primária é o próprio par (tópico, pessoa): é ela que impede o voto duplo e serve a contagem; o índice invertido atende "o que esta pessoa marcou". Apagar o tópico ou a conta leva as linhas junto, como o `dependent: :delete_all` do plugin.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `discussion_id` | int(10) unsigned | não | PK, FK |  | Tópico. Referencia `discussions.id`. |
| `user_id` | int(10) unsigned | não | PK, FK |  | Usuário. Referencia `users.id`. |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_post_revisions`

Histórico de edições: uma linha por edição, com o texto que existia ANTES dela (o atual mora na própria postagem).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `post_id` | int(10) unsigned | não | FK |  | Post. Referencia `posts.id`. |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `revision` | int(10) unsigned | não | — |  | Número da revisão do post. |
| `content` | mediumtext | não | — |  | Conteúdo em texto. |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_push_subscriptions`

Push no navegador (Ramon\Canela\Push): um registro por aparelho em que a pessoa ligou as notificações. O endpoint é longo (texto); o hash dele é a chave única, para o mesmo aparelho não entrar duas vezes.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `endpoint_hash` | char(64) | não | UQ |  | Hash do endpoint (índice único). |
| `endpoint` | text | não | — |  | URL do endpoint de push. |
| `public_key` | varchar(255) | não | — |  | Chave pública da assinatura push. |
| `auth_token` | varchar(255) | não | — |  | Segredo de autenticação da assinatura push. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_system_messages`

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `type` | varchar(64) | não | — |  | Tipo. |
| `dialog_message_id` | int(10) unsigned | sim | — | `NULL` | Mensagem privada do Flarum. |
| `created_at` | datetime | não | — |  | Data e hora de criação. |

## `canela_templates`

Os modelos do editor: o texto que preenche o composer de um tópico novo.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `name` | varchar(100) | não | — |  | Nome. |
| `kind` | varchar(10) | não | — | `'text'` | Categoria (FK para a tabela de domínio ou valor controlado). |
| `body` | mediumtext | não | — |  | Corpo do texto. |
| `fields` | text | sim | — | `NULL` | Campos do modelo, serializados em JSON. |
| `required` | tinyint(1) | não | — | `0` | Indica obrigatoriedade. |
| `position` | int(11) | não | — | `0` | Ordem de exibição. |
| `created_at` | timestamp | sim | — | `NULL` | Data e hora de criação. |
| `updated_at` | timestamp | sim | — | `NULL` | Data e hora da última alteração. |

## `canela_template_tag`

Em que categorias e etiquetas cada modelo vale. Um modelo sem linha aqui vale em qualquer tópico novo.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `template_id` | int(10) unsigned | não | PK, FK |  | Modelo de tópico. Referencia `canela_templates.id`. |
| `tag_id` | int(10) unsigned | não | PK |  | Tag (FK para tags). |

## `canela_topic_views`

Quem viu cada tópico e quando — só para não contar a mesma pessoa duas vezes dentro da janela configurada, e para o "Tópicos vistos" do perfil.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `discussion_id` | int(10) unsigned | não | FK |  | Tópico. Referencia `discussions.id`. |
| `user_id` | int(10) unsigned | sim | FK | `NULL` | Usuário. Referencia `users.id`. |
| `ip_hash` | varchar(64) | sim | — | `NULL` | Hash de IP + navegador (nunca o IP puro). |
| `viewed_at` | datetime | não | — |  | Data e hora da visualização. |

## `canela_topic_view_stats`

Visualizações por dia de cada tópico, que desenham o gráfico "Visualizações recentes" do mapa do tópico.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `discussion_id` | int(10) unsigned | não | FK |  | Tópico. Referencia `discussions.id`. |
| `date` | date | não | — |  | Data da contagem. |
| `anonymous_views` | int(10) unsigned | não | — | `0` | CACHE: visualizações de visitantes no dia. |
| `logged_in_views` | int(10) unsigned | não | — | `0` | CACHE: visualizações de usuários logados no dia. |

## `canela_user_badges`

Cada concessão de um emblema a alguém.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `badge_id` | int(10) unsigned | não | FK |  | Distintivo. Referencia `canela_badges.id`. |
| `post_id` | int(10) unsigned | sim | FK | `NULL` | Post. Referencia `posts.id`. |
| `granted_at` | datetime | não | — |  | Data e hora da concessão. |
| `reason` | varchar(500) | sim | — | `NULL` | Motivo. |
| `granted_by_id` | int(10) unsigned | sim | FK | `NULL` | Usuário que concedeu. Referencia `users.id`. |

## `canela_user_visits`

Um dia de visita por linha: daqui saem os "Dias visitados", o "Tempo de leitura" e as "Postagens lidas" do resumo do perfil. Por dia (e não por acesso) para a tabela crescer no máximo uma linha por pessoa por dia, e para a soma do perfil ser um SUM simples.

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `id` | int(10) unsigned (auto) | não | PK |  | Identificador (chave primária). |
| `user_id` | int(10) unsigned | não | FK |  | Usuário. Referencia `users.id`. |
| `visited_at` | date | não | — |  | Data e hora da visita. |
| `posts_read` | int(10) unsigned | não | — | `0` | Posts lidos pelo usuário no tópico. |
| `time_read` | int(10) unsigned | não | — | `0` | Tempo de leitura acumulado (segundos). |
| `mobile` | tinyint(1) | não | — | `0` | Indica dispositivo móvel. |

## `discussions` (core, colunas acrescentadas)

Tabela do core do Flarum; o Canela só acrescenta as colunas abaixo (ver `profile_add_user_columns` e `stats_add_view_count_to_discussions`).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `canela_view_count` | int(10) unsigned | não | — | `0` | CACHE: visualizações do tópico (não recalculável: canela_topic_views guarda só pares distintos e é podada). |
| `canela_assignee_id` | int(10) unsigned | sim | FK | `NULL` | Usuário responsável pelo tópico. Referencia `users.id`. |

## `posts` (core, colunas acrescentadas)

Tabela do core do Flarum; o Canela só acrescenta as colunas abaixo (ver `profile_add_user_columns` e `stats_add_view_count_to_discussions`).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `canela_notice` | varchar(16) | sim | — | `NULL` | Aviso fixado exibido no post. |
| `canela_notice_since` | datetime | sim | — | `NULL` | Desde quando o aviso está ativo. |

## `users` (core, colunas acrescentadas)

Tabela do core do Flarum; o Canela só acrescenta as colunas abaixo (ver `profile_add_user_columns` e `stats_add_view_count_to_discussions`).

| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |
|---|---|---|---|---|---|
| `canela_bio` | text | sim | — | `NULL` | Biografia do perfil. |
| `canela_location` | varchar(100) | sim | — | `NULL` | Localização informada no perfil. |
| `canela_website` | varchar(255) | sim | — | `NULL` | Site pessoal. |
| `canela_title` | varchar(60) | sim | — | `NULL` | Título/cargo exibido no perfil. |
| `canela_status_emoji` | varchar(32) | sim | — | `NULL` | Emoji do status. |
| `canela_status_text` | varchar(100) | sim | — | `NULL` | Texto do status. |
| `canela_status_until` | datetime | sim | — | `NULL` | Quando o status expira. |
| `canela_cover_url` | varchar(255) | sim | — | `NULL` | Imagem de capa do perfil (arquivo ou URL). |
| `canela_card_bg_url` | varchar(255) | sim | — | `NULL` | Imagem de fundo do cartão do usuário. |
| `canela_birthday` | date | sim | — | `NULL` | Data de nascimento (a idade é calculada, não guardada). |
| `canela_trust_level` | tinyint(3) unsigned | não | — | `0` | Nível de confiança do usuário. |
| `canela_trust_level_locked` | tinyint(1) | não | — | `0` | Impede o recálculo automático do nível. |
| `canela_trust_level_at` | datetime | sim | — | `NULL` | Quando o nível foi definido. |
