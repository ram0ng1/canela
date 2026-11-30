# Modelo lógico do Canela

Gerado a partir das migrations (`migrations/`), estado após RAM-33 a RAM-35. Notação Mermaid (`erDiagram`); PK = chave primária, FK = chave estrangeira, UK = única.

Tabelas do core do Flarum (`users`, `discussions`, `posts`, `tags`) aparecem só com a chave, porque o Canela as reaproveita e não as redefine. Colunas que o Canela acrescenta a elas estão listadas na seção "Colunas acrescentadas ao core".

## Convenções

- Prefixo `canela_` em toda tabela própria.
- Tabelas de domínio (`canela_*_types`, `*_statuses`, `*_kinds`, `*_groupings`, `canela_locales`) têm PK `code` (texto). As colunas que usam esses valores ainda **não** têm FK para elas (passo separado da RAM-34).
- Contadores `*_count` são **cache** de dados derivados; `php flarum canela:reconcile-counters` recalcula (RAM-35).
- Exclusão: a maioria das FKs é `ON DELETE CASCADE`; autoria usa `SET NULL` para preservar o conteúdo.

## 1. Núcleo: perfil, rascunhos, revisões, favoritos, estatísticas

```mermaid
erDiagram
    users ||--o{ canela_drafts : "escreve"
    users ||--o{ canela_post_revisions : "edita"
    posts ||--o{ canela_post_revisions : "tem"
    users ||--o{ canela_bookmarks : "marca"
    posts ||--o{ canela_bookmarks : "é marcado"
    discussions ||--o{ canela_topic_views : "recebe"
    users ||--o{ canela_topic_views : "vê"
    discussions ||--o{ canela_topic_view_stats : "agrega por dia"
    users ||--o{ canela_user_visits : "visita por dia"
    discussions ||--o{ canela_me_too : "recebe"
    users ||--o{ canela_me_too : "apoia"
    posts ||--o{ canela_link_clicks : "origina"
    users ||--o{ canela_link_clicks : "clica"
    canela_links ||--o{ canela_link_clicks : "url_hash (passo futuro: link_id)"
    users ||--o{ canela_push_subscriptions : "assina"
    users ||--o{ canela_system_messages : "recebe"

    canela_drafts {
        int id PK
        int user_id FK
        string draft_key "UK com user_id"
        mediumtext data
        datetime updated_at
    }
    canela_post_revisions {
        int id PK
        int post_id FK "UK com revision"
        int user_id FK "nulável"
        int revision
        mediumtext content
        datetime created_at
    }
    canela_bookmarks {
        int id PK
        int user_id FK "UK com post_id"
        int post_id FK
        string name
        datetime reminder_at
        datetime reminded_at
    }
    canela_topic_views {
        int id PK
        int discussion_id FK "UK com user_id e com ip_hash"
        int user_id FK "nulável"
        string ip_hash
        datetime viewed_at
    }
    canela_topic_view_stats {
        int id PK
        int discussion_id FK "UK com date"
        date date
        int anonymous_views
        int logged_in_views
    }
    canela_user_visits {
        int id PK
        int user_id FK "UK com visited_at"
        date visited_at
        int posts_read
        int time_read
        bool mobile
    }
    canela_me_too {
        int discussion_id PK, FK
        int user_id PK, FK
        datetime created_at
    }
    canela_links {
        int id PK
        char url_hash UK
        string url
        datetime created_at
    }
    canela_link_clicks {
        int id PK
        int post_id FK
        int user_id FK "nulável"
        char url_hash
        string url
        datetime created_at
    }
    canela_push_subscriptions {
        int id PK
        int user_id FK
        char endpoint_hash UK
        text endpoint
        string public_key
        string auth_token
    }
    canela_system_messages {
        int id PK
        int user_id FK
        string type
        int dialog_message_id "nulável"
        datetime created_at
    }
```

## 2. Distintivos (badges)

