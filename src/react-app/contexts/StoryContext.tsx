
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';
import { useAuth } from './AuthContext';

const StoryContext = createContext<any>(null);

export const useStories = () => {
  return useContext(StoryContext);
};

export const StoryProvider: React.FC = ({ children }) => {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStories = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.getStories();
      setStories(data);
    } catch (error) {
      console.error("Failed to fetch stories", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createStory = async (storyData: any) => {
    try {
      const { data } = await api.createStory(storyData);
      setStories(prevStories => [data, ...prevStories]);
    } catch (error) {
      console.error("Failed to create story", error);
    }
  };

  const viewStory = async (storyId: string) => {
    try {
      await api.viewStory(storyId);
    } catch (error) {
      console.error("Failed to view story", error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchStories();
    }
  }, [user, fetchStories]);

  const value = {
    stories,
    loading,
    fetchStories,
    createStory,
    viewStory,
  };

  return (
    <StoryContext.Provider value={value}>
      {children}
    </StoryContext.Provider>
  );
};
