import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Send } from "lucide-react";
import { CommentWithUser } from "../../shared/types";

interface CommentsSectionProps {
  postId: number;
  onCommentAdded: () => void;
}

export default function CommentsSection({ postId, onCommentAdded }: CommentsSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentWithUser[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const extractMentions = (text: string): string[] => {
    const mentionRegex = /@(\w+)/g;
    const matches = [];
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
      matches.push(match[1]);
    }
    return [...new Set(matches)];
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();

    const ws = new WebSocket(`ws://${window.location.host}/api/ws`);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'viewing_post', postId }));
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'new_comment' && message.data.post_id === postId) {
        setComments((prevComments) => [...prevComments, message.data]);
      }
    };

    return () => {
      ws.close();
    };
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: newComment.trim(),
          mentions: extractMentions(newComment.trim()),
        }),
      });

      if (response.ok) {
        const comment = await response.json();
        setComments([...comments, comment]);
        setNewComment("");
        onCommentAdded();
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    
    return date.toLocaleDateString();
  };

  const renderContentWithMentions = (text: string) => {
    const parts = [];
    let lastIndex = 0;

    const mentionRegex = /@(\w+)/g;
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }

      parts.push(
        <Link
          key={match.index}
          to={`/profile/${match[1]}`}
          className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          {match[0]}
        </Link>
      );
      lastIndex = mentionRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts;
  };

  return (
    <div className="border-t border-white/30 bg-white/30 backdrop-blur-sm">
      <div className="p-6 space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-1">
                  <div className="h-3 bg-gray-200 rounded w-24"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img
                  src={comment.user_profile.avatar_url || `https://ui-avatars.com/api/?name=${comment.user_profile.username}&background=random`}
                  alt={comment.user_profile.username}
                  className="w-8 h-8 rounded-full object-cover border border-white shadow-sm"
                />
                <div className="flex-1">
                  <div className="bg-white/60 rounded-xl p-3 border border-white/30">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-gray-800">
                        {comment.user_profile.display_name || comment.user_profile.username}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {renderContentWithMentions(comment.content)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <form onSubmit={handleSubmit} className="flex gap-3 pt-2">
              <img
                src={user?.google_user_data.picture || `https://ui-avatars.com/api/?name=${user?.email}&background=random`}
                alt="Your avatar"
                className="w-8 h-8 rounded-full object-cover border border-white shadow-sm"
              />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 bg-white/60 border border-white/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  maxLength={500}
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || submitting}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
