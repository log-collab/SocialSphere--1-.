import { Hono } from "hono";
import { cors } from "hono/cors";
import { jwt, sign, verify } from 'hono/jwt'
import * as types from '../shared/types';

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Middleware
const authMiddleware = async (c, next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader) return c.json({ error: "Unauthorized" }, 401);
  const token = authHeader.split(' ')[1];
  try {
    const decoded = await verify(token, c.env.JWT_SECRET);
    c.set("user", decoded);
    await next();
  } catch (error) {
    return c.json({ error: "Unauthorized" }, 401);
  }
};

// Auth
app.post("/api/auth/register", async (c) => { 
    const { email, password, username } = await c.req.json();
    const id = crypto.randomUUID();
    try {
        await c.env.DB.prepare("INSERT INTO users (id, email, password) VALUES (?, ?, ?)").bind(id, email, password).run();
        await c.env.DB.prepare("INSERT INTO user_profiles (user_id, username) VALUES (?, ?)").bind(id, username).run();
        return c.json({ success: true });
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});
app.post("/api/auth/login", async (c) => { 
    const { email, password } = await c.req.json();
    const user = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
    if (!user || user.password !== password) {
        return c.json({ error: "Invalid credentials" }, 401);
    }
    const payload = { sub: user.id, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 }; // 24 hour expiration
    const secret = c.env.JWT_SECRET;
    const token = await sign(payload, secret);
    return c.json({ token, user });
});
app.post("/api/auth/passwordless-login", async (c) => { return c.json({ message: "Not implemented" }) });
app.post("/api/auth/2fa", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });

