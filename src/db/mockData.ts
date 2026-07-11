// ============================================================
//  E+ AGENCY — Mock / Seed Data
//  NOTE: All creator data has been cleared for privacy.
//        Real creators register through the platform.
//        Staff accounts below are internal demo accounts only.
// ============================================================

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'admin' | 'operator' | 'marketing' | 'creator';
  avatar: string;
}

export interface CreatorNote {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface MonthlyMetric {
  month: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  followers: number;
}

export interface CreatorProfile {
  id: string;
  userId: string;
  name: string;
  username: string;
  email: string;
  category: string;
  status: 'active' | 'inactive' | 'new';
  operatorId: string;
  joinedDate: string;
  bio: string;
  portfolioUrl: string;
  avatarUrl?: string;
  platforms: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
    facebook?: string;
    linkedin?: string;
  };
  metrics: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    engagementRate: number;
    monthlyHistory: MonthlyMetric[];
  };
  notes: CreatorNote[];
}

export interface Campaign {
  id: string;
  brand: string;
  name: string;
  budget: number;
  assignedCreatorIds: string[];
  deliverables: string;
  dueDate: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
}

export interface ContentDraft {
  id: string;
  creatorId: string;
  title: string;
  platform: 'instagram' | 'tiktok' | 'youtube' | 'facebook';
  type: 'video' | 'reel' | 'image';
  status: 'draft' | 'submitted' | 'reviewing' | 'approved' | 'rejected' | 'published';
  submittedAt?: string;
  fileUrl?: string;
  caption: string;
  operatorFeedback?: string;
  publishedUrl?: string;
}

export interface Applicant {
  id: string;
  name: string;
  username: string;
  email: string;
  category: string;
  platforms: string[];
  status: 'applied' | 'interview' | 'approved' | 'rejected';
  appliedDate: string;
  bio: string;
}

export interface Notification {
  id: string;
  text: string;
  type: 'creator' | 'campaign' | 'content' | 'recruitment' | 'payment';
  timestamp: string;
  read: boolean;
  link?: string;
}

// ─────────────────────────────────────────────────────────────
//  INTERNAL STAFF — Admin, Operators, Marketing
//  (No creator accounts — creators register via the auth system)
// ─────────────────────────────────────────────────────────────
export const defaultUsers: User[] = [
  // ── Admin ──
  {
    id: 'u-admin-1',
    username: 'admin',
    name: 'E+ Admin',
    email: 'admin@eplus.agency',
    role: 'admin',
    avatar: 'https://ui-avatars.com/api/?name=E%2B+Admin&background=8b5cf6&color=fff&size=150'
  },
  // ── Operators ──
  {
    id: 'u-op-1',
    username: 'operator_1',
    name: 'Operator 1',
    email: 'operator1@eplus.agency',
    role: 'operator',
    avatar: 'https://ui-avatars.com/api/?name=Operator+1&background=06b6d4&color=fff&size=150'
  },
  {
    id: 'u-op-2',
    username: 'operator_2',
    name: 'Operator 2',
    email: 'operator2@eplus.agency',
    role: 'operator',
    avatar: 'https://ui-avatars.com/api/?name=Operator+2&background=06b6d4&color=fff&size=150'
  },
  {
    id: 'u-op-3',
    username: 'operator_3',
    name: 'Operator 3',
    email: 'operator3@eplus.agency',
    role: 'operator',
    avatar: 'https://ui-avatars.com/api/?name=Operator+3&background=06b6d4&color=fff&size=150'
  },
  // ── Marketing / Recruitment ──
  {
    id: 'u-mkt-1',
    username: 'recruiter_1',
    name: 'Recruiter 1',
    email: 'recruiter1@eplus.agency',
    role: 'marketing',
    avatar: 'https://ui-avatars.com/api/?name=Recruiter+1&background=10b981&color=fff&size=150'
  },
  {
    id: 'u-mkt-2',
    username: 'recruiter_2',
    name: 'Recruiter 2',
    email: 'recruiter2@eplus.agency',
    role: 'marketing',
    avatar: 'https://ui-avatars.com/api/?name=Recruiter+2&background=10b981&color=fff&size=150'
  },
];

// ─────────────────────────────────────────────────────────────
//  CREATORS — Empty by default.
//  Creators are registered via the Creator Auth Portal.
//  Populate through: Admin → Add User, or Creator → Register.
// ─────────────────────────────────────────────────────────────
export const defaultCreators: CreatorProfile[] = [];

// ─────────────────────────────────────────────────────────────
//  CAMPAIGNS — Add your real brand campaigns below.
//  Creator IDs will be assigned once real creators register.
// ─────────────────────────────────────────────────────────────
export const defaultCampaigns: Campaign[] = [
  {
    id: 'cmp-demo-1',
    brand: 'Brand Name',
    name: 'Campaign Template',
    budget: 10000,
    assignedCreatorIds: [],
    deliverables: 'To be defined after creator assignment.',
    dueDate: '2026-09-01',
    status: 'planning'
  }
];

// ─────────────────────────────────────────────────────────────
//  CONTENT DRAFTS — Empty by default.
//  Populated when creators submit content through the platform.
// ─────────────────────────────────────────────────────────────
export const defaultContentDrafts: ContentDraft[] = [];

// ─────────────────────────────────────────────────────────────
//  APPLICATIONS — Empty by default.
//  Filled via the Marketing recruitment pipeline.
// ─────────────────────────────────────────────────────────────
export const defaultApplicants: Applicant[] = [];

// ─────────────────────────────────────────────────────────────
//  SYSTEM NOTIFICATIONS
// ─────────────────────────────────────────────────────────────
export const defaultNotifications: Notification[] = [
  {
    id: 'nt-system-1',
    text: 'Welcome to E+ Agency Dashboard. System initialized successfully.',
    type: 'creator',
    timestamp: new Date().toISOString(),
    read: false
  },
  {
    id: 'nt-system-2',
    text: 'Creator registration portal is live. Share the link with your influencers.',
    type: 'recruitment',
    timestamp: new Date().toISOString(),
    read: false
  }
];
