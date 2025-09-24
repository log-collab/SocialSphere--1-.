
DROP INDEX idx_user_follows_following_id;
DROP INDEX idx_user_follows_follower_id;
DROP INDEX idx_post_comments_post_id;
DROP INDEX idx_post_likes_user_id;
DROP INDEX idx_post_likes_post_id;
DROP INDEX idx_posts_created_at;
DROP INDEX idx_posts_user_id;
DROP INDEX idx_user_profiles_username;
DROP INDEX idx_user_profiles_user_id;
DROP TABLE user_follows;
DROP TABLE post_comments;
DROP TABLE post_likes;
DROP TABLE posts;
DROP TABLE user_profiles;
