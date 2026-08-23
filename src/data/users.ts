import { generateAvatar } from '../utils/avatar';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatar: string;
  preferences: {
    notifications: boolean;
    emailUpdates: boolean;
    theme: 'light' | 'dark';
  };
}

// Demo users with generic credentials for development
export const users: User[] = [
  {
    id: '1',
    name: 'Tony',
    email: 'tony@sticky.com',
    password: 'password123',
    avatar: generateAvatar('Tony'),
    preferences: {
      notifications: true,
      emailUpdates: true,
      theme: 'light',
    },
  },
  {
    id: '2',
    name: 'Moe',
    email: 'moe@sticky.com',
    password: 'password123',
    avatar: generateAvatar('Moe'),
    preferences: {
      notifications: true,
      emailUpdates: false,
      theme: 'dark',
    },
  },
  {
    id: '3',
    name: 'Admin',
    email: 'admin@sticky.com',
    password: 'password123',
    avatar: generateAvatar('Admin'),
    preferences: {
      notifications: true,
      emailUpdates: true,
      theme: 'light',
    },
  },
];