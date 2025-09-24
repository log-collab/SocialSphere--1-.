import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';
import { useAuth } from './AuthContext';

const PostContext = createContext<any>(null);

export const usePosts = () => {
  return useContext(PostContext);
};

export const PostProvider: React.FC = ({ children }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeed = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.getFeed();
      setPosts(data);
    } catch (error) {
      console.error("Failed to fetch feed", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchFeed();
    }
  }, [user, fetchFeed]);

  const createPost = async (postData: any) => {
    try {
      const { data } = await api.createPost(postData);
      setPosts(prevPosts => [data, ...prevPosts]);
    } catch (error) {
      console.error("Failed to create post", error);
    }
  };

  const likePost = async (postId: string) => {
    try {
      await api.likePost(postId);
      setPosts(prevPosts => prevPosts.map(p => 
        p.id === postId ? { ...p, liked: !p.liked, likes_count: p.liked ? p.likes_count - 1 : p.likes_count + 1 } : p
      ));
    } catch (error) {
      console.error("Failed to like post", error);
    }
  };

  const value = {
    posts,
    loading,
    fetchFeed,
    createPost,
    likePost,
  };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};