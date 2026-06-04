

## Plan: BTC v2.0 — Role-Precise Everything + Complete Missing Designs

Implements the entire v2.0 spec across the 45-item checklist. Delivered in 3 batches with pauses between.

### Batch 1 — Role Gating + Matched Toggle Rework (Sections 1-3)

**Sidebar & Mobile (Section 1):**
- `AppSidebar.tsx`: add `roles?: Role[]` and `labelByRole?: Record<Role,string>` per nav item; filter by user role per the visibility matrix. Remove the `(isAdmin || true)` hack.
- `MobileTabBar.tsx`: role-specific 4-tab config + More.

**Role-Precise Dashboards (Section 2):** Rewrite each of the 7 dashboards to ALLOWED-only content per the tables (QuickStats / PriorityActions / Feed / SidebarWidgets). Investor loses co-founder/job leakage; mentor gets earnings + schedule; student gets profile completeness; admin gets platform metrics only.

**Matched Toggle (Section 3):**
- `AIContext.tsx`: add `getMatchedContent(module, items, user)` helper + match-score utility.
- Each module page (`Talent`, `Events`, `Forum`, `Mentorship`, `Marketplace`, `Cofounder`, `Fund`) calls it; renders match-score ring badges + "Recommended for you" pill in matched mode; chronological in standard.
- `MatchScoreRing` component (color-coded: green >80, amber 50-80, gray <50).
- Framer Motion `layoutId` re-sort animation.

### Batch 2 — Module Role Logic + Access Gates (Section 4 + 6)

- `RoleGate` component → wrap restricted routes (Fund: dev/student/designer/mentor; Cofounder: non-founders; Talent: investor/mentor; Mentorship: investor).
- Per-module role logic per Section 4 tables: default tab, primary CTA, special UI flags, hidden states.
- **Forum**: investor-only `#vc-circle` + isolation; channel sidebar filtered by role.
- **Empty states** for all 8 listed pages using shared `EmptyState`.
- **500ms skeleton** loading on every list page.
- `ErrorBoundary` wrapping every route in `App.tsx`.

### Batch 3 — Missing Designs, Data, Images (Sections 5, 7, 8)

- **Landing rebuild**: `Features.tsx` (5 alternating rows of REAL TalentCard/EventCard/MatchCard/MentorCard/ForumThreadCard); `DemoDay.tsx` (Unsplash bg, count-up stats, speaker avatars, agenda).
- **Profile edit mode** (own profile only) — RHF + Zod, in-memory save + toast.
- **Settings**: 4 tabs (Profile/Notifications/Privacy/Account) with toggles + delete-account confirm.
- **Global Search (⌘K)**: client-side filter across users/events/jobs/forum/marketplace/mentors, grouped results, keyboard nav.
- **NotificationsPanel**: connect to RSVP/apply/match actions via global notif store; mark-all-read.
- **Messages**: NEW `/app/messages` page + `mocks/messages.ts` (4 conversations); ChatDots in CONNECT sidebar.
- **Mock data enrichment**: 10 more users (u8-u17), 4 more events, 8 more talent, 5 forum threads/channel + `#vc-circle`, 4 more mentors, 5 more products, 2 more fund panels, 3 more cofounder profiles, 10 more notifications.
- **Image audit**: every empty/broken `<img>` → pravatar/Unsplash/Clearbit/LogoPlaceholder.
- **Mobile polish** for Fund, Admin, Mentorship booking, Forum.

I'll pause between batches so you can preview.

