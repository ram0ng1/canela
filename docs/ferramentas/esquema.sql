CREATE SCHEMA IF NOT EXISTS canela DEFAULT CHARACTER SET utf8mb4;
USE canela;

CREATE TABLE users (id INT UNSIGNED NOT NULL AUTO_INCREMENT, PRIMARY KEY (id)) ENGINE=InnoDB;
CREATE TABLE discussions (id INT UNSIGNED NOT NULL AUTO_INCREMENT, PRIMARY KEY (id)) ENGINE=InnoDB;
CREATE TABLE posts (id INT UNSIGNED NOT NULL AUTO_INCREMENT, PRIMARY KEY (id)) ENGINE=InnoDB;
CREATE TABLE tags (id INT UNSIGNED NOT NULL AUTO_INCREMENT, PRIMARY KEY (id)) ENGINE=InnoDB;

CREATE TABLE `canela_drafts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `draft_key` VARCHAR(255) NULL,
  `data` MEDIUMTEXT NULL,
  `updated_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_post_revisions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `post_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `revision` INT UNSIGNED NULL,
  `content` MEDIUMTEXT NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_bookmarks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `post_id` INT UNSIGNED NULL,
  `name` VARCHAR(255) NULL,
  `reminder_at` DATETIME NULL,
  `reminded_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_topic_views` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `discussion_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `ip_hash` VARCHAR(255) NULL,
  `viewed_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_topic_view_stats` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `discussion_id` INT UNSIGNED NULL,
  `date` DATE NULL,
  `anonymous_views` INT UNSIGNED NULL,
  `logged_in_views` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_user_visits` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `visited_at` DATE NULL,
  `posts_read` INT UNSIGNED NULL,
  `time_read` INT UNSIGNED NULL,
  `mobile` TINYINT(1) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_me_too` (
  `discussion_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`discussion_id`, `user_id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_links` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `url_hash` CHAR(64) NULL,
  `url` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_link_clicks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `post_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `url_hash` CHAR(64) NULL,
  `url` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_push_subscriptions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `endpoint_hash` CHAR(64) NULL,
  `endpoint` TEXT NULL,
  `public_key` VARCHAR(255) NULL,
  `auth_token` VARCHAR(255) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_system_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `type` VARCHAR(255) NULL,
  `dialog_message_id` INT UNSIGNED NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_badges` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(255) NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `long_description` TEXT NULL,
  `icon` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `grouping` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  `multiple_grant` TINYINT(1) NULL,
  `enabled` TINYINT(1) NULL,
  `listable` TINYINT(1) NULL,
  `system` TINYINT(1) NULL,
  `image_url` VARCHAR(255) NULL,
  `allow_title` TINYINT(1) NULL,
  `manual_grant` TINYINT(1) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_user_badges` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `badge_id` INT UNSIGNED NULL,
  `post_id` INT UNSIGNED NULL,
  `granted_by_id` INT UNSIGNED NULL,
  `reason` VARCHAR(255) NULL,
  `granted_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_badge_types` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_badge_groupings` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_channels` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `type` VARCHAR(255) NULL,
  `tag_id` INT UNSIGNED NULL,
  `name` VARCHAR(255) NULL,
  `slug` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `emoji` VARCHAR(255) NULL,
  `status` TINYINT NULL,
  `threading_enabled` TINYINT(1) NULL,
  `allow_channel_wide_mentions` TINYINT(1) NULL,
  `auto_join` TINYINT(1) NULL,
  `direct_key` VARCHAR(255) NULL,
  `last_message_id` INT UNSIGNED NULL,
  `messages_count` INT UNSIGNED NULL,
  `user_count` INT UNSIGNED NULL,
  `created_by_id` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_memberships` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `channel_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `following` TINYINT(1) NULL,
  `muted` TINYINT(1) NULL,
  `notification_level` TINYINT NULL,
  `starred` TINYINT(1) NULL,
  `last_read_message_id` INT UNSIGNED NULL,
  `last_viewed_at` DATETIME NULL,
  `last_viewed_pins_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `channel_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `thread_id` INT UNSIGNED NULL,
  `in_reply_to_id` INT UNSIGNED NULL,
  `message` MEDIUMTEXT NULL,
  `cooked` MEDIUMTEXT NULL,
  `last_editor_id` INT UNSIGNED NULL,
  `edited_at` DATETIME NULL,
  `deleted_at` DATETIME NULL,
  `deleted_by_id` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_threads` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `channel_id` INT UNSIGNED NULL,
  `original_message_id` INT UNSIGNED NULL,
  `title` VARCHAR(255) NULL,
  `last_message_id` INT UNSIGNED NULL,
  `replies_count` INT UNSIGNED NULL,
  `status` TINYINT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_thread_memberships` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `thread_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `last_read_message_id` INT UNSIGNED NULL,
  `notification_level` TINYINT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_reactions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `message_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `emoji` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_mentions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `message_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `kind` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_pins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `channel_id` INT UNSIGNED NULL,
  `message_id` INT UNSIGNED NULL,
  `pinned_by_id` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_chat_uploads` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `message_id` INT UNSIGNED NULL,
  `path` VARCHAR(255) NULL,
  `original_name` VARCHAR(255) NULL,
  `mime` VARCHAR(255) NULL,
  `size` INT UNSIGNED NULL,
  `width` INT UNSIGNED NULL,
  `height` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_channel_types` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_conversations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `title` VARCHAR(255) NULL,
  `persona` VARCHAR(255) NULL,
  `message_count` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `conversation_id` INT UNSIGNED NULL,
  `role` VARCHAR(255) NULL,
  `content` MEDIUMTEXT NULL,
  `tools` JSON NULL,
  `model` VARCHAR(255) NULL,
  `input_tokens` INT UNSIGNED NULL,
  `output_tokens` INT UNSIGNED NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_summaries` (
  `discussion_id` INT UNSIGNED NOT NULL,
  `summary` TEXT NULL,
  `summary_post_number` INT UNSIGNED NULL,
  `summary_post_count` INT UNSIGNED NULL,
  `summary_model` VARCHAR(255) NULL,
  `summary_updated_at` DATETIME NULL,
  `gist` VARCHAR(255) NULL,
  `gist_post_number` INT UNSIGNED NULL,
  `gist_updated_at` DATETIME NULL,
  PRIMARY KEY (`discussion_id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_embeddings` (
  `discussion_id` INT UNSIGNED NOT NULL,
  `model` VARCHAR(255) NULL,
  `digest` CHAR(64) NULL,
  `vector` MEDIUMTEXT NULL,
  `updated_at` DATETIME NULL,
  PRIMARY KEY (`discussion_id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_usage` (
  `user_id` INT UNSIGNED NOT NULL,
  `day` DATE NOT NULL,
  `requests` INT UNSIGNED NULL,
  `input_tokens` BIGINT UNSIGNED NULL,
  `output_tokens` BIGINT UNSIGNED NULL,
  PRIMARY KEY (`user_id`, `day`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_post_locales` (
  `post_id` INT UNSIGNED NOT NULL,
  `locale` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `source_hash` CHAR(64) NULL,
  `updated_at` DATETIME NULL,
  PRIMARY KEY (`post_id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_post_translations` (
  `post_id` INT UNSIGNED NOT NULL,
  `locale` VARCHAR(255) NOT NULL,
  `source_locale` VARCHAR(255) NULL,
  `content_html` MEDIUMTEXT NULL,
  `source_hash` CHAR(64) NULL,
  `model` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`post_id`, `locale`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_title_translations` (
  `discussion_id` INT UNSIGNED NOT NULL,
  `locale` VARCHAR(255) NOT NULL,
  `source_locale` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `source_hash` CHAR(64) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`discussion_id`, `locale`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_page_translations` (
  `source` VARCHAR(255) NOT NULL,
  `locale` VARCHAR(255) NOT NULL,
  `source_locale` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `html` MEDIUMTEXT NULL,
  `source_hash` CHAR(64) NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`source`, `locale`)
) ENGINE=InnoDB;

CREATE TABLE `canela_ai_translation_usage` (
  `day` DATE NOT NULL,
  `requests` INT UNSIGNED NULL,
  `input_tokens` INT UNSIGNED NULL,
  `output_tokens` INT UNSIGNED NULL,
  PRIMARY KEY (`day`)
) ENGINE=InnoDB;

CREATE TABLE `canela_assistant_pending` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `discussion_id` INT UNSIGNED NULL,
  `actor_id` INT UNSIGNED NULL,
  `post_id` INT UNSIGNED NULL,
  `due_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_locales` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_invites` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(255) NULL,
  `user_id` INT UNSIGNED NULL,
  `max_redemptions` INT UNSIGNED NULL,
  `redemption_count` INT UNSIGNED NULL,
  `expires_at` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_invite_redemptions` (
  `user_id` INT UNSIGNED NOT NULL,
  `invite_id` INT UNSIGNED NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_events` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `post_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `name` VARCHAR(255) NULL,
  `starts_at` DATETIME NULL,
  `ends_at` DATETIME NULL,
  `timezone` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `recurrence` VARCHAR(255) NULL,
  `recurrence_until` DATETIME NULL,
  `url` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `max_attendees` INT UNSIGNED NULL,
  `chat_enabled` TINYINT(1) NULL,
  `chat_channel_id` INT UNSIGNED NULL,
  `going_count` INT UNSIGNED NULL,
  `interested_count` INT UNSIGNED NULL,
  `not_going_count` INT UNSIGNED NULL,
  `reminded_start` DATETIME NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_event_invitees` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `event_id` INT UNSIGNED NULL,
  `user_id` INT UNSIGNED NULL,
  `status` VARCHAR(255) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_bug_reports` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `kind` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `current_text` TEXT NULL,
  `suggested_text` TEXT NULL,
  `url` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `context` MEDIUMTEXT NULL,
  `region_path` VARCHAR(255) NULL,
  `full_path` VARCHAR(255) NULL,
  `admin_note` TEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_templates` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NULL,
  `kind` VARCHAR(255) NULL,
  `body` MEDIUMTEXT NULL,
  `fields` TEXT NULL,
  `required` TINYINT(1) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_template_tag` (
  `template_id` INT UNSIGNED NOT NULL,
  `tag_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`template_id`, `tag_id`)
) ENGINE=InnoDB;

CREATE TABLE `canela_event_types` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_invitee_statuses` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_bug_report_kinds` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

CREATE TABLE `canela_bug_report_statuses` (
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NULL,
  `position` INT UNSIGNED NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB;

ALTER TABLE `canela_drafts` ADD CONSTRAINT `fk_canela_drafts_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_post_revisions` ADD CONSTRAINT `fk_canela_post_revisions_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_post_revisions` ADD CONSTRAINT `fk_canela_post_revisions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_bookmarks` ADD CONSTRAINT `fk_canela_bookmarks_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_bookmarks` ADD CONSTRAINT `fk_canela_bookmarks_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_topic_views` ADD CONSTRAINT `fk_canela_topic_views_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_topic_views` ADD CONSTRAINT `fk_canela_topic_views_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_topic_view_stats` ADD CONSTRAINT `fk_canela_topic_view_stats_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_user_visits` ADD CONSTRAINT `fk_canela_user_visits_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_me_too` ADD CONSTRAINT `fk_canela_me_too_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_me_too` ADD CONSTRAINT `fk_canela_me_too_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_link_clicks` ADD CONSTRAINT `fk_canela_link_clicks_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_link_clicks` ADD CONSTRAINT `fk_canela_link_clicks_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_push_subscriptions` ADD CONSTRAINT `fk_canela_push_subscriptions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_system_messages` ADD CONSTRAINT `fk_canela_system_messages_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_user_badges` ADD CONSTRAINT `fk_canela_user_badges_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_user_badges` ADD CONSTRAINT `fk_canela_user_badges_badge_id` FOREIGN KEY (`badge_id`) REFERENCES `canela_badges` (`id`);
ALTER TABLE `canela_user_badges` ADD CONSTRAINT `fk_canela_user_badges_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_user_badges` ADD CONSTRAINT `fk_canela_user_badges_granted_by_id` FOREIGN KEY (`granted_by_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_channels` ADD CONSTRAINT `fk_canela_chat_channels_created_by_id` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_memberships` ADD CONSTRAINT `fk_canela_chat_memberships_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `canela_chat_channels` (`id`);
ALTER TABLE `canela_chat_memberships` ADD CONSTRAINT `fk_canela_chat_memberships_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_messages` ADD CONSTRAINT `fk_canela_chat_messages_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `canela_chat_channels` (`id`);
ALTER TABLE `canela_chat_messages` ADD CONSTRAINT `fk_canela_chat_messages_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_threads` ADD CONSTRAINT `fk_canela_chat_threads_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `canela_chat_channels` (`id`);
ALTER TABLE `canela_chat_threads` ADD CONSTRAINT `fk_canela_chat_threads_original_message_id` FOREIGN KEY (`original_message_id`) REFERENCES `canela_chat_messages` (`id`);
ALTER TABLE `canela_chat_thread_memberships` ADD CONSTRAINT `fk_canela_chat_thread_memberships_thread_id` FOREIGN KEY (`thread_id`) REFERENCES `canela_chat_threads` (`id`);
ALTER TABLE `canela_chat_thread_memberships` ADD CONSTRAINT `fk_canela_chat_thread_memberships_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_reactions` ADD CONSTRAINT `fk_canela_chat_reactions_message_id` FOREIGN KEY (`message_id`) REFERENCES `canela_chat_messages` (`id`);
ALTER TABLE `canela_chat_reactions` ADD CONSTRAINT `fk_canela_chat_reactions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_mentions` ADD CONSTRAINT `fk_canela_chat_mentions_message_id` FOREIGN KEY (`message_id`) REFERENCES `canela_chat_messages` (`id`);
ALTER TABLE `canela_chat_mentions` ADD CONSTRAINT `fk_canela_chat_mentions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_pins` ADD CONSTRAINT `fk_canela_chat_pins_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `canela_chat_channels` (`id`);
ALTER TABLE `canela_chat_pins` ADD CONSTRAINT `fk_canela_chat_pins_message_id` FOREIGN KEY (`message_id`) REFERENCES `canela_chat_messages` (`id`);
ALTER TABLE `canela_chat_pins` ADD CONSTRAINT `fk_canela_chat_pins_pinned_by_id` FOREIGN KEY (`pinned_by_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_chat_uploads` ADD CONSTRAINT `fk_canela_chat_uploads_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_ai_conversations` ADD CONSTRAINT `fk_canela_ai_conversations_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_ai_messages` ADD CONSTRAINT `fk_canela_ai_messages_conversation_id` FOREIGN KEY (`conversation_id`) REFERENCES `canela_ai_conversations` (`id`);
ALTER TABLE `canela_ai_summaries` ADD CONSTRAINT `fk_canela_ai_summaries_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_ai_embeddings` ADD CONSTRAINT `fk_canela_ai_embeddings_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_ai_usage` ADD CONSTRAINT `fk_canela_ai_usage_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_ai_post_locales` ADD CONSTRAINT `fk_canela_ai_post_locales_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_ai_post_translations` ADD CONSTRAINT `fk_canela_ai_post_translations_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_ai_title_translations` ADD CONSTRAINT `fk_canela_ai_title_translations_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_assistant_pending` ADD CONSTRAINT `fk_canela_assistant_pending_discussion_id` FOREIGN KEY (`discussion_id`) REFERENCES `discussions` (`id`);
ALTER TABLE `canela_assistant_pending` ADD CONSTRAINT `fk_canela_assistant_pending_actor_id` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_invites` ADD CONSTRAINT `fk_canela_invites_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_invite_redemptions` ADD CONSTRAINT `fk_canela_invite_redemptions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_invite_redemptions` ADD CONSTRAINT `fk_canela_invite_redemptions_invite_id` FOREIGN KEY (`invite_id`) REFERENCES `canela_invites` (`id`);
ALTER TABLE `canela_events` ADD CONSTRAINT `fk_canela_events_post_id` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`);
ALTER TABLE `canela_events` ADD CONSTRAINT `fk_canela_events_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_event_invitees` ADD CONSTRAINT `fk_canela_event_invitees_event_id` FOREIGN KEY (`event_id`) REFERENCES `canela_events` (`id`);
ALTER TABLE `canela_event_invitees` ADD CONSTRAINT `fk_canela_event_invitees_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_bug_reports` ADD CONSTRAINT `fk_canela_bug_reports_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
ALTER TABLE `canela_template_tag` ADD CONSTRAINT `fk_canela_template_tag_template_id` FOREIGN KEY (`template_id`) REFERENCES `canela_templates` (`id`);
