import type { User, Role } from "@/mocks/users";

export type CompletenessItem = {
  field: string;
  label: string;
  points: number;
  completed: boolean;
};

export function calculateCompleteness(user: User, roleProfile?: Record<string, unknown>): { score: number; items: CompletenessItem[] } {
  const items: CompletenessItem[] = [];

  const add = (field: string, label: string, points: number, completed: boolean) => {
    items.push({ field, label, points, completed });
  };

  add("avatar", "Avatar uploaded", 5, !!user.avatarUrl);
  add("name", "Full name", 5, !!user.name);
  add("bio", "Bio (>50 chars)", 5, (user.bio?.length ?? 0) > 50);
  add("location", "Location set", 5, !!user.location);
  add("linkedin", "LinkedIn connected", 15, !!(user.links?.linkedin) || !!(roleProfile?.linkedin_verified));
  const needsGithub = ["developer", "designer", "student"].includes(user.role);
  add("github", "GitHub connected", 15, !needsGithub || !!(user.links?.github) || !!(roleProfile?.github_verified));
  add("phone", "Phone number", 5, !!(roleProfile?.phone));
  add("skills", "At least 3 skills", 10, (user.skills?.length ?? 0) >= 3);
  add("openTo", "At least 2 open-to tags", 5, (user.openTo?.length ?? 0) >= 2);

  const roleItems: Record<Role, () => void> = {
    founder: () => {
      add("startup", "Startup name", 5, !!(user.startup?.name || user.company));
      add("stage", "Startup stage", 5, !!user.startup?.stage);
      add("sector", "Sector / interests", 5, !!(roleProfile?.sector) || (user.openTo?.length ?? 0) >= 1);
      add("problem", "Problem statement", 5, !!(roleProfile?.problem) || (user.bio?.length ?? 0) > 50);
      add("funding", "Funding status", 5, !!(roleProfile?.funding) || !!user.startup?.stage);
    },
    developer: () => {
      add("stack", "Tech stack ≥5", 10, (user.skills?.length ?? 0) >= 5);
      add("exp", "Experience level", 5, !!(roleProfile?.experience));
      add("spec", "Specialization", 5, !!(roleProfile?.specialization));
      add("yrs", "Years experience", 5, !!(roleProfile?.yearsExperience));
    },
    investor: () => {
      add("fund", "Fund name", 5, !!user.fund?.name);
      add("cheque", "Check size", 5, !!user.fund?.cheque);
      add("thesis", "Thesis keywords", 5, (user.fund?.thesis?.length ?? 0) >= 2);
      add("portfolio", "Portfolio company", 10, (user.fund?.portfolio ?? 0) >= 1);
    },
    designer: () => {
      add("portfolio", "Portfolio URL", 5, !!(roleProfile?.portfolioUrl));
      add("dribbble", "Dribbble or Behance", 10, !!(user.designerInfo?.dribbble || user.designerInfo?.behance));
      add("tools", "Tools ≥3", 10, (user.designerInfo?.tools?.length ?? 0) >= 3);
    },
    mentor: () => {
      add("expertise", "Expertise ≥3", 10, (user.skills?.length ?? 0) >= 3);
      add("rate", "Hourly rate", 5, !!(roleProfile?.hourlyRate) || !!(user.mentorStats));
      add("slots", "Availability", 5, !!(roleProfile?.availability) || (Array.isArray(roleProfile?.slots) && roleProfile.slots.length > 0));
      add("fee", "Onboarding fee", 5, !!(roleProfile?.onboardingPaid));
    },
    student: () => {
      add("uni", "University", 5, !!user.studentInfo?.university);
      add("year", "Graduation year", 5, !!user.studentInfo?.year);
      add("major", "Major", 5, !!user.studentInfo?.major);
      add("skills", "Skills ≥3", 10, (user.skills?.length ?? 0) >= 3);
    },
    admin: () => {},
  };

  if (user.role === "admin") {
    return { score: 100, items: [] };
  }

  roleItems[user.role]?.();

  const earned = items.filter((i) => i.completed).reduce((s, i) => s + i.points, 0);
  const max = items.reduce((s, i) => s + i.points, 0);
  const score = max > 0 ? Math.round((earned / max) * 100) : 0;
  return { score, items };
}
