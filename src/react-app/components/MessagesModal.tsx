import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Plus, Phone, Video, MoreVertical } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMessages } from '../contexts/MessageContext';
import VideoCallModal from './VideoCallModal';

interface MessagesModalProps {
  onClose: () => void;
}

export default function MessagesModal({ onClose }: MessagesModalProps) {
  const { user } = useAuth();
  const { conversations, messages, loadingConversations, loadingMessages, fetchConversations, fetchMessages, sendMessage } = useMessages();
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio'>('video');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id);
    }
  }, [selectedConversation, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageContent.trim() || !selectedConversation) return;

    await sendMessage(selectedConversation.other_user.id, newMessageContent);
    setNewMessageContent('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl w-full max-w-4xl h-96 border border-white/20 shadow-2xl flex">
        <div className="w-1/3 border-r border-white/20 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-white/20">
            <h3 className="font-semibold text-gray-800">Messages</h3>
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingConversations ? (
              <div className="p-4">Loading conversations...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-gray-500">No conversations yet</p>
              </div>
            ) : (
              conversations.map((conversation: any) => (
                <button
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-white/60 transition-colors text-left ${
                    selectedConversation?.id === conversation.id ? "bg-white/60" : ""
                  }`}
                >
                  <img
                    src={conversation.other_avatar_url || `https://ui-avatars.com/api/?name=${conversation.other_username}&background=random`}
                    alt={conversation.other_username}
                    className="w-12 h-12 rounded-full object-cover border border-white shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">
                      {conversation.other_username}
                    </p>
                    {conversation.last_message_content && (
                      <p className="text-sm text-gray-600 truncate">
                        {conversation.last_message_sender_id === user?.id ? "You: " : ""}
                        {conversation.last_message_content}
                      </p>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              <div className="flex items-center justify-between p-4 border-b border-white/20">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedConversation.other_avatar_url || `https://ui-avatars.com/api/?name=${selectedConversation.other_username}&background=random`}
                    alt={selectedConversation.other_username}
                    className="w-10 h-10 rounded-full object-cover border border-white shadow-sm"
                  />
                  <div>
                    <p className="font-medium text-gray-800">
                      {selectedConversation.other_username}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setCallType('audio');
                      setShowVideoCall(true);
                    }}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <Phone className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={() => {
                      setCallType('video');
                      setShowVideoCall(true);
                    }}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <Video className="w-5 h-5" />
                  </button>
                  
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMessages ? (
                    <div className="text-center">Loading messages...</div>
                ) : (
                    messages.map((message: any) => (
                    <div
                        key={message.id}
                        className={`flex ${message.sender_id === user?.id ? "justify-end" : "justify-start"}`}
                    >
                        <div
                        className={`max-w-xs px-4 py-2 rounded-2xl ${
                            message.sender_id === user?.id
                            ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                            : "bg-white/60 text-gray-800"
                        }`}
                        >
                        <p className="break-words">{message.content}</p>
                        <p className={`text-xs mt-1 ${
                            message.sender_id === user?.id ? "text-white/70" : "text-gray-500"
                        }`}>
                            {new Date(message.created_at).toLocaleTimeString()}
                        </p>
                        </div>
                    </div>
                    ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-white/20">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessageContent}
                    onChange={(e) => setNewMessageContent(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-white/60 border border-white/30 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    maxLength={1000}
                  />
                  <button
                    type="submit"
                    disabled={!newMessageContent.trim()}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="flex items-center justify-between mb-4">
                  <div></div>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-gray-500">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {showVideoCall && selectedConversation && (
        <VideoCallModal
          onClose={() => setShowVideoCall(false)}
          recipient={{
            id: selectedConversation.other_user.user_id,
            username: selectedConversation.other_user.username,
            display_name: selectedConversation.other_user.display_name || undefined,
            avatar_url: selectedConversation.other_user.avatar_url || undefined
          }}
          callType={callType}
        />
      )}
    </div>
  );
}