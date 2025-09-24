import { useState, useEffect } from "react";
import { Bookmark } from "lucide-react";
import { PostWithUser } from "../../shared/types";
import PostCard from "../components/PostCard";

export default function SavedPosts() {
  const [posts, setPosts] = useState<PostWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedPosts = async () => {
    try {
      const response = await fetch("/api/saved-posts");
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error("Error fetching saved posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Saved Posts</h1>
          <p className="text-gray-600">Posts you've bookmarked for later</p>
        </div>

        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 animate-pulse">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="space-y-1">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Saved Posts</h1>
        <p className="text-gray-600">Posts you've bookmarked for later</p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
            <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No saved posts yet</h2>
            <p className="text-gray-500">Save posts you want to read later by clicking the bookmark icon</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={fetchSavedPosts} />
          ))}
        </div>
      )}
    </div>
  );
}
