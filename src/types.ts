export type UserStatus = 'online' | 'away' | 'busy' | 'offline';

export interface User {
  id: string;
  name: string;
  avatar?: string;
  status: UserStatus;
  role?: string;
  email: string;
}

export interface Message {
  id: string;
  userId: string;
  destinationId: string; // ID of the channel or DM conversation
  content: string;
  timestamp: string;
  parentId?: string;
  reactions?: { emoji: string; count: number; users: string[] }[];
  threadCount?: number;
  isEdited?: boolean;
  isPinned?: boolean;
  attachments?: { type: 'file' | 'image' | 'audio'; name: string; size?: string; url?: string }[];
}

export interface Channel {
  id: string;
  name: string;
  type: 'public' | 'private';
  topic?: string;
  description?: string;
  memberCount: number;
  unreadCount?: number;
  hasMention?: boolean;
}

export interface DirectMessage {
  id: string;
  user: User;
  unreadCount?: number;
  lastMessage?: string;
}

export interface Workspace {
  id: string;
  name: string;
  logo: string;
  slug: string;
}
