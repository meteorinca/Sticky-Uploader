import React, { createContext, useContext, useState } from 'react';
import { users, User } from '../data/users';
import { generateAvatar } from '../utils/avatar';

interface UserContextType {
  user: User | null;
  updateUser: (updates: Partial<User>) => void;
  login: (email: string, password?: string) => boolean;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const login = (email: string, password?: string): boolean => {
    // Check demo users
    const foundUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('user', JSON.stringify(foundUser));
      return true;
    }

    // Allow quick dev signup with any valid email
    if (email && email.includes('@')) {
      const name = email.split('@')[0];
      const newUser: User = {
        id: `user-${Date.now()}`,
        name: name,
        email: email,
        avatar: generateAvatar(name),
        preferences: {
          notifications: true,
          emailUpdates: true,
          theme: 'light',
        },
      };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <UserContext.Provider value={{ user, updateUser, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};