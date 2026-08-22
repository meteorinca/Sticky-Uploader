import { Sticky } from '../types';

// Helper function to create ISO dates relative to now
const daysAgoIso = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

// Public stickies for the homepage & community
export const publicStickies: Sticky[] = [
  {
    id: 'pub1',
    imageUrl: 'https://picsum.photos/seed/sticky1/600/400',
    color: 'yellow',
    createdAt: daysAgoIso(2),
    votes: 42,
    userVote: null,
    activeArticleId: 'art-gemini-v2',
    author: {
      id: '1',
      name: 'Tony',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tony',
    },
    articles: [
      {
        id: 'art-gemini-v2',
        versionName: 'GeminiV2',
        content: `# Quick Tip: JavaScript Arrays (GeminiV2 Analysis)

Use \`Array.from()\` to create arrays from array-like objects with map functions:

\`\`\`js
const unique = Array.from(new Set([1, 2, 2, 3, 4]));
console.log(unique); // [1, 2, 3, 4]

// Generate sequence of numbers
const range = Array.from({ length: 5 }, (_, i) => i * 10);
console.log(range); // [0, 10, 20, 30, 40]
\`\`\`

### GeminiV2 Optimization Notes
- \`Array.from()\` has an optional secondary mapping parameter which eliminates the need for an intermediate \`.map()\` call.
- Saves memory overhead on massive data structures!`,
        createdAt: daysAgoIso(2),
        authorName: 'Tony',
      },
      {
        id: 'art-moe-v5',
        versionName: 'MoeV5',
        content: `# MoeV5 Deep Dive: Array Allocation Inefficiencies

When dealing with megabytes of array items in JavaScript:

1. **Avoid sparse arrays**: Engine switches to dictionary mode.
2. **Pre-allocate typed arrays** for binary/image streams:
\`\`\`ts
const buffer = new Float64Array(10000);
\`\`\`
3. **Use in-place mutations** in performance hot-paths instead of spreading (\`[...arr]\`).

> *Pro tip from MoeV5 model architecture:* Always benchmark V8 hidden classes when copying objects.`,
        createdAt: daysAgoIso(1),
        authorName: 'Moe',
      },
      {
        id: 'art-draft-v1',
        versionName: 'Original Draft',
        content: `# JS Arrays Basics

\`\`\`js
Array.from("hello") // ["h","e","l","l","o"]
\`\`\`

A simple array creation helper.`,
        createdAt: daysAgoIso(3),
        authorName: 'Tony',
      },
    ],
  },
  {
    id: 'pub2',
    imageUrl: 'https://picsum.photos/seed/sticky2/600/400',
    color: 'pink',
    createdAt: daysAgoIso(1),
    votes: 28,
    userVote: null,
    activeArticleId: 'art-react-moev5',
    author: {
      id: '2',
      name: 'Moe',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=moe',
    },
    articles: [
      {
        id: 'art-react-moev5',
        versionName: 'MoeV5',
        content: `# React 18 & 19 Architecture Guide (MoeV5 Edition)

Key best practices for production-grade React apps:

1. **Use Concurrent Features Wisely**: Wrap expensive updates in \`useTransition\` to keep typing and mouse gestures responsive at 120 FPS.
2. **Avoid Re-render Cascades**: Separate fast-updating transient state (cursors, scroll positions) from root component state.
3. **Offload Large Payloads**: Use IndexedDB instead of localStorage to prevent main-thread JSON serialization locks.
4. **Memoize Complex Trees**: Use \`React.memo\` with custom comparators for cards rendering Markdown.

\`\`\`tsx
const MemoizedSticky = React.memo(StickyCard, (prev, next) => {
  return prev.sticky.id === next.sticky.id && prev.sticky.updatedAt === next.sticky.updatedAt;
});
\`\`\``,
        createdAt: daysAgoIso(1),
        authorName: 'Moe',
      },
      {
        id: 'art-react-geminiv2',
        versionName: 'GeminiV2',
        content: `# React Best Practices (GeminiV2 Summary)

- Keep state localized to the smallest sub-tree.
- Avoid large inline arrow functions in tight list rendering loops.
- Handle image decoding asynchronously: \`decoding="async"\`.`,
        createdAt: daysAgoIso(2),
        authorName: 'Gemini Agent',
      },
    ],
  },
  {
    id: 'pub3',
    imageUrl: 'https://picsum.photos/seed/sticky3/600/400',
    color: 'blue',
    createdAt: daysAgoIso(3),
    votes: 35,
    userVote: null,
    activeArticleId: 'art-git-geminiv2',
    author: {
      id: '3',
      name: 'Admin',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    },
    articles: [
      {
        id: 'art-git-geminiv2',
        versionName: 'GeminiV2',
        content: `# Git Commands Cheatsheet (GeminiV2)

\`\`\`bash
# Stash untracked and modified files with a label
git stash push -u -m "WIP: multi-article export/import"

# Interactive rebase of last 4 commits
git rebase -i HEAD~4

# Cherry-pick commit with reference
git cherry-pick -x <commit-hash>
\`\`\`

Save this cheatsheet for efficient team collaboration! 📝`,
        createdAt: daysAgoIso(3),
        authorName: 'Admin',
      },
      {
        id: 'art-git-moev5',
        versionName: 'MoeV5',
        content: `# MoeV5 Advanced Git Workflow

- **Atomic Commits**: Each commit represents one self-contained, working unit.
- **Git Worktrees**: Work on multiple branches simultaneously without stash conflicts:
\`\`\`bash
git worktree add ../feature-branch feature/export-import
\`\`\``,
        createdAt: daysAgoIso(2),
        authorName: 'Moe',
      },
    ],
  },
  {
    id: 'pub4',
    imageUrl: 'https://picsum.photos/seed/sticky4/600/400',
    color: 'green',
    createdAt: daysAgoIso(4),
    votes: 21,
    userVote: null,
    activeArticleId: 'art-css-gemini',
    author: {
      id: '1',
      name: 'Tony',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tony',
    },
    articles: [
      {
        id: 'art-css-gemini',
        versionName: 'GeminiV2',
        content: `# CSS Grid vs Modern Subgrid (GeminiV2)

- **Grid**: 2D layouts (rows & columns) with implicit tracks.
- **Subgrid**: Inherit track sizing from parent grids for seamless alignment across nested components!

\`\`\`css
.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}
\`\`\``,
        createdAt: daysAgoIso(4),
        authorName: 'Tony',
      },
    ],
  },
];

