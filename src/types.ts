export type StickyColor = 'yellow' | 'pink' | 'blue' | 'green' | 'purple' | 'orange';

export interface StickyAuthor {
  id: string;
  name: string;
  avatar: string;
}

export interface StickyArticle {
  id: string;
  versionName: string; // e.g., "GeminiV2", "MoeV5", "Draft v1", "Summary"
  content: string; // Markdown article content
  createdAt: string; // ISO 8601 timestamp for clean Firebase Firestore/JSON compatibility
  updatedAt?: string; // ISO 8601 timestamp
  authorName?: string;
}

export interface Sticky {
  id: string;
  title?: string;
  imageUrl?: string;
  articles: StickyArticle[];
  activeArticleId?: string; // ID of the currently selected article version
  content?: string; // Legacy single-content string for backward compatibility
  color: StickyColor;
  createdAt: string; // ISO 8601 timestamp
  updatedAt?: string;
  votes: number;
  userVote?: 'up' | 'down' | null;
  isPublic?: boolean;
  tags?: string[];
  author: StickyAuthor;
}

export interface StickyExportData {
  version: string;
  exportedAt: string;
  appName: string;
  stickiesCount: number;
  articlesCount: number;
  stickies: Sticky[];
}