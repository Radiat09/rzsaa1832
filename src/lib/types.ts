// Shared domain types for the Rangpur Zilla School Alumni Association frontend.
// These mirror the REST API contract exposed by the separate Node/Express service.

export type UUID = string;
export type ISODate = string;

export type Role = "member" | "moderator" | "committee_admin" | "super_admin";

export type MembershipStatus =
  | "unregistered"
  | "pending_verification"
  | "verified_unpaid"
  | "active"
  | "expired"
  | "rejected";

export interface User {
  id: UUID;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  memberId?: string;
  sscBatch?: number;
  profession?: string;
  organization?: string;
  location?: string;
  avatarUrl?: string;
  bio?: string;
  directoryVisible: boolean;
  membershipStatus: MembershipStatus;
  membershipExpiresAt?: ISODate;
  createdAt: ISODate;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

export interface AlumniProfile {
  id: UUID;
  fullName: string;
  sscBatch: number;
  profession: string;
  organization?: string;
  location: string;
  avatarUrl?: string;
  memberId: string;
}

export interface CommitteeMember {
  id: UUID;
  fullName: string;
  position: string;
  sscBatch: number;
  photoUrl?: string;
  termStart: ISODate;
  termEnd: ISODate;
}

export interface Committee {
  id: UUID;
  termLabel: string;
  isCurrent: boolean;
  members: CommitteeMember[];
}

export type ElectionStatus =
  | "announced"
  | "nomination_open"
  | "nomination_closed"
  | "voting_open"
  | "voting_closed"
  | "results_published";

export interface ElectionPosition {
  id: UUID;
  title: string;
  seats: number;
  nominationFee: number;
}

export interface Candidate {
  id: UUID;
  positionId: UUID;
  fullName: string;
  sscBatch: number;
  photoUrl?: string;
  manifesto: string;
  status: "pending" | "approved" | "rejected";
  votes?: number;
}

export interface Election {
  id: UUID;
  title: string;
  status: ElectionStatus;
  nominationOpensAt: ISODate;
  nominationClosesAt: ISODate;
  votingOpensAt: ISODate;
  votingClosesAt: ISODate;
  positions: ElectionPosition[];
  candidates: Candidate[];
  eligibleVoters?: number;
  votesCast?: number;
}

export interface Ballot {
  electionId: UUID;
  selections: { positionId: UUID; candidateId: UUID }[];
}

export type IncomeSource = "membership_fee" | "nomination_fee" | "donation" | "event_fee";

export interface LedgerEntry {
  id: UUID;
  date: ISODate;
  type: "income" | "expense";
  category: IncomeSource | string;
  description: string;
  amount: number;
  receiptUrl?: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  incomeBySource: { source: IncomeSource; amount: number }[];
  updatedAt: ISODate;
  reportUrl?: string;
}

export interface AssociationStats {
  totalMembers: number;
  activeMembers: number;
  fundBalance: number;
  batchesRepresented: number;
}

export interface EventItem {
  id: UUID;
  slug: string;
  title: string;
  startsAt: ISODate;
  endsAt?: ISODate;
  venue: string;
  coverUrl?: string;
  description: string;
  fee: number;
  capacity?: number;
  rsvpCount: number;
  isPast: boolean;
}

export interface NewsItem {
  id: UUID;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  publishedAt: ISODate;
  author: string;
  coverUrl?: string;
}

export type FeedCategory = "general" | "memories" | "help" | "announcement" | "career";

export interface FeedComment {
  id: UUID;
  authorName: string;
  isAnonymous: boolean;
  body: string;
  createdAt: ISODate;
}

export interface FeedPost {
  id: UUID;
  authorName: string;
  authorBatch?: number;
  isAnonymous: boolean;
  category: FeedCategory;
  body: string;
  createdAt: ISODate;
  reactions: number;
  reactedByMe?: boolean;
  comments: FeedComment[];
  hidden?: boolean;
}

export interface Album {
  id: UUID;
  slug: string;
  title: string;
  year: number;
  coverUrl: string;
  items: { id: UUID; url: string; type: "photo" | "video"; caption?: string }[];
}

export interface ResourceFile {
  id: UUID;
  title: string;
  category: "notice" | "form" | "syllabus" | "report";
  fileUrl: string;
  sizeKb: number;
  updatedAt: ISODate;
}

export interface Campaign {
  id: UUID;
  slug: string;
  title: string;
  summary: string;
  goal: number;
  raised: number;
  donors: number;
  endsAt: ISODate;
  coverUrl?: string;
}

export interface JobPost {
  id: UUID;
  title: string;
  company: string;
  location: string;
  type: "full_time" | "part_time" | "internship" | "mentorship";
  postedBy: string;
  postedByBatch: number;
  postedAt: ISODate;
  applyUrl?: string;
  description: string;
}

export interface Transaction {
  id: UUID;
  date: ISODate;
  purpose: "membership" | "renewal" | "nomination" | "donation" | "event";
  amount: number;
  status: "paid" | "pending" | "failed";
  reference: string;
}

export interface VerificationRequest {
  id: UUID;
  fullName: string;
  email: string;
  sscBatch: number;
  documentUrl: string;
  submittedAt: ISODate;
  status: "pending" | "approved" | "rejected";
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}
