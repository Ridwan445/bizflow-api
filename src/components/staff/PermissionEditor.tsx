import type { Permission, Role } from "@/types";
import { Button } from "@/components/ui/Button";
import { PERMISSION_GROUPS, permissionsForRole } from "@/utils/permissions";
import { ROLE_LABELS } from "@/types";

interface PermissionEditorProps {
  role: Role;
  value: Permission[];
  onChange: (next: Permission[]) => void;
  disabled?: boolean;
}

/**
 * Owner-facing checklist for tailoring one person's access. The role supplies a
 * sensible starting point; the owner decides what this person actually gets.
 */
export function PermissionEditor({ role, value, onChange, disabled }: PermissionEditorProps) {
  const defaults = permissionsForRole(role);
  const customised =
    defaults.length !== value.length || defaults.some((permission) => !value.includes(permission));

  const toggle = (permission: Permission) => {
    onChange(
      value.includes(permission)
        ? value.filter((item) => item !== permission)
        : [...value, permission],
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {PERMISSION_GROUPS.map((group) => (
          <div key={group.key} className="rounded-xl border border-ink-200/70 bg-white p-3.5">
            <p className="text-[13px] font-semibold text-ink-800">{group.label}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">{group.description}</p>
            <div className="mt-2.5 space-y-2">
              {group.permissions.map((option) => (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-start gap-2 text-[12px] leading-snug text-ink-700"
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-ink-300 text-brand-600 focus:ring-brand-500/30"
                    checked={value.includes(option.key)}
                    disabled={disabled}
                    onChange={() => toggle(option.key)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] leading-relaxed text-ink-400">
          {customised
            ? `Tailored access — ${value.length} of ${PERMISSION_GROUPS.reduce((total, group) => total + group.permissions.length, 0)} permissions.`
            : `Using the ${ROLE_LABELS[role]} role defaults.`}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled || !customised}
          onClick={() => onChange(defaults)}
        >
          Reset to {ROLE_LABELS[role]} defaults
        </Button>
      </div>
    </div>
  );
}
