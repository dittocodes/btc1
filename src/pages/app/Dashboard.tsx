import { useAuth } from "@/contexts/AuthContext";
import { FounderDashboard } from "@/components/dashboards/FounderDashboard";
import { DeveloperDashboard } from "@/components/dashboards/DeveloperDashboard";
import { InvestorDashboard } from "@/components/dashboards/InvestorDashboard";
import { DesignerDashboard } from "@/components/dashboards/DesignerDashboard";
import { MentorDashboard } from "@/components/dashboards/MentorDashboard";
import { StudentDashboard } from "@/components/dashboards/StudentDashboard";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";

export default function Dashboard() {
  const { user } = useAuth();
  switch (user.role) {
    case "founder":
      return <FounderDashboard />;
    case "developer":
      return <DeveloperDashboard />;
    case "investor":
      return <InvestorDashboard />;
    case "designer":
      return <DesignerDashboard />;
    case "mentor":
      return <MentorDashboard />;
    case "student":
      return <StudentDashboard />;
    case "admin":
      return <AdminDashboard />;
    default:
      return <FounderDashboard />;
  }
}
