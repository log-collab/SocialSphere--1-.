
DROP INDEX idx_notifications_is_read;
DROP INDEX idx_notifications_user_id;
DROP TABLE notifications;

DROP INDEX idx_saved_posts_post_id;
DROP INDEX idx_saved_posts_user_id;
DROP TABLE saved_posts;

DROP INDEX idx_post_hashtags_hashtag_id;
DROP INDEX idx_post_hashtags_post_id;
DROP TABLE post_hashtags;

DROP INDEX idx_hashtags_name;
DROP TABLE hashtags;

DROP INDEX idx_messages_sender_id;
DROP INDEX idx_messages_conversation_id;
DROP TABLE messages;

DROP INDEX idx_conversations_user2_id;
DROP INDEX idx_conversations_user1_id;
DROP TABLE conversations;

DROP INDEX idx_story_views_user_id;
DROP INDEX idx_story_views_story_id;
DROP TABLE story_views;

DROP INDEX idx_stories_expires_at;
DROP INDEX idx_stories_user_id;
DROP TABLE stories;
