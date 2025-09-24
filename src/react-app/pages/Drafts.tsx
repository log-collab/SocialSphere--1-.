import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { PostWithUser } from "../../shared/types";
import { Edit, Send, Trash2 } from "lucide-react";

export default function Drafts() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<PostWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDrafts = async () => {
    try {
      const response = await fetch("/api/drafts");
      if (response.ok) {
        const data = await response.json();
        setDrafts(data);
      }
    } catch (error) {
      console.error("Error fetching drafts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrafts();
  }, []);

  const handlePublish = async (postId: number) => {
    try {
      await fetch(`/api/posts/${postId}/publish`, {
        method: "POST",
      });
      fetchDrafts(); // Refresh drafts after publishing
    } catch (error) {
      console.error("Error publishing post:", error);
    }
  };

  const handleDelete = async (postId: number) => {
    try {
      await fetch(`/api/posts/${postId}/delete`, {
        method: "DELETE",
      });
      fetchDrafts(); // Refresh drafts after deleting
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Drafts</h1>

      {drafts.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
            <p className="text-gray-500 text-lg mb-4">No drafts found</p>
            <p className="text-gray-400">Start writing a new post to save as a draft!</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {drafts.map((post) => (
            <div key={post.id} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{post.content.substring(0, 100)}...</h2>
              <p className="text-gray-600 text-sm mb-4">Saved: {new Date(post.created_at).toLocaleString()}</p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => handlePublish(post.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
                >
                  <Send className="w-4 h-4" /> Publish
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
