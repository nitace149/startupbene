// ─── API Envelope ──────────────────────────────────────
export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface ApiError {
  success: false;
  message: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── User ──────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  verified: boolean;
  createdAt: string;
}

export interface AuthData {
  user: User;
  token: string;
}

// ─── Deal ──────────────────────────────────────────────
export type DealCategory =
  | 'cloud'
  | 'marketing'
  | 'analytics'
  | 'productivity'
  | 'security'
  | 'design'
  | 'devtools'
  | 'communication';

export type AccessLevel = 'public' | 'locked';

export interface DealPartner {
  name: string;
  logoUrl: string;
  website: string;
}

export interface Deal {
  _id: string;
  title: string;
  description: string;
  partner: DealPartner;
  category: DealCategory;
  accessLevel: AccessLevel;
  dealValue: string;
  estimatedSavings: number;
  eligibilityConditions: string;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Claim ─────────────────────────────────────────────
export type ClaimStatus = 'pending' | 'approved' | 'rejected';

export interface Claim {
  _id: string;
  user: string;
  deal: {
    _id: string;
    title: string;
    category: DealCategory;
    dealValue: string;
    partner: DealPartner;
    estimatedSavings?: number;
    accessLevel?: AccessLevel;
  };
  status: ClaimStatus;
  claimedAt: string;
  resolvedAt: string | null;
}

// ─── Query params for deal listing ─────────────────────
export interface DealQueryParams {
  category?: DealCategory | '';
  access?: AccessLevel | '';
  search?: string;
  page?: number;
  limit?: number;
  sort?: 'newest' | 'savings_asc' | 'savings_desc';
}