// User-specific initial stickies
export const userStickies: Record<string, Sticky[]> = {
  // Tony's stickies (User 1)
  '1': [
    {
      id: 'tony1',
      imageUrl: 'https://picsum.photos/seed/tony1/600/400',
      color: 'yellow',
      createdAt: daysAgoIso(1),
      votes: 0,
      activeArticleId: 'art-tony-proj-gemini',
      author: {
        id: '1',
        name: 'Tony',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tony',
      },
      articles: [
        {
          id: 'art-tony-proj-gemini',
          versionName: 'GeminiV2',
          content: `# Project Roadmap: Sticky Uploader 5000 (GeminiV2)

- [x] IndexedDB High-Capacity Storage Engine
- [x] Multi-Article Versioning with Dropdown Switcher
- [x] Bulk JSON Export & Import with Image Handling
- [ ] Real-time Firebase Firestore synchronization
- [ ] End-to-end encrypted sticky sharing

Target delivery: Next release cycle! 🚀`,
          createdAt: daysAgoIso(1),
          authorName: 'Tony',
        },
        {
          id: 'art-tony-proj-moe',
          versionName: 'MoeV5',
          content: `# MoeV5 System Review & Specs

- **Data format**: Standardized JSON with ISO 8601 timestamps and base64 image data.
- **Quota limits**: Handled via IndexedDB with up to 1GB+ browser allotment.
- **Version switching**: Dynamic article dropdown with instant preview and multi-tab authoring.`,
          createdAt: daysAgoIso(1),
          authorName: 'Moe',
        },
      ],
    },
    {
      id: 'tony2',
      imageUrl: 'https://picsum.photos/seed/tony2/600/400',
      color: 'pink',
      createdAt: daysAgoIso(2),
      votes: 0,
      activeArticleId: 'art-tony-meeting-v1',
      author: {
        id: '1',
        name: 'Tony',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tony',
      },
      articles: [
        {
          id: 'art-tony-meeting-v1',
          versionName: 'GeminiV2',
          content: `# Meeting Notes: Architecture Review

1. **Export/Import Requirements**: Must handle large backups containing MBs of base64 images without crashing UI.
2. **Multi-Article UX**: Users can toggle between versions like \`GeminiV2\` and \`MoeV5\` via an intuitive dropdown.
3. **Firebase Alignment**: Ensure all data models map 1-to-1 with Firestore collections.`,
          createdAt: daysAgoIso(2),
          authorName: 'Tony',
        },
      ],
    },
  ],

  // Moe's stickies (User 2)
  '2': [
    {
      id: 'moe1',
      imageUrl: 'https://picsum.photos/seed/moe1/600/400',
      color: 'blue',
      createdAt: daysAgoIso(1),
      votes: 0,
      activeArticleId: 'art-moe-bugs-moev5',
      author: {
        id: '2',
        name: 'Moe',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=moe',
      },
      articles: [
        {
          id: 'art-moe-bugs-moev5',
          versionName: 'MoeV5',
          content: `# Bug Fixes & Inefficiency Resolution (MoeV5)

- **Fixed**: Cursor position re-rendering entire React component tree on every frame.
- **Fixed**: Unpersisted stickies being lost on browser page reload.
- **Fixed**: 5MB localStorage limit causing silent write failures.
- **Added**: Multi-article dropdown and version manager.`,
          createdAt: daysAgoIso(1),
          authorName: 'Moe',
        },
        {
          id: 'art-moe-bugs-gemini',
          versionName: 'GeminiV2',
          content: `# GeminiV2 Diagnostic Summary

Performance profile shows significant speedup with memoized markdown cards and direct requestAnimationFrame cursor transformations.`,
          createdAt: daysAgoIso(1),
          authorName: 'Gemini Agent',
        },
      ],
    },
    {
      id: 'moe2',
      imageUrl: 'https://picsum.photos/seed/moe2/600/400',
      color: 'green',
      createdAt: daysAgoIso(3),
      votes: 0,
      activeArticleId: 'art-moe-learning',
      author: {
        id: '2',
        name: 'Moe',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=moe',
      },
      articles: [
        {
          id: 'art-moe-learning',
          versionName: 'GeminiV2',
          content: `# Learning Resources: High-Performance Web Apps

- **IndexedDB**: Asynchronous binary storage and transactions.
- **Web Workers**: Offload heavy JSON parsing / export streaming.
- **CSS GPU Acceleration**: \`transform: translate3d()\` and \`will-change\`.`,
          createdAt: daysAgoIso(3),
          authorName: 'Moe',
        },
      ],
    },
  ],

  // Admin's stickies (User 3)
  '3': [
    {
      id: 'admin1',
      imageUrl: 'https://picsum.photos/seed/admin1/600/400',
      color: 'yellow',
      createdAt: daysAgoIso(1),
      votes: 0,
      activeArticleId: 'art-admin-ops',
      author: {
        id: '3',
        name: 'Admin',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      },
      articles: [
        {
          id: 'art-admin-ops',
          versionName: 'GeminiV2',
          content: `# System Operations & Backup Policy (GeminiV2)

- Regular automatic client-side backups using JSON Export.
- Seamless multi-device import with merge and overwrite conflict resolution.
- Firebase integration ready.`,
          createdAt: daysAgoIso(1),
          authorName: 'Admin',
        },
        {
          id: 'art-admin-moev5',
          versionName: 'MoeV5',
          content: `# MoeV5 Security & Integrity Review

- Schema validation on all imported JSON payloads.
- XSS prevention on markdown rendering via safe react-markdown pipelines.`,
          createdAt: daysAgoIso(1),
          authorName: 'Admin',
        },
      ],
    },
  ],
};