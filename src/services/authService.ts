import type { AuthSession, User } from "@/types";
import { api, ApiError, mockLatency, USE_MOCK_API } from "./api";
import { MOCK_USER } from "./mockData";
import { SUPER_ADMIN_EMAIL, SUPER_ADMIN_USER } from "./platformData";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

function nameFromEmail(email: string) {
  return email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function buildMockSession(name: string, email: string): AuthSession {
  return {
    token: `mock.jwt.${btoa(`${email}:${Date.now()}`)}`,
    user: { ...MOCK_USER, name, email },
  };
}

/**
 * Mock authentication mirrors the real JWT contract (email + password in,
 * token + user out) but no credentials are verified server-side yet.
 */
export const authService = {
  async login({ email, password }: LoginInput): Promise<AuthSession> {
    if (USE_MOCK_API) {
      await mockLatency(600);
      if (!email.includes("@") || password.length < 6) {
        throw new ApiError("Enter a valid email and a password of at least 6 characters.", 401);
      }
      // The platform operator account opens the super admin console.
      if (email.toLowerCase() === SUPER_ADMIN_EMAIL) {
        return {
          token: `mock.jwt.${btoa(`${email}:${Date.now()}`)}`,
          user: { ...SUPER_ADMIN_USER },
        };
      }
      const name = email.toLowerCase() === MOCK_USER.email.toLowerCase() ? MOCK_USER.name : nameFromEmail(email);
      return buildMockSession(name, email);
    }
    return api.post<AuthSession>("/auth/login", { email, password });
  },

  async register({ username, email, password }: RegisterInput): Promise<AuthSession> {
    if (USE_MOCK_API) {
      await mockLatency(700);
      if (password.length < 6) throw new ApiError("Password must be at least 6 characters.", 400);
      return buildMockSession(username, email);
    }
    return api.post<AuthSession>("/auth/register", { username, email, password });
  },

  async forgotPassword(email: string) {
    if (USE_MOCK_API) {
      await mockLatency(500);
      return { message: `If an account exists for ${email}, a reset link is on its way.` };
    }
    return api.post<{ message: string }>("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string) {
    if (USE_MOCK_API) {
      await mockLatency(600);
      if (!token) throw new ApiError("This reset link is invalid or has expired.", 400);
      if (password.length < 6) throw new ApiError("Password must be at least 6 characters.", 400);
      return { message: "Your password has been updated." };
    }
    return api.post<{ message: string }>("/auth/reset-password", { token, password });
  },

  async me(): Promise<User> {
    if (USE_MOCK_API) {
      await mockLatency(200);
      return MOCK_USER;
    }
    return api.get<User>("/auth/me");
  },
};
