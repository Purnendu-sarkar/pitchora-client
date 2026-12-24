"use client";

import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminUserDetailsDialog } from "@/components/admin/admin-user-details-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminUsers,
  useUpdateUserRole,
  useUpdateUserStatus,
} from "@/hooks/use-admin";
import { formatDate } from "@/lib/format";
import { roleLabel, type Role, type User, type UserStatus } from "@/types/auth";

const ALL_VALUE = "ALL";
type RoleFilter = typeof ALL_VALUE | Role;
type StatusFilter = typeof ALL_VALUE | UserStatus;

const ROLE_OPTIONS: Array<{ value: Role; label: string }> = [
  { value: "PLAYER", label: "Player" },
  { value: "TURF_OWNER", label: "Turf Owner" },
  { value: "ADMIN", label: "Admin" },
];

const STATUS_OPTIONS: Array<{ value: UserStatus; label: string }> = [
  { value: "ACTIVE", label: "Active" },
  { value: "BLOCKED", label: "Blocked" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return (parts[0] ?? "U").slice(0, 2).toUpperCase();
}

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>(ALL_VALUE);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_VALUE);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [detailTarget, setDetailTarget] = useState<User | null>(null);
  const [roleTarget, setRoleTarget] = useState<User | null>(null);
  const [nextRole, setNextRole] = useState<Role>("PLAYER");
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminUsers({
      search: debouncedSearch || undefined,
      role: roleFilter === ALL_VALUE ? undefined : roleFilter,
      status: statusFilter === ALL_VALUE ? undefined : statusFilter,
      page,
      limit: 10,
    });

  const roleMutation = useUpdateUserRole();
  const statusMutation = useUpdateUserStatus();

  const users = data?.users ?? [];
  const meta = data?.meta;
  const hasFilters =
    roleFilter !== ALL_VALUE ||
    statusFilter !== ALL_VALUE ||
    Boolean(debouncedSearch);

  const handleOpenRoleDialog = (user: User) => {
    setRoleTarget(user);
    setNextRole(user.role);
  };

  const handleRoleSave = () => {
    if (!roleTarget) return;
    roleMutation.mutate(
      { id: roleTarget.id, role: nextRole },
      {
        onSuccess: (res) => {
          setRoleTarget(null);
          toast.success(res.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not update user role.",
          );
        },
      },
    );
  };

  const handleStatusConfirm = () => {
    if (!statusTarget) return;
    const nextStatus: UserStatus =
      statusTarget.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
    statusMutation.mutate(
      { id: statusTarget.id, status: nextStatus },
      {
        onSuccess: (res) => {
          setStatusTarget(null);
          toast.success(res.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not update user status.",
          );
        },
      },
    );
  };

  const columns = useMemo<DataTableColumn<User>[]>(
    () => [
      {
        id: "user",
        header: "User",
        sortable: true,
        sortValue: (row) => row.name.toLowerCase(),
        cellClassName: "min-w-56 whitespace-normal",
        cell: (user) => (
          <button
            type="button"
            onClick={() => setDetailTarget(user)}
            className="group flex w-full items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <Avatar size="default">
              {user.avatarUrl ? (
                <AvatarImage src={user.avatarUrl} alt={user.name} />
              ) : null}
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground group-hover:text-primary group-hover:underline">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </button>
        ),
      },
      {
        id: "role",
        header: "Role",
        sortable: true,
        sortValue: (row) => row.role,
        cell: (user) => (
          <Badge variant="outline" className="font-medium">
            {roleLabel(user.role)}
          </Badge>
        ),
      },
      {
        id: "status",
        header: "Status",
        sortable: true,
        sortValue: (row) => row.status,
        cell: (user) => <StatusBadge status={user.status} />,
      },
      {
        id: "joined",
        header: "Joined",
        sortable: true,
        sortValue: (row) => new Date(row.createdAt).getTime(),
        cellClassName: "text-muted-foreground",
        cell: (user) => formatDate(user.createdAt),
      },
      {
        id: "actions",
        header: "Actions",
        headerClassName: "text-right",
        cellClassName: "text-right",
        cell: (user) => (
          <div className="inline-flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setDetailTarget(user)}
            >
              <Eye className="size-3" />
              View details
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => handleOpenRoleDialog(user)}
            >
              <Shield className="size-3" />
              Role
            </Button>
            {user.status === "ACTIVE" ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setStatusTarget(user)}
              >
                <Ban className="size-3" />
                Block
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
                onClick={() => setStatusTarget(user)}
              >
                <CheckCircle2 className="size-3" />
                Unblock
              </Button>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Access"
        title="Users"
        description="Search accounts, adjust roles, and block or restore platform access."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email..."
            aria-label="Search users"
            className="h-9 bg-card pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter((value ?? ALL_VALUE) as RoleFilter);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter by role" className="h-9 w-36 bg-card">
              <SelectValue>
                {(value: string | null) => {
                  if (!value || value === ALL_VALUE) return "All roles";
                  return (
                    ROLE_OPTIONS.find((item) => item.value === value)?.label ??
                    value
                  );
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All roles</SelectItem>
              {ROLE_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter((value ?? ALL_VALUE) as StatusFilter);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter by status" className="h-9 w-36 bg-card">
              <SelectValue>
                {(value: string | null) => {
                  if (!value || value === ALL_VALUE) return "All statuses";
                  return (
                    STATUS_OPTIONS.find((item) => item.value === value)
                      ?.label ?? value
                  );
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
              {STATUS_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={users}
        columns={columns}
        getRowKey={(row) => row.id}
        isPending={isPending}
        isError={isError}
        error={error}
        isFetching={isFetching}
        onRetry={() => void refetch()}
        errorTitle="Could not load users"
        meta={meta}
        onPageChange={setPage}
        emptyIcon={<Users className="size-5" />}
        emptyTitle="No users found"
        emptyDescription={
          hasFilters
            ? "No user accounts match your current search or filters."
            : "User accounts will appear here."
        }
        emptyAction={
          hasFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setRoleFilter(ALL_VALUE);
                setStatusFilter(ALL_VALUE);
                setSearchInput("");
                setDebouncedSearch("");
                setPage(1);
              }}
            >
              Reset filters
            </Button>
          ) : undefined
        }
      />

      <Dialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => {
          if (!open && !roleMutation.isPending) {
            setRoleTarget(null);
          }
        }}
      >
        <DialogContent showCloseButton={!roleMutation.isPending}>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update permissions for{" "}
              <span className="font-medium text-foreground">
                {roleTarget?.name}
              </span>{" "}
              ({roleTarget?.email}).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="admin-user-role">Role</Label>
            <Select
              value={nextRole}
              onValueChange={(value) => {
                if (value) setNextRole(value as Role);
              }}
            >
              <SelectTrigger id="admin-user-role" className="h-9 w-full bg-background">
                <SelectValue>
                  {(value: string | null) =>
                    ROLE_OPTIONS.find((item) => item.value === value)?.label ??
                    "Select role"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={roleMutation.isPending}
              onClick={() => setRoleTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={
                roleMutation.isPending || nextRole === roleTarget?.role
              }
              onClick={handleRoleSave}
            >
              {roleMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save role"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !statusMutation.isPending) {
            setStatusTarget(null);
          }
        }}
        title={
          statusTarget?.status === "ACTIVE" ? "Block User" : "Unblock User"
        }
        description={
          statusTarget?.status === "ACTIVE"
            ? `Block ${statusTarget.name} (${statusTarget.email})? They will immediately lose API and dashboard access.`
            : `Restore access for ${statusTarget?.name ?? ""} (${statusTarget?.email ?? ""})?`
        }
        confirmLabel={
          statusTarget?.status === "ACTIVE" ? "Block user" : "Unblock user"
        }
        variant={statusTarget?.status === "ACTIVE" ? "destructive" : "default"}
        isPending={statusMutation.isPending}
        onConfirm={handleStatusConfirm}
      />
      <AdminUserDetailsDialog
        user={detailTarget}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null);
        }}
      />
    </div>
  );
}
