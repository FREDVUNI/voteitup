export type Role = "SUPER_ADMIN" | "SCHOOL_ADMIN" | "VOTER";
export type CampaignStatus = "DRAFT" | "ACTIVE" | "CLOSED";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export type SubscriptionStatus = "ACTIVE" | "TRIALING" | "COMPLIMENTARY" | "CANCELED";

export interface SchoolPlanSummary {
  name: string;
  maxVoters: number | null;
  maxActiveCampaigns: number | null;
  blogEnabled: boolean;
  messagingEnabled: boolean;
}

export interface School {
  id: number;
  name: string;
  slug: string;
  subscriptionStatus?: SubscriptionStatus;
  expiresAt?: string | null;
  isExpired?: boolean;
  plan: SchoolPlanSummary | null;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  school: School | null;
}

export interface Plan {
  id: number;
  name: string;
  slug: string;
  priceCents: number;
  interval: "month" | "year";
  description: string | null;
  features: string[];
  isPopular: boolean;
  isDefault: boolean;
  maxVoters: number | null;
  maxActiveCampaigns: number | null;
  blogEnabled: boolean;
  messagingEnabled: boolean;
  sortOrder: number;
}

export interface PlatformSchool {
  id: number;
  name: string;
  slug: string;
  subscriptionStatus: SubscriptionStatus;
  expiresAt: string | null;
  isExpired: boolean;
  createdAt: string;
  plan: {
    id: number;
    name: string;
    maxVoters: number | null;
    maxActiveCampaigns: number | null;
  };
  voterCount: number;
  activeCampaignCount: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  readAt: string | null;
  createdAt: string;
}

export interface Campaign {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  status: CampaignStatus;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  _count?: { polls: number };
}

export interface PollOption {
  id: number;
  label: string;
  _count?: { votes: number };
}

export interface Poll {
  id: number;
  question: string;
  createdAt: string;
  campaignId?: number;
  campaign?: { id: number; slug: string; title: string; status: CampaignStatus };
  options: PollOption[];
  myVoteOptionId?: number | null;
}

export interface CampaignDetail extends Campaign {
  polls: Poll[];
}

export interface PollResults {
  pollId: number;
  question: string;
  totalVotes: number;
  options: { id: number; label: string; votes: number; percentage: number }[];
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImageUrl: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  author?: { name: string };
  _count?: { comments: number };
}

export interface CommentReactionSummary {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface Comment {
  id: number;
  content: string | null;
  attachmentUrl: string | null;
  createdAt: string;
  postId: number;
  authorId: number;
  author: { id: number; name: string; role: Role };
  reactions: CommentReactionSummary[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MentionableUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface MessageSender {
  id: number;
  name: string;
  role: Role;
}

export interface Message {
  id: number;
  body: string | null;
  attachmentUrl: string | null;
  createdAt: string;
  readAt: string | null;
  conversationId: number;
  senderId: number;
  sender: MessageSender;
}

export interface ConversationSummary {
  id: number;
  voter: { id: number; name: string; email: string };
  updatedAt: string;
  lastMessage: Message | null;
  unreadCount: number;
}

export interface SupportConversationSummary {
  id: number;
  school: { id: number; name: string; slug: string };
  updatedAt: string;
  lastMessage: Message | null;
  unreadCount: number;
}

export interface DirectoryPeer {
  id: number;
  name: string;
  email: string;
}

export interface DirectConversationSummary {
  id: number;
  peer: DirectoryPeer;
  updatedAt: string;
  lastMessage: Message | null;
  unreadCount: number;
}

export interface Voter {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface PlatformUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  school: { id: number; name: string; slug: string } | null;
}

export interface PlatformStats {
  totalSchools: number;
  totalUsers: number;
  usersByRole: Record<Role, number>;
  totalCampaigns: number;
  campaignsByStatus: Record<CampaignStatus, number>;
  totalPolls: number;
  totalVotes: number;
  blogPosts: { published: number; draft: number };
  signupsByDay: { date: string; count: number }[];
  topSchools: {
    id: number;
    name: string;
    users: number;
    campaigns: number;
    posts: number;
  }[];
}

export interface RevenueReport {
  mrrCents: number;
  arrCents: number;
  schoolsByStatus: Record<SubscriptionStatus, number>;
  schoolsByPlan: { planId: number; planName: string; count: number }[];
  upcomingExpirations: {
    id: number;
    name: string;
    subscriptionStatus: SubscriptionStatus;
    planName: string;
    expiresAt: string | null;
    isExpired: boolean;
  }[];
}

export interface GrowthReport {
  days: number;
  signupsByDay: { date: string; count: number }[];
  votesByDay: { date: string; count: number }[];
}

export interface ReportCampaign {
  id: number;
  title: string;
  status: CampaignStatus;
  schoolName: string;
  pollCount: number;
  voteCount: number;
  createdAt: string;
}

export type AnnouncementScope = "PLATFORM" | "SCHOOL";

export interface Announcement {
  id: number;
  title: string;
  body: string;
  scope: AnnouncementScope;
  createdAt: string;
  authorName: string;
  isMine: boolean;
  canManage: boolean;
  isDismissed: boolean;
}
