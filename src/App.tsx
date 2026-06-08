import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CircleNotch } from "@phosphor-icons/react";
import AppShell from "./layouts/AppShell.tsx";
import { AdminGuard } from "./components/common/AdminGuard.tsx";
import { RoleGate } from "./components/common/RoleGate.tsx";
import { ErrorBoundary } from "./components/common/ErrorBoundary.tsx";
import { ScrollToTop } from "./components/common/ScrollToTop.tsx";
import { AuthProvider } from "./contexts/AuthContext.tsx";

const Index = lazy(() => import("./pages/Index.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const Register = lazy(() => import("./pages/Register.tsx"));
const RegisterSuccess = lazy(() => import("./pages/RegisterSuccess.tsx"));
const Login = lazy(() => import("./pages/Login.tsx"));
const AdminLogin = lazy(() => import("./pages/AdminLogin.tsx"));
const PreviewGate = lazy(() => import("./pages/PreviewGate.tsx"));
const SetPassword = lazy(() => import("./pages/SetPassword.tsx"));
const Dashboard = lazy(() => import("./pages/app/Dashboard.tsx"));
const Profile = lazy(() => import("./pages/app/Profile.tsx"));
const Settings = lazy(() => import("./pages/app/Settings.tsx"));
const ComingSoon = lazy(() => import("./pages/app/ComingSoon.tsx"));
const Fund = lazy(() => import("./pages/app/Fund.tsx"));
const AdminOverview = lazy(() => import("./pages/app/AdminOverview.tsx"));
const AdminApprovals = lazy(() => import("./pages/app/AdminApprovals.tsx"));
const AdminMembers = lazy(() => import("./pages/app/AdminMembers.tsx"));
const AdminModeration = lazy(() => import("./pages/app/AdminModeration.tsx"));
const AdminSettings = lazy(() => import("./pages/app/AdminSettings.tsx"));
const Talent = lazy(() => import("./pages/app/Talent.tsx"));
const TalentNew = lazy(() => import("./pages/app/TalentNew.tsx"));
const TalentManage = lazy(() => import("./pages/app/TalentManage.tsx"));
const Events = lazy(() => import("./pages/app/Events.tsx"));
const EventDetail = lazy(() => import("./pages/app/EventDetail.tsx"));
const EventNew = lazy(() => import("./pages/app/EventNew.tsx"));
const Cofounder = lazy(() => import("./pages/app/Cofounder.tsx"));
const Mentorship = lazy(() => import("./pages/app/Mentorship.tsx"));
const MentorBook = lazy(() => import("./pages/app/MentorBook.tsx"));
const Forum = lazy(() => import("./pages/app/Forum.tsx"));
const ForumThread = lazy(() => import("./pages/app/ForumThread.tsx"));
const Marketplace = lazy(() => import("./pages/app/Marketplace.tsx"));
const MarketplaceDetail = lazy(() => import("./pages/app/MarketplaceDetail.tsx"));
const MarketplaceNew = lazy(() => import("./pages/app/MarketplaceNew.tsx"));
const MarketplaceManage = lazy(() => import("./pages/app/MarketplaceManage.tsx"));
const MarketplaceLibrary = lazy(() => import("./pages/app/MarketplaceLibrary.tsx"));
const CommunityJoin = lazy(() => import("./pages/app/CommunityJoin.tsx"));
const Messages = lazy(() => import("./pages/app/Messages.tsx"));
const DemoDayApply = lazy(() => import("./pages/app/DemoDayApply.tsx"));
const Media = lazy(() => import("./pages/Media.tsx"));
const MediaPost = lazy(() => import("./pages/MediaPost.tsx"));
const Gallery = lazy(() => import("./pages/Gallery.tsx"));

const queryClient = new QueryClient();

const wrap = (node: React.ReactNode) => <ErrorBoundary>{node}</ErrorBoundary>;

const PageFallback = () => (
  <div className="min-h-[40vh] flex items-center justify-center">
    <CircleNotch size={32} className="animate-spin text-violet-600" aria-label="Loading" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AuthProvider>
          <ScrollToTop />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={wrap(<Index />)} />
              <Route path="/register" element={wrap(<Register />)} />
              <Route path="/register/success" element={wrap(<RegisterSuccess />)} />
              <Route path="/login" element={wrap(<Login />)} />
              <Route path="/admin/login" element={wrap(<AdminLogin />)} />
              <Route path="/preview" element={wrap(<PreviewGate />)} />
              <Route path="/set-password" element={wrap(<SetPassword />)} />
              <Route path="/media" element={wrap(<Media />)} />
              <Route path="/media/:slug" element={wrap(<MediaPost />)} />
              <Route path="/gallery" element={wrap(<Gallery />)} />

              <Route path="/app" element={<AppShell />}>
                <Route index element={wrap(<Dashboard />)} />
                <Route path="profile/:slug" element={wrap(<Profile />)} />
                <Route path="settings" element={wrap(<Settings />)} />
                <Route
                  path="talent"
                  element={wrap(
                    <RoleGate allow={["founder", "developer", "designer", "student", "admin"]} title="Talent Board is for hirers and job-seekers">
                      <Talent />
                    </RoleGate>,
                  )}
                />
                <Route path="talent/new" element={wrap(<TalentNew />)} />
                <Route path="talent/manage" element={wrap(<TalentManage />)} />
                <Route path="events" element={wrap(<Events />)} />
                <Route path="events/new" element={wrap(<EventNew />)} />
                <Route path="events/:slug" element={wrap(<EventDetail />)} />
                <Route path="demoday/apply" element={wrap(<DemoDayApply />)} />
                <Route
                  path="cofounder"
                  element={wrap(
                    <RoleGate allow={["founder", "developer", "designer", "admin"]} title="Co-Founder Match is for builders">
                      <Cofounder />
                    </RoleGate>,
                  )}
                />
                <Route
                  path="fund"
                  element={wrap(
                    <RoleGate allow={["investor", "founder", "admin"]} title="Fund is investor-only" body="Verified investors and founders raising rounds get access to deal flow and watermarked decks.">
                      <Fund />
                    </RoleGate>,
                  )}
                />
                <Route
                  path="mentorship"
                  element={wrap(
                    <RoleGate allow={["founder", "developer", "designer", "student", "mentor", "admin"]} title="Mentorship not available">
                      <Mentorship />
                    </RoleGate>,
                  )}
                />
                <Route path="mentorship/:id/book" element={wrap(<MentorBook />)} />
                <Route path="forum" element={wrap(<Forum />)} />
                <Route path="forum/:threadId" element={wrap(<ForumThread />)} />
                <Route path="marketplace" element={wrap(<Marketplace />)} />
                <Route path="marketplace/new" element={wrap(<MarketplaceNew />)} />
                <Route path="marketplace/manage" element={wrap(<MarketplaceManage />)} />
                <Route path="marketplace/library" element={wrap(<MarketplaceLibrary />)} />
                <Route path="marketplace/:id" element={wrap(<MarketplaceDetail />)} />
                <Route path="community/join" element={wrap(<CommunityJoin />)} />
                <Route path="messages" element={wrap(<Messages />)} />
                <Route path="admin" element={wrap(<AdminGuard><AdminOverview /></AdminGuard>)} />
                <Route path="admin/approvals" element={wrap(<AdminGuard><AdminApprovals /></AdminGuard>)} />
                <Route path="admin/members" element={wrap(<AdminGuard><AdminMembers /></AdminGuard>)} />
                <Route path="admin/moderation" element={wrap(<AdminGuard><AdminModeration /></AdminGuard>)} />
                <Route path="admin/settings" element={wrap(<AdminGuard><AdminSettings /></AdminGuard>)} />
              </Route>

              <Route path="*" element={wrap(<NotFound />)} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
