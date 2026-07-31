import type {
  Album,
  AlumniProfile,
  AssociationStats,
  Ballot,
  Campaign,
  Committee,
  Election,
  EventItem,
  FeedPost,
  FinancialSummary,
  JobPost,
  LedgerEntry,
  LoginResponse,
  NewsItem,
  Paginated,
  ResourceFile,
  Transaction,
  User,
  VerificationRequest,
} from "./types";

const CONFIGURED_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

/** No backend is deployed yet unless VITE_API_BASE_URL is set. */
export const API_CONFIGURED = Boolean(CONFIGURED_BASE_URL);

export const API_BASE_URL = CONFIGURED_BASE_URL ?? "/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Access token lives in memory only; the refresh token is an httpOnly cookie. */
let accessToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Skip the automatic refresh-and-retry cycle (used by the refresh call itself). */
  skipRefresh?: boolean;
}

async function rawRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, skipRefresh, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(isFormData ? {} : body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && !skipRefresh) {
    const refreshed = await tryRefresh();
    if (refreshed) return rawRequest<T>(path, { ...options, skipRefresh: true });
    onUnauthorized?.();
  }

  if (!response.ok) {
    let details: unknown;
    let message = `Request failed with status ${response.status}`;
    try {
      details = await response.json();
      const maybe = details as { message?: string };
      if (maybe?.message) message = maybe.message;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(response.status, message, details);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

let refreshInFlight: Promise<boolean> | null = null;

/** Exchanges the httpOnly refresh cookie for a fresh in-memory access token. */
export function tryRefresh(): Promise<boolean> {
  if (!API_CONFIGURED) return Promise.resolve(false);
  if (!refreshInFlight) {
    refreshInFlight = rawRequest<{ accessToken: string }>("/auth/refresh", {
      method: "POST",
      skipRefresh: true,
    })
      .then((data) => {
        setAccessToken(data.accessToken);
        return true;
      })
      .catch(() => {
        setAccessToken(null);
        return false;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

const get = <T>(path: string) => rawRequest<T>(path);
const post = <T>(path: string, body?: unknown) => rawRequest<T>(path, { method: "POST", body });
const patch = <T>(path: string, body?: unknown) => rawRequest<T>(path, { method: "PATCH", body });
const del = <T>(path: string) => rawRequest<T>(path, { method: "DELETE" });

function qs(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  });
  const str = search.toString();
  return str ? `?${str}` : "";
}

export const api = {
  auth: {
    login: (body: { email: string; password: string }) =>
      post<LoginResponse>("/auth/login", body),
    register: (body: FormData) =>
      rawRequest<{ user: User }>("/auth/register", { method: "POST", body }),
    me: () => get<User>("/auth/me"),
    logout: () => post<void>("/auth/logout"),
    requestPasswordReset: (body: { email: string }) => post<void>("/auth/forgot-password", body),
  },
  stats: {
    overview: () => get<AssociationStats>("/stats/overview"),
  },
  directory: {
    list: (params: { q?: string; batch?: number; profession?: string; location?: string; page?: number }) =>
      get<Paginated<AlumniProfile>>(`/directory${qs(params)}`),
    batches: () => get<{ year: number; count: number }[]>("/directory/batches"),
  },
  committee: {
    current: () => get<Committee>("/committees/current"),
    archive: () => get<Committee[]>("/committees/archive"),
    assign: (body: { electionId: string }) => post<Committee>("/committees/assign", body),
  },
  elections: {
    current: () => get<Election>("/elections/current"),
    byId: (id: string) => get<Election>(`/elections/${id}`),
    results: (id: string) => get<Election>(`/elections/${id}/results`),
    castBallot: (ballot: Ballot) => post<void>(`/elections/${ballot.electionId}/vote`, ballot),
    fileCandidacy: (electionId: string, body: FormData) =>
      rawRequest<void>(`/elections/${electionId}/candidacies`, { method: "POST", body }),
    create: (body: unknown) => post<Election>("/elections", body),
    reviewCandidacy: (id: string, body: { status: "approved" | "rejected" }) =>
      patch<void>(`/candidacies/${id}`, body),
    publishResults: (id: string) => post<void>(`/elections/${id}/publish-results`),
  },
  finance: {
    summary: () => get<FinancialSummary>("/finance/summary"),
    ledger: (params: { type?: string; page?: number } = {}) =>
      get<Paginated<LedgerEntry>>(`/finance/ledger${qs(params)}`),
    addEntry: (body: FormData) =>
      rawRequest<LedgerEntry>("/finance/ledger", { method: "POST", body }),
  },
  events: {
    list: (params: { past?: string } = {}) => get<EventItem[]>(`/events${qs(params)}`),
    bySlug: (slug: string) => get<EventItem>(`/events/${slug}`),
    rsvp: (slug: string) => post<{ paymentUrl?: string }>(`/events/${slug}/rsvp`),
  },
  news: {
    list: () => get<NewsItem[]>("/news"),
    bySlug: (slug: string) => get<NewsItem>(`/news/${slug}`),
  },
  feed: {
    list: (params: { category?: string } = {}) => get<FeedPost[]>(`/feed${qs(params)}`),
    create: (body: { body: string; category: string; isAnonymous: boolean }) =>
      post<FeedPost>("/feed", body),
    react: (id: string) => post<void>(`/feed/${id}/react`),
    comment: (id: string, body: { body: string; isAnonymous: boolean }) =>
      post<void>(`/feed/${id}/comments`, body),
    moderate: (id: string, body: { hidden: boolean }) => patch<void>(`/feed/${id}`, body),
    remove: (id: string) => del<void>(`/feed/${id}`),
  },
  gallery: {
    albums: () => get<Album[]>("/gallery/albums"),
    album: (slug: string) => get<Album>(`/gallery/albums/${slug}`),
  },
  resources: {
    list: () => get<ResourceFile[]>("/resources"),
  },
  campaigns: {
    list: () => get<Campaign[]>("/campaigns"),
    bySlug: (slug: string) => get<Campaign>(`/campaigns/${slug}`),
    donate: (slug: string, body: { amount: number; anonymous: boolean }) =>
      post<{ paymentUrl: string }>(`/campaigns/${slug}/donate`, body),
  },
  jobs: {
    list: () => get<JobPost[]>("/jobs"),
    create: (body: unknown) => post<JobPost>("/jobs", body),
  },
  me: {
    profile: () => get<User>("/me"),
    updateProfile: (body: unknown) => patch<User>("/me", body),
    transactions: () => get<Transaction[]>("/me/transactions"),
    startMembershipPayment: (body: { plan: "annual" | "life" }) =>
      post<{ paymentUrl: string }>("/me/membership/pay", body),
  },
  admin: {
    verifications: () => get<VerificationRequest[]>("/admin/verifications"),
    reviewVerification: (id: string, body: { status: "approved" | "rejected"; note?: string }) =>
      patch<void>(`/admin/verifications/${id}`, body),
  },
};

/**
 * Renders real API data when the backend is reachable and falls back to seeded
 * demo content otherwise, so the UI is reviewable before the API is deployed.
 */
export async function withFallback<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  if (!API_CONFIGURED) return fallback;
  try {
    return await loader();
  } catch {
    return fallback;
  }
}