// User
app.get("/api/users/:id", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.put("/api/users/profile", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.post("/api/users/follow", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.get("/api/users/:id/followers", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.get("/api/users/:id/following", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.get("/api/users/:id/friends", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.post("/api/users/friend-request", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.get("/api/users/data-export", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.delete("/api/users/account", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });

// Posts
app.post("/api/posts", authMiddleware, async (c) => { 
    const user = c.get("user");
    const { content, image_url } = await c.req.json();
    try {
        const { meta } = await c.env.DB.prepare("INSERT INTO posts (user_id, content, image_url) VALUES (?, ?, ?)").bind(user.sub, content, image_url || null).run();
        const post = await c.env.DB.prepare("SELECT * FROM posts WHERE id = ?").bind(meta.last_row_id).first();
        return c.json(post);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});
app.get("/api/posts/feed", authMiddleware, async (c) => { 
    const user = c.get("user");
    try {
        const { results } = await c.env.DB.prepare(`
            SELECT p.*, up.username, up.avatar_url, EXISTS(SELECT 1 FROM post_likes WHERE post_id = p.id AND user_id = ?) as liked
            FROM posts p
            JOIN user_profiles up ON p.user_id = up.user_id
            WHERE p.user_id IN (SELECT following_id FROM user_follows WHERE follower_id = ?)
            OR p.user_id = ?
            ORDER BY (p.likes_count - 1) / POW((CAST(strftime('%s','now') AS REAL) - CAST(strftime('%s', p.created_at) AS REAL)) / 3600 + 2, 1.8) DESC, p.created_at DESC
        `).bind(user.sub, user.sub, user.sub).all();
        return c.json(results);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});
app.get("/api/posts/:id", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.post("/api/posts/:id/like", authMiddleware, async (c) => { 
    const user = c.get("user");
    const postId = c.req.param("id");
    try {
        const liked = await c.env.DB.prepare("SELECT * FROM post_likes WHERE post_id = ? AND user_id = ?").bind(postId, user.sub).first();
        if (liked) {
            await c.env.DB.prepare("DELETE FROM post_likes WHERE id = ?").bind(liked.id).run();
            await c.env.DB.prepare("UPDATE posts SET likes_count = likes_count - 1 WHERE id = ?").bind(postId).run();
        } else {
            await c.env.DB.prepare("INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)").bind(postId, user.sub).run();
            await c.env.DB.prepare("UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?").bind(postId).run();
        }
        return c.json({ success: true });
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

// Groups
app.post("/api/groups", authMiddleware, async (c) => {
    const user = c.get("user");
    const { name, description, privacy } = await c.req.json();
    try {
        const { meta } = await c.env.DB.prepare("INSERT INTO groups (name, description, creator_id, privacy) VALUES (?, ?, ?, ?)").bind(name, description, user.sub, privacy).run();
        const groupId = meta.last_row_id;
        await c.env.DB.prepare("INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)").bind(groupId, user.sub, 'admin').run();
        const group = await c.env.DB.prepare("SELECT * FROM groups WHERE id = ?").bind(groupId).first();
        return c.json(group);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.get("/api/groups", authMiddleware, async (c) => {
    try {
        const { results } = await c.env.DB.prepare("SELECT * FROM groups WHERE privacy = 'public'").all();
        return c.json(results);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.get("/api/groups/:id", authMiddleware, async (c) => {
    const groupId = c.req.param("id");
    const user = c.get("user");
    try {
        const group = await c.env.DB.prepare("SELECT * FROM groups WHERE id = ?").bind(groupId).first();
        if (!group) return c.json({ error: "Group not found" }, 404);

        const member = await c.env.DB.prepare("SELECT * FROM group_members WHERE group_id = ? AND user_id = ?").bind(groupId, user.sub).first();
        if (group.privacy === 'private' && !member) {
            return c.json({ error: "This group is private" }, 403);
        }

        const { results: posts } = await c.env.DB.prepare("SELECT gp.*, up.username, up.avatar_url FROM group_posts gp JOIN user_profiles up ON gp.user_id = up.user_id WHERE group_id = ? ORDER BY created_at DESC").bind(groupId).all();
        group.posts = posts;

        return c.json(group);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.post("/api/groups/:id/join", authMiddleware, async (c) => {
    const groupId = c.req.param("id");
    const user = c.get("user");
    try {
        const group = await c.env.DB.prepare("SELECT * FROM groups WHERE id = ?").bind(groupId).first();
        if (!group) return c.json({ error: "Group not found" }, 404);

        const member = await c.env.DB.prepare("SELECT * FROM group_members WHERE group_id = ? AND user_id = ?").bind(groupId, user.sub).first();
        if (member) return c.json({ error: "Already a member" }, 400);

        await c.env.DB.prepare("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)").bind(groupId, user.sub).run();
        return c.json({ success: true });
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.post("/api/groups/:id/posts", authMiddleware, async (c) => {
    const groupId = c.req.param("id");
    const user = c.get("user");
    const { content, image_url } = await c.req.json();
    try {
        const member = await c.env.DB.prepare("SELECT * FROM group_members WHERE group_id = ? AND user_id = ?").bind(groupId, user.sub).first();
        if (!member) return c.json({ error: "You are not a member of this group" }, 403);

        const { meta } = await c.env.DB.prepare("INSERT INTO group_posts (group_id, user_id, content, image_url) VALUES (?, ?, ?, ?)").bind(groupId, user.sub, content, image_url || null).run();
        const post = await c.env.DB.prepare("SELECT * FROM group_posts WHERE id = ?").bind(meta.last_row_id).first();
        return c.json(post);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

// Messaging
app.post("/api/messages", authMiddleware, async (c) => {
    const user = c.get("user");
    const { recipientId, content } = await c.req.json();
    try {
        let conversation = await c.env.DB.prepare("SELECT * FROM conversations WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)").bind(user.sub, recipientId, recipientId, user.sub).first();
        if (!conversation) {
            const { meta } = await c.env.DB.prepare("INSERT INTO conversations (user1_id, user2_id) VALUES (?, ?)").bind(user.sub, recipientId).run();
            conversation = { id: meta.last_row_id };
        }
        const { meta } = await c.env.DB.prepare("INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)").bind(conversation.id, user.sub, content).run();
        await c.env.DB.prepare("UPDATE conversations SET last_message_at = CURRENT_TIMESTAMP WHERE id = ?").bind(conversation.id).run();
        const message = await c.env.DB.prepare("SELECT * FROM messages WHERE id = ?").bind(meta.last_row_id).first();
        return c.json(message);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.get("/api/messages/:chatId", authMiddleware, async (c) => {
    const user = c.get("user");
    const chatId = c.req.param("chatId");
    try {
        const conversation = await c.env.DB.prepare("SELECT * FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)").bind(chatId, user.sub, user.sub).first();
        if (!conversation) return c.json({ error: "Conversation not found" }, 404);

        const { results } = await c.env.DB.prepare("SELECT m.*, up.username, up.avatar_url FROM messages m JOIN user_profiles up ON m.sender_id = up.user_id WHERE conversation_id = ? ORDER BY created_at ASC").bind(chatId).all();
        return c.json(results);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.get("/api/conversations", authMiddleware, async (c) => {
    const user = c.get("user");
    try {
        const { results } = await c.env.DB.prepare(`
            SELECT c.*, 
                   CASE WHEN c.user1_id = ? THEN up2.username ELSE up1.username END as other_username,
                   CASE WHEN c.user1_id = ? THEN up2.avatar_url ELSE up1.avatar_url END as other_avatar_url,
                   m.content as last_message_content,
                   m.sender_id as last_message_sender_id
            FROM conversations c
            LEFT JOIN user_profiles up1 ON c.user1_id = up1.user_id
            LEFT JOIN user_profiles up2 ON c.user2_id = up2.user_id
            LEFT JOIN messages m ON m.id = (SELECT MAX(id) FROM messages WHERE conversation_id = c.id)
            WHERE c.user1_id = ? OR c.user2_id = ?
            ORDER BY c.last_message_at DESC
        `).bind(user.sub, user.sub, user.sub, user.sub).all();
        return c.json(results);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.post("/api/messages/video-call", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });
app.post("/api/messages/voice-call", authMiddleware, async (c) => { return c.json({ message: "Not implemented" }) });

// Stories
app.post("/api/stories", authMiddleware, async (c) => {
    const user = c.get("user");
    const { content, image_url, video_url } = await c.req.json();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours from now
    try {
        const { meta } = await c.env.DB.prepare("INSERT INTO stories (user_id, content, image_url, video_url, expires_at) VALUES (?, ?, ?, ?, ?)").bind(user.sub, content || null, image_url || null, video_url || null, expiresAt).run();
        const story = await c.env.DB.prepare("SELECT * FROM stories WHERE id = ?").bind(meta.last_row_id).first();
        return c.json(story);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.get("/api/stories", authMiddleware, async (c) => {
    const user = c.get("user");
    try {
        const { results } = await c.env.DB.prepare(`
            SELECT s.*, up.username, up.avatar_url, EXISTS(SELECT 1 FROM story_views WHERE story_id = s.id AND user_id = ?) as viewed
            FROM stories s
            JOIN user_profiles up ON s.user_id = up.user_id
            WHERE s.expires_at > CURRENT_TIMESTAMP
            AND (s.user_id IN (SELECT following_id FROM user_follows WHERE follower_id = ?) OR s.user_id = ?)
            ORDER BY s.created_at DESC
        `).bind(user.sub, user.sub, user.sub).all();
        return c.json(results);
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

app.post("/api/stories/:id/view", authMiddleware, async (c) => {
    const user = c.get("user");
    const storyId = c.req.param("id");
    try {
        const viewed = await c.env.DB.prepare("SELECT * FROM story_views WHERE story_id = ? AND user_id = ?").bind(storyId, user.sub).first();
        if (!viewed) {
            await c.env.DB.prepare("INSERT INTO story_views (story_id, user_id) VALUES (?, ?)").bind(storyId, user.sub).run();
        }
        return c.json({ success: true });
    } catch (e) {
        return c.json({ error: e.message }, 500);
    }
});

// WebSocket for real-time features
const server = {
  fetch: app.fetch,
  websocket(ws, user) {
    ws.onmessage = (msg) => console.log(msg.data);
    ws.onclose = () => {};
  },
};

export default server;