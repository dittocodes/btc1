import { useState } from "react";
import { Link } from "react-router-dom";
import { users } from "@/mocks/users";
import { RoleBadge } from "@/components/common/RoleBadge";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function AdminMembers() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const filtered = users.filter((u) => (u.name + u.slug).toLowerCase().includes(q.toLowerCase()));
  const pageSize = 25;
  const slice = filtered.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <div className="container-wide py-8 space-y-6">
      <h1 className="text-3xl font-bold text-zinc-900">Members</h1>
      <div className="flex items-center gap-2 max-w-md btc-input h-10 px-3">
        <MagnifyingGlass size={18} className="text-zinc-400" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="flex-1 bg-transparent outline-none text-sm" aria-label="Search members" />
      </div>
      <div className="overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr>
              <th className="p-3 sticky left-0 bg-zinc-50">Member</th>
              <th className="p-3">Role</th>
              <th className="p-3">Reputation</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {slice.map((u) => (
              <tr key={u.id} className="border-t border-zinc-100">
                <td className="p-3 sticky left-0 bg-white">
                  <div className="flex items-center gap-2">
                    <img src={u.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                    {u.name}
                  </div>
                </td>
                <td className="p-3"><RoleBadge role={u.role} /></td>
                <td className="p-3">{u.reputation}</td>
                <td className="p-3">
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/app/profile/${u.slug}`}>View</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</Button>
        <Button variant="outline" size="sm" disabled={(page + 1) * pageSize >= filtered.length} onClick={() => setPage((p) => p + 1)}>Next</Button>
      </div>
    </div>
  );
}