```mermaid
erDiagram
    canela_badge_types ||--o{ canela_badges : "type (lógico)"
    canela_badge_groupings ||--o{ canela_badges : "grouping (lógico)"
    canela_badges ||--o{ canela_user_badges : "concedido"
    users ||--o{ canela_user_badges : "recebe"
    posts |o--o{ canela_user_badges : "motivo"
    users |o--o{ canela_user_badges : "granted_by_id"

    canela_badges {
        int id PK
        string slug UK
        string name
        string description
        text long_description
        string icon
        string type "gold, silver, bronze"
        string grouping
        int position
        bool multiple_grant
        bool enabled
        bool listable
        bool system
        string image_url
        bool allow_title
        bool manual_grant
    }
    canela_user_badges {
        int id PK
        int user_id FK "UK com badge_id e post_id"
        int badge_id FK
        int post_id FK "nulável"
        int granted_by_id FK "nulável"
        string reason
        datetime granted_at
    }
    canela_badge_types {
        string code PK
        string name
        int position
    }
    canela_badge_groupings {
        string code PK
        string name
        int position
    }
```

## 3. Chat

```mermaid
erDiagram
    canela_channel_types ||--o{ canela_chat_channels : "type (lógico)"
    tags |o--o{ canela_chat_channels : "canal do tag"
    users |o--o{ canela_chat_channels : "created_by_id"
    canela_chat_channels ||--o{ canela_chat_memberships : "tem"
    users ||--o{ canela_chat_memberships : "participa"
    canela_chat_channels ||--o{ canela_chat_messages : "contém"
    users |o--o{ canela_chat_messages : "escreve"
    canela_chat_messages |o--o{ canela_chat_messages : "in_reply_to_id"
    canela_chat_channels ||--o{ canela_chat_threads : "tem"
    canela_chat_messages ||--o| canela_chat_threads : "original_message_id"
    canela_chat_threads ||--o{ canela_chat_thread_memberships : "tem"
    users ||--o{ canela_chat_thread_memberships : "segue"
    canela_chat_messages ||--o{ canela_chat_reactions : "recebe"
    users ||--o{ canela_chat_reactions : "reage"
    canela_chat_messages ||--o{ canela_chat_mentions : "cita"
    users ||--o{ canela_chat_mentions : "é citado"
    canela_chat_channels ||--o{ canela_chat_pins : "fixa"
    canela_chat_messages ||--o| canela_chat_pins : "é fixada"
    canela_chat_messages |o--o{ canela_chat_uploads : "anexa"
    users |o--o{ canela_chat_uploads : "envia"

    canela_chat_channels {
        int id PK
        string type
        int tag_id "nulável"
        string name
        string slug
        text description
        string emoji
        tinyint status
        bool threading_enabled
        bool allow_channel_wide_mentions
        bool auto_join
        string direct_key UK
        int last_message_id "CACHE"
        int messages_count "CACHE"
        int user_count "CACHE"
        int created_by_id FK
    }
    canela_chat_memberships {
        int id PK
        int channel_id FK "UK com user_id"
        int user_id FK
        bool following
        bool muted
        tinyint notification_level
        bool starred
        int last_read_message_id
        datetime last_viewed_at
        datetime last_viewed_pins_at
    }
    canela_chat_messages {
        int id PK
        int channel_id FK
        int user_id FK "nulável"
        int thread_id "nulável"
        int in_reply_to_id "nulável"
        mediumtext message
        mediumtext cooked
        int last_editor_id
        datetime edited_at
        datetime deleted_at
        int deleted_by_id
    }
    canela_chat_threads {
        int id PK
        int channel_id FK
        int original_message_id FK "UK"
        string title
        int last_message_id "CACHE"
        int replies_count "CACHE"
        tinyint status
    }
    canela_chat_thread_memberships {
        int id PK
        int thread_id FK "UK com user_id"
        int user_id FK
        int last_read_message_id
        tinyint notification_level
    }
    canela_chat_reactions {
        int id PK
        int message_id FK "UK com user_id e emoji"
        int user_id FK
        string emoji
        datetime created_at
    }
    canela_chat_mentions {
        int id PK
        int message_id FK "UK com user_id"
        int user_id FK
        string kind
        datetime created_at
    }
    canela_chat_pins {
        int id PK
        int channel_id FK
        int message_id FK "UK"
        int pinned_by_id FK
    }
    canela_chat_uploads {
        int id PK
        int user_id FK
        int message_id "nulável"
        string path
        string original_name
        string mime
        int size
        int width
        int height
    }
    canela_channel_types {
        string code PK
        string name
        int position
    }
```

