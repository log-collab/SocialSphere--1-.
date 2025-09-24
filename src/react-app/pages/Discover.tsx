import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Users, Hash } from "lucide-react";
import { UserProfile, Category, PostWithUser } from "../../shared/types";
import PostCard from "../components/PostCard";

export default function Discover() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categoryPosts, setCategoryPosts] = useState<PostWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [followingStates, setFollowingStates] = useState<Record<string, boolean>>({});

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/discover");
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchCategoryPosts = async (categoryName: string) => {
    try {
      const response = await fetch(`/api/posts/category/${categoryName}`);
      if (response.ok) {
        const data = await response.json();
        setCategoryPosts(data.posts);
      }
    } catch (error) {
      console.error("Error fetching category posts:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchCategoryPosts(selectedCategory);
    } else {
      setCategoryPosts([]);
    }
  }, [selectedCategory]);

  const handleFollow = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setFollowingStates(prev => ({ ...prev, [userId]: data.following }));
        
        setUsers(prev => prev.map(user => 
          user.user_id === userId 
            ? { 
                ...user, 
                followers_count: data.following 
                  ? user.followers_count + 1 
                  : user.followers_count - 1 
              }
            : user
        ));
      }
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Discover People</h1>
          <p className="text-gray-600">Find new friends and interesting accounts to follow</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 animate-pulse">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                <div className="h-5 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-20 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-16 mb-4"></div>
                <div className="h-10 bg-gray-200 rounded-xl w-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Discover</h1>
        <p className="text-gray-600">Find new friends and interesting content</p>
      </div>

      <div className="flex space-x-4 mb-8 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-xl font-medium transition-colors ${
            selectedCategory === null ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-700"
          }`}
        >
          People
        </button>
        {categories.map(category => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.name)}
            className={`px-4 py-2 rounded-xl font-medium transition-colors ${
              selectedCategory === category.name ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            #{category.name}
          </button>
        ))}
      </div>

      {selectedCategory === null ? (
        users.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">No new users to discover</h2>
              <p className="text-gray-500">Check back later for more people to follow!</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((user) => (
              <div key={user.id} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
                <div className="flex flex-col items-center text-center">
                  <Link to={`/profile/${user.username}`}>
                    <img
                      src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                      alt={user.username}
                      className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md hover:scale-105 transition-transform mb-4"
                    />
                  </Link>
                  
                  <Link 
                    to={`/profile/${user.username}`}
                    className="font-semibold text-gray-800 hover:text-purple-600 transition-colors mb-1"
                  >
                    {user.display_name || user.username}
                  </Link>
                  
                  <p className="text-gray-600 text-sm mb-2">@{user.username}</p>
                  
                  {user.bio && (
                    <p className="text-gray-700 text-sm mb-4 line-clamp-2 leading-relaxed">
                      {user.bio}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                    <span>
                      <span className="font-semibold text-gray-700">{user.posts_count}</span> posts
                    </span>
                    <span>
                      <span className="font-semibold text-gray-700">{user.followers_count}</span> followers
                    </span>
                  </div>

                  <button
                    onClick={() => handleFollow(user.user_id)}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                      followingStates[user.user_id]
                        ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                        : "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl"
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    {followingStates[user.user_id] ? "Following" : "Follow"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        categoryPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
              <Hash className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">No posts in this category yet.</h2>
              <p className="text-gray-500">Try another category or create a post!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {categoryPosts.map(post => (
              <PostCard key={post.id} post={post} onUpdate={() => {}} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
