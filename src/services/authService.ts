import type { AuthSession, Permission, Role, User } from "@/types";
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

/** What an invited person sees before they create or connect their account. */
export interface InvitationDetails {
  token: string;
  businessId: string;
  businessName: string;
  businessType: string;
  name: string;
  email: string;
  role: Role;
  permissions?: Permission[];
}

/** The signed-in user as the rest of the app sees them. */
function toUser(account: Account): User {
  const membership =
    account.memberships.find((row) => row.businessId === mockDb.activeBusinessId) ??
    account.memberships[0];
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

function signIn(account: Account, businessId?: string): AuthSession {
  account.lastActiveAt = nowIso();
  setCurrentAccount(account.id);
  const target = businessId ?? account.memberships[0]?.businessId;
  if (target) setActiveBusiness(target);
  persist();
  return toSession(account);
}

/** Looks up a pending invitation by its token. */
function findInvitation(token: string): InvitationDetails {
  const member = mockDb.staff.find((row) => row.inviteToken === token);
  if (!member || member.status !== "INVITED") {
    throw new ApiError(
      "This invitation link is no longer valid. Ask the business owner to send a new one.",
      404,
    );
  }
  const business = mockDb.businesses.find((row) => row.id === member.businessId);
  if (!business) throw new ApiError("This business no longer exists.", 404);
  return {
    token,
    businessId: business.id,
    businessName: business.name,
    businessType: business.type,
    name: member.name,
    email: member.email,
    role: member.role,
    permissions: member.permissions,
  };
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
    return api.post<AuthSession>("/login", { email, password });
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
    return api.post<AuthSession>("/register", {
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

  /** An invitation waiting to be accepted, or a clear error when the link expired. */
  async getInvitation(token: string): Promise<InvitationDetails> {
    if (USE_MOCK_API) {
      await mockLatency(240);
      return findInvitation(token);
    }
    return api.get<InvitationDetails>(`/invitations/${token}`);
  },

  /**
   * Accepting an invitation creates the person's account (or connects the one
   * they already have) and adds the membership with the role and permissions the
   * owner assigned. The invitee never picks their own role.
   */
  async acceptInvitation(token: string, { name, password }: { name: string; password: string }): Promise<AuthSession> {
    if (USE_MOCK_API) {
      await mockLatency(600);
      const invitation = findInvitation(token);
      const member = mockDb.staff.find((row) => row.inviteToken === token);
      const business = mockDb.businesses.find((row) => row.id === invitation.businessId);
      if (!member || !business) throw new ApiError("This invitation is no longer valid.", 404);
      if (business.status === "SUSPENDED") {
        throw new ApiError("This business is suspended. Contact BizFlow support to restore access.", 403);
      }

      let account = findAccountByEmail(invitation.email);
      if (account) {
        if (account.status === "SUSPENDED") {
          throw new ApiError("This account is suspended. Contact BizFlow support to restore it.", 403);
        }
        if (account.password !== password) {
          throw new ApiError(
            "An account already exists for this email. Enter its password to connect it.",
            401,
          );
        }
        if (account.memberships.some((row) => row.businessId === business.id)) {
          throw new ApiError("You already have access to this business. Sign in instead.", 409);
        }
      } else {
        if (password.length < 8) throw new ApiError("Password must be at least 8 characters.", 400);
        const timestamp = nowIso();
        account = {
          id: makeId("usr"),
          name: name.trim() || member.name,
          email: member.email,
          password,
          memberships: [],
          status: "ACTIVE",
          isSuperAdmin: false,
          createdAt: timestamp,
          lastActiveAt: timestamp,
        };
        mockDb.accounts.push(account);
      }

      account.memberships.push({
        businessId: business.id,
        role: member.role,
        permissions: member.permissions,
      });
      if (name.trim()) member.name = name.trim();
      member.status = "ACTIVE";
      member.joinedAt = nowIso();
      member.lastActive = nowIso();
      delete member.inviteToken;
      logActivity({
        type: "STAFF",
        title: `${member.name} joined ${business.name}`,
        description: `Invited as ${member.role.toLowerCase()}.`,
        actor: member.name,
        businessId: business.id,
      });
      persist();
      return signIn(account, business.id);
    }
    return api.post<AuthSession>("/invitations/accept", { token, name, password });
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
