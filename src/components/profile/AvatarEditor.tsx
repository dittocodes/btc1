import { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { userInitial } from "@/lib/userUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, Link, CircleNotch, Trash, UploadSimple } from "@phosphor-icons/react";
import { readFileAsDataUrl, validateProfileImage } from "@/lib/profileImage";
import { toast } from "sonner";

type AvatarEditorProps = {
  name: string;
  avatarUrl: string;
  disabled?: boolean;
  onAvatarChange: (url: string) => void;
  onUploadFile?: (file: File) => Promise<string>;
  onRemoveAvatar?: () => Promise<string>;
};

export function AvatarEditor({
  name,
  avatarUrl,
  disabled,
  onAvatarChange,
  onUploadFile,
  onRemoveAvatar,
}: AvatarEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showUrl, setShowUrl] = useState(false);

  const pickFile = () => inputRef.current?.click();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const err = validateProfileImage(file);
    if (err) {
      toast.error(err);
      return;
    }
    setUploading(true);
    try {
      if (onUploadFile) {
        const url = await onUploadFile(file);
        onAvatarChange(url);
        toast.success("Profile photo updated");
      } else {
        const preview = await readFileAsDataUrl(file);
        onAvatarChange(preview);
        toast.success("Photo updated (preview only — sign in to save to server)");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const applyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      toast.error("Enter an image URL");
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
      onAvatarChange(trimmed);
      toast.success("Photo URL applied");
      setUrlInput("");
      setShowUrl(false);
    } catch {
      toast.error("Enter a valid http(s) image URL");
    }
  };

  const remove = async () => {
    setUploading(true);
    try {
      if (onRemoveAvatar) {
        const url = await onRemoveAvatar();
        onAvatarChange(url);
      } else {
        onAvatarChange(`https://i.pravatar.cc/150?u=${encodeURIComponent(name)}`);
      }
      toast.success("Photo removed");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove photo");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start">
      <div className="relative group">
        <Avatar className="h-28 w-28 ring-4 ring-background">
          <AvatarImage src={avatarUrl} alt={name} />
          <AvatarFallback>{userInitial(name)}</AvatarFallback>
        </Avatar>
        {!disabled && (
          <button
            type="button"
            onClick={pickFile}
            disabled={uploading}
            className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
            aria-label="Change photo"
          >
            {uploading ? <CircleNotch className="h-6 w-6 text-white animate-spin" /> : <Camera className="h-6 w-6 text-white" />}
          </button>
        )}
      </div>

      {!disabled && (
        <div className="flex-1 space-y-2 min-w-0">
          <p className="text-sm font-medium">Profile photo</p>
          <p className="text-xs text-muted-foreground">JPEG, PNG, WebP or GIF · max 2MB</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={pickFile} disabled={uploading}>
              <UploadSimple className="h-4 w-4" /> Upload
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setShowUrl((v) => !v)} disabled={uploading}>
              <Link className="h-4 w-4" /> Image URL
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => void remove()} disabled={uploading}>
              <Trash className="h-4 w-4" /> Remove
            </Button>
          </div>
          {showUrl && (
            <div className="flex gap-2 pt-1">
              <Input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://…/photo.jpg"
                className="text-sm"
              />
              <Button type="button" size="sm" onClick={applyUrl}>
                Apply
              </Button>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
        </div>
      )}
    </div>
  );
}