## 4. Assistente de IA e tradução

```mermaid
erDiagram
    users ||--o{ canela_ai_conversations : "conversa"
    canela_ai_conversations ||--o{ canela_ai_messages : "tem"
    discussions ||--o| canela_ai_summaries : "resumo"
    discussions ||--o| canela_ai_embeddings : "vetor"
    users ||--o{ canela_ai_usage : "consumo diário"
    posts ||--o| canela_ai_post_locales : "idioma detectado"
    posts ||--o{ canela_ai_post_translations : "traduzido"
    discussions ||--o{ canela_ai_title_translations : "título traduzido"
    canela_locales ||--o{ canela_ai_post_translations : "locale (lógico)"
    discussions ||--o{ canela_assistant_pending : "aguarda"
    users ||--o{ canela_assistant_pending : "actor_id"

    canela_ai_conversations {
        int id PK
        int user_id FK
        string title
        string persona
        int message_count "não recalculável"
    }
    canela_ai_messages {
        int id PK
        int conversation_id FK
        string role
        mediumtext content
        json tools
        string model
        int input_tokens
        int output_tokens
        datetime created_at
    }
    canela_ai_summaries {
        int discussion_id PK, FK
        text summary
        int summary_post_number
        int summary_post_count "retrato do momento"
        string summary_model
        datetime summary_updated_at
        string gist
        int gist_post_number
        datetime gist_updated_at
    }
    canela_ai_embeddings {
        int discussion_id PK, FK
        string model
        char digest
        mediumtext vector
        datetime updated_at
    }
    canela_ai_usage {
        int user_id PK, FK
        date day PK
        int requests
        bigint input_tokens
        bigint output_tokens
    }
    canela_ai_post_locales {
        int post_id PK, FK
        string locale
        string source
        char source_hash
        datetime updated_at
    }
    canela_ai_post_translations {
        int post_id PK, FK
        string locale PK
        string source_locale
        mediumtext content_html
        char source_hash
        string model
        datetime created_at
    }
    canela_ai_title_translations {
        int discussion_id PK, FK
        string locale PK
        string source_locale
        string title
        char source_hash
        datetime created_at
    }
    canela_ai_page_translations {
        string source PK
        string locale PK
        string source_locale
        string title
        mediumtext html
        char source_hash
        datetime created_at
    }
    canela_ai_translation_usage {
        date day PK
        int requests
        int input_tokens
        int output_tokens
    }
    canela_assistant_pending {
        int id PK
        int discussion_id FK
        int actor_id FK
        int post_id "nulável"
        datetime due_at
    }
    canela_locales {
        string code PK
        string name
        int position
    }
```

## 5. Convites, eventos, relatos, modelos

