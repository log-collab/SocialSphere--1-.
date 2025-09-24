import { useState, useEffect, useRef } from "react";
import { X, Search, Hash, User, Heart, Image, Video, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { UserProfile, Hashtag, PostWithUser } from "../../shared/types";
import PostCard from "./PostCard";

interface SearchModalProps {
  onClose: () => void;
}

export default function SearchModal({ onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [minLikes, setMinLikes] = useState("");
  const [mediaType, setMediaType] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [hashtags, setHashtags] = useState<Hashtag[]>([]);
  const [posts, setPosts] = useState<PostWithUser[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const searchTimeout = setTimeout(() => {
      if (query.trim() || locationQuery.trim() || minLikes || mediaType || startDate || endDate) {
        performSearch();
      } else {
        setUsers([]);
        setHashtags([]);
        setPosts([]);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [query, locationQuery, minLikes, mediaType, startDate, endDate]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.append("q", query.trim());
      if (locationQuery.trim()) params.append("location", locationQuery.trim());
      if (minLikes) params.append("min_likes", minLikes);
      if (mediaType) params.append("media_type", mediaType);
      if (startDate) params.append("start_date", startDate);
      if (endDate) params.append("end_date", endDate);

      const response = await fetch(`/api/search?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
        setHashtags(data.hashtags || []);
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Error searching:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center z-50 p-4 pt-20">
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl w-full max-w-lg border border-white/20 shadow-2xl">
        <div className="flex items-center gap-4 p-4 border-b border-white/20">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users, hashtags, and posts..."
            className="flex-1 bg-transparent text-gray-800 placeholder-gray-500 focus:outline-none text-lg"
          />
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-white/20 grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              id="location"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="e.g., New York"
              className="w-full bg-white/60 border border-white/30 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="minLikes" className="block text-sm font-medium text-gray-700 mb-1">Min. Likes (Posts)</label>
            <input
              type="number"
              id="minLikes"
              value={minLikes}
              onChange={(e) => setMinLikes(e.target.value)}
              placeholder="e.g., 100"
              className="w-full bg-white/60 border border-white/30 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="mediaType" className="block text-sm font-medium text-gray-700 mb-1">Media Type</label>
            <select
              id="mediaType"
              value={mediaType || ""}
              onChange={(e) => setMediaType(e.target.value || null)}
              className="w-full bg-white/60 border border-white/30 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Any</option>
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="text">Text Only</option>
            </select>
          </div>
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-white/60 border border-white/30 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-white/60 border border-white/30 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {loading && (
            <div className="p-8 text-center">
              <div className="animate-spin w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-gray-600 mt-2">Searching...</p>
            </div>
          )}

          {!loading && query && users.length === 0 && hashtags.length === 0 && posts.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-gray-600">No results found for your criteria.</p>
            </div>
          )}

          {users.length > 0 && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wide">Users</h3>
              <div className="space-y-2">
                {users.map((user) => (
                  <Link
                    key={user.id}
                    to={`/profile/${user.username}`}
                    onClick={onClose}
                    className="flex items-center gap-3 p-3 hover:bg-white/60 rounded-xl transition-colors"
                  >
                    <img
                      src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                      alt={user.username}
                      className="w-10 h-10 rounded-full object-cover border border-white shadow-sm"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">
                        {user.display_name || user.username}
                      </p>
                      <p className="text-sm text-gray-600">@{user.username}</p>
                    </div>
                    <User className="w-4 h-4 text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {hashtags.length > 0 && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wide">Hashtags</h3>
              <div className="space-y-2">
                {hashtags.map((hashtag) => (
                  <Link
                    key={hashtag.id}
                    to={`/hashtag/${hashtag.name}`}
                    onClick={onClose}
                    className="flex items-center gap-3 p-3 hover:bg-white/60 rounded-xl transition-colors"
                  >
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                      <Hash className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">#{hashtag.name}</p>
                      <p className="text-sm text-gray-600">{hashtag.posts_count} posts</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {posts.length > 0 && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wide">Posts</h3>
              <div className="space-y-2">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} onUpdate={() => {}} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
