import React, { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../api';
import { useAuth } from './AuthContext';

const GroupContext = createContext<any>(null);

export const useGroups = () => {
  return useContext(GroupContext);
};

export const GroupProvider: React.FC = ({ children }) => {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.getGroups();
      setGroups(data);
    } catch (error) {
      console.error("Failed to fetch groups", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createGroup = async (groupData: any) => {
    try {
      const { data } = await api.createGroup(groupData);
      setGroups(prevGroups => [data, ...prevGroups]);
    } catch (error) {
      console.error("Failed to create group", error);
    }
  };

  const getGroup = async (groupId: string) => {
    try {
      const { data } = await api.getGroup(groupId);
      return data;
    } catch (error) {
      console.error("Failed to fetch group", error);
    }
  };

  const joinGroup = async (groupId: string) => {
    try {
      await api.joinGroup(groupId);
    } catch (error) {
      console.error("Failed to join group", error);
    }
  };

  const value = {
    groups,
    loading,
    fetchGroups,
    createGroup,
    getGroup,
    joinGroup,
  };

  return (
    <GroupContext.Provider value={value}>
      {children}
    </GroupContext.Provider>
  );
};