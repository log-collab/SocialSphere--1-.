export type User = {
  id: string;
  username: string;
  email: string;
  profile: UserProfile;
  followers: string[];
  following: string[];
  friends: string[];
  groups: string[];
  pages: string[];
  posts: string[];
  reels: string[];
  stories: string[];
  savedPosts: string[];
  collections: Collection[];
  isVerified: boolean;
  isCreator: boolean;
  isBusiness: boolean;
  professionalMode: boolean;
  avatar: string;
  customUrl: string;
  twoFactorEnabled: boolean;
  passwordlessEnabled: boolean;
  blockchainIdentity?: string;
  privacySettings: PrivacySettings;
  notificationSettings: NotificationSettings;
  createdAt: Date;
  updatedAt: Date;
};

export type UserProfile = {
  userId: string;
  bio: string;
  location: string;
  website: string;
  theme: ProfileTheme;
  banner: string;
};

export type ProfileTheme = {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  font: string;
};

export type PrivacySettings = {
  profileVisibility: 'public' | 'friends' | 'private';
  contentVisibility: 'public' | 'friends' | 'custom';
  allowFollows: boolean;
  allowFriendRequests: boolean;
  allowMessages: 'public' | 'friends' | 'none';
};

export type NotificationSettings = {
  pushNotifications: boolean;
  smartNotifications: boolean;
  doNotDisturb: boolean;
  mentionNotifications: boolean;
  commentNotifications: boolean;
  likeNotifications: boolean;
};

export type Post = {
  id: string;
  authorId: string;
  type: 'text' | 'image' | 'video' | 'poll' | 'qa' | 'blog' | 'repost' | 'quote';
  content: string;
  media?: Media[];
  poll?: Poll;
  qa?: QA;
  parentPostId?: string;
  threadedPostIds?: string[];
  hashtags: string[];
  mentions: string[];
  likes: string[];
  comments: Comment[];
  reposts: string[];
  quoteReposts: string[];
  shares: number;
  views: number;
  isEdited: boolean;
  isPinned: boolean;
  visibility: 'public' | 'friends' | 'private' | 'group';
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type Media = {
  url: string;
  type: 'image' | 'video';
  altText?: string;
  arFilters?: string[];
  aiFilters?: string[];
};

export type Poll = {
  options: PollOption[];
  endsAt: Date;
};

export type PollOption = {
  id: string;
  text: string;
  votes: string[];
};

export type QA = {
  question: string;
  answers: Answer[];
};

export type Answer = {
  id: string;
  authorId: string;
  answer: string;
  upvotes: string[];
  createdAt: Date;
};

export type Comment = {
  id: string;
  authorId: string;
  content: string;
  likes: string[];
  upvotes: number;
  downvotes: number;
  replies: Comment[];
  createdAt: Date;
};

export type Story = {
  id: string;
  authorId: string;
  media: Media;
  viewers: string[];
  expiresAt: Date;
  createdAt: Date;
};

export type Reel = {
  id: string;
  authorId: string;
  videoUrl: string;
  caption: string;
  likes: string[];
  comments: Comment[];
  shares: number;
  views: number;
  music?: Music;
  createdAt: Date;
};

export type Music = {
  id: string;
  title: string;
  artist: string;
  url: string;
};

export type Collection = {
  id: string;
  name: string;
  posts: string[];
};

export type Group = {
  id: string;
  name: string;
  description: string;
  members: string[];
  admins: string[];
  posts: string[];
  privacy: 'public' | 'private' | 'secret';
  isTemporary: boolean;
  expiresAt?: Date;
  createdAt: Date;
};

export type Page = {
  id: string;
  name: string;
  description: string;
  followers: string[];
  admins: string[];
  posts: string[];
  isVerified: boolean;
  createdAt: Date;
};

export type Message = {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'sticker' | 'gif';
  reactions: Reaction[];
  isRead: boolean;
  isEncrypted: boolean;
  selfDestructsAt?: Date;
  createdAt: Date;
};

export type Reaction = {
  emoji: string;
  userId: string;
};

export type Chat = {
  id: string;
  participants: string[];
  isGroupChat: boolean;
  groupAdmins?: string[];
  groupName?: string;
  messages: Message[];
  createdAt: Date;
};

export type LiveStream = {
  id: string;
  hostId: string;
  title: string;
  viewers: string[];
  donations: Donation[];
  shoppingItems: MarketplaceItem[];
  coHosts: string[];
  isCoHosted: boolean;
  watchParty: boolean;
  createdAt: Date;
};

export type AudioRoom = {
  id: string;
  hostId: string;
  title: string;
  listeners: string[];
  speakers: string[];
  createdAt: Date;
};

export type Event = {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  location: string;
  startTime: Date;
  endTime: Date;
  rsvps: string[];
  createdAt: Date;
};

export type MarketplaceItem = {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  images: string[];
  location: string;
  createdAt: Date;
};

export type Job = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  location: string;
  salary: string;
  createdAt: Date;
};

export type Analytics = {
  views: number;
  reach: number;
  engagement: number;
  audienceDemographics: {
    age: Record<string, number>;
    gender: Record<string, number>;
    location: Record<string, number>;
  };
};

export type Donation = {
  id: string;
  donatorId: string;
  receiverId: string;
  amount: number;
  currency: string;
  message?: string;
  createdAt: Date;
};

export type Subscription = {
  id: string;
  subscriberId: string;
  creatorId: string;
  tier: string;
  amount: number;
  currency: string;
  createdAt: Date;
};

export type InAppCurrency = {
  userId: string;
  balance: number;
};

export type Nft = {
  id: string;
  ownerId: string;
  tokenId: string;
  contractAddress: string;
  metadataUrl: string;
};

export type Ad = {
  id: string;
  advertiserId: string;
  content: string;
  targetAudience: any;
  createdAt: Date;
};

export type Game = {
  id: string;
  title: string;
  url: string;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
};

export type UserBadge = {
  userId: string;
  badgeId: string;
  unlockedAt: Date;
};

export type VirtualSpace = {
  id: string;
  name: string;
  participants: string[];
  arObjects: any[];
};

export type Podcast = {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  episodes: PodcastEpisode[];
  createdAt: Date;
};

export type PodcastEpisode = {
  id: string;
  podcastId: string;
  title: string;
  audioUrl: string;
  duration: number;
  createdAt: Date;
};