```mermaid
erDiagram
    users ||--o{ canela_invites : "gera"
    canela_invites ||--o{ canela_invite_redemptions : "resgatado"
    users ||--o| canela_invite_redemptions : "user_id PK"
    posts ||--o| canela_events : "post_id UK"
    users |o--o{ canela_events : "organiza"
    canela_events ||--o{ canela_event_invitees : "convida"
    users ||--o{ canela_event_invitees : "responde"
    canela_event_types ||--o{ canela_events : "status (lógico)"
    canela_invitee_statuses ||--o{ canela_event_invitees : "status (lógico)"
    users |o--o{ canela_bug_reports : "relata"
    canela_bug_report_kinds ||--o{ canela_bug_reports : "kind (lógico)"
    canela_bug_report_statuses ||--o{ canela_bug_reports : "status (lógico)"
    canela_templates ||--o{ canela_template_tag : "vale para"
    tags ||--o{ canela_template_tag : "usa"

    canela_invites {
        int id PK
        string code UK
        int user_id FK
        int max_redemptions
        int redemption_count "CACHE"
        datetime expires_at
    }
    canela_invite_redemptions {
        int user_id PK, FK
        int invite_id FK
        datetime created_at
    }
    canela_events {
        int id PK
        int post_id FK, UK
        int user_id FK "nulável"
        string name
        datetime starts_at
        datetime ends_at
        string timezone
        string status
        string recurrence
        datetime recurrence_until
        string url
        string location
        text description
        int max_attendees
        bool chat_enabled
        int chat_channel_id
        int going_count "CACHE"
        int interested_count "CACHE"
        int not_going_count "CACHE"
        datetime reminded_start
    }
    canela_event_invitees {
        int id PK
        int event_id FK "UK com user_id"
        int user_id FK
        string status
    }
    canela_bug_reports {
        int id PK
        int user_id FK "nulável"
        string kind
        string status
        text description
        text current_text
        text suggested_text
        string url
        string title
        mediumtext context
        string region_path
        string full_path
        text admin_note
    }
    canela_templates {
        int id PK
        string name
        string kind
        mediumtext body
        text fields
        bool required
        int position
    }
    canela_template_tag {
        int template_id PK, FK
        int tag_id PK
    }
    canela_event_types {
        string code PK
        string name
        int position
    }
    canela_invitee_statuses {
        string code PK
        string name
        int position
    }
    canela_bug_report_kinds {
        string code PK
        string name
        int position
    }
    canela_bug_report_statuses {
        string code PK
        string name
        int position
    }
```

## Colunas acrescentadas ao core

| Tabela | Coluna | Origem |
|---|---|---|
| `users` | `canela_bio`, `canela_location`, `canela_website`, `canela_title`, `canela_status_emoji`, `canela_status_text`, `canela_status_until`, `canela_cover_url`, `canela_card_bg_url` | perfil |
| `users` | `canela_birthday` (data, não a idade: atributo derivado) | perfil |
| `users` | `canela_trust_level`, `canela_trust_level_locked`, `canela_trust_level_at` | badges |
| `discussions` | `canela_view_count` (dado próprio, não recalculável) | estatísticas |
| `discussions` | `canela_assignee_id` (FK `users`, `SET NULL`) | atribuição |
| `dialogs` (flarum/messages) | `canela_title`, `canela_view_count`, `canela_group_id` | mensagens |
| `dialog_user` (flarum/messages) | `canela_archived_at`, `canela_via_group`, `canela_notification_level` | mensagens |
| tabela de leitura do tópico | coluna "marcado como não lido" (`MarkUnread::COLUMN`, nulável) | tópicos |

Tabelas de mensagens diretas (`canela_dialog_events`, `canela_dialog_message_reactions`) são criadas pela classe `MessagesSchema` e não estão detalhadas aqui.

## Decisões de normalização

- **1FN/3FN em links**: a URL de até 2 000 caracteres sai de `canela_link_clicks` para `canela_links`; a troca de `url`/`url_hash` por `link_id` é passo futuro.
- **Domínio**: listas fixas viraram tabelas de domínio; falta ligar as FKs.
- **Cache**: contadores estão marcados e reconciliáveis; os que não dá para recalcular (`canela_view_count`, `summary_post_count`, `canela_ai_conversations.message_count`) estão documentados nas migrations.
- **Não normalizado de propósito**: `canela_ai_messages.model` e `*_tokens`, e `canela_templates.fields` (JSON em texto), ficam juntos porque separar só burocratizaria sem ganho.
- **Acoplamento fraco**: `canela_system_messages.dialog_message_id` e `canela_chat_uploads.message_id` não têm FK declarada nas migrations.


## Diagramas no visual do MySQL Workbench (Figura 25 do TCC)

Gerados por `docs/ferramentas/diagramas_png.mjs` a partir do schema real (`schema.json`, extraído das migrations). Dicionário de dados completo em [dicionario-de-dados.md](dicionario-de-dados.md).

![01-nucleo](img/modelo-logico-workbench/01-nucleo.png)

![02-distintivos](img/modelo-logico-workbench/02-distintivos.png)

![03-chat](img/modelo-logico-workbench/03-chat.png)

![04-ia-traducao](img/modelo-logico-workbench/04-ia-traducao.png)

![05-convites-eventos-relatos](img/modelo-logico-workbench/05-convites-eventos-relatos.png)

