import type { AuthSession, User } from "@/types";
import { api, ApiError, mockLatency, USE_MOCK_API } from "./api";
import { createBusinessForAccount } from "./businessService";
import {
  type Account,
  findAccountByEmail,
  logActivity,
  makeId,
  mockDb,
  nowIso,
  persist,
  setActiveBusiness,
  setCurrentAccount,
} from "./mockDb";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  businessName: string;
  businessType: string;
}

/** The signed-in user as the rest of the app sees them. */
function toUser(account: Account): User {
  const membership = account.memberships[0];
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    role: membership?.role ?? "OWNER",
    businessId: membership?.businessId ?? "",
    createdAt: account.createdAt,
    isSuperAdmin: account.isSuperAdmin,
  };
}

function toSession(account: Account): AuthSession {
  return {
    token: `mock.jwt.${btoa(`${account.email}:${Date.now()}`)}`,
    user: toUser(account),
  };
}

function signIn(account: Account): AuthSession {
  account.lastActiveAt = nowIso();
  setCurrentAccount(account.id);
  const primary = account.memberships[0];
  if (primary) setActiveBusiness(primary.businessId);
  persist();
  return toSession(account);
}

/**
 * Mock authentication mirrors the real JWT contract (email + password in,
 * token + user out). Accounts live in this browser until the Express API owns
 * registration, password hashing and session issuing.
 */
export const authService = {
  async login({ email, password }: LoginInput): Promise<AuthSession> {
    if (USE_MOCK_API) {
      await mockLatency(500);
      const account = findAccountByEmail(email);
      if (!account) {
        throw new ApiError("We could not find an account with that email address.", 404);
      }
      if (account.status === "SUSPENDED") {
        throw new ApiError("This account is suspended. Contact BizFlow support to restore it.", 403);
      }
      if (account.password !== password) {
        throw new ApiError("That password is not correct. Please try again.", 401);
      }
      const memberships = account.memberships
        .map((membership) => mockDb.businesses.find((row) => row.id === membership.businessId))
        .filter((business) => business !== undefined);
      if (memberships.length > 0 && memberships.every((business) => business.status === "SUSPENDED")) {
        throw new ApiError("This business is suspended. Contact BizFlow support to restore access.", 403);
      }
      return signIn(account);
    }
    return api.post<AuthSession>("/auth/login", { email, password });
  },

  async register({ username, email, password, businessName, businessType }: RegisterInput): Promise<AuthSession> {
    if (USE_MOCK_API) {
      await mockLatency(650);
      if (findAccountByEmail(email)) {
        throw new ApiError("An account with this email already exists. Sign in instead.", 409);
      }
      const timestamp = nowIso();
      const account: Account = {
        id: makeId("usr"),
        name: username.trim(),
        email: email.trim(),
        password,
        memberships: [],
        status: "ACTIVE",
        isSuperAdmin: false,
        createdAt: timestamp,
        lastActiveAt: timestamp,
      };
      mockDb.accounts.push(account);

      const business = createBusinessForAccount(account, {
        name: businessName,
        type: businessType,
        email: account.email,
      });
      setCurrentAccount(account.id);
      logActivity({
        type: "PLATFORM",
        title: `${business.name} joined BizFlow`,
        description: `New business created by ${account.name}.`,
        actor: account.name,
        businessId: business.id,
      });
      return toSession(account);
    }
    return api.post<AuthSession>("/auth/register", {
      username,
      email,
      password,
      businessName,
      businessType,
    });
  },

  async forgotPassword(email: string) {
    if (USE_MOCK_API) {
      await mockLatency(400);
      return { message: `If an account exists for ${email}, a reset link is on its way.` };
    }
    return api.post<{ message: string }>("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string) {
    if (USE_MOCK_API) {
      await mockLatency(500);
      if (!token) throw new ApiError("This reset link is invalid or has expired.", 400);
      if (password.length < 8) throw new ApiError("Password must be at least 8 characters.", 400);
      return { message: "Your password has been updated." };
    }
    return api.post<{ message: string }>("/auth/reset-password", { token, password });
  },

  async me(): Promise<User> {
    if (USE_MOCK_API) {
      await mockLatency(150);
      const account = mockDb.accounts.find((row) => row.id === mockDb.currentAccountId);
      if (!account) throw new ApiError("Your session has ended. Sign in again.", 401);
      return toUser(account);
    }
    return api.get<User>("/auth/me");
  },

  /** Re-attaches a stored session to the workspace after a page reload. */
  restore(user: User): boolean {
    if (!USE_MOCK_API) return true;
    const account = mockDb.accounts.find((row) => row.id === user.id);
    if (!account || account.status === "SUSPENDED") return false;
    setCurrentAccount(account.id);
    return true;
  },

  updateProfile(patch: { name?: string; phone?: string }) {
    if (!USE_MOCK_API) return;
    const account = mockDb.accounts.find((row) => row.id === mockDb.currentAccountId);
    if (!account) return;
    if (patch.name) account.name = patch.name;
    if (patch.phone !== undefined) account.phone = patch.phone;
    persist();
  },

  logout() {
    setCurrentAccount(null);
  },
};
