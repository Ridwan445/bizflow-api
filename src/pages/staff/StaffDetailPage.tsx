import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Ban, CheckCircle2, Mail, Phone, ShieldCheck, Trash2, UserCog } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { StaffStatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { useToast } from "@/contexts/ToastContext";
import { usePermissions } from "@/hooks/usePermissions";
import { PermissionEditor } from "@/components/staff/PermissionEditor";
import { staffService } from "@/services/staffService";
import { ROLE_LABELS } from "@/types";
import type { Permission, Role, StaffStatus } from "@/types";
import { formatDate, formatDateTime } from "@/utils/format";
import { permissionsForRole } from "@/utils/permissions";

export default function StaffDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { push } = useToast();
  const { role: myRole, can } = usePermissions();
  const canManage = can("staff:manage");

  const { data: member, loading, error, reload } = useFetch(() => staffService.get(id), [currentBusiness?.id, id]);

  const [nextRole, setNextRole] = useState<Role | null>(null);
  const [roleSaving, setRoleSaving] = useState(false);
  const [permissions, setPermissions] = useState<Permission[] | null>(null);
  const [permissionsSaving, setPermissionsSaving] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [removing, setRemoving] = useState(false);

  const handleRoleSave = async () => {
    if (!member || !nextRole) return;
    setRoleSaving(true);
    try {
      await staffService.update(member.id, { role: nextRole });
      push({ title: "Role updated", description: `${member.name} is now ${ROLE_LABELS[nextRole]}.` });
      setNextRole(null);
      /* A new role starts from its own defaults until the owner tailors it. */
      setPermissions(null);
      reload();
    } catch {
      push({ title: "Could not update role", description: "Please try again.", variant: "error" });
    } finally {
      setRoleSaving(false);
    }
  };

  const handlePermissionsSave = async () => {
    if (!member || permissions === null) return;
    setPermissionsSaving(true);
    try {
      await staffService.update(member.id, { permissions });
      push({
        title: "Permissions updated",
        description: `${member.name}'s access was tailored for this business.`,
        variant: "success",
      });
      setPermissions(null);
      reload();
    } catch (updateError) {
      push({
        title: "Could not update permissions",
        description: updateError instanceof Error ? updateError.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setPermissionsSaving(false);
    }
  };

  const handleStatusChange = async (status: Extract<StaffStatus, "ACTIVE" | "SUSPENDED">) => {
    if (!member) return;
    setStatusBusy(true);
    try {
      await staffService.update(member.id, { status });
      push({
        title: status === "SUSPENDED" ? "Member suspended" : "Member activated",
        description: `${member.name} is now ${status === "SUSPENDED" ? "suspended" : "active"}.`,
      });
      setSuspendOpen(false);
      reload();
    } catch {
      push({ title: "Could not update member", description: "Please try again.", variant: "error" });
    } finally {
      setStatusBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!member) return;
    setRemoving(true);
    try {
      await staffService.remove(member.id);
      push({ title: "Member removed", description: `${member.name} no longer has access.` });
      navigate("/staff");
    } catch {
      push({ title: "Could not remove member", description: "Please try again.", variant: "error" });
      setRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <PageHeader eyebrow="Team" title="Team member" />
        <Card className="animate-pulse p-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-ink-100" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-ink-100" />
              <div className="h-3 w-56 rounded bg-ink-100" />
            </div>
          </div>
        </Card>
        <p className="text-center text-xs text-ink-400">Loading team member…</p>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Team"
          title="Team member"
          actions={
            <Link to="/staff">
              <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>Back to staff</Button>
            </Link>
          }
        />
        <Card className="flex flex-col items-center px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink-900">Team member not found</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-500">
            {error ?? "This person may have been removed from the business."}
          </p>
          <Link to="/staff" className="mt-4">
            <Button variant="outline">Back to staff</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const roleValue = nextRole ?? member.role;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Team"
        title={member.name}
        description={`Member of ${currentBusiness?.name ?? "this business"}.`}
        actions={
          <Link to="/staff">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>Back to staff</Button>
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center text-center">
            <Avatar name={member.name} size="lg" />
            <h2 className="mt-3 text-base font-semibold text-ink-900">{member.name}</h2>
            <div className="mt-2"><StaffStatusBadge status={member.status} /></div>
            <div className="mt-4 w-full space-y-3 border-t border-ink-100 pt-4 text-left">
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                <a href={`mailto:${member.email}`} className="min-w-0 flex-1 truncate text-[13px] text-ink-700 hover:text-brand-600">
                  {member.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                <span className="min-w-0 flex-1 text-[13px] text-ink-700">{member.phone || "—"}</span>
              </div>
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-[11px] uppercase tracking-wide text-ink-400">Joined</span>
                <span className="text-[13px] font-medium text-ink-700">{formatDate(member.joinedAt)}</span>
              </div>
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-[11px] uppercase tracking-wide text-ink-400">Last active</span>
                <span className="text-[13px] font-medium text-ink-700">
                  {member.lastActive ? formatDateTime(member.lastActive) : "Never"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="h-4 w-4 text-brand-600" />
                  Role assignment
                </CardTitle>
                <CardDescription>Currently {ROLE_LABELS[member.role]} in this business.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Field label="Role" htmlFor="member-role" hint="Applies to this business only.">
                <Select id="member-role" value={roleValue} disabled={roleSaving || !canManage}
                  onChange={(event) => setNextRole(event.target.value as Role)}>
                  {myRole === "OWNER" ? <option value="OWNER">Owner</option> : null}
                  <option value="ADMIN">Admin</option>
                  <option value="ACCOUNTANT">Accountant</option>
                  <option value="STAFF">Staff</option>
                </Select>
              </Field>
            </CardContent>
            {canManage ? (
              <CardFooter className="justify-end">
                <Button size="sm" loading={roleSaving} disabled={nextRole === null || nextRole === member.role} onClick={handleRoleSave}>
                  Save role
                </Button>
              </CardFooter>
            ) : null}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  Permissions
                </CardTitle>
                <CardDescription>Exactly what {member.name} can open in this business.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {member.role === "OWNER" ? (
                <p className="rounded-xl border border-ink-200/70 bg-ink-50/60 p-3.5 text-xs leading-relaxed text-ink-600">
                  An owner always has full access to this business. Change the role first if this
                  person should have limited access.
                </p>
              ) : (
                <PermissionEditor
                  role={member.role}
                  value={permissions ?? member.permissions ?? permissionsForRole(member.role)}
                  onChange={setPermissions}
                  disabled={!canManage || permissionsSaving}
                />
              )}
            </CardContent>
            {canManage && member.role !== "OWNER" ? (
              <CardFooter className="justify-end">
                <Button
                  size="sm"
                  loading={permissionsSaving}
                  disabled={permissions === null}
                  onClick={handlePermissionsSave}
                >
                  Save permissions
                </Button>
              </CardFooter>
            ) : null}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Membership status</CardTitle>
                <CardDescription>Suspend to temporarily revoke access, or activate to restore it.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2 pt-0">
              {canManage ? (
                <>
                  <Button variant="secondary" size="sm" leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    loading={statusBusy && !suspendOpen} disabled={statusBusy || member.status === "ACTIVE"}
                    onClick={() => void handleStatusChange("ACTIVE")}>
                    Activate
                  </Button>
                  <Button variant="outline" size="sm" leftIcon={<Ban className="h-4 w-4" />}
                    disabled={statusBusy || member.status === "SUSPENDED"} onClick={() => setSuspendOpen(true)}
                    className="border-rose-200 text-rose-600 hover:bg-rose-50">
                    Suspend
                  </Button>
                  <Button variant="danger" size="sm" leftIcon={<Trash2 className="h-4 w-4" />}
                    disabled={statusBusy} onClick={() => setRemoveOpen(true)}>
                    Remove member
                  </Button>
                </>
              ) : (
                <p className="text-xs text-ink-500">Your role cannot change this member&apos;s access.</p>
              )}
            </CardContent>
            <CardFooter className="block">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-400">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                A role applies to this business only — the same person can hold a different role elsewhere.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={suspendOpen}
        title="Suspend team member"
        description={`${member.name} will temporarily lose access to this business.`}
        confirmLabel="Suspend"
        loading={statusBusy}
        onConfirm={() => void handleStatusChange("SUSPENDED")}
        onClose={() => setSuspendOpen(false)}
      />

      <ConfirmDialog
        open={removeOpen}
        title="Remove team member"
        description={`${member.name} will be removed from this business.`}
        confirmLabel="Remove member"
        loading={removing}
        onConfirm={handleRemove}
        onClose={() => setRemoveOpen(false)}
      />
    </div>
  );
}
