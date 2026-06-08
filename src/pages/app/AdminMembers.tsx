import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi, type AdminMember } from "@/api/admin";
import { RoleBadge } from "@/components/common/RoleBadge";
import { MagnifyingGlass, EnvelopeSimple, CircleNotch } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { users as mockUsers } from "@/mocks/users";
import { hasAuthToken } from "@/lib/demoMode";

export default function AdminMembers() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<AdminMember[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const useApi = featureFlagsUseApi();

  const pageSize = 25;

  useEffect(() => {
    if (!useApi) {
      const filtered = mockUsers.filter((u) => (u.name + u.slug).toLowerCase().includes(q.toLowerCase()));
      setTotal(filtered.length);
      setItems(
        filtered.slice(page * pageSize, (page + 1) * pageSize).map((u) => ({
          id: u.id,
          slug: u.slug,
          name: u.name,
          email: `${u.slug}@btc.local`,
          role: u.role,
          status: "approved",
          reputation: u.reputation,
          avatarUrl: u.avatarUrl,
          createdAt: null,
        }))
      );
      return;
    }

    setLoading(true);
    void adminApi
      .listMembers({ q, page, limit: pageSize })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch(() => toast.error("Could not load members"))
      .finally(() => setLoading(false));
  }, [q, page, useApi]);

  const resendInvite = async (member: AdminMember) => {
    if (!useApi) {
      toast.message("API required", { description: "Sign in via /admin/login to resend invites." });
      return;
    }
    setResendingId(member.id);
    try {
      const res = await adminApi.resendMemberInvite(member.id);
      toast.success(res.message || "Invite email sent");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not resend invite");
    } finally {
      setResendingId(null);
    }
  };

  const updateStatus = async (member: AdminMember, status: string) => {
    if (!useApi) {
      toast.message("API required", { description: "Sign in via /admin/login to manage members." });
      return;
    }
    try {
      await adminApi.updateMember(member.id, { status });
      setItems((cur) => cur.map((m) => (m.id === member.id ? { ...m, status } : m)));
      toast.success(`Member ${status}`);
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <div className="container-wide space-y-6 py-8">
      <h1 className="text-3xl font-bold text-zinc-900">Members</h1>
      <div className="btc-input flex h-10 max-w-md items-center gap-2 px-3">
        <MagnifyingGlass size={18} className="text-zinc-400" aria-hidden />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="Search name or email"
          className="flex-1 bg-transparent text-sm outline-none"
          aria-label="Search members"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr>
              <th className="sticky left-0 bg-zinc-50 p-3">Member</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Reputation</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id} className="border-t border-zinc-100">
                <td className="sticky left-0 bg-white p-3">
                  <div className="flex items-center gap-2">
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                        {u.name[0]}
                      </div>
                    )}
                    <div>
                      <div>{u.name}</div>
                      <div className="text-xs text-zinc-500">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <RoleBadge role={u.role as never} />
                </td>
                <td className="p-3">
                  <span className="capitalize">{u.status}</span>
                  {(u.awaitingFirstLogin || u.status === "pending") && (
                    <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                      · awaiting login
                    </span>
                  )}
                </td>
                <td className="p-3">{u.reputation}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/app/profile/${u.slug}`}>View</Link>
                    </Button>
                    {u.status !== "suspended" && (
                      <Button size="sm" variant="destructive" onClick={() => void updateStatus(u, "suspended")}>
                        Suspend
                      </Button>
                    )}
                    {u.status === "suspended" && (
                      <Button size="sm" variant="secondary" onClick={() => void updateStatus(u, "approved")}>
                        Restore
                      </Button>
                    )}
                    {(u.awaitingFirstLogin || u.status === "pending") && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1"
                        disabled={resendingId === u.id}
                        onClick={() => void resendInvite(u)}
                      >
                        {resendingId === u.id ? (
                          <CircleNotch className="h-4 w-4 animate-spin" />
                        ) : (
                          <EnvelopeSimple className="h-4 w-4" />
                        )}
                        Resend email
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="p-4 text-sm text-zinc-500">Loading…</p>}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={(page + 1) * pageSize >= total}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function featureFlagsUseApi() {
  return hasAuthToken();
}
