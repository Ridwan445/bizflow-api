import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus, Eye, Pencil, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/Table";
import type { Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { customerService, type CustomerFilter } from "@/services/customerService";
import type { Customer } from "@/types";
import { formatCurrency } from "@/utils/format";
import { can } from "@/utils/permissions";

const PAGE_SIZE = 8;

export default function CustomersPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "customers:write");

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () => customerService.list({ search: debouncedSearch, filter, page, pageSize }),
    [currentBusiness?.id, debouncedSearch, filter, page, pageSize],
  );

  const customers = data?.items ?? [];
  const total = data?.total ?? 0;

  const columns: Column<Customer>[] = [
    {
      key: "customer",
      header: "Customer",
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
    {
      key: "phone",
      header: "Phone",
      render: (row) => <span className="text-ink-600">{row.phone}</span>,
    },
    {
      key: "orders",
      header: "Orders",
      align: "right",
      render: (row) => <span className="font-medium text-ink-800">{row.orders}</span>,
    },
    {
      key: "totalSpent",
      header: "Total spent",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-ink-900">{formatCurrency(row.totalSpent)}</span>
      ),
    },
    {
      key: "outstanding",
      header: "Outstanding",
      align: "right",
      render: (row) =>
        row.outstanding > 0 ? (
          <span className="font-semibold text-rose-600">{formatCurrency(row.outstanding)}</span>
        ) : (
          <Badge tone="success">Cleared</Badge>
        ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (row) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="icon" aria-label={`Actions for ${row.name}`}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
        >
          <DropdownItem icon={<Eye className="h-4 w-4" />} onClick={() => navigate(`/customers/${row.id}`)}>
            View
          </DropdownItem>
          {canWrite ? (
            <DropdownItem
              icon={<Pencil className="h-4 w-4" />}
              onClick={() => navigate(`/customers/${row.id}/edit`)}
            >
              Edit
            </DropdownItem>
          ) : null}
          {canWrite ? (
            <DropdownItem icon={<Trash2 className="h-4 w-4" />} danger onClick={() => setDeleteTarget(row)}>
              Delete
            </DropdownItem>
          ) : null}
        </Dropdown>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await customerService.remove(deleteTarget.id);
      push({ title: "Customer deleted", description: `${deleteTarget.name} was removed.`, variant: "success" });
      setDeleteTarget(null);
      reload();
    } catch {
      push({ title: "Could not delete customer", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const searching = search.trim().length > 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Customers"
        title="Customers"
        description="Track who buys from you, what they spend and what they still owe."
        actions={
          canWrite ? (
            <Link to="/customers/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Add customer</Button>
            </Link>
          ) : undefined
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by name, email or phone…"
            className="sm:max-w-xs"
          />
          <Select
            value={filter}
            aria-label="Filter customers"
            onChange={(event) => {
              setFilter(event.target.value as CustomerFilter);
              setPage(1);
            }}
            className="sm:w-44"
          >
            <option value="all">All customers</option>
            <option value="outstanding">Outstanding</option>
            <option value="cleared">Cleared</option>
          </Select>
        </div>

        <DataTable
          columns={columns}
          rows={customers}
          keyFor={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={reload}
          emptyTitle={searching ? "No matching customers" : "No customers yet"}
          emptyDescription={
            searching
              ? "Try a different name, email or phone number."
              : canWrite
                ? "Add your first customer to start tracking balances and purchases."
                : "No customers have been added to this business yet."
          }
          emptyAction={
            searching || !canWrite ? undefined : (
              <Link to="/customers/new">
                <Button leftIcon={<Users className="h-4 w-4" />}>Add customer</Button>
              </Link>
            )
          }
          footer={
            total > 0 ? (
              <Pagination
                page={page}
                pageSize={pageSize}
                total={total}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            ) : undefined
          }
        />
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete customer"
        description={
          deleteTarget ? `${deleteTarget.name} and their references will be removed.` : undefined
        }
        confirmLabel="Delete customer"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
