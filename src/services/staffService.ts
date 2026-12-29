import type { Permission, Role, StaffMember, StaffStatus } from "@/types";
import { ApiError, USE_MOCK_API, api, mockLatency } from "./api";
import {
  currentAccount,
  logActivity,
  makeId,
  matches,
  mockDb,
  paginate,
  persist,
  scopedStaff,
} from "./mockDb";

export interface StaffListParams {
  search?: string;
  role?: "ALL" | StaffMember["role"];
  status?: "ALL" | StaffStatus;
  page?: number;
  pageSize?: number;
}

export interface InviteInput {
  name: string;
  email: string;
  phone: string;
  role: Role;
  /** Permissions the owner tailored for this person; omit to use role defaults. */
  permissions?: Permission[];
}

/** The signed-in person's role in the business they are working in. */
function actorRole(): Role | null {
  const account = currentAccount();
  if (!account) return null;
  return account.memberships.find((row) => row.businessId === mockDb.activeBusinessId)?.role ?? null;
}

/** Owner access can only be changed by an owner — nobody escalates their way in. */
function assertOwnerAccess(member: StaffMember, nextRole?: Role) {
  if (actorRole() === "OWNER") return;
  if (member.role === "OWNER" || nextRole === "OWNER") {
    throw new ApiError("Only a business owner can change an owner's access.", 403);
  }
}

export const staffService = {
  async list({ search = "", role = "ALL", status = "ALL", page = 1, pageSize = 8 }: StaffListParams = {}) {
    if (USE_MOCK_API) {
      await mockLatency(280);
      const rows = scopedStaff()
        .filter((member) => (role === "ALL" ? true : member.role === role))
        .filter((member) => (status === "ALL" ? true : member.status === status))
        .filter((member) => matches(member.name, search) || matches(member.email, search))
        .sort((a, b) => a.name.localeCompare(b.name));
      return paginate(rows, page, pageSize);
    }
    return api.get<{ items: StaffMember[]; total: number; page: number; pageSize: number }>("/staff", { search, role, status, page, pageSize });
  },

  async get(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(220);
      const member = mockDb.staff.find((item) => item.id === id);
      if (!member) throw new Error("Team member not found");
      return member;
    }
    return api.get<StaffMember>(`/staff/${id}`);
  },

  async invite({ name, email, phone, role, permissions }: InviteInput) {
    if (USE_MOCK_API) {
      await mockLatency(500);
      const needle = email.trim().toLowerCase();
      if (scopedStaff().some((member) => member.email.toLowerCase() === needle)) {
        throw new ApiError("That person is already on your team.", 409);
      }
      const member: StaffMember & { businessId: string } = {
        id: makeId("stf"),
        businessId: mockDb.activeBusinessId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        permissions,
        status: "INVITED",
        joinedAt: new Date().toISOString(),
        inviteToken: makeId("inv"),
      };
      mockDb.staff.unshift(member);
      logActivity({
        type: "STAFF",
        title: `${member.name} was invited`,
        description: `Role: ${member.role.toLowerCase()}`,
      });
      persist();
      return member;
    }
    return api.post<StaffMember>("/staff/invite", { name, email, phone, role, permissions });
  },

  async update(id: string, patch: { role?: Role; status?: StaffStatus; permissions?: Permission[] }) {
    if (USE_MOCK_API) {
      await mockLatency(380);
      const member = mockDb.staff.find((item) => item.id === id);
      if (!member) throw new Error("Team member not found");
      assertOwnerAccess(member, patch.role);
      Object.assign(member, patch);
      logActivity({
        type: "STAFF",
        title: `${member.name}'s access was updated`,
        description: patch.role ? `Role: ${member.role.toLowerCase()}` : "Permissions updated",
      });
      persist();
      return member;
    }
    return api.patch<StaffMember>(`/staff/${id}`, patch);
  },

  async remove(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(320);
      const member = mockDb.staff.find((item) => item.id === id);
      if (!member) throw new Error("Team member not found");
      assertOwnerAccess(member);
      mockDb.staff = mockDb.staff.filter((item) => item.id !== id);
      persist();
      return { success: true };
    }
    return api.delete<{ success: boolean }>(`/staff/${id}`);
  },
};
