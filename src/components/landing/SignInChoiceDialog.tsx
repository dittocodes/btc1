import { Link, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

type SignInChoiceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SignInChoiceDialog({ open, onOpenChange }: SignInChoiceDialogProps) {
  const navigate = useNavigate();
  const { enterPreviewMode } = useAuth();

  const goDemo = () => {
    enterPreviewMode();
    onOpenChange(false);
    navigate("/app");
  };

  const goEmailLogin = () => {
    onOpenChange(false);
    navigate("/login");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-w-md border-white/15 bg-primary-darker text-primary-foreground shadow-xl sm:rounded-xl",
          "[&_.text-muted-foreground]:text-white/60",
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-xl text-white">How do you want to log in?</DialogTitle>
          <DialogDescription className="text-white/70">
            Explore instantly with a mock preview (switch roles in the app), or log in with your email if you have an
            account.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 pt-2">
          <Button
            type="button"
            onClick={goDemo}
            variant="secondary"
            className="w-full justify-center border border-white/15 bg-white/10 text-white hover:bg-white/15"
          >
            Try demo / preview roles
          </Button>
          <Button type="button" onClick={goEmailLogin} className="w-full justify-center bg-gradient-purple shadow-button">
            Login with email
          </Button>
        </div>
        <DialogFooter className="flex-col gap-2 sm:flex-col border-t border-white/10 pt-4">
          <p className="text-center text-xs text-white/55">New to BengaluruTech?</p>
          <Button
            variant="link"
            asChild
            className="h-auto p-0 text-primary-glow hover:text-white"
          >
            <Link to="/register" onClick={() => onOpenChange(false)}>
              Join the community
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
