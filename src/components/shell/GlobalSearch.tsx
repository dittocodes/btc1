import { useState, useEffect, useMemo, useCallback } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { MagnifyingGlass, UserCircle, Suitcase, CalendarBlank, ChatTeardropDots, Storefront, Student } from "@phosphor-icons/react";
import { users } from "@/mocks/users";
import { listings } from "@/mocks/jobs";
import { events } from "@/mocks/events";
import { threads, channels } from "@/mocks/forum";
import { products } from "@/mocks/marketplace";
import { mentors } from "@/mocks/mentors";
import { useAuth } from "@/contexts/AuthContext";
import { useGlobalSearch } from "@/hooks/domainQueries";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const { results: apiResults } = useGlobalSearch(query);
  const apiUsers =
    featureFlags.USE_API_SEARCH && hasAuthToken() && !isDemoMode && apiResults?.users
      ? (apiResults.users as { slug?: string; name?: string; title?: string; role?: string }[])
      : [];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const debouncedQ = useDebouncedValue(query, 300);
  const recentKey = "btc-recent-searches";

  const saveRecent = useCallback((term: string) => {
    if (!term.trim()) return;
    const prev: string[] = JSON.parse(localStorage.getItem(recentKey) || "[]");
    const next = [term, ...prev.filter((x) => x !== term)].slice(0, 5);
    localStorage.setItem(recentKey, JSON.stringify(next));
  }, []);

  const go = (path: string, term?: string) => {
    if (term) saveRecent(term);
    setOpen(false);
    setQuery("");
    navigate(path);
  };

  const recent: string[] = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(recentKey) || "[]");
    } catch {
      return [];
    }
  }, [open, query]);

  const q = debouncedQ.toLowerCase().trim();
  const filter = (hay: string) => !q || hay.toLowerCase().includes(q);

  // Restrict #vc-circle to investor/admin
  const visibleThreads = useMemo(
    () =>
      threads.filter((t) => {
        const ch = channels.find((c) => c.id === t.channelId);
        if (!ch?.restrictTo) return true;
        return ch.restrictTo.includes(user.role);
      }),
    [user.role],
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 h-9 px-3 rounded-full bg-muted/60 hover:bg-muted transition-colors w-full max-w-md cursor-text text-left"
      >
        <MagnifyingGlass className="h-4 w-4 text-muted-foreground" />
        <span className="flex-1 text-sm text-muted-foreground/70 truncate">
          Search people, jobs, events, threads…
        </span>
        <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10px] font-mono text-muted-foreground bg-background border rounded px-1.5 py-0.5">
          ⌘K
        </kbd>
      </button>

      {/* Mobile icon */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden h-9 w-9 rounded-full border bg-background hover:bg-muted flex items-center justify-center"
        aria-label="Search"
      >
        <MagnifyingGlass className="h-4 w-4" />
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search across BTC…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          {!q && recent.length > 0 && (
            <CommandGroup heading="Recent searches">
              {recent.map((r) => (
                <CommandItem key={r} value={r} onSelect={() => setQuery(r)}>
                  {r}
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          <CommandGroup heading="People">
            {(apiUsers.length
              ? apiUsers.map((u) => ({
                  id: u.slug ?? u.name,
                  slug: u.slug ?? "",
                  name: u.name ?? "",
                  title: u.title ?? "",
                  role: u.role ?? "",
                  skills: [] as { name: string }[],
                }))
              : users.filter((u) => filter(`${u.name} ${u.title} ${u.role}`))
            )
              .slice(0, 3)
              .map((u) => (
              <CommandItem
                key={u.id}
                value={`${u.name} ${u.title} ${u.role} ${u.skills.map((s) => s.name).join(" ")}`}
                onSelect={() => go(`/app/profile/${u.slug}`, debouncedQ)}
              >
                <UserCircle className="text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="font-medium">{u.name}</span>
                  <span className="text-xs text-muted-foreground">{u.title} · {u.role}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Jobs & gigs">
            {listings.filter((l) => filter(`${l.title} ${l.company} ${l.tags.join(" ")}`)).slice(0, 3).map((l) => (
              <CommandItem
                key={l.id}
                value={`${l.title} ${l.company} ${l.tags.join(" ")} ${l.type}`}
                onSelect={() => go(`/app/talent?highlight=${l.id}`, debouncedQ)}
              >
                <Suitcase className="text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="font-medium">{l.title}</span>
                  <span className="text-xs text-muted-foreground">{l.company} · {l.comp}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Events">
            {events.filter((e) => filter(`${e.title} ${e.category}`)).slice(0, 3).map((e) => (
              <CommandItem
                key={e.id}
                value={`${e.title} ${e.category} ${e.location}`}
                onSelect={() => go(`/app/events/${e.slug}`, debouncedQ)}
              >
                <CalendarBlank className="text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="font-medium">{e.title}</span>
                  <span className="text-xs text-muted-foreground">{e.category} · {e.location}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Forum threads">
            {visibleThreads.filter((t) => filter(t.title)).slice(0, 3).map((t) => (
              <CommandItem
                key={t.id}
                value={`${t.title} ${t.tags.join(" ")} ${t.body}`}
                onSelect={() => go(`/app/forum/${t.id}`, debouncedQ)}
              >
                <ChatTeardropDots className="text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="font-medium line-clamp-1">{t.title}</span>
                  <span className="text-xs text-muted-foreground">{t.replies} replies · {t.upvotes} upvotes</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Mentors">
            {mentors.map((m) => {
              const u = users.find((x) => x.id === m.userId);
              if (!u) return null;
              return (
                <CommandItem
                  key={m.userId}
                  value={`${u.name} mentor ${m.expertise.join(" ")}`}
                  onSelect={() => go("/app/mentorship")}
                >
                  <Student className="text-muted-foreground" />
                  <div className="flex flex-col">
                    <span className="font-medium">{u.name}</span>
                    <span className="text-xs text-muted-foreground">{m.expertise.slice(0, 2).join(" · ")} · ₹{(m.pricePerHour ?? 0).toLocaleString()}/hr</span>
                  </div>
                </CommandItem>
              );
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Marketplace">
            {products.filter((p) => filter(`${p.title} ${p.desc}`)).slice(0, 3).map((p) => (
              <CommandItem
                key={p.id}
                value={`${p.title} ${p.category}`}
                onSelect={() => go(`/app/marketplace/${p.id}`, debouncedQ)}
              >
                <Storefront className="text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="font-medium">{p.title}</span>
                  <span className="text-xs text-muted-foreground">{p.category} · {p.price}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
