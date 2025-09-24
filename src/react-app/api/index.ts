
import axios from 'axios';
import * as types from '../../shared/types';

const apiClient = axios.create({
  baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const register = (data: any) => apiClient.post('/auth/register', data);
export const login = (data: any) => apiClient.post('/auth/login', data);
export const passwordlessLogin = (data: any) => apiClient.post('/auth/passwordless-login', data);
export const verify2FA = (data: any) => apiClient.post('/auth/2fa', data);

// User
export const getUser = (id: string) => apiClient.get(`/users/${id}`);
export const updateUserProfile = (data: any) => apiClient.put('/users/profile', data);
export const followUser = (id: string) => apiClient.post(`/users/follow`, { id });
export const getFollowers = (id: string) => apiClient.get(`/users/${id}/followers`);
export const getFollowing = (id: string) => apiClient.get(`/users/${id}/following`);
export const getFriends = (id: string) => apiClient.get(`/users/${id}/friends`);
export const sendFriendRequest = (id: string) => apiClient.post(`/users/friend-request`, { id });
export const exportUserData = () => apiClient.get('/users/data-export');
export const deleteUserAccount = () => apiClient.delete('/users/account');

// Posts
export const createPost = (data: any) => apiClient.post('/posts', data);
export const getFeed = () => apiClient.get('/posts/feed');
export const getPost = (id: string) => apiClient.get(`/posts/${id}`);
export const likePost = (id: string) => apiClient.post(`/posts/${id}/like`);
export const repostPost = (id: string) => apiClient.post(`/posts/${id}/repost`);
export const quotePost = (id: string, data: any) => apiClient.post(`/posts/${id}/quote`, data);
export const bookmarkPost = (id: string) => apiClient.post(`/posts/${id}/bookmark`);
export const getSavedPosts = () => apiClient.get('/posts/saved');
export const schedulePost = (data: any) => apiClient.post('/posts/scheduled', data);
export const getDrafts = () => apiClient.get('/posts/drafts');

// Comments
export const createComment = (postId: string, data: any) => apiClient.post(`/posts/${postId}/comments`, data);
export const getComments = (postId: string) => apiClient.get(`/posts/${postId}/comments`);
export const upvoteComment = (id: string) => apiClient.post(`/comments/${id}/upvote`);
export const downvoteComment = (id: string) => apiClient.post(`/comments/${id}/downvote`);

// Stories
export const createStory = (data: any) => apiClient.post('/stories', data);
export const getStories = () => apiClient.get('/stories');
export const viewStory = (id: string) => apiClient.post(`/stories/${id}/view`);

// Reels
export const createReel = (data: any) => apiClient.post('/reels', data);
export const getReels = () => apiClient.get('/reels');

// Live Streaming
export const createLiveStream = (data: any) => apiClient.post('/livestreams', data);
export const getLiveStreams = () => apiClient.get('/livestreams');
export const donateToLiveStream = (id: string, data: any) => apiClient.post(`/livestreams/${id}/donations`, data);

// Audio Rooms
export const createAudioRoom = (data: any) => apiClient.post('/audiorooms', data);
export const getAudioRooms = () => apiClient.get('/audiorooms');

// Groups
export const createGroup = (data: any) => apiClient.post('/groups', data);
export const getGroups = () => apiClient.get('/groups');
export const getGroup = (id: string) => apiClient.get(`/groups/${id}`);
export const joinGroup = (id: string) => apiClient.post(`/groups/${id}/join`);

// Pages
export const createPage = (data: any) => apiClient.post('/pages', data);
export const getPages = () => apiClient.get('/pages');
export const getPage = (id: string) => apiClient.get(`/pages/${id}`);

// Messaging
export const sendMessage = (data: any) => apiClient.post('/messages', data);
export const getMessages = (chatId: string) => apiClient.get(`/messages/${chatId}`);
export const getConversations = () => apiClient.get('/conversations');
export const startVideoCall = (chatId: string) => apiClient.post('/messages/video-call', { chatId });
export const startVoiceCall = (chatId: string) => apiClient.post('/messages/voice-call', { chatId });

// Search
export const search = (query: string) => apiClient.get(`/search?q=${query}`);
export const getTrending = () => apiClient.get('/trending');

// Events
export const createEvent = (data: any) => apiClient.post('/events', data);
export const getEvents = () => apiClient.get('/events');
export const rsvpToEvent = (id: string) => apiClient.post(`/events/${id}/rsvp`);

// Marketplace
export const createMarketplaceItem = (data: any) => apiClient.post('/marketplace', data);
export const getMarketplaceItems = () => apiClient.get('/marketplace');

// Jobs
export const createJob = (data: any) => apiClient.post('/jobs', data);
export const getJobs = () => apiClient.get('/jobs');

// Monetization
export const tipUser = (data: any) => apiClient.post('/monetization/tipping', data);
export const subscribeToUser = (data: any) => apiClient.post('/monetization/subscriptions', data);
export const getMonetizationAnalytics = () => apiClient.get('/monetization/analytics');

// Gamification
export const getBadges = () => apiClient.get('/gamification/badges');
export const getLeaderboard = () => apiClient.get('/gamification/leaderboard');

// AI
export const summarizePost = (id: string) => apiClient.post(`/ai/summarize`, { id });
export const generateArt = (data: any) => apiClient.post('/ai/generate-art', data);
export const getChatbotResponse = (message: string) => apiClient.get(`/ai/chatbot?message=${message}`);

// Moderation
export const reportContent = (data: any) => apiClient.post('/moderation/report', data);
export const blockUser = (id: string) => apiClient.post(`/moderation/block`, { id });
export const muteUser = (id: string) => apiClient.post(`/moderation/mute`, { id });
