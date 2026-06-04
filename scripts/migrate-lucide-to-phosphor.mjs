import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(__dirname, "..", "src");

/** lucide export name -> phosphor export name */
const ICON_MAP = {
  ChevronDown: "CaretDown",
  ChevronDownIcon: "CaretDown",
  ChevronUp: "CaretUp",
  ChevronLeft: "CaretLeft",
  ChevronRight: "CaretRight",
  Search: "MagnifyingGlass",
  User: "UserCircle",
  Briefcase: "Suitcase",
  Calendar: "CalendarBlank",
  MessageSquare: "ChatTeardropDots",
  MessagesSquare: "ChatTeardropDots",
  Store: "Storefront",
  GraduationCap: "Student",
  Menu: "List",
  X: "X",
  Check: "Check",
  Bell: "BellSimple",
  Settings: "GearSix",
  ArrowRight: "ArrowRight",
  ArrowLeft: "ArrowLeft",
  TrendingUp: "TrendUp",
  Users: "UsersThree",
  Users2: "UsersThree",
  IndianRupee: "CurrencyInr",
  MapPin: "MapPin",
  Star: "Star",
  Quote: "Quotes",
  Bookmark: "BookmarkSimple",
  BookmarkCheck: "BookmarkSimple",
  Eye: "Eye",
  Plus: "Plus",
  Trash: "Trash",
  Trash2: "Trash",
  Sparkles: "Target",
  Wand: "Target",
  Loader2: "CircleNotch",
  MoreHorizontal: "DotsThree",
  ExternalLink: "ArrowSquareOut",
  Download: "DownloadSimple",
  Upload: "UploadSimple",
  Copy: "CopySimple",
  RefreshCw: "ArrowClockwise",
  AlertCircle: "Warning",
  AlertTriangle: "Warning",
  Info: "Info",
  CheckCircle: "CheckCircle",
  CheckCircle2: "CheckCircle",
  XCircle: "XCircle",
  Lock: "Lock",
  Shield: "Shield",
  Mail: "Envelope",
  Phone: "Phone",
  Github: "GithubLogo",
  Linkedin: "LinkedinLogo",
  Filter: "Funnel",
  SlidersHorizontal: "Funnel",
  LayoutGrid: "SquaresFour",
  List: "List",
  Rocket: "Rocket",
  ShieldCheck: "ShieldCheck",
  ArrowUpRight: "ArrowUpRight",
  ArrowDownRight: "ArrowDownRight",
  Share2: "ShareNetwork",
  Clock: "Clock",
  Clock3: "Clock",
  FileSignature: "Signature",
  Coins: "Coins",
  Code: "Code",
  BookOpen: "BookOpen",
  Palette: "Palette",
  Camera: "Camera",
  Link2: "Link",
  UserPlus: "UserPlus",
  Award: "Trophy",
  ShoppingBag: "ShoppingBag",
  Pin: "PushPin",
  CalendarX: "CalendarX",
  BadgeCheck: "SealCheck",
  Twitter: "XLogo",
  GitFork: "GitFork",
  Pencil: "PencilSimple",
  Video: "VideoCamera",
  Send: "PaperPlaneTilt",
  Compass: "Compass",
  Home: "House",
  PanelLeft: "SidebarSimple",
  GripVertical: "DotsSixVertical",
  Circle: "Circle",
  Dot: "Circle",
  Flame: "Flame",
  Heart: "Heart",
  Hash: "Hash",
  Mic: "Microphone",
  Target: "Target",
  Globe: "Globe",
};

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.(tsx|ts)$/.test(ent.name)) files.push(p);
  }
  return files;
}

function parseLucideImport(line) {
  const m = line.match(/import\s*\{([^}]+)\}\s*from\s*["']lucide-react["']/);
  if (!m) return null;
  const specs = m[1].split(",").map((s) => s.trim()).filter(Boolean);
  const imports = [];
  for (const spec of specs) {
    const alias = spec.match(/^(\w+)\s+as\s+(\w+)$/);
    if (alias) {
      imports.push({ lucide: alias[1], local: alias[2], phosphor: ICON_MAP[alias[1]] ?? alias[1] });
    } else {
      const name = spec.replace(/\s+/g, "");
      imports.push({ lucide: name, local: name, phosphor: ICON_MAP[name] ?? name });
    }
  }
  return imports;
}

function migrateFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  if (!content.includes("lucide-react")) return false;

  const lines = content.split("\n");
  let imports = null;
  let importLineIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('from "lucide-react"') || lines[i].includes("from 'lucide-react'")) {
      imports = parseLucideImport(lines[i]);
      importLineIdx = i;
      break;
    }
  }
  if (!imports?.length) return false;

  const phosphorNames = imports.map((imp) => {
    if (imp.local !== imp.phosphor) return `${imp.phosphor} as ${imp.local}`;
    return imp.phosphor;
  });
  const uniquePhosphor = [...new Set(phosphorNames)];
  lines[importLineIdx] = `import { ${uniquePhosphor.join(", ")} } from "@phosphor-icons/react";`;
  content = lines.join("\n");

  for (const imp of imports) {
    const from = imp.local;
    const to = imp.phosphor;
    if (from !== to) {
      content = content.replace(new RegExp(`<${from}\\b`, "g"), `<${to}`);
      content = content.replace(new RegExp(`</${from}>`, "g"), `</${to}>`);
      // typeof Icon references in arrays (Register ROLES icon: Rocket)
      content = content.replace(new RegExp(`\\bicon:\\s*${from}\\b`, "g"), `icon: ${to}`);
      content = content.replace(new RegExp(`\\bIcon:\\s*${from}\\b`, "g"), `Icon: ${to}`);
    }
  }

  // Loader2 -> CircleNotch already renamed; ensure animate-spin on CircleNotch if was Loader2
  if (imports.some((i) => i.lucide === "Loader2")) {
    content = content.replace(
      /<CircleNotch([^>]*?)>/g,
      (match, attrs) => {
        if (attrs.includes("animate-spin")) return match;
        if (attrs.includes('className="')) {
          return `<CircleNotch${attrs.replace(/className="/, 'className="animate-spin ')}>`;
        }
        return `<CircleNotch className="animate-spin"${attrs}>`;
      },
    );
  }

  // Dot in OTP uses fill
  if (imports.some((i) => i.lucide === "Dot")) {
    content = content.replace(/<Circle className="h-4 w-4 fill-current"/g, '<Circle weight="fill" className="h-4 w-4 fill-current"');
  }

  fs.writeFileSync(filePath, content);
  return true;
}

const changed = [];
for (const file of walk(srcDir)) {
  if (migrateFile(file)) changed.push(path.relative(path.join(__dirname, ".."), file));
}

console.log("Changed files:", changed.length);
changed.forEach((f) => console.log(f));
