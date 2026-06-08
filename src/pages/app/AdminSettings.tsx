import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { adminApi, type PlatformSettings } from "@/api/admin";
import { toast } from "sonner";

const DEFAULT_FLAGS: Record<string, boolean> = {
  USE_API_ADMIN: true,
  USE_API_EVENTS: true,
  USE_API_TALENT: true,
  USE_API_FORUM: true,
};

export default function AdminSettings() {
  const [settings, setSettings] = useState<PlatformSettings>({
    platformName: "BengaluruTech Community",
    contactEmail: "hello@btc.community",
    featureFlags: { ...DEFAULT_FLAGS },
    emailWelcomeTemplate: "Welcome to BTC, {{name}}!",
  });
  const [loading, setLoading] = useState(adminApi.enabled);

  useEffect(() => {
    if (!adminApi.enabled) {
      setLoading(false);
      return;
    }
    void adminApi
      .getSettings()
      .then(setSettings)
      .catch(() => toast.error("Could not load settings"))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!adminApi.enabled) {
      toast.message("API required", { description: "Sign in via /admin/login to save settings." });
      return;
    }
    try {
      const updated = await adminApi.updateSettings(settings);
      setSettings(updated);
      toast.success("Settings saved");
    } catch {
      toast.error("Save failed");
    }
  };

  return (
    <div className="container-wide space-y-6 py-8">
      <h1 className="text-3xl font-bold text-zinc-900">Platform settings</h1>
      {loading && <p className="text-sm text-zinc-500">Loading…</p>}
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="flags">Feature Flags</TabsTrigger>
          <TabsTrigger value="email">Email Templates</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="btc-card mt-4 space-y-4">
          <label className="block text-sm font-medium">Platform name</label>
          <input
            className="btc-input"
            value={settings.platformName}
            onChange={(e) => setSettings((s) => ({ ...s, platformName: e.target.value }))}
          />
          <label className="block text-sm font-medium">Contact email</label>
          <input
            className="btc-input"
            value={settings.contactEmail}
            onChange={(e) => setSettings((s) => ({ ...s, contactEmail: e.target.value }))}
          />
          <Button onClick={() => void save()}>Save general</Button>
        </TabsContent>
        <TabsContent value="flags" className="btc-card mt-4 space-y-3">
          {Object.entries(settings.featureFlags).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between">
              <span className="font-mono text-sm">{k}</span>
              <Switch
                checked={v}
                onCheckedChange={(c) =>
                  setSettings((s) => ({ ...s, featureFlags: { ...s.featureFlags, [k]: c } }))
                }
              />
            </div>
          ))}
          <Button onClick={() => void save()}>Save flags</Button>
        </TabsContent>
        <TabsContent value="email" className="btc-card mt-4">
          <textarea
            className="btc-input min-h-[120px]"
            value={settings.emailWelcomeTemplate}
            onChange={(e) => setSettings((s) => ({ ...s, emailWelcomeTemplate: e.target.value }))}
          />
          <Button className="mt-3" onClick={() => void save()}>
            Save template
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
