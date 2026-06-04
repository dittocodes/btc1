export type GalleryItem = {
  id: number;
  src: string;
  thumb: string;
  label: string;
  event: string;
  date: string;
  aspectRatio: "square" | "portrait" | "landscape";
};

export const BASE_GALLERY: GalleryItem[] = [
  { id: 1, src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=267&fit=crop", label: "BTC DEMO DAY #7", event: "Demo Day", date: "Apr 2026", aspectRatio: "landscape" },
  { id: 2, src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=800&fit=crop", thumb: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=400&fit=crop", label: "PRIYA SHARMA {FOUNDER}", event: "Founder Spotlight", date: "Apr 2026", aspectRatio: "portrait" },
  { id: 3, src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=267&fit=crop", label: "HACKATHON CLIMATE 2025", event: "Hackathon", date: "Mar 2026", aspectRatio: "landscape" },
  { id: 4, src: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=300&h=300&fit=crop", label: "VC ROUNDTABLE {BLUME}", event: "VC Event", date: "Mar 2026", aspectRatio: "square" },
  { id: 5, src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=267&fit=crop", label: "MENTORSHIP SESSION", event: "Mentorship", date: "Feb 2026", aspectRatio: "landscape" },
  { id: 6, src: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=600&h=800&fit=crop", thumb: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=300&h=400&fit=crop", label: "MEERA KRISHNAN {MENTOR}", event: "Mentor Spotlight", date: "Feb 2026", aspectRatio: "portrait" },
  { id: 7, src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=267&fit=crop", label: "ENGINEERING CULTURE", event: "Community", date: "Feb 2026", aspectRatio: "landscape" },
  { id: 8, src: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=600&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=300&h=300&fit=crop", label: "BENGALURU {KARNATAKA}", event: "City", date: "Jan 2026", aspectRatio: "square" },
  { id: 9, src: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&h=267&fit=crop", label: "AI WORKSHOP 2026", event: "Workshop", date: "Jan 2026", aspectRatio: "landscape" },
  { id: 10, src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&h=800&fit=crop", thumb: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=300&h=400&fit=crop", label: "RAHUL VERMA {DEV}", event: "Developer Spotlight", date: "Dec 2025", aspectRatio: "portrait" },
  { id: 11, src: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400&h=267&fit=crop", label: "KORAMANGALA WORKSPACE", event: "Community", date: "Dec 2025", aspectRatio: "landscape" },
  { id: 12, src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop", label: "ARJUN NAIR {STUDENT}", event: "Student Spotlight", date: "Nov 2025", aspectRatio: "square" },
  { id: 13, src: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=267&fit=crop", label: "FUNDING PANEL {SEED}", event: "Fund", date: "Nov 2025", aspectRatio: "landscape" },
  { id: 14, src: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&h=800&fit=crop", thumb: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300&h=400&fit=crop", label: "ANITA RAO {INVESTOR}", event: "Investor Spotlight", date: "Oct 2025", aspectRatio: "portrait" },
  { id: 15, src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&h=300&fit=crop", label: "OPEN SOURCE SPRINT", event: "Hackathon", date: "Oct 2025", aspectRatio: "square" },
  { id: 16, src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=267&fit=crop", label: "ELECTRONIC CITY {BLR}", event: "City", date: "Sep 2025", aspectRatio: "landscape" },
  { id: 17, src: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=600&h=800&fit=crop", thumb: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=300&h=400&fit=crop", label: "KABIR MEHTA {DESIGN}", event: "Designer Spotlight", date: "Sep 2025", aspectRatio: "portrait" },
  { id: 18, src: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=267&fit=crop", label: "DEEP TECH SUMMIT 2025", event: "Summit", date: "Aug 2025", aspectRatio: "landscape" },
  { id: 19, src: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=300&fit=crop", label: "COMMUNITY SOCIAL", event: "Social", date: "Aug 2025", aspectRatio: "square" },
  { id: 20, src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&h=600&fit=crop", thumb: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=267&fit=crop", label: "BTC YEAR IN REVIEW 2025", event: "Annual", date: "Jul 2025", aspectRatio: "landscape" },
];

export const generateMore = (base: GalleryItem[], offset: number): GalleryItem[] =>
  base.map((item, i) => ({ ...item, id: offset + i + 1 }));

export const EVENT_TYPES = ["All", ...Array.from(new Set(BASE_GALLERY.map((i) => i.event)))];
