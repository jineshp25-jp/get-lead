import { User, Channel, DirectMessage, Workspace } from './types';

export const WORKSPACES: Workspace[] = [
  { id: '1', name: 'Getlead HQ', logo: 'GL', slug: 'getlead' },
  { id: '2', name: 'Sales Team', logo: 'ST', slug: 'sales' },
  { id: '3', name: 'Acme Corp', logo: 'AC', slug: 'acme' },
];

export const CURRENT_USER: User = {
  id: 'me',
  name: 'Alex Rivers',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=faces',
  status: 'online',
  email: 'alex@getlead.com',
  role: 'Senior Product Designer'
};

export const CHANNELS: Channel[] = [
  { id: 'c1', name: 'general', type: 'public', memberCount: 124, topic: 'Company-wide announcements and general chat' },
  { id: 'c2', name: 'marketing-campaign', type: 'public', memberCount: 45, topic: 'Q4 Marketing strategy & assets', unreadCount: 3 },
  { id: 'c3', name: 'product-design', type: 'private', memberCount: 12, topic: 'UI/UX explorations and feedback', hasMention: true },
  { id: 'c4', name: 'engineering', type: 'public', memberCount: 88, topic: 'Technical debt and sprint planning' },
  { id: 'c5', name: 'hiring', type: 'private', memberCount: 8 },
];

export const DIRECT_MESSAGES: DirectMessage[] = [
  {
    id: 'dm1',
    user: { id: 'u1', name: 'Sarah Chen', status: 'online', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=32&h=32&fit=crop&crop=faces', email: 'sarah@nexus.com' },
    unreadCount: 2
  },
  {
    id: 'dm2',
    user: { id: 'u2', name: 'James Wilson', status: 'away', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=faces', email: 'james@nexus.com' }
  },
  {
    id: 'dm3',
    user: { id: 'u3', name: 'Mina Sato', status: 'busy', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=faces', email: 'mina@nexus.com' }
  },
];
