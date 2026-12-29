import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus, Eye, ShieldCheck, UserCog, Ban, CheckCircle2, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { StaffStatusBadge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/Table";
import type { Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { staffService } from "@/services/staffService";
import { ROLE_LABELS } from "@/types";
import type { Role, StaffMember, StaffStatus } from "@/types";
import { formatDate } from "@/utils/format";
import { can } from "@/utils/permissions";

const PAGE_SIZE = 8;
type RoleFilter = "ALL" | Role;
type StatusFilter = "ALL" | StaffStatus;

export default function StaffPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const role = currentBusiness?.role ?? user?.role;
  const canManage = can(role, "staff:manage");

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const [roleTarget, setRoleTarget] = useState<StaffMember | null>(null);
  const [nextRole, setNextRole] = useState<Role>("STAFF");
  const [roleSaving, setRoleSaving] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<StaffMember | null>(null);
  const [removing, setRemoving] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () => staffService.list({ search: debouncedSearch, role: roleFilter, status: statusFilter, page, pageSize }),
    [currentBusiness?.id, debouncedSearch, roleFilter, statusFilter, page, pageSize],
  );

  const members = data?.items ?? [];
  const total = data?.total ?? 0;

  const toggleStatus = async (member: StaffMember) => {
    const next: StaffStatus = member.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    try {
      await staffService.update(member.id, { status: next });
      const label = next === "SUSPENDED" ? "suspended" : "active";
      push({ title: label === "suspended" ? "Member suspended" : "Member activated", description: `${member.name} is now ${label}.` });
      reload();
    } catch {
      push({ title: "Could not update member", description: "Please try again.", variant: "error" });
    }
  };

  const handleRoleChange = async () => {
    if (!roleTarget) return;
    setRoleSaving(true);
    try {
      await staffService.update(roleTarget.id, { role: nextRole });
      push({ title: "Role updated", description: `${roleTarget.name} is now ${ROLE_LABELS[nextRole]}.` });
      setRoleTarget(null);
      reload();
    } catch {
      push({ title: "Could not update role", description: "Please try again.", variant: "error" });
    } finally {
      setRoleSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await staffService.remove(removeTarget.id);
      push({ title: "Member removed", description: `${removeTarget.name} no longer has access.` });
      setRemoveTarget(null);
      reload();
    } catch {
      push({ title: "Could not remove member", description: "Please try again.", variant: "error" });
    } finally {
      setRemoving(false);
    }
  };

  const columns: Column<StaffMember>[] = [
    {
      key: "member",
      header: "Member",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-900">{row.name}</p>
            <p className="truncate text-xs text-ink-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: "Role", render: (row) => <span className="text-[13px] font-medium text-ink-700">{ROLE_LABELS[row.role]}</span> },
    { key: "status", header: "Status", render: (row) => <StaffStatusBadge status={row.status} /> },
    { key: "joined", header: "Joined", render: (row) => <span className="text-ink-600">{formatDate(row.joinedAt)}</span> },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (row) => (
        <Dropdown trigger={
          <Button variant="ghost" size="icon" aria-label={`Actions for ${row.name}`}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        }>
          <DropdownItem icon={<Eye className="h-4 w-4" />} onClick={() => navigate(`/staff/${row.id}`)}>
            View profile
          </DropdownItem>
          {canManage ? (
            <>
              <DropdownItem icon={<UserCog className="h-4 w-4" />} onClick={() => { setRoleTarget(row); setNextRole(row.role); }}>
                Change role
              </DropdownItem>
              <DropdownItem
                icon={row.status === "SUSPENDED" ? <CheckCircle2 className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                onClick={() => void toggleStatus(row)}
              >
                {row.status === "SUSPENDED" ? "Activate" : "Suspend"}
              </DropdownItem>
              <DropdownItem icon={<Trash2 className="h-4 w-4" />} danger onClick={() => setRemoveTarget(row)}>
                Remove
              </DropdownItem>
            </>
          ) : null}
        </Dropdown>
      ),
    },
  ];

  const filtering = search.trim().length > 0 || roleFilter !== "ALL" || statusFilter !== "ALL";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Team"
        title="Staff"
        description="Manage who has access to this business and what they can do."
        actions={
          canManage ? (
            <Link to="/staff/invite">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Invite staff</Button>
            </Link>
          ) : undefined
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(value) => { setSearch(value); setPage(1); }}
            placeholder="Search by name or email…"
            className="sm:max-w-xs"
          />
          <Select value={roleFilter} aria-label="Filter by role" className="sm:w-44"
            onChange={(event) => { setRoleFilter(event.target.value as RoleFilter); setPage(1); }}>
            <option value="ALL">All roles</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
            <option value="ACCOUNTANT">Accountant</option>
            <option value="STAFF">Staff</option>
          </Select>
          <Select value={statusFilter} aria-label="Filter by status" className="sm:w-44"
            onChange={(event) => { setStatusFilter(event.target.value as StatusFilter); setPage(1); }}>
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INVITED">Invited</option>
            <option value="SUSPENDED">Suspended</option>
          </Select>
        </div>

        <DataTable
          columns={columns}
          rows={members}
          keyFor={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={reload}
          emptyTitle={filtering ? "No matching team members" : "No team members yet"}
          emptyDescription={
            filtering
              ? "Try a different search term, role or status filter."
              : canManage
                ? "Invite your first teammate to help run day-to-day operations."
                : "Nobody else has joined this business yet."
          }
          emptyAction={filtering || !canManage ? undefined : (
            <Link to="/staff/invite">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Invite staff</Button>
            </Link>
          )}
          footer={total > 0 ? (
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
            />
          ) : undefined}
        />
      </Card>

      <Card className="flex items-start gap-3 p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <p className="text-xs leading-relaxed text-ink-500">
          Roles shown here apply to{" "}
          <span className="font-semibold text-ink-700">{currentBusiness?.name ?? "this business"}</span> only — the same person can hold a different role in another business you own.
        </p>
      </Card>

      <Modal
        open={roleTarget !== null}
        onClose={() => setRoleTarget(null)}
        title="Change role"
        description={roleTarget ? `${roleTarget.name} — ${roleTarget.email}` : undefined}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRoleTarget(null)} disabled={roleSaving}>
              Cancel
            </Button>
            <Button size="sm" loading={roleSaving} onClick={handleRoleChange}
              disabled={roleTarget !== null && nextRole === roleTarget.role}>
              Save role
            </Button>
          </div>
        }
      >
        <Select value={nextRole} aria-label="New role" onChange={(event) => setNextRole(event.target.value as Role)}>
          <option value="OWNER">Owner</option>
          <option value="ADMIN">Admin</option>
          <option value="ACCOUNTANT">Accountant</option>
          <option value="STAFF">Staff</option>
        </Select>
        <p className="mt-2 text-xs text-ink-400">The new role takes effect immediately and applies to this business only.</p>
      </Modal>

      <ConfirmDialog
        open={removeTarget !== null}
        title="Remove team member"
        description={removeTarget ? `${removeTarget.name} will lose access to this business.` : undefined}
        confirmLabel="Remove member"
        loading={removing}
        onConfirm={handleRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  );
}
