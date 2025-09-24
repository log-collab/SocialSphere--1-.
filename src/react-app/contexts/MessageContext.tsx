import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';
import { useAuth } from './AuthContext';

const MessageContext = createContext<any>(null);

export const useMessages = () => {
  return useContext(MessageContext);
};

export const MessageProvider: React.FC = ({ children }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      setLoadingConversations(true);
      const { data } = await api.getConversations();
      setConversations(data);
    } catch (error) {
      console.error("Failed to fetch conversations", error);
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const fetchMessages = useCallback(async (chatId: string) => {
    try {
      setLoadingMessages(true);
      const { data } = await api.getMessages(chatId);
      setMessages(data);
    } catch (error) {
      console.error("Failed to fetch messages", error);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const sendMessage = async (recipientId: string, content: string) => {
    try {
      const { data } = await api.sendMessage({ recipientId, content });
      // After sending, refresh conversations and messages for the selected chat
      fetchConversations();
      if (data.conversation_id) {
        fetchMessages(data.conversation_id);
      }
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user, fetchConversations]);

  const value = {
    conversations,
    messages,
    loadingConversations,
    loadingMessages,
    fetchConversations,
    fetchMessages,
    sendMessage,
  };

  return (
    <MessageContext.Provider value={value}>
      {children}
    </MessageContext.Provider>
  );
};