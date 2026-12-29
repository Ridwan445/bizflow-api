import type { Role, StaffMember, StaffStatus } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { logActivity, makeId, matches, mockDb, paginate, persist, scopedStaff } from "./mockDb";

export interface StaffListParams {
  search?: string;
  role?: "ALL" | StaffMember["role"];
  status?: "ALL" | StaffStatus;
  page?: number;
  pageSize?: number;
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

  async invite(input: { name: string; email: string; phone: string; role: Role }) {
    if (USE_MOCK_API) {
      await mockLatency(500);
      const member = {
        ...input,
        id: makeId("stf"),
        businessId: mockDb.activeBusinessId,
        status: "INVITED" as StaffStatus,
        joinedAt: new Date().toISOString(),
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
    return api.post<StaffMember>("/staff/invite", input);
  },

  async update(id: string, patch: { role?: Role; status?: StaffStatus }) {
    if (USE_MOCK_API) {
      await mockLatency(380);
      const member = mockDb.staff.find((item) => item.id === id);
      if (!member) throw new Error("Team member not found");
      Object.assign(member, patch);
      persist();
      return member;
    }
    return api.patch<StaffMember>(`/staff/${id}`, patch);
  },

  async remove(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(320);
      mockDb.staff = mockDb.staff.filter((item) => item.id !== id);
      persist();
      return { success: true };
    }
    return api.delete<{ success: boolean }>(`/staff/${id}`);
  },
};
