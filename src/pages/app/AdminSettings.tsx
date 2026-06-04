import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { featureFlags } from "@/api/client";
import { toast } from "sonner";

export default function AdminSettings() {
  const [flags, setFlags] = useState({ ...featureFlags });

  const saveFlags = () => {
    localStorage.setItem("btc-feature-flags", JSON.stringify(flags));
    toast.success("Feature flags saved (demo)");
  };

  return (
    <div className="container-wide py-8 space-y-6">
      <h1 className="text-3xl font-bold text-zinc-900">Platform settings</h1>
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="flags">Feature Flags</TabsTrigger>
          <TabsTrigger value="email">Email Templates</TabsTrigger>
          <TabsTrigger value="demo">Demo Users</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="btc-card mt-4 space-y-4">
          <label className="block text-sm font-medium">Platform name</label>
          <input className="btc-input" defaultValue="BengaluruTech Community" />
          <label className="block text-sm font-medium">Contact email</label>
          <input className="btc-input" defaultValue="hello@btc.community" />
        </TabsContent>
        <TabsContent value="flags" className="btc-card mt-4 space-y-3">
          {Object.entries(flags).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between">
              <span className="text-sm font-mono">{k}</span>
              <Switch checked={v} onCheckedChange={(c) => setFlags((f) => ({ ...f, [k]: c }))} />
            </div>
          ))}
          <Button onClick={saveFlags}>Save flags</Button>
        </TabsContent>
        <TabsContent value="email" className="btc-card mt-4">
          <textarea className="btc-input min-h-[120px]" defaultValue="Welcome to BTC, {{name}}!" />
          <Button className="mt-3" onClick={() => toast.success("Template saved")}>Save</Button>
        </TabsContent>
        <TabsContent value="demo" className="btc-card mt-4 text-sm text-zinc-600">
          See DEMO_USERS.md for demo account passwords. Copy from project docs.
        </TabsContent>
      </Tabs>
    </div>
  );
}
