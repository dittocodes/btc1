import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { canPreviewRoles, isDemoMode } from "@/lib/demoMode";
import { SignOut, User, Gear, ArrowsLeftRight, SealCheck } from "@phosphor-icons/react";
const LogOut = SignOut;
const Settings = Gear;
const Repeat = ArrowsLeftRight;
const BadgeCheck = SealCheck;
import { Role } from "@/mocks/users";
import { userInitial } from "@/lib/userUtils";

const ROLES: Role[] = ["founder", "developer", "investor", "designer", "mentor", "student", "admin"];

export function UserMenu() {
  const navigate = useNavigate();
  const { user, switchRole, signOut, isApiSession } = useAuth();

  const preview = canPreviewRoles(isApiSession);

  const onSignOut = async () => {
    const wasApi = isApiSession;
    await signOut();
    navigate(wasApi ? "/login" : "/");
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-full hover:bg-muted px-1 py-1 transition-colors">
          <Avatar className="h-8 w-8 ring-2 ring-primary/20">
            <AvatarImage src={user.avatarUrl} />
            <AvatarFallback>{userInitial(user.name)}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="px-2 py-3">
          <div className="flex items-center gap-2 font-semibold">
            {user.name}
            {user.verified && <BadgeCheck className="h-4 w-4 text-primary" />}
          </div>
          <div className="text-xs text-muted-foreground">{user.title}{user.company && ` · ${user.company}`}</div>
          <div className="mt-2 inline-block text-[10px] uppercase tracking-wider rounded-full bg-primary/10 text-primary px-2 py-0.5 font-semibold">
            {user.role}
            {preview && <span className="ml-1.5 text-muted-foreground font-normal">· preview</span>}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={`/app/profile/${user.slug}`}><User className="h-4 w-4 mr-2" />My Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/app/settings"><Settings className="h-4 w-4 mr-2" />Settings</Link>
        </DropdownMenuItem>
        {preview && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger><Repeat className="h-4 w-4 mr-2" />Switch role (preview)</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={user.role} onValueChange={(v) => switchRole(v as Role)}>
                {ROLES.map((r) => (
                  <DropdownMenuRadioItem key={r} value={r} className="capitalize">{r}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSeparator />
        {isApiSession ? (
          <DropdownMenuItem onClick={() => void onSignOut()}>
            <LogOut className="h-4 w-4 mr-2" />Sign out
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild>
            <Link to="/login"><LogOut className="h-4 w-4 mr-2" />Login with email</Link>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
